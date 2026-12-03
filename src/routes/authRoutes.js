const express = require('express');
const rateLimit = require('express-rate-limit');
const {
    register,
    login,
    refresh,
    logout,
    me
} = require('../controllers/authController');
const { authenticateAccessToken } = require('../middleware/authMiddleware');

const router = express.Router();
const authRateLimit = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 20,
    standardHeaders: true,
    legacyHeaders: false,
    handler: (req, res) => res.status(429).json({
        error: 'Per daug autentifikacijos užklausų. Bandykite vėliau.'
    })
});

/**
 * @swagger
 * tags:
 *   name: Autentifikacija
 *   description: Registracija, prisijungimas ir žetonų valdymas
 */

/**
 * @swagger
 * /api/auth/register:
 *   post:
 *     summary: Registruoti respondent arba creator naudotoją
 *     tags: [Autentifikacija]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [vardas, email, password]
 *             properties:
 *               vardas:
 *                 type: string
 *               email:
 *                 type: string
 *                 format: email
 *               password:
 *                 type: string
 *                 minLength: 12
 *               role:
 *                 type: string
 *                 enum: [respondent, creator]
 *                 default: respondent
 *     responses:
 *       201:
 *         description: Naudotojas sukurtas; slaptažodis ir jo hash negrąžinami
 *       409:
 *         description: El. pašto adresas jau registruotas
 *       422:
 *         description: Netinkami registracijos duomenys arba neleidžiama rolė
 *       429:
 *         description: Viršytas užklausų limitas
 */
router.post('/register', authRateLimit, register);

/**
 * @swagger
 * /api/auth/login:
 *   post:
 *     summary: Prisijungti ir gauti access bei refresh tokenus
 *     tags: [Autentifikacija]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, password]
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *               password:
 *                 type: string
 *     responses:
 *       200:
 *         description: Tokenai ir vieši naudotojo duomenys
 *       401:
 *         description: Neteisingas el. paštas arba slaptažodis
 *       422:
 *         description: Netinkamas request body
 *       429:
 *         description: Viršytas užklausų limitas
 */
router.post('/login', authRateLimit, login);

/**
 * @swagger
 * /api/auth/refresh:
 *   post:
 *     summary: Pasukti refresh token ir gauti naują tokenų porą
 *     tags: [Autentifikacija]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [refreshToken]
 *             properties:
 *               refreshToken:
 *                 type: string
 *     responses:
 *       200:
 *         description: Nauji access ir refresh tokenai
 *       401:
 *         description: Blogas, pasibaigęs arba jau panaudotas refresh token
 *       422:
 *         description: Trūksta refresh token
 *       429:
 *         description: Viršytas užklausų limitas
 */
router.post('/refresh', authRateLimit, refresh);

/**
 * @swagger
 * /api/auth/logout:
 *   post:
 *     summary: Atšaukti refresh token
 *     tags: [Autentifikacija]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [refreshToken]
 *             properties:
 *               refreshToken:
 *                 type: string
 *     responses:
 *       204:
 *         description: Refresh token atšauktas
 *       401:
 *         description: Refresh token negalioja arba jau atšauktas
 *       422:
 *         description: Trūksta refresh token
 */
router.post('/logout', logout);

/**
 * @swagger
 * /api/auth/me:
 *   get:
 *     summary: Gauti prisijungusio naudotojo duomenis
 *     tags: [Autentifikacija]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Naudotojo duomenys be slaptažodžio hash
 *       401:
 *         description: Access token nėra, negalioja arba pasibaigęs
 *       404:
 *         description: Naudotojas nerastas
 */
router.get('/me', authenticateAccessToken, me);

module.exports = router;
