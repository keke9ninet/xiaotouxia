const router = require('express').Router()
const jwt = require('jsonwebtoken')
const { getDB, saveDB } = require('../db')

const JWT_SECRET = process.env.JWT_SECRET || 'xiaotouxia-dev-secret'

// POST /api/auth/register
router.post('/register', async (req, res) => {
  try {
    const db = getDB()
    const { username, password, role, name } = req.body
    if (!username || !password) return res.status(400).json({ error: '用户名和密码不能为空' })
    if (!['investor', 'project'].includes(role)) return res.status(400).json({ error: '角色必须是 investor 或 project' })

    // Check existing
    const exist = db.prepare('SELECT id FROM users WHERE open_id = ?').get(username)
    if (exist) return res.status(409).json({ error: '用户名已存在' })

    // Simple hash (MVP only — use bcrypt in production)
    const crypto = require('crypto')
    const hash = crypto.createHash('sha256').update(password).digest('hex')

    const result = db.prepare(
      'INSERT INTO users (open_id, password_hash, role, name) VALUES (?, ?, ?, ?)'
    ).run(username, hash, role, name || username)
    saveDB()

    const token = jwt.sign({ id: result.lastInsertRowid, role, name: name || username }, JWT_SECRET, { expiresIn: '7d' })
    res.status(201).json({ token, user: { id: result.lastInsertRowid, role, name: name || username } })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: '注册失败' })
  }
})

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const db = getDB()
    const { username, password } = req.body
    if (!username || !password) return res.status(400).json({ error: '用户名和密码不能为空' })

    const crypto = require('crypto')
    const hash = crypto.createHash('sha256').update(password).digest('hex')

    const user = db.prepare('SELECT id, role, name, open_id FROM users WHERE open_id = ? AND password_hash = ?').get(username, hash)
    if (!user) return res.status(401).json({ error: '用户名或密码错误' })

    const token = jwt.sign({ id: user.id, role: user.role, name: user.name }, JWT_SECRET, { expiresIn: '7d' })
    res.json({ token, user: { id: user.id, role: user.role, name: user.name } })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: '登录失败' })
  }
})

// PUT /api/auth/role
router.put('/role', async (req, res) => {
  try {
    const db = getDB()
    const { userId, role } = req.body
    if (!['investor', 'project'].includes(role)) return res.status(400).json({ error: '无效的角色' })

    db.prepare('UPDATE users SET role = ? WHERE id = ?').run(role, userId)
    saveDB()
    res.json({ message: '角色已更新' })
  } catch (err) {
    res.status(500).json({ error: '更新角色失败' })
  }
})

module.exports = router
