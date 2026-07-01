// backend/routes/resultRoutes.js
const express = require('express');
const router = express.Router();
const resultController = require('../controllers/resultController');
const verifyToken = require('../middlewares/authMiddleware');
const { requireRole } = require('../middlewares/authMiddleware');

router.get('/attempt/:attemptId', verifyToken, requireRole('STUDENT'), resultController.getResultByAttempt);

module.exports = router;
