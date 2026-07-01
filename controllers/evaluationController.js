// backend/controllers/evaluationController.js
const EvaluationModel = require('../models/EvaluationModel');
const QuestionModel = require('../models/QuestionModel');
const ResultModel = require('../models/ResultModel');

const evaluationController = {
    createEvaluation: async (req, res) => {
        try {
            if (!req.body.title) {
                return res.status(400).json({ error: req.t('title_required') });
            }

            const evaluation = await EvaluationModel.create({
                ...req.body,
                teacherId: req.user.id
            });

            return res.status(201).json({
                message: req.t('evaluation_created'),
                data: evaluation
            });
        } catch (error) {
            return res.status(500).json({ error: error.message });
        }
    },

    getEvaluations: async (req, res) => {
        try {
            const evaluations = await EvaluationModel.getAll();
            return res.json({ data: evaluations });
        } catch (error) {
            return res.status(500).json({ error: error.message });
        }
    },

    getAvailableEvaluations: async (req, res) => {
        try {
            const evaluations = await EvaluationModel.getAvailable();
            return res.json({ data: evaluations });
        } catch (error) {
            return res.status(500).json({ error: error.message });
        }
    },

    getMyEvaluations: async (req, res) => {
        try {
            const evaluations = await EvaluationModel.getByTeacher(req.user.id);
            return res.json({ data: evaluations });
        } catch (error) {
            return res.status(500).json({ error: error.message });
        }
    },

    updateEvaluation: async (req, res) => {
        try {
            const evaluation = await EvaluationModel.update(req.params.id, req.user.id, req.body);
            if (!evaluation) {
                return res.status(404).json({ error: req.t('evaluation_not_found') });
            }
            return res.json({ message: req.t('evaluation_updated'), data: evaluation });
        } catch (error) {
            return res.status(500).json({ error: error.message });
        }
    },

    deleteEvaluation: async (req, res) => {
        try {
            const evaluation = await EvaluationModel.delete(req.params.id, req.user.id);
            if (!evaluation) {
                return res.status(404).json({ error: req.t('evaluation_not_found') });
            }
            return res.json({ message: req.t('evaluation_deleted'), data: evaluation });
        } catch (error) {
            return res.status(500).json({ error: error.message });
        }
    },

    publishEvaluation: async (req, res) => {
        try {
            const evaluation = await EvaluationModel.publish(req.params.id, req.user.id);
            if (!evaluation) {
                return res.status(404).json({ error: req.t('evaluation_not_found') });
            }
            return res.json({ message: req.t('evaluation_published'), data: evaluation });
        } catch (error) {
            return res.status(500).json({ error: error.message });
        }
    },

    addQuestionToEvaluation: async (req, res) => {
        try {
            const { questionId, question_id, displayOrder, display_order } = req.body;
            const link = await QuestionModel.linkToEvaluation({
                evaluationId: req.params.evaluationId,
                questionId: questionId || question_id,
                displayOrder: displayOrder ?? display_order,
                teacherId: req.user.id
            });

            if (!link) {
                return res.status(404).json({ error: req.t('question_or_evaluation_not_found') });
            }

            return res.status(201).json({ message: req.t('question_linked'), data: link });
        } catch (error) {
            return res.status(500).json({ error: error.message });
        }
    },

    getQuestionsByEvaluation: async (req, res) => {
        try {
            const questions = await QuestionModel.getByEvaluationForTeacher(
                req.params.evaluationId,
                req.user.id
            );
            return res.json({ data: questions });
        } catch (error) {
            return res.status(500).json({ error: error.message });
        }
    },

    getResultsByEvaluation: async (req, res) => {
        try {
            const results = await ResultModel.getByEvaluationForTeacher(req.params.id, req.user.id);
            return res.json({ data: results });
        } catch (error) {
            return res.status(500).json({ error: error.message });
        }
    }
};

module.exports = evaluationController;
