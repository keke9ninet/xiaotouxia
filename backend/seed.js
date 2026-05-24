const initSqlJs = require('sql.js')
const fs = require('fs')
const path = require('path')
const crypto = require('crypto')

const DB_PATH = path.join(__dirname, 'data', 'xiaotouxia.db')
const hash = (p) => crypto.createHash('sha256').update(p).digest('hex')

initSqlJs().then(SQL => {
  // Ensure data dir
  const dir = path.dirname(DB_PATH)
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true })

  const db = new SQL.Database()

  // === TABLES ===
  db.run(`CREATE TABLE users (id INTEGER PRIMARY KEY AUTOINCREMENT, open_id TEXT UNIQUE, role TEXT NOT NULL CHECK (role IN ('investor','project')), name TEXT, avatar TEXT, company TEXT, title TEXT, phone TEXT, password_hash TEXT, verified INTEGER DEFAULT 0, created_at TEXT DEFAULT (datetime('now')))`)
  db.run(`CREATE TABLE projects (id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER REFERENCES users(id), name TEXT NOT NULL, industry TEXT, location TEXT, stage TEXT, amount REAL, one_line_intro TEXT, team_intro TEXT, product_intro TEXT, market_analysis TEXT, business_model TEXT, competition TEXT, funding_usage TEXT, bp_url TEXT, bp_parse_status TEXT DEFAULT 'none', bp_parsed_content TEXT, status TEXT DEFAULT 'draft' CHECK (status IN ('draft','pending','approved','rejected')), view_count INTEGER DEFAULT 0, favorite_count INTEGER DEFAULT 0, comment_count INTEGER DEFAULT 0, created_at TEXT DEFAULT (datetime('now')), updated_at TEXT DEFAULT (datetime('now')))`)
  db.run(`CREATE TABLE bp_versions (id INTEGER PRIMARY KEY AUTOINCREMENT, project_id INTEGER REFERENCES projects(id), file_url TEXT NOT NULL, file_size INTEGER, version_number INTEGER DEFAULT 1, parse_status TEXT DEFAULT 'none', parsed_content TEXT, created_at TEXT DEFAULT (datetime('now')))`)
  db.run(`CREATE TABLE favorites (id INTEGER PRIMARY KEY AUTOINCREMENT, investor_id INTEGER REFERENCES users(id), project_id INTEGER REFERENCES projects(id), created_at TEXT DEFAULT (datetime('now')), UNIQUE(investor_id, project_id))`)
  db.run(`CREATE TABLE comments (id INTEGER PRIMARY KEY AUTOINCREMENT, project_id INTEGER REFERENCES projects(id), investor_id INTEGER REFERENCES users(id), content TEXT NOT NULL, score INTEGER CHECK (score >= 1 AND score <= 5), created_at TEXT DEFAULT (datetime('now')))`)
  db.run(`CREATE TABLE appointments (id INTEGER PRIMARY KEY AUTOINCREMENT, project_id INTEGER REFERENCES projects(id), investor_id INTEGER REFERENCES users(id), proposed_time TEXT, status TEXT DEFAULT 'pending' CHECK (status IN ('pending','confirmed','rejected','cancelled')), meeting_link TEXT, investor_note TEXT, project_note TEXT, created_at TEXT DEFAULT (datetime('now')))`)
  db.run(`CREATE TABLE notifications (id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER REFERENCES users(id), type TEXT CHECK (type IN ('system','comment','appointment','favorite','status_change')), title TEXT, content TEXT, related_id INTEGER, read INTEGER DEFAULT 0, channel TEXT DEFAULT 'web', created_at TEXT DEFAULT (datetime('now')))`)
  db.run(`CREATE TABLE chat_sessions (id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER REFERENCES users(id), channel TEXT DEFAULT 'web', session_state TEXT, last_message_at TEXT DEFAULT (datetime('now')), created_at TEXT DEFAULT (datetime('now')))`)

  // === TEST DATA ===
  db.run('INSERT INTO users VALUES (?,?,?,?,?,?,?,?,?,?,?)', [1, 'investor1', 'investor', '张总', null, '银河资本', '投资总监', null, hash('123456'), 1, '2026-05-24T08:00:00Z'])
  db.run('INSERT INTO users VALUES (?,?,?,?,?,?,?,?,?,?,?)', [2, 'project1', 'project', '李创业', null, null, null, null, hash('123456'), 0, '2026-05-24T08:00:00Z'])

  const projects = [
    [2, '智感科技', '硬科技', '深圳', '天使轮', 500, 'MEMS气体传感器芯片研发商', '清华系团队，3位博士，曾任职华为海思', '高精度MEMS气体传感器，用于工业安全监测，检测精度0.1ppm', '工业安全监测市场TAM 200亿元，年增速15%', '芯片硬件销售+云端数据分析SaaS订阅', '主要竞品为国外博世、霍尼韦尔传感器', '研发投入300万，市场推广200万', 'approved'],
    [2, '深海机器人', '硬科技', '深圳', '天使轮', 800, '水下巡检机器人研发商', '哈工程水下机器人团队，5年行业经验', '水下300米级巡检机器人，搭载AI视觉检测', '海洋工程检测市场50亿元/年', '设备销售+年度维护合同', '国内竞品较少，技术壁垒高', '产品迭代400万，资质认证200万，团队扩建200万', 'approved'],
    [2, '鲜果优选', '消费', '北京', 'A轮', 2000, '生鲜冷链SaaS平台', '前每日优鲜CTO带队', '冷链物流智能调度+温控监测一体化SaaS', '生鲜电商GMV超万亿，冷链SaaS渗透率仅5%', '年费订阅+按单抽佣', '传统冷链ERP厂商转型慢', '研发800万，销售团队600万，市场推广600万', 'approved'],
    [2, '灵犀医疗', '医疗', '上海', 'Pre-A', 1500, 'AI辅助病理诊断平台', '复旦医学院+计算机学院联合团队', '基于深度学习的病理切片AI辅助诊断，准确率98.5%', '中国病理医生缺口10万人，AI辅助诊断刚需', '医院按例收费+SaaS订阅', '竞品多为单病种，我们覆盖8大癌种', '临床验证500万，CFDA认证300万，市场拓展700万', 'approved'],
    [2, '云耕农业', '农业', '杭州', '种子轮', 300, '智慧温室大棚控制系统', '浙大农业工程团队', '物联网+AI的温室环境自动调控系统', '设施农业年增20%，智慧化改造需求旺盛', '硬件+软件一体销售', '传统农业设备厂商缺乏AI能力', '产品完善200万，示范推广100万', 'approved'],
  ]
  for (const p of projects) {
    db.run('INSERT INTO projects (user_id, name, industry, location, stage, amount, one_line_intro, team_intro, product_intro, market_analysis, business_model, competition, funding_usage, status) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)', p)
  }

  // Save
  const data = db.export()
  fs.writeFileSync(DB_PATH, Buffer.from(data))
  db.close()
  console.log('Seed complete: 2 users, 5 projects ->', DB_PATH)
})
