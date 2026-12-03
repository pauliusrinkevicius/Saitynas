const pool = require('../config/db');
const { parsePositiveInteger } = require('../utils/validation');

const authorizeRoles = (...allowedRoles) => (req, res, next) => {
    if (!req.user) {
        return res.status(401).json({ error: 'Reikalingas access token' });
    }

    if (!allowedRoles.includes(req.user.role)) {
        return res.status(403).json({ error: 'Neturite teisės atlikti šio veiksmo' });
    }

    return next();
};

const requireSurveyOwner = (parameterName) => async (req, res, next) => {
    const surveyId = parsePositiveInteger(req.params[parameterName]);

    if (surveyId === null) {
        return res.status(400).json({ error: 'Neteisingas apklausos ID' });
    }

    if (req.user.role === 'admin') {
        return next();
    }

    try {
        const result = await pool.query(
            'SELECT kurejas_id FROM apklausa WHERE id = $1',
            [surveyId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Apklausa nerasta' });
        }

        if (result.rows[0].kurejas_id !== req.user.userId) {
            return res.status(403).json({ error: 'Apklausa priklauso kitam kūrėjui' });
        }

        return next();
    } catch (error) {
        return next(error);
    }
};

const authorizeAnswerRead = ({ hierarchical = false } = {}) => async (req, res, next) => {
    const klausimasId = parsePositiveInteger(req.params.klausimasId);

    if (klausimasId === null) {
        return res.status(400).json({ error: 'Neteisingas klausimo ID' });
    }

    const answerId = hierarchical
        ? null
        : req.params.id === undefined
            ? null
            : parsePositiveInteger(req.params.id);
    const apklausaId = hierarchical
        ? parsePositiveInteger(req.params.apklausaId)
        : null;

    if (
        (req.params.id !== undefined && answerId === null) ||
        (hierarchical && apklausaId === null)
    ) {
        return res.status(400).json({ error: 'Neteisingas apklausos, klausimo arba atsakymo ID' });
    }

    if (hierarchical && req.user.role === 'respondent') {
        return res.status(403).json({
            error: 'Respondentai negali peržiūrėti visų klausimo atsakymų'
        });
    }

    if (req.user.role === 'admin') {
        return next();
    }

    try {
        let result;

        if (answerId !== null) {
            result = await pool.query(
                `SELECT a.naudotojas_id, ap.kurejas_id
                 FROM atsakymas a
                 JOIN klausimas k ON k.id = a.klausimas_id
                 JOIN apklausa ap ON ap.id = k.apklausa_id
                 WHERE a.id = $1 AND a.klausimas_id = $2`,
                [answerId, klausimasId]
            );

            if (result.rows.length === 0) {
                return res.status(404).json({ error: 'Atsakymas nerastas' });
            }

            if (req.user.role === 'respondent') {
                if (result.rows[0].naudotojas_id !== req.user.userId) {
                    return res.status(403).json({ error: 'Atsakymas priklauso kitam naudotojui' });
                }
            } else if (result.rows[0].kurejas_id !== req.user.userId) {
                return res.status(403).json({ error: 'Apklausa priklauso kitam kūrėjui' });
            }

            return next();
        }

        result = await pool.query(
            `SELECT ap.kurejas_id
             FROM klausimas k
             JOIN apklausa ap ON ap.id = k.apklausa_id
             WHERE k.id = $1
               AND ($2::integer IS NULL OR k.apklausa_id = $2)`,
            [klausimasId, apklausaId]
        );

        if (result.rows.length === 0) {
            return next();
        }

        if (
            req.user.role === 'creator' &&
            result.rows[0].kurejas_id !== req.user.userId
        ) {
            return res.status(403).json({ error: 'Apklausa priklauso kitam kūrėjui' });
        }

        return next();
    } catch (error) {
        return next(error);
    }
};

const requireAnswerOwner = async (req, res, next) => {
    const klausimasId = parsePositiveInteger(req.params.klausimasId);
    const answerId = parsePositiveInteger(req.params.id);

    if (klausimasId === null || answerId === null) {
        return res.status(400).json({ error: 'Neteisingas klausimo arba atsakymo ID' });
    }

    if (req.user.role === 'admin') {
        return next();
    }

    try {
        const result = await pool.query(
            `SELECT naudotojas_id
             FROM atsakymas
             WHERE id = $1 AND klausimas_id = $2`,
            [answerId, klausimasId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Atsakymas nerastas' });
        }

        if (result.rows[0].naudotojas_id !== req.user.userId) {
            return res.status(403).json({ error: 'Atsakymas priklauso kitam naudotojui' });
        }

        return next();
    } catch (error) {
        return next(error);
    }
};

module.exports = {
    authorizeRoles,
    requireSurveyOwner,
    authorizeAnswerRead,
    requireAnswerOwner
};
