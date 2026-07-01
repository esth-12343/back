const AttemptModel = require('../models/AttemptModel');
const ResultModel = require('../models/ResultModel');
const asyncHandler = require('../utils/asyncHandler');

const attemptController = {
    createAttempt: asyncHandler(async (req, res) => {
        const evaluationId = req.body.evaluationId || req.body.evaluation_id;
        if (!evaluationId) {
            return res.status(400).json({ error: req.t('evaluation_id_required') });
        }

        const attempt = await AttemptModel.create({
            evaluationId,
            studentId: req.user.id,
            ipAddress: req.ip
        });

        if (!attempt) {
            return res.status(404).json({ error: req.t('evaluation_not_available') });
        }

        return res.status(201).json({ message: req.t('attempt_started'), data: attempt });
    }),

    getAttempt: asyncHandler(async (req, res) => {
        const payload = await AttemptModel.getPayloadForStudent(req.params.id, req.user.id);
        if (!payload) {
            return res.status(404).json({ error: req.t('attempt_not_found') });
        }
        return res.json({ success: true, data: payload });
    }),

    getMyAttempts: asyncHandler(async (req, res) => {
        const attempts = await AttemptModel.getByStudent(req.user.id);
        return res.json({ data: attempts });
    }),

    submitAttempt: asyncHandler(async (req, res) => {
        const submitted = await AttemptModel.submit({
            attemptId: req.params.id,
            studentId: req.user.id,
            answers: req.body.answers
        });

        return res.json({ message: req.t('attempt_submitted'), data: submitted });
    }),

    getAttemptResult: asyncHandler(async (req, res) => {
        const result = await ResultModel.getByAttemptForStudent(req.params.id, req.user.id);
        if (!result) {
            return res.status(404).json({ error: req.t('result_not_found') });
        }
        return res.json({ data: result });
    })
};

module.exports = attemptController;
