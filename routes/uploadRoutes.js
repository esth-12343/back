const express = require('express');
const router = express.Router();
const multer = require('multer');
const { verifyToken, requireRole } = require('../middlewares/authMiddleware');
const uploadController = require('../controllers/uploadController');

const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

const storage = multer.memoryStorage();
const upload = multer({
    storage,
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter: (_req, file, cb) => {
        if (ALLOWED_MIME_TYPES.includes(file.mimetype)) {
            cb(null, true);
        } else {
            cb(new Error('Formato de archivo no permitido. Solo JPEG, PNG, WebP y GIF.'));
        }
    }
});

router.post('/', verifyToken, requireRole('TEACHER', 'STUDENT'), upload.single('image'), uploadController.uploadImage);

module.exports = router;