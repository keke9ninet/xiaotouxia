const jwt = require('jsonwebtoken')

function authenticate(req, res, next) {
  const token = req.headers.authorization?.replace('Bearer ', '')
  if (!token) return res.status(401).json({ error: '未登录' })

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'xiaotouxia-dev-secret')
    req.user = decoded
    next()
  } catch {
    res.status(401).json({ error: '登录已过期，请重新登录' })
  }
}

function requireRole(...roles) {
  return (req, res, next) => {
    if (!roles.includes(req.user?.role)) {
      return res.status(403).json({ error: '无权限' })
    }
    next()
  }
}

module.exports = { authenticate, requireRole }
