const router = require('express').Router()
const { pool } = require('../db')
const { authenticate } = require('../middleware/auth')

router.post('/', authenticate, async (req, res) => {
  try {
    const { projectId, proposedTime, note } = req.body
    const result = await pool.query(
      'INSERT INTO appointments (project_id, investor_id, proposed_time, investor_note, status) VALUES ($1,$2,$3,$4,$5) RETURNING id',
      [projectId, req.user.id, proposedTime, note, 'pending']
    )
    res.status(201).json({ id: result.rows[0].id, message: '预约已发起' })
  } catch (err) {
    res.status(500).json({ error: '预约失败' })
  }
})

router.put('/:id', authenticate, async (req, res) => {
  try {
    const { status, meetingLink } = req.body
    await pool.query('UPDATE appointments SET status=$1, meeting_link=$2 WHERE id=$3', [status, meetingLink, req.params.id])
    res.json({ message: '预约已更新' })
  } catch (err) {
    res.status(500).json({ error: '更新预约失败' })
  }
})

module.exports = router
