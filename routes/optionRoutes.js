// backend/routes/optionRoutes.js
const express = require('express');
const router = express.Router();
const optionController = require('../controllers/optionController');
const verifyToken = require('../middlewares/authMiddleware');
const { requireRole } = require('../middlewares/authMiddleware');

router.put('/:id', verifyToken, requireRole('TEACHER'), optionController.updateOption);
router.delete('/:id', verifyToken, requireRole('TEACHER'), optionController.deleteOption);

module.exports = router;
