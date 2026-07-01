// backend/controllers/courseController.js
const CourseModel = require('../models/CourseModel');

const courseController = {
    createCourse: async (req, res) => {
        try {
            if (!req.body.name) {
                return res.status(400).json({ error: req.t('course_name_required') });
            }

            const course = await CourseModel.create(req.body);
            return res.status(201).json({ message: req.t('course_created'), data: course });
        } catch (error) {
            if (error.code === '23505') {
                return res.status(400).json({ error: req.t('course_code_exists') });
            }
            return res.status(500).json({ error: error.message });
        }
    },

    getAllCourses: async (req, res) => {
        try {
            const courses = await CourseModel.getAll();
            return res.json({ data: courses });
        } catch (error) {
            return res.status(500).json({ error: error.message });
        }
    },

    getCourseById: async (req, res) => {
        try {
            const course = await CourseModel.getById(req.params.id);
            if (!course) {
                return res.status(404).json({ error: req.t('course_not_found') });
            }
            return res.json({ data: course });
        } catch (error) {
            return res.status(500).json({ error: error.message });
        }
    },

    updateCourse: async (req, res) => {
        try {
            const course = await CourseModel.update(req.params.id, req.body);
            if (!course) {
                return res.status(404).json({ error: req.t('course_not_found') });
            }
            return res.json({ message: req.t('course_updated'), data: course });
        } catch (error) {
            if (error.code === '23505') {
                return res.status(400).json({ error: req.t('course_code_exists') });
            }
            return res.status(500).json({ error: error.message });
        }
    },

    deleteCourse: async (req, res) => {
        try {
            const course = await CourseModel.delete(req.params.id);
            if (!course) {
                return res.status(404).json({ error: req.t('course_not_found') });
            }
            return res.json({ message: req.t('course_deleted'), data: course });
        } catch (error) {
            return res.status(500).json({ error: error.message });
        }
    }
};

module.exports = courseController;
