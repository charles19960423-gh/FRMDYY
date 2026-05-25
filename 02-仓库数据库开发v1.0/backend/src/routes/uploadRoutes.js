const express = require('express');
const router = express.Router();
const uploadMiddleware = require('../middleware/upload');
const { success, error } = require('../utils/response');

router.post('/image', uploadMiddleware.single('file'), (req, res) => {
  if (!req.file) {
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    return res.json(error('请选择要上传的图片', 400));
  }
  const url = `/uploads/${req.file.filename}`;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.json(success({
    url: url,
    filename: req.file.filename,
    size: req.file.size
  }, '上传成功'));
}, (err, req, res, next) => {
  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.json(error('文件大小超过限制', 400));
  }
  res.json(error(err.message || '上传失败', 500));
});

module.exports = router;