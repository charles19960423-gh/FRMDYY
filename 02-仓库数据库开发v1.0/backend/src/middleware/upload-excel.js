const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { uploadDir, excelFileTypes, maxFileSize } = require('../config/upload');

if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

const fileFilter = (req, file, cb) => {
  if (excelFileTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('不支持的文件类型，请上传Excel文件'), false);
  }
};

const uploadExcelMiddleware = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: { fileSize: maxFileSize }
});

module.exports = uploadExcelMiddleware;
