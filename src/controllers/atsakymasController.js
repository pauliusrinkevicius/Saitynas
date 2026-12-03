const pool = require('../config/db');
const { parsePositiveInteger } = require('../utils/validation');
const { addApklausaLinks } = require('./apklausaController');
const { addKlausimasLinks } = require('./klausimasController');

const getAllAtsakymai = async (req, res) => {
    try {
        const klausimasId = parsePositiveInteger(req.params.klausimasId);
        const page = req.query.page === undefined
            ? 1
            : parsePositiveInteger(req.query.page);
        const limit = req.query.limit === undefined
            ? 10
            : parsePositiveInteger(req.query.limit);
        let variantas = null;

        if (klausimasId === null) {
            return res.status(400).json({ error: 'Neteisingas klausimo ID' });
        }

        if (page === null || limit === null || limit > 100) {
            return res.status(400).json({
                error: 'page turi būti teigiamas sveikasis skaičius, o limit - sveikasis skaičius nuo 1 iki 100'
            });
        }

        if (req.query.variantas !== undefined) {
            variantas = parsePositiveInteger(req.query.variantas);

            if (variantas === null || variantas > 4) {
                return res.status(400).json({
                    error: 'variantas turi būti sveikasis skaičius nuo 1 iki 4'
                });
            }
        }

        const klausimas = await pool.query(
            'SELECT id FROM klausimas WHERE id = $1',
            [klausimasId]
        );

        if (klausimas.rows.length === 0) {
            return res.status(404).json({ error: 'Klausimas nerastas' });
        }

        const offset = (page - 1) * limit;
        const naudotojasId = req.user.role === 'respondent'
            ? req.user.userId
            : null;
        const countResult = await pool.query(
            `SELECT COUNT(*)
             FROM atsakymas
             WHERE klausimas_id = $1
               AND ($2::integer IS NULL OR pasirinktas_variantas = $2)
               AND ($3::integer IS NULL OR naudotojas_id = $3)`,
            [klausimasId, variantas, naudotojasId]
        );
        const result = await pool.query(
            `SELECT *
             FROM atsakymas
             WHERE klausimas_id = $1
               AND ($2::integer IS NULL OR pasirinktas_variantas = $2)
               AND ($3::integer IS NULL OR naudotojas_id = $3)
             ORDER BY id
             LIMIT $4 OFFSET $5`,
            [klausimasId, variantas, naudotojasId, limit, offset]
        );
        const total = Number(countResult.rows[0].count);

        return res.status(200).json({
            page,
            limit,
            total,
            totalPages: Math.ceil(total / limit),
            data: result.rows.map(
                atsakymas => addAtsakymasLinks(atsakymas, klausimasId)
            )
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: 'Serverio klaida' });
    }
};

const getAtsakymasById = async (req, res) => {
    try {
        const klausimasId = parsePositiveInteger(req.params.klausimasId);
        const id = parsePositiveInteger(req.params.id);

        if (klausimasId === null || id === null) {
            return res.status(400).json({
                error: 'Neteisingas klausimo arba atsakymo ID'
            });
        }

        const result = await pool.query(
            `SELECT *
             FROM atsakymas
             WHERE id = $1 AND klausimas_id = $2`,
            [id, klausimasId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Atsakymas nerastas' });
        }

        return res.status(200).json(
            addAtsakymasLinks(result.rows[0], klausimasId)
        );
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: 'Serverio klaida' });
    }
};

const createAtsakymas = async (req, res) => {
    try {
        const klausimasId = parsePositiveInteger(req.params.klausimasId);
        const { pasirinktas_variantas } = req.body || {};

        if (klausimasId === null) {
            return res.status(400).json({ error: 'Neteisingas klausimo ID' });
        }

        if (!isVariantValid(pasirinktas_variantas)) {
            return res.status(422).json({
                error: 'Pasirinktas variantas turi būti sveikasis skaičius nuo 1 iki 4'
            });
        }

        const klausimas = await pool.query(
            'SELECT id FROM klausimas WHERE id = $1',
            [klausimasId]
        );

        if (klausimas.rows.length === 0) {
            return res.status(404).json({ error: 'Klausimas nerastas' });
        }

        const result = await pool.query(
            `INSERT INTO atsakymas
                (klausimas_id, pasirinktas_variantas, naudotojas_id)
             VALUES ($1, $2, $3)
             RETURNING *`,
            [klausimasId, pasirinktas_variantas, req.user.userId]
        );

        return res.status(201).json(
            addAtsakymasLinks(result.rows[0], klausimasId)
        );
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: 'Serverio klaida' });
    }
};

const updateAtsakymas = async (req, res) => {
    try {
        const klausimasId = parsePositiveInteger(req.params.klausimasId);
        const id = parsePositiveInteger(req.params.id);
        const { pasirinktas_variantas } = req.body || {};

        if (klausimasId === null || id === null) {
            return res.status(400).json({
                error: 'Neteisingas klausimo arba atsakymo ID'
            });
        }

        if (!isVariantValid(pasirinktas_variantas)) {
            return res.status(422).json({
                error: 'Pasirinktas variantas turi būti sveikasis skaičius nuo 1 iki 4'
            });
        }

        const result = await pool.query(
            `UPDATE atsakymas
             SET pasirinktas_variantas = $1
             WHERE id = $2 AND klausimas_id = $3
             RETURNING *`,
            [pasirinktas_variantas, id, klausimasId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Atsakymas nerastas' });
        }

        return res.status(200).json(
            addAtsakymasLinks(result.rows[0], klausimasId)
        );
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: 'Serverio klaida' });
    }
};

const deleteAtsakymas = async (req, res) => {
    try {
        const klausimasId = parsePositiveInteger(req.params.klausimasId);
        const id = parsePositiveInteger(req.params.id);

        if (klausimasId === null || id === null) {
            return res.status(400).json({
                error: 'Neteisingas klausimo arba atsakymo ID'
            });
        }

        const result = await pool.query(
            `DELETE FROM atsakymas
             WHERE id = $1 AND klausimas_id = $2
             RETURNING id`,
            [id, klausimasId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Atsakymas nerastas' });
        }

        return res.status(204).send();
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: 'Serverio klaida' });
    }
};

const getHierarchicalAtsakymai = async (req, res) => {
    try {
        const apklausaId = parsePositiveInteger(req.params.apklausaId);
        const klausimasId = parsePositiveInteger(req.params.klausimasId);

        if (apklausaId === null || klausimasId === null) {
            return res.status(400).json({
                error: 'Neteisingas apklausos arba klausimo ID'
            });
        }

        const apklausaResult = await pool.query(
            'SELECT * FROM apklausa WHERE id = $1',
            [apklausaId]
        );

        if (apklausaResult.rows.length === 0) {
            return res.status(404).json({ error: 'Apklausa nerasta' });
        }

        const klausimasResult = await pool.query(
            `SELECT *
             FROM klausimas
             WHERE id = $1 AND apklausa_id = $2`,
            [klausimasId, apklausaId]
        );

        if (klausimasResult.rows.length === 0) {
            return res.status(404).json({
                error: 'Klausimas šioje apklausoje nerastas'
            });
        }

        const atsakymaiResult = await pool.query(
            'SELECT * FROM atsakymas WHERE klausimas_id = $1 ORDER BY id',
            [klausimasId]
        );
        const hierarchicalPath =
            `/api/apklausos/${apklausaId}/klausimai/${klausimasId}/atsakymai`;

        return res.status(200).json({
            apklausa: addApklausaLinks(apklausaResult.rows[0], req.user),
            klausimas: addKlausimasLinks(klausimasResult.rows[0], apklausaId),
            atsakymai: atsakymaiResult.rows.map(
                atsakymas => addAtsakymasLinks(atsakymas, klausimasId)
            ),
            _links: {
                self: hierarchicalPath,
                apklausa: `/api/apklausos/${apklausaId}`,
                klausimas: `/api/apklausos/${apklausaId}/klausimai/${klausimasId}`
            }
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: 'Serverio klaida' });
    }
};

const isVariantValid = (variantas) =>
    Number.isInteger(variantas) && variantas >= 1 && variantas <= 4;

const addAtsakymasLinks = (atsakymas, klausimasId) => {
    const publicAtsakymas = { ...atsakymas };
    delete publicAtsakymas.naudotojas_id;

    return {
        ...publicAtsakymas,
        _links: {
            self: `/api/klausimai/${klausimasId}/atsakymai/${publicAtsakymas.id}`,
            collection: `/api/klausimai/${klausimasId}/atsakymai`
        }
    };
};

module.exports = {
    getAllAtsakymai,
    getAtsakymasById,
    createAtsakymas,
    updateAtsakymas,
    deleteAtsakymas,
    getHierarchicalAtsakymai,
    addAtsakymasLinks
};
