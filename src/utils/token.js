const jwt = require('jsonwebtoken');
const { randomUUID } = require('crypto');

const TOKEN_ISSUER = 'tyrimas-api';
const ACCESS_TOKEN_TYPE = 'access';
const REFRESH_TOKEN_TYPE = 'refresh';
const ACCESS_TOKEN_DEFAULT = '15m';
const REFRESH_TOKEN_DEFAULT = '7d';
const VALID_ROLES = ['respondent', 'creator', 'admin'];

const getTokenConfiguration = () => {
    const accessSecret = process.env.JWT_ACCESS_SECRET;
    const refreshSecret = process.env.JWT_REFRESH_SECRET;

    if (!isStrongSecret(accessSecret) || !isStrongSecret(refreshSecret)) {
        throw new Error('JWT_ACCESS_SECRET ir JWT_REFRESH_SECRET turi būti bent 32 baitų ilgio');
    }

    if (accessSecret === refreshSecret) {
        throw new Error('JWT access ir refresh secret privalo skirtis');
    }

    return {
        accessSecret,
        refreshSecret,
        accessLifetime: parseLifetime(
            process.env.JWT_ACCESS_EXPIRES_IN || ACCESS_TOKEN_DEFAULT
        ),
        refreshLifetime: parseLifetime(
            process.env.JWT_REFRESH_EXPIRES_IN || REFRESH_TOKEN_DEFAULT
        )
    };
};

const createAccessToken = (user) => {
    const { accessSecret, accessLifetime } = getTokenConfiguration();
    const issuedAt = Math.floor(Date.now() / 1000);
    const payload = {
        sub: String(user.id),
        userId: user.id,
        role: user.role,
        tokenType: ACCESS_TOKEN_TYPE,
        iat: issuedAt,
        exp: issuedAt + accessLifetime
    };

    return jwt.sign(payload, accessSecret, { algorithm: 'HS256', issuer: TOKEN_ISSUER });
};

const createRefreshToken = (userId) => {
    const { refreshSecret, refreshLifetime } = getTokenConfiguration();
    const issuedAt = Math.floor(Date.now() / 1000);
    const jti = randomUUID();
    const payload = {
        sub: String(userId),
        userId,
        jti,
        tokenType: REFRESH_TOKEN_TYPE,
        iat: issuedAt,
        exp: issuedAt + refreshLifetime
    };

    return {
        token: jwt.sign(payload, refreshSecret, {
            algorithm: 'HS256',
            issuer: TOKEN_ISSUER
        }),
        jti,
        expiresAt: new Date(payload.exp * 1000)
    };
};

const verifyAccessToken = (token) => {
    const { accessSecret } = getTokenConfiguration();
    const payload = jwt.verify(token, accessSecret, {
        algorithms: ['HS256'],
        issuer: TOKEN_ISSUER
    });

    if (
        typeof payload !== 'object' ||
        payload === null ||
        payload.tokenType !== ACCESS_TOKEN_TYPE ||
        !Number.isSafeInteger(payload.userId) ||
        payload.userId <= 0 ||
        typeof payload.sub !== 'string' ||
        payload.sub !== String(payload.userId) ||
        !VALID_ROLES.includes(payload.role)
    ) {
        throw new jwt.JsonWebTokenError('Netinkami access token duomenys');
    }

    return {
        userId: payload.userId,
        role: payload.role
    };
};

const verifyRefreshToken = (token) => {
    const { refreshSecret } = getTokenConfiguration();
    const payload = jwt.verify(token, refreshSecret, {
        algorithms: ['HS256'],
        issuer: TOKEN_ISSUER
    });

    if (
        typeof payload !== 'object' ||
        payload === null ||
        payload.tokenType !== REFRESH_TOKEN_TYPE ||
        !Number.isSafeInteger(payload.userId) ||
        payload.userId <= 0 ||
        typeof payload.sub !== 'string' ||
        payload.sub !== String(payload.userId) ||
        typeof payload.jti !== 'string' ||
        !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(payload.jti)
    ) {
        throw new jwt.JsonWebTokenError('Netinkami refresh token duomenys');
    }

    return {
        userId: payload.userId,
        jti: payload.jti
    };
};

const assertTokenConfiguration = () => {
    getTokenConfiguration();
};

const isStrongSecret = (secret) =>
    typeof secret === 'string' && Buffer.byteLength(secret, 'utf8') >= 32;

const parseLifetime = (value) => {
    const match = /^([1-9]\d*)(s|m|h|d)$/.exec(value);

    if (!match) {
        throw new Error('JWT galiojimo laikas turi būti nurodytas formatu, pvz., 15m arba 7d');
    }

    const units = { s: 1, m: 60, h: 3600, d: 86400 };
    const seconds = Number(match[1]) * units[match[2]];

    if (!Number.isSafeInteger(seconds) || seconds > 30 * 86400) {
        throw new Error('JWT galiojimo laikas negali viršyti 30 dienų');
    }

    return seconds;
};

module.exports = {
    createAccessToken,
    createRefreshToken,
    verifyAccessToken,
    verifyRefreshToken,
    assertTokenConfiguration
};
