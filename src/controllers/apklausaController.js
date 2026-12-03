const pool = require('../config/db');
const {
    parsePositiveInteger,
    isNonEmptyString
} = require('../utils/validation');

const getAllApklausos = async (req, res) => {
    try {
        const page = req.query.page === undefined
            ? 1
            : parsePositiveInteger(req.query.page);
        const limit = req.query.limit === undefined
            ? 10
            : parsePositiveInteger(req.query.limit);
        const pavadinimas = req.query.pavadinimas === undefined
            ? ''
            : req.query.pavadinimas;

        if (page === null || limit === null || limit > 100) {
            return res.status(400).json({
                error: 'page turi būti teigiamas sveikasis skaičius, o limit - sveikasis skaičius nuo 1 iki 100'
            });
        }

        if (typeof pavadinimas !== 'string') {
            return res.status(400).json({
                error: 'pavadinimas turi būti tekstas'
            });
        }

        const filter = `%${pavadinimas}%`;
        const offset = (page - 1) * limit;
        const countResult = await pool.query(
            'SELECT COUNT(*) FROM apklausa WHERE pavadinimas ILIKE $1',
            [filter]
        );
        const result = await pool.query(
            `SELECT *
             FROM apklausa
             WHERE pavadinimas ILIKE $1
             ORDER BY id
             LIMIT $2 OFFSET $3`,
            [filter, limit, offset]
        );
        const total = Number(countResult.rows[0].count);

        return res.status(200).json({
            page,
            limit,
            total,
            totalPages: Math.ceil(total / limit),
            data: result.rows.map(apklausa => addApklausaLinks(apklausa, req.user))
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: 'Serverio klaida' });
    }
};

const getApklausaById = async (req, res) => {
    try {
        const id = parsePositiveInteger(req.params.id);

        if (id === null) {
            return res.status(400).json({ error: 'Neteisingas apklausos ID' });
        }

        const result = await pool.query(
            'SELECT * FROM apklausa WHERE id = $1',
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Apklausa nerasta' });
        }

        return res.status(200).json(addApklausaLinks(result.rows[0], req.user));
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: 'Serverio klaida' });
    }
};

const createApklausa = async (req, res) => {
    try {
        const body = req.body || {};
        const { pavadinimas, aprasymas } = body;

        if (Object.prototype.hasOwnProperty.call(body, 'kurejas_id')) {
            return res.status(422).json({
                error: 'kurejas_id nustatomas pagal prisijungusį naudotoją'
            });
        }

        if (!isNonEmptyString(pavadinimas)) {
            return res.status(422).json({
                error: 'Pavadinimas yra privalomas ir turi būti netuščias tekstas'
            });
        }

        if (
            aprasymas !== undefined &&
            aprasymas !== null &&
            typeof aprasymas !== 'string'
        ) {
            return res.status(422).json({ error: 'Aprašymas turi būti tekstas arba null' });
        }

        const result = await pool.query(
            `INSERT INTO apklausa (pavadinimas, aprasymas, kurejas_id)
             VALUES ($1, $2, $3)
             RETURNING *`,
            [pavadinimas, aprasymas ?? null, req.user.userId]
        );

        return res.status(201).json(addApklausaLinks(result.rows[0], req.user));
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: 'Serverio klaida' });
    }
};

const updateApklausa = async (req, res) => {
    try {
        const id = parsePositiveInteger(req.params.id);
        const body = req.body || {};
        const { pavadinimas, aprasymas } = body;
        const hasAprasymas = Object.prototype.hasOwnProperty.call(body, 'aprasymas');

        if (Object.prototype.hasOwnProperty.call(body, 'kurejas_id')) {
            return res.status(422).json({
                error: 'Apklausos savininko keisti negalima'
            });
        }

        if (id === null) {
            return res.status(400).json({ error: 'Neteisingas apklausos ID' });
        }

        if (!isNonEmptyString(pavadinimas)) {
            return res.status(422).json({
                error: 'Pavadinimas yra privalomas ir turi būti netuščias tekstas'
            });
        }

        if (
            hasAprasymas &&
            aprasymas !== null &&
            typeof aprasymas !== 'string'
        ) {
            return res.status(422).json({ error: 'Aprašymas turi būti tekstas arba null' });
        }

        const result = await pool.query(
            `UPDATE apklausa
             SET pavadinimas = $1,
                 aprasymas = CASE WHEN $2 THEN $3 ELSE aprasymas END
             WHERE id = $4
             RETURNING *`,
            [pavadinimas, hasAprasymas, aprasymas ?? null, id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Apklausa nerasta' });
        }

        return res.status(200).json(addApklausaLinks(result.rows[0], req.user));
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: 'Serverio klaida' });
    }
};

const deleteApklausa = async (req, res) => {
    try {
        const id = parsePositiveInteger(req.params.id);

        if (id === null) {
            return res.status(400).json({ error: 'Neteisingas apklausos ID' });
        }

        const result = await pool.query(
            'DELETE FROM apklausa WHERE id = $1 RETURNING id',
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Apklausa nerasta' });
        }

        return res.status(204).send();
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: 'Serverio klaida' });
    }
};

const addApklausaLinks = (apklausa, user) => {
    const publicApklausa = { ...apklausa };
    const ownerId = publicApklausa.kurejas_id;
    delete publicApklausa.kurejas_id;

    return {
        ...publicApklausa,
        canManage: Boolean(user && (user.role === 'admin' || ownerId === user.userId)),
        _links: {
            self: `/api/apklausos/${publicApklausa.id}`,
            klausimai: `/api/apklausos/${publicApklausa.id}/klausimai`
        }
    };
};

module.exports = {
    getAllApklausos,
    getApklausaById,
    createApklausa,
    updateApklausa,
    deleteApklausa,
    addApklausaLinks
};
