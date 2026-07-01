// backend/routes/courseRoutes.js
const express = require('express');
const router = express.Router();
const courseController = require('../controllers/courseController');
const verifyToken = require('../middlewares/authMiddleware');
const { requireRole } = require('../middlewares/authMiddleware');

router.post('/', verifyToken, requireRole('TEACHER'), courseController.createCourse);
router.get('/', verifyToken, requireRole('TEACHER'), courseController.getAllCourses);
router.get('/:id', verifyToken, requireRole('TEACHER'), courseController.getCourseById);
router.put('/:id', verifyToken, requireRole('TEACHER'), courseController.updateCourse);
router.delete('/:id', verifyToken, requireRole('TEACHER'), courseController.deleteCourse);

module.exports = router;
