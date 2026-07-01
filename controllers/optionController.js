// backend/controllers/optionController.js
const OptionModel = require('../models/OptionModel');

const optionController = {
    updateOption: async (req, res) => {
        try {
            const option = await OptionModel.update(req.params.id, req.user.id, req.body);
            if (!option) {
                return res.status(404).json({ error: req.t('option_not_found') });
            }
            return res.json({ message: req.t('option_updated'), data: option });
        } catch (error) {
            return res.status(500).json({ error: error.message });
        }
    },

    deleteOption: async (req, res) => {
        try {
            const option = await OptionModel.delete(req.params.id, req.user.id);
            if (!option) {
                return res.status(404).json({ error: req.t('option_not_found') });
            }
            return res.json({ message: req.t('option_deleted'), data: option });
        } catch (error) {
            return res.status(500).json({ error: error.message });
        }
    }
};

module.exports = optionController;
