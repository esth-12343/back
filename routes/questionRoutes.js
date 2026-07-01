// backend/routes/questionRoutes.js
const express = require('express');
const router = express.Router();
const questionController = require('../controllers/questionController');
const verifyToken = require('../middlewares/authMiddleware');
const { requireRole } = require('../middlewares/authMiddleware');

router.post(
    '/',
    verifyToken,
    requireRole('TEACHER'),
    questionController.createQuestion
);

router.get(
    '/',
    verifyToken,
    requireRole('TEACHER'),
    questionController.getMyQuestions
);

router.get(
    '/evaluation/:evaluationId',
    verifyToken,
    requireRole('TEACHER'),
    questionController.getQuestionsByEvaluation
);

router.post(
    '/:questionId/options',
    verifyToken,
    requireRole('TEACHER'),
    questionController.createOptionForQuestion
);

router.get(
    '/:questionId/options',
    verifyToken,
    requireRole('TEACHER'),
    questionController.getOptionsByQuestion
);

module.exports = router;
