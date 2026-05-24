const router = require('express').Router()
const multer = require('multer')
const path = require('path')

const upload = multer({
  storage: multer.diskStorage({
    destination: 'uploads/',
    filename: (_, file, cb) => cb(null, Date.now() + '-' + encodeURIComponent(file.originalname)),
  }),
  limits: { fileSize: 20 * 1024 * 1024 }, // 20MB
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
    // TODO: 上传到腾讯云 COS
    const fileUrl = `/uploads/${req.file.filename}`
    res.json({ fileUrl, fileName: req.file.originalname, size: req.file.size })
  } catch (err) {
    res.status(500).json({ error: '文件上传失败' })
  }
})

module.exports = router
