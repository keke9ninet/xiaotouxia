const router = require('express').Router()
const { getDB, saveDB } = require('../db')
const { authenticate } = require('../middleware/auth')

router.get('/', authenticate, async (req, res) => {
  try {
    const db = getDB()
    const rows = db.prepare(
      'SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 50'
    ).all(req.user.id)
    const unread = db.prepare(
      'SELECT COUNT(*) as count FROM notifications WHERE user_id = ? AND read = 0'
    ).get(req.user.id)
    res.json({ notifications: rows, unread: unread ? unread.count : 0 })
  } catch (err) {
    res.status(500).json({ error: '获取消息失败' })
  }
})

router.put('/:id/read', authenticate, async (req, res) => {
  try {
    const db = getDB()
    db.prepare('UPDATE notifications SET read = 1 WHERE id = ? AND user_id = ?').run(Number(req.params.id), req.user.id)
    saveDB()
    res.json({ message: '已标记为已读' })
  } catch (err) {
    res.status(500).json({ error: '标记已读失败' })
  }
})

module.exports = router
