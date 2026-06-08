// middleware/upload.js
const multer = require("multer");
const path   = require("path");
const fs     = require("fs");

const uploadDir = process.env.UPLOAD_DIR || "uploads";
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename:    (req, file, cb) => {
    const ext  = path.extname(file.originalname);
    const name = `${Date.now()}-${Math.round(Math.random() * 1e6)}${ext}`;
    cb(null, name);
  },
});

const fileFilter = (req, file, cb) => {
  const allowed = /jpeg|jpg|png|gif|pdf|webp/;
  if (allowed.test(path.extname(file.originalname).toLowerCase()) && allowed.test(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error("Only images and PDFs are allowed"), false);
  }
};

exports.single  = (field) => multer({ storage, fileFilter, limits: { fileSize: 5 * 1024 * 1024 } }).single(field);
exports.multiple = (field, max = 5) => multer({ storage, fileFilter, limits: { fileSize: 5 * 1024 * 1024 } }).array(field, max);
