const router = require('express').Router()
const { pool } = require('../db')
const { authenticate } = require('../middleware/auth')

router.get('/', authenticate, async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM notifications WHERE user_id = $1 ORDER BY created_at DESC LIMIT 50',
      [req.user.id]
    )
    res.json({ notifications: result.rows })
  } catch (err) {
    res.status(500).json({ error: '获取消息失败' })
  }
})

module.exports = router
