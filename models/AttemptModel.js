// backend/models/AttemptModel.js
const pool = require('../config/db');

const createHttpError = (statusCode, message) => {
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
};

const roundToTwo = (value) => Math.round(value * 100) / 100;

const AttemptModel = {
    create: async ({ evaluationId, studentId, ipAddress }) => {
        const query = `
            INSERT INTO attempts (evaluation_id, student_id, ip_address, attempt_status, status)
            SELECT id, $2, $3, 'IN_PROGRESS', 'ACTIVE'
            FROM evaluations
            WHERE id = $1
              AND status = 'ACTIVE'
              AND evaluation_status = 'PUBLISHED'
              AND (start_date IS NULL OR start_date <= NOW())
              AND (end_date IS NULL OR end_date >= NOW())
            RETURNING *;
        `;
        const { rows } = await pool.query(query, [evaluationId, studentId, ipAddress || null]);
        return rows[0];
    },

    getPayloadForStudent: async (attemptId, studentId) => {
        const attemptQuery = `
            SELECT a.*, 
                   e.title, e.description, e.time_limit_minute, e.randomize_question, e.randomize_option,
                   t.names AS teacher_names, t.father_surname AS teacher_father_surname, t.mother_surname AS teacher_mother_surname,
                   c.id AS course_id, c.code AS course_code, c.name AS course_name,
                   CASE 
                     WHEN e.time_limit_minute IS NOT NULL AND a.start_time IS NOT NULL 
                     THEN GREATEST(0, EXTRACT(EPOCH FROM (a.start_time + (e.time_limit_minute || ' minutes')::interval - NOW())))::int
                     ELSE NULL 
                   END AS remaining_seconds
            FROM attempts a
            JOIN evaluations e ON e.id = a.evaluation_id
            JOIN teachers t ON t.id = e.teacher_id
            LEFT JOIN courses c ON c.id = e.course_id
            WHERE a.id = $1
              AND a.student_id = $2
              AND a.status = 'ACTIVE'
              AND e.status = 'ACTIVE';
        `;
        const { rows: attemptRows } = await pool.query(attemptQuery, [attemptId, studentId]);
        const attempt = attemptRows[0];
        if (!attempt) {
            return null;
        }

        const questionQuery = `
            SELECT q.id, q.statement, q.point, q.level, q.type, eq.display_order
            FROM evaluations_questions eq
            JOIN questions q ON q.id = eq.question_id
            WHERE eq.evaluation_id = $1
              AND eq.status = 'ACTIVE'
              AND q.status = 'ACTIVE'
            ORDER BY eq.display_order NULLS LAST, eq.created_at ASC;
        `;
        const { rows: questionRows } = await pool.query(questionQuery, [attempt.evaluation_id]);
        const questionIds = questionRows.map((question) => question.id);

        let optionRows = [];
        if (questionIds.length > 0) {
            const optionQuery = `
                SELECT id, question_id, text, display_order
                FROM options
                WHERE question_id = ANY($1::bigint[])
                  AND status = 'ACTIVE'
                ORDER BY display_order NULLS LAST, created_at ASC;
            `;
            const { rows } = await pool.query(optionQuery, [questionIds]);
            optionRows = rows;
        }

        const formattedQuestions = questionRows.map((question) => ({
            question_id: question.id,
            text: question.statement,
            points: question.point,
            type: question.type,
            options: optionRows
                .filter((option) => option.question_id === question.id)
                .map((opt) => ({
                    option_id: opt.id,
                    text: opt.text
                }))
        }));

        return {
            attempt_id: attempt.id,
            evaluation_id: attempt.evaluation_id,
            title: attempt.title,
            description: attempt.description,
            time_limit_minutes: attempt.time_limit_minute,
            course_name: attempt.course_name,
            teacher_name: `${attempt.teacher_names} ${attempt.teacher_father_surname || ''} ${attempt.teacher_mother_surname || ''}`.trim().replace(/\s+/g, ' '),
            time_remaining: attempt.remaining_seconds !== null ? {
                total_seconds: attempt.remaining_seconds,
                minutes: Math.floor(attempt.remaining_seconds / 60),
                seconds: attempt.remaining_seconds % 60,
                is_expired: attempt.remaining_seconds <= 0
            } : null,
            questions: formattedQuestions
        };
    },

    submit: async ({ attemptId, studentId, answers }) => {
        if (!Array.isArray(answers) || answers.length === 0) {
            throw createHttpError(400, 'Debes enviar al menos una respuesta.');
        }

        const answerByQuestion = new Map();
        for (const answer of answers) {
            const questionId = Number(answer.questionId ?? answer.question_id);

            if (!questionId) {
                throw createHttpError(400, 'Cada respuesta debe incluir questionId.');
            }

            if (answerByQuestion.has(questionId)) {
                throw createHttpError(400, 'Solo se permite una respuesta por pregunta.');
            }

            answerByQuestion.set(questionId, {
                optionId: answer.optionId ?? answer.option_id ? Number(answer.optionId ?? answer.option_id) : null,
                textResponse: answer.text_response || null,
                fileUrl: answer.file_url || null
            });
        }

        const client = await pool.connect();

        try {
            await client.query('BEGIN');

            const attemptQuery = `
                SELECT a.*, e.maximum_score
                FROM attempts a
                JOIN evaluations e ON e.id = a.evaluation_id
                WHERE a.id = $1
                  AND a.student_id = $2
                  AND a.status = 'ACTIVE'
                FOR UPDATE OF a;
            `;
            const { rows: attemptRows } = await client.query(attemptQuery, [attemptId, studentId]);
            const attempt = attemptRows[0];

            if (!attempt) {
                throw createHttpError(404, 'Intento no encontrado.');
            }

            if (attempt.attempt_status !== 'IN_PROGRESS') {
                throw createHttpError(409, 'Este intento ya fue enviado.');
            }

            const questionOptionQuery = `
                SELECT q.id AS question_id, q.point, q.type, o.id AS option_id, o.is_correct
                FROM evaluations_questions eq
                JOIN questions q ON q.id = eq.question_id
                LEFT JOIN options o ON o.question_id = q.id AND o.status = 'ACTIVE'
                WHERE eq.evaluation_id = $1
                  AND eq.status = 'ACTIVE'
                  AND q.status = 'ACTIVE';
            `;
            const { rows: questionOptionRows } = await client.query(questionOptionQuery, [attempt.evaluation_id]);

            if (questionOptionRows.length === 0) {
                throw createHttpError(400, 'La evaluacion no tiene preguntas activas.');
            }

            const questionPoints = new Map();
            const questionTypeMap = new Map();
            const optionByQuestion = new Map();
            for (const row of questionOptionRows) {
                questionPoints.set(Number(row.question_id), Number(row.point || 0));
                questionTypeMap.set(Number(row.question_id), row.type);

                if (row.option_id) {
                    optionByQuestion.set(
                        `${Number(row.question_id)}:${Number(row.option_id)}`,
                        Boolean(row.is_correct)
                    );
                }
            }

            let obtainedScore = 0;
            let needsGrading = false;
            for (const [questionId, ans] of answerByQuestion.entries()) {
                if (!questionPoints.has(questionId)) {
                    throw createHttpError(400, `La pregunta ${questionId} no pertenece a la evaluacion.`);
                }
                
                const qType = questionTypeMap.get(questionId);

                if (qType === 'OPEN_ENDED') {
                    needsGrading = true;
                } else {
                    if (!ans.optionId) {
                        throw createHttpError(400, `La pregunta multiple ${questionId} requiere optionId.`);
                    }
                    const optionKey = `${questionId}:${ans.optionId}`;
                    if (!optionByQuestion.has(optionKey)) {
                        throw createHttpError(400, `La opcion ${ans.optionId} no pertenece a la pregunta ${questionId}.`);
                    }

                    if (optionByQuestion.get(optionKey)) {
                        obtainedScore += questionPoints.get(questionId);
                    }
                }

                await client.query(
                    `
                        INSERT INTO answers (attempt_id, question_id, option_id, text_response, file_url, status)
                        VALUES ($1, $2, $3, $4, $5, 'ACTIVE');
                    `,
                    [attemptId, questionId, ans.optionId, ans.textResponse, ans.fileUrl]
                );
            }

            const totalQuestionPoints = [...questionPoints.values()].reduce((sum, points) => sum + points, 0);
            const maximumScore = Number(attempt.maximum_score || 0) > 0
                ? Number(attempt.maximum_score)
                : totalQuestionPoints;
                
            let grade = 0;
            let approved = false;
            let feedback = '';
            let finalStatus = 'SUBMITTED';

            if (needsGrading) {
                finalStatus = 'NEEDS_GRADING';
            } else {
                grade = maximumScore > 0 ? roundToTwo((obtainedScore / maximumScore) * 20) : 0;
                approved = grade >= 11;
                feedback = approved ? 'Aprobado' : 'Desaprobado';
            }

            const updateAttemptQuery = `
                UPDATE attempts
                SET obtained_score = $1,
                    grade = $2,
                    attempt_status = $3,
                    end_time = NOW(),
                    updated_at = NOW()
                WHERE id = $4
                RETURNING *;
            `;
            const { rows: updatedAttemptRows } = await client.query(updateAttemptQuery, [
                obtainedScore,
                needsGrading ? null : grade,
                finalStatus,
                attemptId
            ]);

            let resultRow = null;
            if (!needsGrading) {
                const resultQuery = `
                    INSERT INTO results (attempt_id, grade, approved, feedback, status)
                    VALUES ($1, $2, $3, $4, 'ACTIVE')
                    ON CONFLICT (attempt_id)
                    DO UPDATE SET
                        grade = EXCLUDED.grade,
                        approved = EXCLUDED.approved,
                        feedback = EXCLUDED.feedback,
                        calculated_at = NOW(),
                        updated_at = NOW(),
                        status = 'ACTIVE'
                    RETURNING *;
                `;
                const { rows: resultRows } = await client.query(resultQuery, [
                    attemptId,
                    grade,
                    approved,
                    feedback
                ]);
                resultRow = resultRows[0];
            }

            return {
                attempt: updatedAttemptRows[0],
                result: resultRow
            };
        } catch (error) {
            await client.query('ROLLBACK');
            throw error;
        } finally {
            client.release();
        }
    },

    getByStudent: async (studentId) => {
        const query = `
            SELECT
                a.id, a.attempt_status AS status, a.obtained_score, a.grade,
                a.start_time, a.end_time AS submitted_at,
                e.title, e.course_name,
                r.grade AS result_grade, r.approved, r.feedback
            FROM attempts a
            JOIN evaluations e ON e.id = a.evaluation_id
            LEFT JOIN results r ON r.attempt_id = a.id
            WHERE a.student_id = $1 AND a.status = 'ACTIVE'
            ORDER BY a.created_at DESC
        `;
        const { rows } = await pool.query(query, [studentId]);
        return rows;
    }
};

module.exports = AttemptModel;
