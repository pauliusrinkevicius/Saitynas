const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const pool = require('../config/db');
const {
    createAccessToken,
    createRefreshToken,
    verifyRefreshToken
} = require('../utils/token');
const { isNonEmptyString } = require('../utils/validation');

const SALT_ROUNDS = 12;
const PASSWORD_MIN_LENGTH = 12;
const ALLOWED_REGISTRATION_ROLES = ['respondent', 'creator'];
const DUMMY_PASSWORD_HASH = bcrypt.hashSync(
    crypto.randomBytes(48).toString('base64url'),
    SALT_ROUNDS
);

const register = async (req, res) => {
    const body = req.body || {};
    const { vardas, email, password } = body;
    const role = body.role === undefined ? 'respondent' : body.role;

    if (
        !isNonEmptyString(vardas) ||
        !isValidEmail(email) ||
        !isNonEmptyString(password) ||
        password.length < PASSWORD_MIN_LENGTH ||
        Buffer.byteLength(password, 'utf8') > 72 ||
        !ALLOWED_REGISTRATION_ROLES.includes(role) ||
        Object.prototype.hasOwnProperty.call(body, 'slaptazodzio_hash')
    ) {
        return res.status(422).json({
            error: 'Nurodykite vardą, galiojantį el. paštą, bent 12 simbolių slaptažodį ir respondent arba creator rolę'
        });
    }

    try {
        const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
        const result = await pool.query(
            `INSERT INTO naudotojas (vardas, email, slaptazodzio_hash, role)
             VALUES ($1, $2, $3, $4)
             RETURNING id, vardas, email, role, sukurta`,
            [vardas.trim(), email.trim().toLowerCase(), passwordHash, role]
        );

        return res.status(201).json({ user: result.rows[0] });
    } catch (error) {
        if (error.code === '23505') {
            return res.status(409).json({ error: 'Šis el. pašto adresas jau registruotas' });
        }

        console.error(error);
        return res.status(500).json({ error: 'Serverio klaida' });
    }
};

const login = async (req, res) => {
    const body = req.body || {};
    const { email, password } = body;

    if (
        !isValidEmail(email) ||
        !isNonEmptyString(password) ||
        Buffer.byteLength(password, 'utf8') > 72
    ) {
        return res.status(422).json({
            error: 'Nurodykite galiojantį el. paštą ir slaptažodį'
        });
    }

    try {
        const result = await pool.query(
            `SELECT id, vardas, email, slaptazodzio_hash, role
             FROM naudotojas
             WHERE email = $1`,
            [email.trim().toLowerCase()]
        );
        const user = result.rows[0];
        const passwordMatches = await bcrypt.compare(
            password,
            user ? user.slaptazodzio_hash : DUMMY_PASSWORD_HASH
        );

        if (!user || !passwordMatches) {
            return res.status(401).json({
                error: 'Neteisingas el. paštas arba slaptažodis'
            });
        }

        const { refreshToken, accessToken } = await issueTokenPair(user);

        return res.status(200).json({
            accessToken,
            refreshToken,
            user: {
                id: user.id,
                vardas: user.vardas,
                email: user.email,
                role: user.role
            }
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: 'Serverio klaida' });
    }
};

const refresh = async (req, res) => {
    const refreshToken = req.body && req.body.refreshToken;

    if (!isNonEmptyString(refreshToken)) {
        return res.status(422).json({ error: 'refreshToken yra privalomas' });
    }

    let claims;
    try {
        claims = verifyRefreshToken(refreshToken);
    } catch (error) {
        if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
            return res.status(401).json({ error: 'Negaliojantis arba pasibaigęs refresh token' });
        }

        console.error(error);
        return res.status(500).json({ error: 'Serverio klaida' });
    }

    const client = await pool.connect();
    let transactionStarted = false;

    try {
        await client.query('BEGIN');
        transactionStarted = true;

        const storedToken = await client.query(
            `SELECT jti
             FROM refresh_token
             WHERE jti = $1
               AND naudotojas_id = $2
               AND revoked_at IS NULL
               AND expires_at > CURRENT_TIMESTAMP
             FOR UPDATE`,
            [claims.jti, claims.userId]
        );

        if (storedToken.rows.length === 0) {
            await client.query('ROLLBACK');
            transactionStarted = false;
            return res.status(401).json({ error: 'Refresh token atšauktas arba nerastas' });
        }

        const userResult = await client.query(
            'SELECT id, role FROM naudotojas WHERE id = $1',
            [claims.userId]
        );

        if (userResult.rows.length === 0) {
            await client.query('ROLLBACK');
            transactionStarted = false;
            return res.status(401).json({ error: 'Naudotojas neberastas' });
        }

        const revokeResult = await client.query(
            `UPDATE refresh_token
             SET revoked_at = CURRENT_TIMESTAMP
             WHERE jti = $1 AND revoked_at IS NULL
             RETURNING jti`,
            [claims.jti]
        );

        if (revokeResult.rows.length === 0) {
            await client.query('ROLLBACK');
            transactionStarted = false;
            return res.status(401).json({ error: 'Refresh token jau panaudotas' });
        }

        const tokens = createTokenPair(userResult.rows[0]);
        await client.query(
            `INSERT INTO refresh_token (jti, naudotojas_id, expires_at)
             VALUES ($1, $2, $3)`,
            [tokens.refresh.jti, claims.userId, tokens.refresh.expiresAt]
        );
        await client.query('COMMIT');
        transactionStarted = false;

        return res.status(200).json({
            accessToken: tokens.accessToken,
            refreshToken: tokens.refresh.token
        });
    } catch (error) {
        if (transactionStarted) {
            await client.query('ROLLBACK');
        }

        console.error(error);
        return res.status(500).json({ error: 'Serverio klaida' });
    } finally {
        client.release();
    }
};

const logout = async (req, res) => {
    const refreshToken = req.body && req.body.refreshToken;

    if (!isNonEmptyString(refreshToken)) {
        return res.status(422).json({ error: 'refreshToken yra privalomas' });
    }

    let claims;
    try {
        claims = verifyRefreshToken(refreshToken);
    } catch (error) {
        if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
            return res.status(401).json({ error: 'Negaliojantis arba pasibaigęs refresh token' });
        }

        console.error(error);
        return res.status(500).json({ error: 'Serverio klaida' });
    }

    try {
        const result = await pool.query(
            `UPDATE refresh_token
             SET revoked_at = CURRENT_TIMESTAMP
             WHERE jti = $1
               AND naudotojas_id = $2
               AND revoked_at IS NULL
               AND expires_at > CURRENT_TIMESTAMP
             RETURNING jti`,
            [claims.jti, claims.userId]
        );

        if (result.rows.length === 0) {
            return res.status(401).json({ error: 'Refresh token atšauktas arba nerastas' });
        }

        return res.status(204).send();
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: 'Serverio klaida' });
    }
};

const me = async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT id, vardas, email, role, sukurta
             FROM naudotojas
             WHERE id = $1`,
            [req.user.userId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Naudotojas nerastas' });
        }

        return res.status(200).json({ user: result.rows[0] });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: 'Serverio klaida' });
    }
};

const issueTokenPair = async (user) => {
    const tokens = createTokenPair(user);
    await pool.query(
        `INSERT INTO refresh_token (jti, naudotojas_id, expires_at)
         VALUES ($1, $2, $3)`,
        [tokens.refresh.jti, user.id, tokens.refresh.expiresAt]
    );

    return {
        accessToken: tokens.accessToken,
        refreshToken: tokens.refresh.token
    };
};

const createTokenPair = (user) => ({
    accessToken: createAccessToken(user),
    refresh: createRefreshToken(user.id)
});

const isValidEmail = (email) =>
    typeof email === 'string' &&
    email.length <= 320 &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

module.exports = {
    register,
    login,
    refresh,
    logout,
    me
};
