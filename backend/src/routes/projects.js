const router = require('express').Router()
const { pool } = require('../db')
const { authenticate } = require('../middleware/auth')

// GET /api/projects - 项目广场列表
router.get('/', async (req, res) => {
  try {
    const { industry, location, stage, amount_min, amount_max, keyword, sort = 'latest', page = 1, limit = 12 } = req.query

    let sql = `SELECT id, user_id, name, industry, location, stage, amount, one_line_intro, view_count, favorite_count, created_at FROM projects WHERE status = 'approved'`
    const params = []
    let idx = 1

    if (industry) {
      const industries = industry.split(',')
      sql += ` AND industry = ANY($${idx++})`
      params.push(industries)
    }
    if (location) { sql += ` AND location = $${idx++}`; params.push(location) }
    if (stage) {
      const stages = stage.split(',')
      sql += ` AND stage = ANY($${idx++})`
      params.push(stages)
    }
    if (amount_min) { sql += ` AND amount >= $${idx++}`; params.push(amount_min) }
    if (amount_max) { sql += ` AND amount <= $${idx++}`; params.push(amount_max) }
    if (keyword) { sql += ` AND (name ILIKE $${idx++} OR one_line_intro ILIKE $${idx++})`; params.push(`%${keyword}%`, `%${keyword}%`) }

    sql += ` ORDER BY ${sort === 'hot' ? 'favorite_count DESC' : 'created_at DESC'}`
    sql += ` LIMIT $${idx++} OFFSET $${idx++}`
    params.push(limit, (page - 1) * limit)

    const result = await pool.query(sql, params)
    res.json({ projects: result.rows, page: Number(page), total: result.rowCount })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: '获取项目列表失败' })
  }
})

// GET /api/projects/:id
router.get('/:id', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM projects WHERE id = $1', [req.params.id])
    if (!result.rows[0]) return res.status(404).json({ error: '项目不存在' })
    res.json({ project: result.rows[0] })
  } catch (err) {
    res.status(500).json({ error: '获取项目详情失败' })
  }
})

// POST /api/projects
router.post('/', authenticate, async (req, res) => {
  try {
    const { name, industry, location, stage, amount, one_line_intro, team_intro, product_intro, market_analysis, business_model, competition, funding_usage } = req.body
    const result = await pool.query(
      `INSERT INTO projects (user_id, name, industry, location, stage, amount, one_line_intro, team_intro, product_intro, market_analysis, business_model, competition, funding_usage, status)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,'pending') RETURNING id`,
      [req.user.id, name, industry, location, stage, amount, one_line_intro, team_intro, product_intro, market_analysis, business_model, competition, funding_usage]
    )
    res.status(201).json({ id: result.rows[0].id, message: '项目已提交，等待审核' })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: '创建项目失败' })
  }
})

// POST /api/projects/:id/favorite
router.post('/:id/favorite', authenticate, async (req, res) => {
  try {
    await pool.query('INSERT INTO favorites (investor_id, project_id) VALUES ($1, $2) ON CONFLICT DO NOTHING', [req.user.id, req.params.id])
    await pool.query('UPDATE projects SET favorite_count = favorite_count + 1 WHERE id = $1', [req.params.id])
    res.json({ message: '已收藏' })
  } catch (err) {
    res.status(500).json({ error: '收藏失败' })
  }
})

// POST /api/projects/:id/comments
router.post('/:id/comments', authenticate, async (req, res) => {
  try {
    const { content, score } = req.body
    await pool.query('INSERT INTO comments (project_id, investor_id, content, score) VALUES ($1,$2,$3,$4)', [req.params.id, req.user.id, content, score])
    res.status(201).json({ message: '评论已发表' })
  } catch (err) {
    res.status(500).json({ error: '评论失败' })
  }
})

module.exports = router
