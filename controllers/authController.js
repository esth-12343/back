// backend/controllers/authController.js
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const TeacherModel = require('../models/TeacherModel');
const StudentModel = require('../models/studentModel');

const signToken = (user, role) => {
    return jwt.sign(
        { id: user.id, role },
        process.env.JWT_SECRET,
        { expiresIn: '8h' }
    );
};

const hashPassword = async (password) => {
    const salt = await bcrypt.genSalt(10);
    return bcrypt.hash(password, salt);
};

const registerTeacher = async (req, res) => {
    try {
        const { name, names, email, password } = req.body;

        if (!(name || names) || !email || !password) {
            return res.status(400).json({ error: req.t('name_email_password_required') });
        }

        const password_hash = await hashPassword(password);
        const teacher = await TeacherModel.create({
            ...req.body,
            names: names || name,
            password_hash
        });

        return res.status(201).json({
            message: req.t('teacher_registered'),
            user: teacher
        });
    } catch (error) {
        if (error.code === '23505') {
            return res.status(400).json({ error: req.t('already_registered') });
        }
        return res.status(500).json({ error: error.message });
    }
};

const loginTeacher = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ error: req.t('email_password_required') });
        }

        const teacher = await TeacherModel.findByEmail(email);
        if (!teacher || !teacher.password_hash) {
            return res.status(401).json({ error: req.t('invalid_credentials') });
        }

        const validPassword = await bcrypt.compare(password, teacher.password_hash);
        if (!validPassword) {
            return res.status(401).json({ error: req.t('invalid_credentials') });
        }

        return res.json({
            message: req.t('welcome_teacher'),
            token: signToken(teacher, 'TEACHER'),
            user: {
                id: teacher.id,
                role: 'TEACHER',
                names: teacher.names,
                email: teacher.email
            }
        });
    } catch (error) {
        return res.status(500).json({ error: error.message });
    }
};

const registerStudent = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({ error: req.t('name_email_password_required') });
        }

        const password_hash = await hashPassword(password);
        const student = await StudentModel.create({
            ...req.body,
            name,
            password_hash
        });

        return res.status(201).json({
            message: req.t('student_registered'),
            user: student
        });
    } catch (error) {
        if (error.code === '23505') {
            return res.status(400).json({ error: req.t('cui_or_email_exists') });
        }
        return res.status(500).json({ error: error.message });
    }
};

const loginStudent = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ error: req.t('email_password_required') });
        }

        const student = await StudentModel.findByEmail(email);
        if (!student || !student.password_hash) {
            return res.status(401).json({ error: req.t('invalid_credentials') });
        }

        const validPassword = await bcrypt.compare(password, student.password_hash);
        if (!validPassword) {
            return res.status(401).json({ error: req.t('invalid_credentials') });
        }

        return res.json({
            message: req.t('welcome_student'),
            token: signToken(student, 'STUDENT'),
            user: {
                id: student.id,
                role: 'STUDENT',
                name: student.name,
                email: student.email,
                cui: student.cui
            }
        });
    } catch (error) {
        return res.status(500).json({ error: error.message });
    }
};

module.exports = {
    registerTeacher,
    loginTeacher,
    registerStudent,
    loginStudent
};
