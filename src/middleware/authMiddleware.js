const {
    verifyAccessToken
} = require('../utils/token');

const authenticateAccessToken = (req, res, next) => {
    const authorization = req.get('Authorization') || '';
    const match = /^Bearer\s+([^\s]+)$/i.exec(authorization);

    if (!match) {
        return res.status(401).json({ error: 'Reikalingas Bearer access token' });
    }

    try {
        req.user = verifyAccessToken(match[1]);
        return next();
    } catch (error) {
        if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
            return res.status(401).json({ error: 'Negaliojantis arba pasibaigęs access token' });
        }

        return next(error);
    }
};

const authenticateAccessTokenOptional = (req, res, next) => {
    const authorization = req.get('Authorization') || '';
    const match = /^Bearer\s+([^\s]+)$/i.exec(authorization);

    if (!match) {
        return next();
    }

    try {
        req.user = verifyAccessToken(match[1]);
        return next();
    } catch (error) {
        if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
            return next();
        }
        return next(error);
    }
};

module.exports = {
    authenticateAccessToken,
    authenticateAccessTokenOptional
};
