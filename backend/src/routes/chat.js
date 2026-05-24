const router = require('express').Router()

// POST /api/chat - 对接 OpenClaw Gateway，转发用户消息给 AI
router.post('/', async (req, res) => {
  try {
    const { message, sessionId, role, channel } = req.body

    // TODO: 转发到 OpenClaw Gateway，由 Gateway 路由到对应 Skill
    // const result = await fetch('http://localhost:18789/api/chat', {
    //   method: 'POST',
    //   headers: { 'Content-Type': 'application/json' },
    //   body: JSON.stringify({ message, userId: sessionId, role, channel })
    // })

    // 临时 mock 响应
    res.json({
      reply: {
        type: 'text',
        content: `小投虾收到您的消息："${message}"。AI 网关正在接入中，敬请期待。`,
      },
    })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'AI 服务异常' })
  }
})

module.exports = router
