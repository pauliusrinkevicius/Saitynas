const express = require('express');
const router = express.Router();

const {
    getAllApklausos,
    getApklausaById,
    createApklausa,
    updateApklausa,
    deleteApklausa
} = require('../controllers/apklausaController');
const {
    authenticateAccessToken,
    authenticateAccessTokenOptional
} = require('../middleware/authMiddleware');
const {
    authorizeRoles,
    requireSurveyOwner
} = require('../middleware/authorizationMiddleware');

/**
 * @swagger
 * tags:
 *   name: Apklausos
 *   description: Apklausų valdymas
 */


/**
 * @swagger
 * /api/apklausos:
 *   get:
 *     summary: Gauti apklausų sąrašą
 *     description: >
 *       Grąžina apklausų sąrašą. Galima naudoti puslapiavimą
 *       ir filtravimą pagal apklausos pavadinimą.
 *     tags: [Apklausos]
 *
 *     parameters:
 *       - in: query
 *         name: page
 *         required: false
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *         description: Puslapio numeris
 *
 *       - in: query
 *         name: limit
 *         required: false
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 10
 *         description: Įrašų kiekis viename puslapyje
 *
 *       - in: query
 *         name: pavadinimas
 *         required: false
 *         schema:
 *           type: string
 *         description: Filtruoti apklausas pagal pavadinimą
 *         example: programavimo
 *
 *     responses:
 *       200:
 *         description: Apklausų sąrašas sėkmingai gautas
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 page:
 *                   type: integer
 *                   example: 1
 *                 limit:
 *                   type: integer
 *                   example: 5
 *                 total:
 *                   type: integer
 *                   example: 10
 *                 totalPages:
 *                   type: integer
 *                   example: 2
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: integer
 *                         example: 1
 *                       pavadinimas:
 *                         type: string
 *                         example: Programavimo kalbų apklausa
 *                       aprasymas:
 *                         type: string
 *                         example: Apklausa apie programavimo kalbas
 *                       sukurta:
 *                         type: string
 *                         format: date-time
 *                       _links:
 *                         type: object
 *                         properties:
 *                           self:
 *                             type: string
 *                             example: /api/apklausos/1
 *                           klausimai:
 *                             type: string
 *                             example: /api/apklausos/1/klausimai
 *       400:
 *         description: Neteisingi puslapiavimo parametrai arba pavadinimo filtras
 */
router.get('/', authenticateAccessTokenOptional, getAllApklausos);

/**
 * @swagger
 * /api/apklausos/{id}:
 *   get:
 *     summary: Gauti apklausą pagal ID
 *     tags: [Apklausos]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Apklausos ID
 *     responses:
 *       200:
 *         description: Apklausos duomenys
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 _links:
 *                   type: object
 *                   properties:
 *                     self:
 *                       type: string
 *                       example: /api/apklausos/1
 *                     klausimai:
 *                       type: string
 *                       example: /api/apklausos/1/klausimai
 *       400:
 *         description: Neteisingas apklausos ID
 *       404:
 *         description: Apklausa nerasta
 */
router.get('/:id', authenticateAccessTokenOptional, getApklausaById);

/**
 * @swagger
 * /api/apklausos:
 *   post:
 *     summary: Sukurti naują apklausą
 *     tags: [Apklausos]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - pavadinimas
 *             properties:
 *               pavadinimas:
 *                 type: string
 *                 example: Programavimo kalbų apklausa
 *               aprasymas:
 *                 type: string
 *                 example: Apklausa apie mėgstamas programavimo kalbas
 *     responses:
 *       201:
 *         description: Apklausa sėkmingai sukurta
 *       401:
 *         description: Trūksta arba negalioja access token
 *       403:
 *         description: Reikalinga creator arba admin rolė
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 _links:
 *                   type: object
 *                   properties:
 *                     self:
 *                       type: string
 *                       example: /api/apklausos/11
 *                     klausimai:
 *                       type: string
 *                       example: /api/apklausos/11/klausimai
 *       422:
 *         description: Neteisingi apklausos duomenys
 */
router.post(
    '/',
    authenticateAccessToken,
    authorizeRoles('creator', 'admin'),
    createApklausa
);

/**
 * @swagger
 * /api/apklausos/{id}:
 *   put:
 *     summary: Atnaujinti apklausą
 *     tags: [Apklausos]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Apklausos ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - pavadinimas
 *             properties:
 *               pavadinimas:
 *                 type: string
 *                 example: Atnaujinta apklausa
 *               aprasymas:
 *                 type: string
 *                 example: Atnaujintas apklausos aprašymas
 *     responses:
 *       200:
 *         description: Apklausa sėkmingai atnaujinta
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 _links:
 *                   type: object
 *                   properties:
 *                     self:
 *                       type: string
 *                       example: /api/apklausos/1
 *                     klausimai:
 *                       type: string
 *                       example: /api/apklausos/1/klausimai
 *       400:
 *         description: Neteisingas apklausos ID
 *       401:
 *         description: Trūksta arba negalioja access token
 *       403:
 *         description: Apklausa priklauso kitam kūrėjui arba nepakanka teisių
 *       404:
 *         description: Apklausa nerasta
 *       422:
 *         description: Neteisingi apklausos duomenys
 */
router.put(
    '/:id',
    authenticateAccessToken,
    authorizeRoles('creator', 'admin'),
    requireSurveyOwner('id'),
    updateApklausa
);

/**
 * @swagger
 * /api/apklausos/{id}:
 *   delete:
 *     summary: Ištrinti apklausą
 *     tags: [Apklausos]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Apklausos ID
 *     responses:
 *       204:
 *         description: Apklausa sėkmingai ištrinta
 *       400:
 *         description: Neteisingas apklausos ID
 *       401:
 *         description: Trūksta arba negalioja access token
 *       403:
 *         description: Apklausa priklauso kitam kūrėjui arba nepakanka teisių
 *       404:
 *         description: Apklausa nerasta
 */
router.delete(
    '/:id',
    authenticateAccessToken,
    authorizeRoles('creator', 'admin'),
    requireSurveyOwner('id'),
    deleteApklausa
);

module.exports = router;