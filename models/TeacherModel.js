// backend/models/TeacherModel.js
const pool = require('../config/db');

const TeacherModel = {
    findByEmail: async (email) => {
        const query = `
            SELECT id, names, father_surname, mother_surname, email, phone, status, password_hash
            FROM teachers
            WHERE email = $1 AND status = true
            LIMIT 1;
        `;
        const { rows } = await pool.query(query, [email]);
        return rows[0];
    },

    create: async (teacherData) => {
        const {
            names,
            name,
            father_surname,
            mother_surname,
            email,
            phone,
            password_hash
        } = teacherData;

        const query = `
            INSERT INTO teachers (
                names,
                name,
                father_surname,
                mother_surname,
                email,
                phone,
                password_hash,
                status
            )
            VALUES ($1, $1, $2, $3, $4, $5, $6, true)
            RETURNING id, names, father_surname, mother_surname, email, phone, status, created_at;
        `;

        const values = [
            names || name,
            father_surname || null,
            mother_surname || null,
            email,
            phone || null,
            password_hash
        ];

        const { rows } = await pool.query(query, values);
        return rows[0];
    }
};

module.exports = TeacherModel;
