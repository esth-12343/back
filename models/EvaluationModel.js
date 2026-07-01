// backend/models/EvaluationModel.js
const pool = require('../config/db');

const toDbEvaluationData = (data) => ({
    title: data.title,
    description: data.description,
    course_id: data.courseId ?? data.course_id,
    maximum_score: data.maximumScore ?? data.maximum_score,
    time_limit_minute: data.timeLimitMinutes ?? data.time_limit_minute,
    evaluation_status: data.evaluationStatus ?? data.evaluation_status,
    start_date: data.startDate ?? data.start_date,
    end_date: data.endDate ?? data.end_date,
    randomize_question: data.randomizeQuestions ?? data.randomize_question,
    randomize_option: data.randomizeOptions ?? data.randomize_option
});

const EvaluationModel = {
    create: async (evaluationData) => {
        const data = toDbEvaluationData(evaluationData);
        const query = `
            INSERT INTO evaluations (
                title,
                description,
                teacher_id,
                course_id,
                maximum_score,
                time_limit_minute,
                evaluation_status,
                start_date,
                end_date,
                randomize_question,
                randomize_option,
                status
            )
            VALUES ($1, $2, $3, $4, $5, $6, 'DRAFT', $7, $8, $9, $10, 'ACTIVE')
            RETURNING *;
        `;

        const values = [
            data.title,
            data.description || null,
            evaluationData.teacherId,
            data.course_id || null,
            data.maximum_score || null,
            data.time_limit_minute || null,
            data.start_date || null,
            data.end_date || null,
            data.randomize_question || false,
            data.randomize_option || false
        ];

        const { rows } = await pool.query(query, values);
        return rows[0];
    },

    getAll: async () => {
        const query = `
            SELECT *
            FROM evaluations
            WHERE status = 'ACTIVE'
            ORDER BY created_at DESC;
        `;
        const { rows } = await pool.query(query);
        return rows;
    },

    getAvailable: async () => {
        const query = `
            SELECT id, title, description, course_id, maximum_score, time_limit_minute,
                   start_date, end_date, randomize_question, randomize_option,
                   evaluation_status, created_at
            FROM evaluations
            WHERE status = 'ACTIVE'
              AND evaluation_status = 'PUBLISHED'
              AND (start_date IS NULL OR start_date <= NOW())
              AND (end_date IS NULL OR end_date >= NOW())
            ORDER BY created_at DESC;
        `;
        const { rows } = await pool.query(query);
        return rows;
    },

    getByTeacher: async (teacherId) => {
        const query = `
            SELECT *
            FROM evaluations
            WHERE teacher_id = $1 AND status = 'ACTIVE'
            ORDER BY created_at DESC;
        `;
        const { rows } = await pool.query(query, [teacherId]);
        return rows;
    },

    getByIdForTeacher: async (id, teacherId) => {
        const query = `
            SELECT *
            FROM evaluations
            WHERE id = $1 AND teacher_id = $2 AND status = 'ACTIVE';
        `;
        const { rows } = await pool.query(query, [id, teacherId]);
        return rows[0];
    },

    update: async (id, teacherId, evaluationData) => {
        const dbData = toDbEvaluationData(evaluationData);
        const allowedFields = [
            'title',
            'description',
            'course_id',
            'maximum_score',
            'time_limit_minute',
            'evaluation_status',
            'start_date',
            'end_date',
            'randomize_question',
            'randomize_option'
        ];

        const entries = allowedFields
            .filter((field) => dbData[field] !== undefined)
            .map((field) => ({ column: field, value: dbData[field] }));

        if (entries.length === 0) {
            return EvaluationModel.getByIdForTeacher(id, teacherId);
        }

        const sets = entries.map((entry, index) => `${entry.column} = $${index + 1}`);
        const values = entries.map((entry) => entry.value);
        values.push(id, teacherId);

        const query = `
            UPDATE evaluations
            SET ${sets.join(', ')}, updated_at = NOW()
            WHERE id = $${values.length - 1}
              AND teacher_id = $${values.length}
              AND status = 'ACTIVE'
            RETURNING *;
        `;

        const { rows } = await pool.query(query, values);
        return rows[0];
    },

    delete: async (id, teacherId) => {
        const query = `
            UPDATE evaluations
            SET status = 'INACTIVE', updated_at = NOW()
            WHERE id = $1 AND teacher_id = $2 AND status = 'ACTIVE'
            RETURNING *;
        `;
        const { rows } = await pool.query(query, [id, teacherId]);
        return rows[0];
    },

    publish: async (id, teacherId) => {
        const query = `
            UPDATE evaluations
            SET evaluation_status = 'PUBLISHED', updated_at = NOW()
            WHERE id = $1 AND teacher_id = $2 AND status = 'ACTIVE'
            RETURNING *;
        `;
        const { rows } = await pool.query(query, [id, teacherId]);
        return rows[0];
    }
};

module.exports = EvaluationModel;
