// backend/models/CourseModel.js
const pool = require('../config/db');

const CourseModel = {
    create: async ({ code, name, credit, semester, has_laboratory }) => {
        const query = `
            INSERT INTO courses (code, name, credit, semester, has_laboratory, status)
            VALUES ($1, $2, $3, $4, $5, true)
            RETURNING *;
        `;
        const values = [
            code || null,
            name,
            credit || null,
            semester || null,
            has_laboratory || false
        ];
        const { rows } = await pool.query(query, values);
        return rows[0];
    },

    getAll: async () => {
        const query = `
            SELECT *
            FROM courses
            WHERE status = true
            ORDER BY created_at DESC;
        `;
        const { rows } = await pool.query(query);
        return rows;
    },

    getById: async (id) => {
        const query = `
            SELECT *
            FROM courses
            WHERE id = $1 AND status = true;
        `;
        const { rows } = await pool.query(query, [id]);
        return rows[0];
    },

    update: async (id, courseData) => {
        const allowedFields = ['code', 'name', 'credit', 'semester', 'has_laboratory', 'status'];
        const entries = allowedFields
            .filter((field) => courseData[field] !== undefined)
            .map((field) => ({ column: field, value: courseData[field] }));

        if (entries.length === 0) {
            return CourseModel.getById(id);
        }

        const sets = entries.map((entry, index) => `${entry.column} = $${index + 1}`);
        const values = entries.map((entry) => entry.value);
        values.push(id);

        const query = `
            UPDATE courses
            SET ${sets.join(', ')}
            WHERE id = $${values.length} AND status = true
            RETURNING *;
        `;
        const { rows } = await pool.query(query, values);
        return rows[0];
    },

    delete: async (id) => {
        const query = `
            UPDATE courses
            SET status = false
            WHERE id = $1 AND status = true
            RETURNING *;
        `;
        const { rows } = await pool.query(query, [id]);
        return rows[0];
    }
};

module.exports = CourseModel;
