// backend/models/studentModel.js
const pool = require('../config/db');

const publicColumns = `
    id,
    cui,
    name,
    father_surname,
    mother_surname,
    email,
    phone,
    status,
    created_at,
    updated_at
`;

const StudentModel = {
    findByEmail: async (email) => {
        const query = `
            SELECT id, cui, name, father_surname, mother_surname, email, phone, status, password_hash
            FROM students
            WHERE email = $1 AND status = true
            LIMIT 1;
        `;
        const { rows } = await pool.query(query, [email]);
        return rows[0];
    },

    create: async (studentData) => {
        const {
            cui,
            name,
            father_surname,
            mother_surname,
            email,
            phone,
            password_hash
        } = studentData;

        const query = `
            INSERT INTO students (
                cui,
                name,
                father_surname,
                mother_surname,
                email,
                phone,
                password_hash,
                status
            )
            VALUES ($1, $2, $3, $4, $5, $6, $7, true)
            RETURNING ${publicColumns};
        `;

        const values = [
            cui || null,
            name,
            father_surname || null,
            mother_surname || null,
            email,
            phone || null,
            password_hash || null
        ];

        const { rows } = await pool.query(query, values);
        return rows[0];
    },

    getAll: async () => {
        const query = `
            SELECT ${publicColumns}
            FROM students
            WHERE status = true
            ORDER BY created_at DESC;
        `;
        const { rows } = await pool.query(query);
        return rows;
    },

    getById: async (id) => {
        const query = `
            SELECT ${publicColumns}
            FROM students
            WHERE id = $1 AND status = true;
        `;
        const { rows } = await pool.query(query, [id]);
        return rows[0];
    },

    update: async (id, studentData) => {
        const fieldMap = {
            cui: 'cui',
            name: 'name',
            father_surname: 'father_surname',
            mother_surname: 'mother_surname',
            email: 'email',
            phone: 'phone',
            password_hash: 'password_hash'
        };

        const entries = Object.entries(fieldMap)
            .filter(([key]) => studentData[key] !== undefined)
            .map(([key, column]) => ({ column, value: studentData[key] }));

        if (entries.length === 0) {
            return StudentModel.getById(id);
        }

        const sets = entries.map((entry, index) => `${entry.column} = $${index + 1}`);
        const values = entries.map((entry) => entry.value);
        values.push(id);

        const query = `
            UPDATE students
            SET ${sets.join(', ')}, updated_at = NOW()
            WHERE id = $${values.length} AND status = true
            RETURNING ${publicColumns};
        `;

        const { rows } = await pool.query(query, values);
        return rows[0];
    },

    delete: async (id) => {
        const query = `
            UPDATE students
            SET status = false, updated_at = NOW()
            WHERE id = $1 AND status = true
            RETURNING ${publicColumns};
        `;
        const { rows } = await pool.query(query, [id]);
        return rows[0];
    }
};

module.exports = StudentModel;
