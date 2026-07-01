// backend/routes/attemptRoutes.js
const express = require('express');
const router = express.Router();
const attemptController = require('../controllers/attemptController');
const verifyToken = require('../middlewares/authMiddleware');
const { requireRole } = require('../middlewares/authMiddleware');

router.get('/', verifyToken, requireRole('STUDENT'), attemptController.getMyAttempts);
router.post('/', verifyToken, requireRole('STUDENT'), attemptController.createAttempt);
router.get('/:id', verifyToken, requireRole('STUDENT'), attemptController.getAttempt);
router.post('/:id/submit', verifyToken, requireRole('STUDENT'), attemptController.submitAttempt);
router.get('/:id/result', verifyToken, requireRole('STUDENT'), attemptController.getAttemptResult);

module.exports = router;
