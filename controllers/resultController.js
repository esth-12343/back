// backend/controllers/resultController.js
const ResultModel = require('../models/ResultModel');

const resultController = {
    getResultByAttempt: async (req, res) => {
        try {
            const result = await ResultModel.getByAttemptForStudent(req.params.attemptId, req.user.id);
            if (!result) {
                return res.status(404).json({ error: req.t('result_not_found') });
            }
            return res.json({ data: result });
        } catch (error) {
            return res.status(500).json({ error: error.message });
        }
    }
};

module.exports = resultController;
