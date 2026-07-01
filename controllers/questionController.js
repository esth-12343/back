// backend/controllers/questionController.js
const QuestionModel = require('../models/QuestionModel');
const OptionModel = require('../models/OptionModel');

const questionController = {
    createQuestion: async (req, res) => {
        try {
            const { statement, point, level, categoryId, category_id, type } = req.body;

            if (!statement || point === undefined) {
                return res.status(400).json({ error: req.t('statement_and_point_required') });
            }

            const question = await QuestionModel.create({
                statement,
                point,
                level,
                categoryId: categoryId || category_id,
                teacherId: req.user.id,
                type: type || 'MULTIPLE_CHOICE'
            });

            return res.status(201).json({ message: req.t('question_created'), data: question });
        } catch (error) {
            return res.status(500).json({ error: error.message });
        }
    },

    getMyQuestions: async (req, res) => {
        try {
            const questions = await QuestionModel.getByTeacher(req.user.id);
            return res.json({ data: questions });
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

    createOptionForQuestion: async (req, res) => {
        try {
            const { text, isCorrect, is_correct, displayOrder, display_order } = req.body;

            if (!text) {
                return res.status(400).json({ error: req.t('option_text_required') });
            }

            const option = await OptionModel.create({
                questionId: req.params.questionId,
                teacherId: req.user.id,
                text,
                isCorrect: isCorrect ?? is_correct,
                displayOrder: displayOrder ?? display_order
            });

            if (!option) {
                return res.status(404).json({ error: req.t('question_not_found') });
            }

            return res.status(201).json({ message: req.t('option_created'), data: option });
        } catch (error) {
            return res.status(500).json({ error: error.message });
        }
    },

    getOptionsByQuestion: async (req, res) => {
        try {
            const options = await OptionModel.getByQuestionForTeacher(req.params.questionId, req.user.id);
            return res.json({ data: options });
        } catch (error) {
            return res.status(500).json({ error: error.message });
        }
    }
};

module.exports = questionController;
