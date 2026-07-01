// backend/routes/evaluationRoutes.js
const express = require('express');
const router = express.Router();
const evaluationController = require('../controllers/evaluationController');
const verifyToken = require('../middlewares/authMiddleware');
const { requireRole } = require('../middlewares/authMiddleware');

router.get(
    '/available',
    verifyToken,
    requireRole('STUDENT'),
    evaluationController.getAvailableEvaluations
);

router.get(
    '/my-evaluations',
    verifyToken,
    requireRole('TEACHER'),
    evaluationController.getMyEvaluations
);

router.post(
    '/',
    verifyToken,
    requireRole('TEACHER'),
    evaluationController.createEvaluation
);

router.get(
    '/',
    verifyToken,
    requireRole('TEACHER'),
    evaluationController.getEvaluations
);

router.patch(
    '/:id/publish',
    verifyToken,
    requireRole('TEACHER'),
    evaluationController.publishEvaluation
);

router.get(
    '/:id/results',
    verifyToken,
    requireRole('TEACHER'),
    evaluationController.getResultsByEvaluation
);

router.post(
    '/:evaluationId/questions',
    verifyToken,
    requireRole('TEACHER'),
    evaluationController.addQuestionToEvaluation
);

router.get(
    '/:evaluationId/questions',
    verifyToken,
    requireRole('TEACHER'),
    evaluationController.getQuestionsByEvaluation
);

router.put(
    '/:id',
    verifyToken,
    requireRole('TEACHER'),
    evaluationController.updateEvaluation
);

router.delete(
    '/:id',
    verifyToken,
    requireRole('TEACHER'),
    evaluationController.deleteEvaluation
);

module.exports = router;
