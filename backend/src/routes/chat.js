const router = require('express').Router()
const jwt = require('jsonwebtoken')
const { getDB } = require('../db')
const { authenticate } = require('../middleware/auth')

const JWT_SECRET = process.env.JWT_SECRET || 'xiaotouxia-dev-secret'
const MAX_HISTORY = 10 // 保留最近 10 轮对话

// 软鉴权：有 token 就解析，没有也不报错
function softAuth(req) {
  const token = req.headers.authorization?.replace('Bearer ', '')
  if (!token) return null
  try { return jwt.verify(token, JWT_SECRET) } catch { return null }
}

function buildProjectList(db) {
  const rows = db.prepare(
    `SELECT id, name, industry, stage, location, amount, one_line_intro
     FROM projects WHERE status = 'approved' ORDER BY favorite_count DESC`
  ).all()
  return rows.map(p =>
    `[${p.id}] ${p.name} | ${p.industry} | ${p.stage} | ${p.location} | ${p.amount}万 | ${p.one_line_intro}`
  ).join('\n')
}

function buildSystemPrompt(user, db) {
  let prompt = '你是小投虾平台AI助手，帮助投资人和创业者高效对接。回答简洁专业，200字以内。'
  prompt += '\n\n【重要规则】你只能推荐以下项目库中存在的项目，绝对不能编造、猜测或提及不在列表中的项目名称。如果用户询问的项目不在库中，直接告知未找到。'
  prompt += '\n\n【平台项目库】\n' + buildProjectList(db)
  if (user) {
    const roleLabel = user.role === 'investor' ? '投资人' : '创业者'
    prompt += `\n\n当前对话用户：${user.name}（${roleLabel}${user.company ? '，' + user.company : ''}）。请根据用户身份提供个性化建议，已介绍过的信息不要再询问。`
  }
  return prompt
}

// POST /api/chat
router.post('/', async (req, res) => {
  try {
    const { message, sessionId, role } = req.body
    const apiKey = process.env.DEEPSEEK_API_KEY
    const user = softAuth(req)
    const db = getDB()

    if (!apiKey) {
      return res.json({
        reply: { type: 'text', content: 'AI 功能需要配置 DEEPSEEK_API_KEY 才能使用。' },
      })
    }

    // 构建消息列表：system + 历史 + 当前消息
    const messages = [{ role: 'system', content: buildSystemPrompt(user, db) }]

    // 加载历史对话
    if (sessionId) {
      const session = db.prepare('SELECT session_state FROM chat_sessions WHERE id = ?').get(sessionId)
      if (session?.session_state) {
        try {
          const history = JSON.parse(session.session_state)
          messages.push(...history)
        } catch {}
      }
    }

    messages.push({ role: 'user', content: message })

    const response = await fetch('https://api.deepseek.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'deepseek-chat',
        messages,
        temperature: 0.7,
        max_tokens: 1024,
      }),
    })

    if (!response.ok) {
      const err = await response.text()
      console.error('DeepSeek API error:', response.status, err)
      return res.status(502).json({ error: 'AI 服务暂时不可用' })
    }

    const data = await response.json()
    const reply = data.choices?.[0]?.message?.content || '抱歉，我暂时无法回答。'

    // 保存历史（仅登录用户）
    let newSessionId = sessionId
    if (user?.id) {
      const historyMessages = [
        ...messages.slice(1), // 去掉 system prompt
        { role: 'assistant', content: reply },
      ].slice(-MAX_HISTORY * 2) // 保留最近 N 轮

      if (sessionId) {
        db.prepare(
          `UPDATE chat_sessions SET session_state = ?, last_message_at = datetime('now') WHERE id = ? AND user_id = ?`
        ).run(JSON.stringify(historyMessages), sessionId, user.id)
      } else {
        const result = db.prepare(
          `INSERT INTO chat_sessions (user_id, channel, session_state) VALUES (?, 'web', ?)`
        ).run(user.id, JSON.stringify(historyMessages))
        newSessionId = result.lastInsertRowid
      }
    }

    res.json({
      reply: { type: 'text', content: reply },
      sessionId: newSessionId,
    })
  } catch (err) {
    console.error('Chat error:', err)
    res.status(500).json({ error: 'AI 服务异常' })
  }
})

module.exports = router
