const express = require('express');
const router = express.Router({ mergeParams: true });
const {
    getHierarchicalAtsakymai
} = require('../controllers/atsakymasController');
const {
    getAllKlausimai,
    getKlausimasById,
    createKlausimas,
    updateKlausimas,
    deleteKlausimas
} = require('../controllers/klausimasController');
const { authenticateAccessToken } = require('../middleware/authMiddleware');
const {
    authorizeRoles,
    requireSurveyOwner,
    authorizeAnswerRead
} = require('../middleware/authorizationMiddleware');

/**
 * @swagger
 * tags:
 *   name: Klausimai
 *   description: Apklausų klausimų valdymas
 */

/**
 * @swagger
 * /api/apklausos/{apklausaId}/klausimai:
 *   get:
 *     summary: Gauti visus apklausos klausimus
 *     tags: [Klausimai]
 *     parameters:
 *       - in: path
 *         name: apklausaId
 *         required: true
 *         schema:
 *           type: integer
 *         description: Apklausos ID
 *       - in: query
 *         name: page
 *         required: false
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *         description: Puslapio numeris
 *       - in: query
 *         name: limit
 *         required: false
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 10
 *         description: Įrašų kiekis viename puslapyje
 *       - in: query
 *         name: tekstas
 *         required: false
 *         schema:
 *           type: string
 *         description: Filtruoti pagal klausimo tekstą
 *     responses:
 *       200:
 *         description: Klausimų sąrašas
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       _links:
 *                         type: object
 *                         properties:
 *                           self:
 *                             type: string
 *                             example: /api/apklausos/1/klausimai/1
 *                           apklausa:
 *                             type: string
 *                             example: /api/apklausos/1
 *                           atsakymai:
 *                             type: string
 *                             example: /api/apklausos/1/klausimai/1/atsakymai
 *       400:
 *         description: Neteisingas apklausos ID, puslapiavimo parametras arba tekstas
 *       404:
 *         description: Apklausa nerasta
 */
router.get('/', getAllKlausimai);
/**
 * @swagger
 * /api/apklausos/{apklausaId}/klausimai/{id}:
 *   get:
 *     summary: Gauti klausimą pagal ID
 *     tags: [Klausimai]
 *     parameters:
 *       - in: path
 *         name: apklausaId
 *         required: true
 *         schema:
 *           type: integer
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Klausimo duomenys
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
 *                       example: /api/apklausos/1/klausimai/1
 *                     apklausa:
 *                       type: string
 *                       example: /api/apklausos/1
 *                     atsakymai:
 *                       type: string
 *                       example: /api/apklausos/1/klausimai/1/atsakymai
 *       400:
 *         description: Neteisingas apklausos arba klausimo ID
 *       404:
 *         description: Klausimas nerastas
 */
router.get('/:id', getKlausimasById);
/**
 * @swagger
 * /api/apklausos/{apklausaId}/klausimai:
 *   post:
 *     summary: Sukurti naują klausimą
 *     tags: [Klausimai]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: apklausaId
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
 *               - klausimo_tekstas
 *               - a_variantas
 *               - b_variantas
 *               - c_variantas
 *               - d_variantas
 *             properties:
 *               klausimo_tekstas:
 *                 type: string
 *                 example: Kokia programavimo kalba jums labiausiai patinka?
 *               a_variantas:
 *                 type: string
 *                 example: Python
 *               b_variantas:
 *                 type: string
 *                 example: Java
 *               c_variantas:
 *                 type: string
 *                 example: C++
 *               d_variantas:
 *                 type: string
 *                 example: JavaScript
 *     responses:
 *       201:
 *         description: Klausimas sėkmingai sukurtas
 *       401:
 *         description: Trūksta arba negalioja access token
 *       403:
 *         description: Apklausą valdo kitas kūrėjas arba nepakanka teisių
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
 *                       example: /api/apklausos/1/klausimai/6
 *                     apklausa:
 *                       type: string
 *                       example: /api/apklausos/1
 *                     atsakymai:
 *                       type: string
 *                       example: /api/apklausos/1/klausimai/6/atsakymai
 *       400:
 *         description: Neteisingas apklausos ID
 *       404:
 *         description: Apklausa nerasta
 *       422:
 *         description: Neteisingi klausimo duomenys
 */
router.post(
    '/',
    authenticateAccessToken,
    authorizeRoles('creator', 'admin'),
    requireSurveyOwner('apklausaId'),
    createKlausimas
);

/**
 * @swagger
 * /api/apklausos/{apklausaId}/klausimai/{id}:
 *   put:
 *     summary: Atnaujinti klausimą
 *     tags: [Klausimai]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: apklausaId
 *         required: true
 *         schema:
 *           type: integer
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - klausimo_tekstas
 *               - a_variantas
 *               - b_variantas
 *               - c_variantas
 *               - d_variantas
 *             properties:
 *               klausimo_tekstas:
 *                 type: string
 *                 example: Kurią programavimo kalbą naudojate dažniausiai?
 *               a_variantas:
 *                 type: string
 *                 example: Python
 *               b_variantas:
 *                 type: string
 *                 example: Java
 *               c_variantas:
 *                 type: string
 *                 example: C++
 *               d_variantas:
 *                 type: string
 *                 example: JavaScript
 *     responses:
 *       200:
 *         description: Klausimas sėkmingai atnaujintas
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
 *                       example: /api/apklausos/1/klausimai/1
 *                     apklausa:
 *                       type: string
 *                       example: /api/apklausos/1
 *                     atsakymai:
 *                       type: string
 *                       example: /api/apklausos/1/klausimai/1/atsakymai
 *       400:
 *         description: Neteisingas apklausos arba klausimo ID
 *       401:
 *         description: Trūksta arba negalioja access token
 *       403:
 *         description: Apklausą valdo kitas kūrėjas arba nepakanka teisių
 *       404:
 *         description: Klausimas nerastas
 *       422:
 *         description: Neteisingi klausimo duomenys
 */
router.put(
    '/:id',
    authenticateAccessToken,
    authorizeRoles('creator', 'admin'),
    requireSurveyOwner('apklausaId'),
    updateKlausimas
);

/**
 * @swagger
 * /api/apklausos/{apklausaId}/klausimai/{id}:
 *   delete:
 *     summary: Ištrinti klausimą
 *     tags: [Klausimai]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: apklausaId
 *         required: true
 *         schema:
 *           type: integer
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       204:
 *         description: Klausimas sėkmingai ištrintas
 *       400:
 *         description: Neteisingas apklausos arba klausimo ID
 *       401:
 *         description: Trūksta arba negalioja access token
 *       403:
 *         description: Apklausą valdo kitas kūrėjas arba nepakanka teisių
 *       404:
 *         description: Klausimas nerastas
 */
router.delete(
    '/:id',
    authenticateAccessToken,
    authorizeRoles('creator', 'admin'),
    requireSurveyOwner('apklausaId'),
    deleteKlausimas
);

router.get(
    '/:klausimasId/atsakymai',
    authenticateAccessToken,
    authorizeRoles('creator', 'admin'),
    authorizeAnswerRead({ hierarchical: true }),
    getHierarchicalAtsakymai
);

module.exports = router;