// backend/routes/studentRoutes.js
const express = require('express');
const router = express.Router();
const studentController = require('../controllers/studentController');
const verifyToken = require('../middlewares/authMiddleware');
const { requireRole } = require('../middlewares/authMiddleware');

router.post('/', verifyToken, requireRole('TEACHER'), studentController.createStudent);
router.get('/', verifyToken, requireRole('TEACHER'), studentController.getStudents);
router.get('/:id', verifyToken, requireRole('TEACHER'), studentController.getStudentById);
router.put('/:id', verifyToken, requireRole('TEACHER'), studentController.updateStudent);
router.delete('/:id', verifyToken, requireRole('TEACHER'), studentController.deleteStudent);

module.exports = router;
