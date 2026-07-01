// backend/models/QuestionModel.js
const pool = require('../config/db');

const QuestionModel = {
    create: async ({ statement, point, level, categoryId, teacherId, type }) => {
        const query = `
            INSERT INTO questions (statement, point, level, category_id, teacher_id, type, status)
            VALUES ($1, $2, $3, $4, $5, $6, 'ACTIVE')
            RETURNING *;
        `;
        const values = [statement, point, level || null, categoryId || null, teacherId, type || 'MULTIPLE_CHOICE'];
        const { rows } = await pool.query(query, values);
        return rows[0];
    },

    getByTeacher: async (teacherId) => {
        const query = `
            SELECT q.*, c.name AS category_name
            FROM questions q
            LEFT JOIN categories c ON c.id = q.category_id
            WHERE q.teacher_id = $1 AND q.status = 'ACTIVE'
            ORDER BY q.created_at DESC;
        `;
        const { rows } = await pool.query(query, [teacherId]);
        return rows;
    },

    getByIdForTeacher: async (questionId, teacherId) => {
        const query = `
            SELECT *
            FROM questions
            WHERE id = $1 AND teacher_id = $2 AND status = 'ACTIVE';
        `;
        const { rows } = await pool.query(query, [questionId, teacherId]);
        return rows[0];
    },

    linkToEvaluation: async ({ evaluationId, questionId, teacherId, displayOrder }) => {
        const query = `
            INSERT INTO evaluations_questions (evaluation_id, question_id, display_order, status)
            SELECT $1, $2, $3, 'ACTIVE'
            WHERE EXISTS (
                SELECT 1
                FROM evaluations
                WHERE id = $1 AND teacher_id = $4 AND status = 'ACTIVE'
            )
            AND EXISTS (
                SELECT 1
                FROM questions
                WHERE id = $2 AND teacher_id = $4 AND status = 'ACTIVE'
            )
            ON CONFLICT (evaluation_id, question_id)
            DO UPDATE SET
                display_order = EXCLUDED.display_order,
                status = 'ACTIVE',
                updated_at = NOW()
            RETURNING *;
        `;
        const values = [evaluationId, questionId, displayOrder || null, teacherId];
        const { rows } = await pool.query(query, values);
        return rows[0];
    },

    getByEvaluationForTeacher: async (evaluationId, teacherId) => {
        const query = `
            SELECT q.*, eq.display_order
            FROM evaluations_questions eq
            JOIN evaluations e ON e.id = eq.evaluation_id
            JOIN questions q ON q.id = eq.question_id
            WHERE eq.evaluation_id = $1
              AND e.teacher_id = $2
              AND e.status = 'ACTIVE'
              AND q.status = 'ACTIVE'
              AND eq.status = 'ACTIVE'
            ORDER BY eq.display_order NULLS LAST, eq.created_at ASC;
        `;
        const { rows } = await pool.query(query, [evaluationId, teacherId]);
        return rows;
    },

    getPublicByEvaluation: async (evaluationId) => {
        const query = `
            SELECT q.id, q.statement, q.point, q.level, q.type, eq.display_order
            FROM evaluations_questions eq
            JOIN questions q ON q.id = eq.question_id
            WHERE eq.evaluation_id = $1
              AND q.status = 'ACTIVE'
              AND eq.status = 'ACTIVE'
            ORDER BY eq.display_order NULLS LAST, eq.created_at ASC;
        `;
        const { rows } = await pool.query(query, [evaluationId]);
        return rows;
    }
};

module.exports = QuestionModel;
