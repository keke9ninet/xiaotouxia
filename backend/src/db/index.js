const { Pool } = require('pg')

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5432,
  database: process.env.DB_NAME || 'xiaotouxia',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || '',
})

pool.on('error', (err) => console.error('PostgreSQL 连接异常:', err))

module.exports = { pool }
