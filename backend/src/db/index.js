const initSqlJs = require('sql.js')
const path = require('path')
const fs = require('fs')

const DB_PATH = path.join(__dirname, '..', '..', 'data', 'xiaotouxia.db')

let db = null

// Init database: create tables from schema.sql if first run
async function initDB() {
  const SQL = await initSqlJs()

  // Ensure data directory exists
  const dir = path.dirname(DB_PATH)
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true })

  // Load existing or create new
  if (fs.existsSync(DB_PATH)) {
    const buf = fs.readFileSync(DB_PATH)
    db = new SQL.Database(buf)
  } else {
    db = new SQL.Database()
  }

  // Enable WAL mode for better concurrent reads
  db.run('PRAGMA journal_mode=WAL')

  // Create tables
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      open_id TEXT UNIQUE,
      role TEXT NOT NULL CHECK (role IN ('investor', 'project')),
      name TEXT,
      avatar TEXT,
      company TEXT,
      title TEXT,
      phone TEXT,
      password_hash TEXT,
      verified INTEGER DEFAULT 0,
      created_at TEXT DEFAULT (datetime('now'))
    )
  `)

  db.run(`
    CREATE TABLE IF NOT EXISTS projects (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER REFERENCES users(id),
      name TEXT NOT NULL,
      industry TEXT,
      location TEXT,
      stage TEXT,
      amount REAL,
      one_line_intro TEXT,
      team_intro TEXT,
      product_intro TEXT,
      market_analysis TEXT,
      business_model TEXT,
      competition TEXT,
      funding_usage TEXT,
      bp_url TEXT,
      bp_parse_status TEXT DEFAULT 'none',
      bp_parsed_content TEXT,
      status TEXT DEFAULT 'draft' CHECK (status IN ('draft','pending','approved','rejected')),
      view_count INTEGER DEFAULT 0,
      favorite_count INTEGER DEFAULT 0,
      comment_count INTEGER DEFAULT 0,
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    )
  `)

  db.run(`
    CREATE TABLE IF NOT EXISTS bp_versions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      project_id INTEGER REFERENCES projects(id),
      file_url TEXT NOT NULL,
      file_size INTEGER,
      version_number INTEGER DEFAULT 1,
      parse_status TEXT DEFAULT 'none',
      parsed_content TEXT,
      created_at TEXT DEFAULT (datetime('now'))
    )
  `)

  db.run(`
    CREATE TABLE IF NOT EXISTS favorites (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      investor_id INTEGER REFERENCES users(id),
      project_id INTEGER REFERENCES projects(id),
      created_at TEXT DEFAULT (datetime('now')),
      UNIQUE(investor_id, project_id)
    )
  `)

  db.run(`
    CREATE TABLE IF NOT EXISTS comments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      project_id INTEGER REFERENCES projects(id),
      investor_id INTEGER REFERENCES users(id),
      content TEXT NOT NULL,
      score INTEGER CHECK (score >= 1 AND score <= 5),
      created_at TEXT DEFAULT (datetime('now'))
    )
  `)

  db.run(`
    CREATE TABLE IF NOT EXISTS appointments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      project_id INTEGER REFERENCES projects(id),
      investor_id INTEGER REFERENCES users(id),
      proposed_time TEXT,
      status TEXT DEFAULT 'pending' CHECK (status IN ('pending','confirmed','rejected','cancelled')),
      meeting_link TEXT,
      investor_note TEXT,
      project_note TEXT,
      created_at TEXT DEFAULT (datetime('now'))
    )
  `)

  db.run(`
    CREATE TABLE IF NOT EXISTS notifications (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER REFERENCES users(id),
      type TEXT CHECK (type IN ('system','comment','appointment','favorite','status_change')),
      title TEXT,
      content TEXT,
      related_id INTEGER,
      read INTEGER DEFAULT 0,
      channel TEXT DEFAULT 'web',
      created_at TEXT DEFAULT (datetime('now'))
    )
  `)

  db.run(`
    CREATE TABLE IF NOT EXISTS chat_sessions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER REFERENCES users(id),
      channel TEXT DEFAULT 'web',
      session_state TEXT,
      last_message_at TEXT DEFAULT (datetime('now')),
      created_at TEXT DEFAULT (datetime('now'))
    )
  `)

  // Create indexes
  db.run('CREATE INDEX IF NOT EXISTS idx_projects_status ON projects(status)')
  db.run('CREATE INDEX IF NOT EXISTS idx_projects_industry ON projects(industry)')
  db.run('CREATE INDEX IF NOT EXISTS idx_projects_location ON projects(location)')
  db.run('CREATE INDEX IF NOT EXISTS idx_projects_stage ON projects(stage)')
  db.run('CREATE INDEX IF NOT EXISTS idx_favorites_investor ON favorites(investor_id)')
  db.run('CREATE INDEX IF NOT EXISTS idx_comments_project ON comments(project_id)')
  db.run('CREATE INDEX IF NOT EXISTS idx_notifications_user ON notifications(user_id, read)')

  console.log('SQLite 数据库已就绪:', DB_PATH)
  return db
}

// Save database to disk periodically and on exit
function saveDB() {
  if (!db) return
  const data = db.export()
  const buffer = Buffer.from(data)
  fs.writeFileSync(DB_PATH, buffer)
}

// Auto-save every 30 seconds
setInterval(saveDB, 30000)

// Save on exit
process.on('exit', saveDB)
process.on('SIGINT', () => { saveDB(); process.exit() })
process.on('SIGTERM', () => { saveDB(); process.exit() })

// Wrap raw sql.js database to provide .all() and .get() API
function createDB(rawDB) {
  return {
    run(sql, params) {
      rawDB.run(sql, params)
      return this
    },
    prepare(sql) {
      const stmt = rawDB.prepare(sql)
      return {
        all(...params) {
          if (params.length > 0) stmt.bind(params)
          const rows = []
          while (stmt.step()) rows.push(stmt.getAsObject())
          stmt.free()
          return rows
        },
        get(...params) {
          if (params.length > 0) stmt.bind(params)
          let row = null
          if (stmt.step()) row = stmt.getAsObject()
          stmt.free()
          return row
        },
        run(...params) {
          if (params.length > 0) stmt.bind(params)
          stmt.step()
          stmt.free()
          const idRow = rawDB.exec('SELECT last_insert_rowid() as id')
          const lastId = idRow?.[0]?.values?.[0]?.[0]
          return { lastInsertRowid: lastId, changes: rawDB.getRowsModified() }
        },
        bind(params) { stmt.bind(params); return this },
        free() { stmt.free() },
      }
    },
  }
}

function getDB() {
  if (!db) throw new Error('Database not initialized. Call initDB() first.')
  if (!db._wrapped) {
    db._wrapped = createDB(db)
  }
  return db._wrapped
}

module.exports = { initDB, getDB, saveDB }
