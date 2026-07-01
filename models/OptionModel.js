// backend/models/OptionModel.js
const pool = require('../config/db');

const OptionModel = {
    create: async ({ questionId, teacherId, text, isCorrect, displayOrder }) => {
        const query = `
            INSERT INTO options (question_id, text, is_correct, display_order, status)
            SELECT $1, $2, $3, $4, 'ACTIVE'
            WHERE EXISTS (
                SELECT 1
                FROM questions
                WHERE id = $1 AND teacher_id = $5 AND status = 'ACTIVE'
            )
            RETURNING *;
        `;
        const values = [questionId, text, isCorrect || false, displayOrder || null, teacherId];
        const { rows } = await pool.query(query, values);
        return rows[0];
    },

    getByQuestionForTeacher: async (questionId, teacherId) => {
        const query = `
            SELECT o.*
            FROM options o
            JOIN questions q ON q.id = o.question_id
            WHERE o.question_id = $1
              AND q.teacher_id = $2
              AND o.status = 'ACTIVE'
              AND q.status = 'ACTIVE'
            ORDER BY o.display_order NULLS LAST, o.created_at ASC;
        `;
        const { rows } = await pool.query(query, [questionId, teacherId]);
        return rows;
    },

    getPublicByQuestionIds: async (questionIds) => {
        if (questionIds.length === 0) {
            return [];
        }

        const query = `
            SELECT id, question_id, text, display_order
            FROM options
            WHERE question_id = ANY($1::bigint[])
              AND status = 'ACTIVE'
            ORDER BY display_order NULLS LAST, created_at ASC;
        `;
        const { rows } = await pool.query(query, [questionIds]);
        return rows;
    },

    update: async (id, teacherId, optionData) => {
        const fieldMap = {
            text: 'text',
            is_correct: 'is_correct',
            isCorrect: 'is_correct',
            display_order: 'display_order',
            displayOrder: 'display_order'
        };

        const entries = Object.entries(fieldMap)
            .filter(([key]) => optionData[key] !== undefined)
            .map(([key, column]) => ({ column, value: optionData[key] }));

        if (entries.length === 0) {
            return OptionModel.getByIdForTeacher(id, teacherId);
        }

        const sets = entries.map((entry, index) => `${entry.column} = $${index + 1}`);
        const values = entries.map((entry) => entry.value);
        values.push(id, teacherId);

        const query = `
            UPDATE options o
            SET ${sets.join(', ')}, updated_at = NOW()
            FROM questions q
            WHERE o.question_id = q.id
              AND o.id = $${values.length - 1}
              AND q.teacher_id = $${values.length}
              AND o.status = 'ACTIVE'
              AND q.status = 'ACTIVE'
            RETURNING o.*;
        `;
        const { rows } = await pool.query(query, values);
        return rows[0];
    },

    getByIdForTeacher: async (id, teacherId) => {
        const query = `
            SELECT o.*
            FROM options o
            JOIN questions q ON q.id = o.question_id
            WHERE o.id = $1
              AND q.teacher_id = $2
              AND o.status = 'ACTIVE'
              AND q.status = 'ACTIVE';
        `;
        const { rows } = await pool.query(query, [id, teacherId]);
        return rows[0];
    },

    delete: async (id, teacherId) => {
        const query = `
            UPDATE options o
            SET status = 'INACTIVE', updated_at = NOW()
            FROM questions q
            WHERE o.question_id = q.id
              AND o.id = $1
              AND q.teacher_id = $2
              AND o.status = 'ACTIVE'
              AND q.status = 'ACTIVE'
            RETURNING o.*;
        `;
        const { rows } = await pool.query(query, [id, teacherId]);
        return rows[0];
    }
};

module.exports = OptionModel;
