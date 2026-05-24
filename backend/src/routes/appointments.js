const router = require('express').Router()
const { getDB, saveDB } = require('../db')
const { authenticate } = require('../middleware/auth')

// POST /api/appointments
router.post('/', authenticate, async (req, res) => {
  try {
    const db = getDB()
    const { project_id, proposed_time, investor_note } = req.body
    const result = db.prepare(
      'INSERT INTO appointments (project_id, investor_id, proposed_time, investor_note, status) VALUES (?,?,?,?,?)'
    ).run(Number(project_id), req.user.id, proposed_time, investor_note, 'pending')
    saveDB()
    res.status(201).json({ id: result.lastInsertRowid, message: '预约已创建' })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: '创建预约失败' })
  }
})

// GET /api/appointments
router.get('/', authenticate, async (req, res) => {
  try {
    const db = getDB()
    let rows
    if (req.user.role === 'investor') {
      rows = db.prepare('SELECT * FROM appointments WHERE investor_id = ? ORDER BY created_at DESC').all(req.user.id)
    } else {
      rows = db.prepare(
        `SELECT a.* FROM appointments a JOIN projects p ON a.project_id = p.id WHERE p.user_id = ? ORDER BY a.created_at DESC`
      ).all(req.user.id)
    }
    res.json({ appointments: rows })
  } catch (err) {
    res.status(500).json({ error: '获取预约失败' })
  }
})

// PUT /api/appointments/:id
router.put('/:id', authenticate, async (req, res) => {
  try {
    const db = getDB()
    const { status, meeting_link, project_note } = req.body
    db.prepare('UPDATE appointments SET status=?, meeting_link=?, project_note=? WHERE id=?')
      .run(status, meeting_link, project_note, Number(req.params.id))
    saveDB()
    res.json({ message: '预约已更新' })
  } catch (err) {
    res.status(500).json({ error: '更新预约失败' })
  }
})

module.exports = router
