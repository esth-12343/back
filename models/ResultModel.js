// backend/models/ResultModel.js
const pool = require('../config/db');

const ResultModel = {
    getByAttemptForStudent: async (attemptId, studentId) => {
        const query = `
            SELECT r.*, a.evaluation_id, a.student_id, a.obtained_score, a.attempt_status
            FROM results r
            JOIN attempts a ON a.id = r.attempt_id
            WHERE r.attempt_id = $1
              AND a.student_id = $2
              AND r.status = 'ACTIVE'
              AND a.status = 'ACTIVE';
        `;
        const { rows } = await pool.query(query, [attemptId, studentId]);
        return rows[0];
    },

    getByEvaluationForTeacher: async (evaluationId, teacherId) => {
        const query = `
            SELECT
                r.*,
                a.evaluation_id,
                a.student_id,
                a.obtained_score,
                a.start_time,
                a.end_time,
                a.attempt_status,
                s.name AS student_name,
                s.email AS student_email,
                s.cui AS student_cui
            FROM results r
            JOIN attempts a ON a.id = r.attempt_id
            JOIN evaluations e ON e.id = a.evaluation_id
            JOIN students s ON s.id = a.student_id
            WHERE a.evaluation_id = $1
              AND e.teacher_id = $2
              AND r.status = 'ACTIVE'
              AND a.status = 'ACTIVE'
              AND e.status = 'ACTIVE'
            ORDER BY r.calculated_at DESC;
        `;
        const { rows } = await pool.query(query, [evaluationId, teacherId]);
        return rows;
    }
};

module.exports = ResultModel;
