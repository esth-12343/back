// backend/routes/authRoutes.js
const express = require('express');
const router = express.Router();
const {
    registerTeacher,
    loginTeacher,
    registerStudent,
    loginStudent
} = require('../controllers/authController');

router.post('/register/teacher', registerTeacher);
router.post('/login/teacher', loginTeacher);
router.post('/register/student', registerStudent);
router.post('/login/student', loginStudent);

module.exports = router;
