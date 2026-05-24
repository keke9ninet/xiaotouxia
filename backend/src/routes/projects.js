const router = require('express').Router()
const { getDB, saveDB } = require('../db')
const { authenticate } = require('../middleware/auth')

// GET /api/projects - 项目广场列表
router.get('/', async (req, res) => {
  try {
    const { industry, location, stage, amount_min, amount_max, keyword, sort = 'latest', page = 1, limit = 12 } = req.query
    const db = getDB()

    let sql = `SELECT id, user_id, name, industry, location, stage, amount, one_line_intro, view_count, favorite_count, created_at FROM projects WHERE status = 'approved'`
    const params = []

    if (industry) {
      const industries = industry.split(',')
      sql += ` AND industry IN (${industries.map(() => '?').join(',')})`
      params.push(...industries)
    }
    if (location) { sql += ` AND location = ?`; params.push(location) }
    if (stage) {
      const stages = stage.split(',')
      sql += ` AND stage IN (${stages.map(() => '?').join(',')})`
      params.push(...stages)
    }
    if (amount_min) { sql += ` AND amount >= ?`; params.push(Number(amount_min)) }
    if (amount_max) { sql += ` AND amount <= ?`; params.push(Number(amount_max)) }
    if (keyword) { sql += ` AND (name LIKE ? OR one_line_intro LIKE ?)`; params.push(`%${keyword}%`, `%${keyword}%`) }

    sql += ` ORDER BY ${sort === 'hot' ? 'favorite_count DESC' : 'created_at DESC'}`
    sql += ` LIMIT ? OFFSET ?`
    params.push(Number(limit), (Number(page) - 1) * Number(limit))

    const rows = db.prepare(sql).all(...params)

    // Count with same filters
    let countSql = `SELECT COUNT(*) as total FROM projects WHERE status = 'approved'`
    const countParams = []
    if (industry) {
      const industries = industry.split(',')
      countSql += ` AND industry IN (${industries.map(() => '?').join(',')})`
      countParams.push(...industries)
    }
    if (location) { countSql += ` AND location = ?`; countParams.push(location) }
    if (stage) {
      const stages = stage.split(',')
      countSql += ` AND stage IN (${stages.map(() => '?').join(',')})`
      countParams.push(...stages)
    }
    if (amount_min) { countSql += ` AND amount >= ?`; countParams.push(Number(amount_min)) }
    if (amount_max) { countSql += ` AND amount <= ?`; countParams.push(Number(amount_max)) }
    if (keyword) { countSql += ` AND (name LIKE ? OR one_line_intro LIKE ?)`; countParams.push(`%${keyword}%`, `%${keyword}%`) }
    const [{ total }] = countParams.length > 0
      ? db.prepare(countSql).all(...countParams)
      : db.prepare(countSql).all()

    res.json({ projects: rows, page: Number(page), total })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: '获取项目列表失败' })
  }
})

// GET /api/projects/mine - 我的项目
router.get('/mine', authenticate, async (req, res) => {
  try {
    const db = getDB()
    const rows = db.prepare(
      'SELECT id, name, industry, location, stage, status, view_count, favorite_count, comment_count, created_at FROM projects WHERE user_id = ? ORDER BY created_at DESC'
    ).all(req.user.id)
    res.json({ projects: rows })
  } catch (err) {
    res.status(500).json({ error: '获取我的项目失败' })
  }
})

// GET /api/projects/favorites - 我的收藏
router.get('/favorites', authenticate, async (req, res) => {
  try {
    const db = getDB()
    const rows = db.prepare(
      `SELECT p.id, p.name, p.industry, p.location, p.stage, p.one_line_intro, p.favorite_count
       FROM favorites f JOIN projects p ON f.project_id = p.id
       WHERE f.investor_id = ? ORDER BY f.created_at DESC`
    ).all(req.user.id)
    res.json({ favorites: rows })
  } catch (err) {
    res.status(500).json({ error: '获取收藏列表失败' })
  }
})

// GET /api/projects/:id
router.get('/:id', async (req, res) => {
  try {
    const db = getDB()
    const row = db.prepare('SELECT * FROM projects WHERE id = ?').get(Number(req.params.id))
    if (!row) return res.status(404).json({ error: '项目不存在' })
    res.json({ project: row })
  } catch (err) {
    res.status(500).json({ error: '获取项目详情失败' })
  }
})

// POST /api/projects
router.post('/', authenticate, async (req, res) => {
  try {
    const db = getDB()
    const { name, industry, location, stage, amount, one_line_intro,
      team_intro = '', product_intro = '', market_analysis = '',
      business_model = '', competition = '', funding_usage = '' } = req.body
    const result = db.prepare(
      `INSERT INTO projects (user_id, name, industry, location, stage, amount, one_line_intro, team_intro, product_intro, market_analysis, business_model, competition, funding_usage, status)
       VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,'pending')`
    ).run(req.user.id, name, industry, location, stage, amount, one_line_intro, team_intro, product_intro, market_analysis, business_model, competition, funding_usage)
    saveDB()
    res.status(201).json({ id: result.lastInsertRowid, message: '项目已提交，等待审核' })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: '创建项目失败' })
  }
})

// PUT /api/projects/:id
router.put('/:id', authenticate, async (req, res) => {
  try {
    const db = getDB()
    const row = db.prepare('SELECT * FROM projects WHERE id = ?').get(Number(req.params.id))
    if (!row) return res.status(404).json({ error: '项目不存在' })
    if (row.user_id !== req.user.id) return res.status(403).json({ error: '只能修改自己的项目' })

    const { name, industry, location, stage, amount, one_line_intro,
      team_intro = '', product_intro = '', market_analysis = '',
      business_model = '', competition = '', funding_usage = '' } = req.body
    db.prepare(
      `UPDATE projects SET name=?, industry=?, location=?, stage=?, amount=?, one_line_intro=?, team_intro=?, product_intro=?, market_analysis=?, business_model=?, competition=?, funding_usage=?, updated_at=datetime('now') WHERE id=?`
    ).run(name, industry, location, stage, amount, one_line_intro, team_intro, product_intro, market_analysis, business_model, competition, funding_usage, Number(req.params.id))
    saveDB()
    res.json({ message: '项目已更新' })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: '更新项目失败' })
  }
})

// POST /api/projects/:id/favorite
router.post('/:id/favorite', authenticate, async (req, res) => {
  try {
    const db = getDB()
    db.prepare('INSERT OR IGNORE INTO favorites (investor_id, project_id) VALUES (?, ?)').run(req.user.id, Number(req.params.id))
    db.prepare('UPDATE projects SET favorite_count = favorite_count + 1 WHERE id = ?').run(Number(req.params.id))
    saveDB()
    res.json({ message: '已收藏' })
  } catch (err) {
    res.status(500).json({ error: '收藏失败' })
  }
})

// POST /api/projects/:id/comments
router.post('/:id/comments', authenticate, async (req, res) => {
  try {
    const db = getDB()
    const { content, score } = req.body
    db.prepare('INSERT INTO comments (project_id, investor_id, content, score) VALUES (?,?,?,?)').run(Number(req.params.id), req.user.id, content, score)
    db.prepare('UPDATE projects SET comment_count = comment_count + 1 WHERE id = ?').run(Number(req.params.id))
    saveDB()
    res.status(201).json({ message: '评论已发表' })
  } catch (err) {
    res.status(500).json({ error: '评论失败' })
  }
})

// GET /api/projects/:id/comments
router.get('/:id/comments', async (req, res) => {
  try {
    const db = getDB()
    const rows = db.prepare(
      `SELECT c.id, c.content, c.score, c.created_at, u.name as investor_name, u.avatar as investor_avatar
       FROM comments c JOIN users u ON c.investor_id = u.id
       WHERE c.project_id = ? ORDER BY c.created_at DESC`
    ).all(Number(req.params.id))
    res.json({ comments: rows })
  } catch (err) {
    res.status(500).json({ error: '获取评论失败' })
  }
})

// POST /api/projects/:id/parse-bp - 触发BP解析
router.post('/:id/parse-bp', authenticate, async (req, res) => {
  try {
    // MVP阶段：简单的文本提取（实际需要调文档解析服务）
    const db = getDB()
    const row = db.prepare('SELECT bp_url FROM projects WHERE id = ?').get(Number(req.params.id))
    if (!row || !row.bp_url) return res.status(404).json({ error: '未找到BP文件' })

    // TODO: 实际对接PDF解析服务
    db.prepare(`UPDATE projects SET bp_parse_status = 'processing' WHERE id = ?`).run(Number(req.params.id))
    saveDB()

    res.json({ message: 'BP解析已触发', status: 'processing' })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'BP解析失败' })
  }
})

module.exports = router
