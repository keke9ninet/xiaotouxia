const { createClient } = require('redis')

const redis = createClient({
  url: process.env.REDIS_URL || 'redis://localhost:6379',
})

redis.on('error', (err) => console.error('Redis 连接异常:', err))

async function connectRedis() {
  await redis.connect()
  console.log('Redis 已连接')
}

module.exports = { redis, connectRedis }
