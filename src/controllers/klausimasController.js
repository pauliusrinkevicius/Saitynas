const pool = require('../config/db');
const {
    parsePositiveInteger,
    isNonEmptyString
} = require('../utils/validation');

const getAllKlausimai = async (req, res) => {
    try {
        const apklausaId = parsePositiveInteger(req.params.apklausaId);
        const page = req.query.page === undefined
            ? 1
            : parsePositiveInteger(req.query.page);
        const limit = req.query.limit === undefined
            ? 10
            : parsePositiveInteger(req.query.limit);
        const tekstas = req.query.tekstas === undefined
            ? ''
            : req.query.tekstas;

        if (apklausaId === null) {
            return res.status(400).json({ error: 'Neteisingas apklausos ID' });
        }

        if (page === null || limit === null || limit > 100) {
            return res.status(400).json({
                error: 'page turi būti teigiamas sveikasis skaičius, o limit - sveikasis skaičius nuo 1 iki 100'
            });
        }

        if (typeof tekstas !== 'string') {
            return res.status(400).json({ error: 'tekstas turi būti tekstas' });
        }

        const apklausa = await pool.query(
            'SELECT id FROM apklausa WHERE id = $1',
            [apklausaId]
        );

        if (apklausa.rows.length === 0) {
            return res.status(404).json({ error: 'Apklausa nerasta' });
        }

        const filter = `%${tekstas}%`;
        const offset = (page - 1) * limit;
        const countResult = await pool.query(
            `SELECT COUNT(*)
             FROM klausimas
             WHERE apklausa_id = $1 AND klausimo_tekstas ILIKE $2`,
            [apklausaId, filter]
        );
        const result = await pool.query(
            `SELECT *
             FROM klausimas
             WHERE apklausa_id = $1 AND klausimo_tekstas ILIKE $2
             ORDER BY id
             LIMIT $3 OFFSET $4`,
            [apklausaId, filter, limit, offset]
        );
        const total = Number(countResult.rows[0].count);

        return res.status(200).json({
            page,
            limit,
            total,
            totalPages: Math.ceil(total / limit),
            data: result.rows.map(
                klausimas => addKlausimasLinks(klausimas, apklausaId)
            )
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: 'Serverio klaida' });
    }
};

const getKlausimasById = async (req, res) => {
    try {
        const apklausaId = parsePositiveInteger(req.params.apklausaId);
        const id = parsePositiveInteger(req.params.id);

        if (apklausaId === null || id === null) {
            return res.status(400).json({
                error: 'Neteisingas apklausos arba klausimo ID'
            });
        }

        const result = await pool.query(
            `SELECT *
             FROM klausimas
             WHERE id = $1 AND apklausa_id = $2`,
            [id, apklausaId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Klausimas nerastas' });
        }

        return res.status(200).json(
            addKlausimasLinks(result.rows[0], apklausaId)
        );
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: 'Serverio klaida' });
    }
};

const createKlausimas = async (req, res) => {
    try {
        const apklausaId = parsePositiveInteger(req.params.apklausaId);
        const {
            klausimo_tekstas,
            a_variantas,
            b_variantas,
            c_variantas,
            d_variantas
        } = req.body || {};

        if (apklausaId === null) {
            return res.status(400).json({ error: 'Neteisingas apklausos ID' });
        }

        if (!areKlausimoFieldsValid({
            klausimo_tekstas,
            a_variantas,
            b_variantas,
            c_variantas,
            d_variantas
        })) {
            return res.status(422).json({
                error: 'Klausimo tekstas ir visi keturi variantai turi būti netušti tekstai'
            });
        }

        const apklausa = await pool.query(
            'SELECT id FROM apklausa WHERE id = $1',
            [apklausaId]
        );

        if (apklausa.rows.length === 0) {
            return res.status(404).json({ error: 'Apklausa nerasta' });
        }

        const result = await pool.query(
            `INSERT INTO klausimas
                (apklausa_id, klausimo_tekstas,
                 a_variantas, b_variantas, c_variantas, d_variantas)
             VALUES ($1, $2, $3, $4, $5, $6)
             RETURNING *`,
            [
                apklausaId,
                klausimo_tekstas,
                a_variantas,
                b_variantas,
                c_variantas,
                d_variantas
            ]
        );

        return res.status(201).json(
            addKlausimasLinks(result.rows[0], apklausaId)
        );
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: 'Serverio klaida' });
    }
};

const updateKlausimas = async (req, res) => {
    try {
        const apklausaId = parsePositiveInteger(req.params.apklausaId);
        const id = parsePositiveInteger(req.params.id);
        const {
            klausimo_tekstas,
            a_variantas,
            b_variantas,
            c_variantas,
            d_variantas
        } = req.body || {};

        if (apklausaId === null || id === null) {
            return res.status(400).json({
                error: 'Neteisingas apklausos arba klausimo ID'
            });
        }

        if (!areKlausimoFieldsValid({
            klausimo_tekstas,
            a_variantas,
            b_variantas,
            c_variantas,
            d_variantas
        })) {
            return res.status(422).json({
                error: 'Klausimo tekstas ir visi keturi variantai turi būti netušti tekstai'
            });
        }

        const result = await pool.query(
            `UPDATE klausimas
             SET klausimo_tekstas = $1,
                 a_variantas = $2,
                 b_variantas = $3,
                 c_variantas = $4,
                 d_variantas = $5
             WHERE id = $6 AND apklausa_id = $7
             RETURNING *`,
            [
                klausimo_tekstas,
                a_variantas,
                b_variantas,
                c_variantas,
                d_variantas,
                id,
                apklausaId
            ]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Klausimas nerastas' });
        }

        return res.status(200).json(
            addKlausimasLinks(result.rows[0], apklausaId)
        );
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: 'Serverio klaida' });
    }
};

const deleteKlausimas = async (req, res) => {
    try {
        const apklausaId = parsePositiveInteger(req.params.apklausaId);
        const id = parsePositiveInteger(req.params.id);

        if (apklausaId === null || id === null) {
            return res.status(400).json({
                error: 'Neteisingas apklausos arba klausimo ID'
            });
        }

        const result = await pool.query(
            `DELETE FROM klausimas
             WHERE id = $1 AND apklausa_id = $2
             RETURNING id`,
            [id, apklausaId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Klausimas nerastas' });
        }

        return res.status(204).send();
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: 'Serverio klaida' });
    }
};

const areKlausimoFieldsValid = (fields) =>
    Object.values(fields).every(isNonEmptyString);

const addKlausimasLinks = (klausimas, apklausaId) => ({
    ...klausimas,
    _links: {
        self: `/api/apklausos/${apklausaId}/klausimai/${klausimas.id}`,
        apklausa: `/api/apklausos/${apklausaId}`,
        atsakymai: `/api/apklausos/${apklausaId}/klausimai/${klausimas.id}/atsakymai`
    }
});

module.exports = {
    getAllKlausimai,
    getKlausimasById,
    createKlausimas,
    updateKlausimas,
    deleteKlausimas,
    addKlausimasLinks
};
