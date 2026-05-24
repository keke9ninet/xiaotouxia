const router = require('express').Router()
const multer = require('multer')
const path = require('path')
const fs = require('fs')

const uploadDir = path.join(__dirname, '..', '..', 'uploads')
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true })

const upload = multer({
  storage: multer.diskStorage({
    destination: uploadDir,
    filename: (_, file, cb) => {
      const safeName = Date.now() + '-' + encodeURIComponent(file.originalname)
      cb(null, safeName)
    },
  }),
  limits: { fileSize: 50 * 1024 * 1024 }, // 50MB
  fileFilter: (_, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase()
    if (['.pdf', '.ppt', '.pptx', '.doc', '.docx'].includes(ext)) cb(null, true)
    else cb(new Error('仅支持 PDF/PPT/Word 文件'))
  },
})

// POST /api/upload/bp
router.post('/bp', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: '请选择文件' })
    // MVP: local file storage (COS later)
    const fileUrl = `http://localhost:3000/uploads/${req.file.filename}`
    res.json({ fileUrl, fileName: req.file.originalname, size: req.file.size })
  } catch (err) {
    res.status(500).json({ error: '文件上传失败' })
  }
})

// Serve uploaded files
const express = require('express')
router.use(express.static(uploadDir))

module.exports = router
