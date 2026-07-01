// backend/controllers/studentController.js
const bcrypt = require('bcrypt');
const StudentModel = require('../models/studentModel');

const hashPasswordIfPresent = async (body) => {
    if (!body.password) {
        return body;
    }

    const salt = await bcrypt.genSalt(10);
    const password_hash = await bcrypt.hash(body.password, salt);
    const { password, ...rest } = body;
    return { ...rest, password_hash };
};

const studentController = {
    getStudents: async (req, res) => {
        try {
            const students = await StudentModel.getAll();
            return res.json({ data: students });
        } catch (error) {
            return res.status(500).json({ error: error.message });
        }
    },

    getStudentById: async (req, res) => {
        try {
            const student = await StudentModel.getById(req.params.id);
            if (!student) {
                return res.status(404).json({ error: req.t('student_not_found') });
            }
            return res.json({ data: student });
        } catch (error) {
            return res.status(500).json({ error: error.message });
        }
    },

    createStudent: async (req, res) => {
        try {
            const { name, email } = req.body;
            if (!name || !email) {
                return res.status(400).json({ error: req.t('student_name_email_required') });
            }

            const studentData = await hashPasswordIfPresent(req.body);
            const student = await StudentModel.create(studentData);
            return res.status(201).json({ message: req.t('student_created'), data: student });
        } catch (error) {
            if (error.code === '23505') {
                return res.status(400).json({ error: req.t('cui_or_email_exists') });
            }
            return res.status(500).json({ error: error.message });
        }
    },

    updateStudent: async (req, res) => {
        try {
            const studentData = await hashPasswordIfPresent(req.body);
            const student = await StudentModel.update(req.params.id, studentData);
            if (!student) {
                return res.status(404).json({ error: req.t('student_not_found') });
            }
            return res.json({ message: req.t('student_updated'), data: student });
        } catch (error) {
            if (error.code === '23505') {
                return res.status(400).json({ error: req.t('cui_or_email_exists') });
            }
            return res.status(500).json({ error: error.message });
        }
    },

    deleteStudent: async (req, res) => {
        try {
            const student = await StudentModel.delete(req.params.id);
            if (!student) {
                return res.status(404).json({ error: req.t('student_not_found') });
            }
            return res.json({ message: req.t('student_deleted'), data: student });
        } catch (error) {
            return res.status(500).json({ error: error.message });
        }
    }
};

module.exports = studentController;
