const express = require('express');
const router = express.Router({ mergeParams: true });

const {
    getAllAtsakymai,
    getAtsakymasById,
    createAtsakymas,
    updateAtsakymas,
    deleteAtsakymas
} = require('../controllers/atsakymasController');
const { authenticateAccessToken } = require('../middleware/authMiddleware');
const {
    authorizeAnswerRead,
    requireAnswerOwner
} = require('../middleware/authorizationMiddleware');

/**
 * @swagger
 * /api/klausimai/{klausimasId}/atsakymai:
 *   get:
 *     summary: Gauti klausimo atsakymų sąrašą
 *     description: >
 *       Grąžina konkretaus klausimo atsakymus.
 *       Galima naudoti puslapiavimą ir filtravimą pagal pasirinktą variantą.
 *     tags: [Atsakymai]
 *     security:
 *       - bearerAuth: []
 *
 *     parameters:
 *       - in: path
 *         name: klausimasId
 *         required: true
 *         schema:
 *           type: integer
 *           minimum: 1
 *         description: Klausimo ID
 *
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
 *         name: variantas
 *         required: false
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 4
 *         description: >
 *           Filtruoti pagal pasirinktą atsakymo variantą:
 *           1 = A, 2 = B, 3 = C, 4 = D
 *         example: 1
 *
 *     responses:
 *       200:
 *         description: Atsakymų sąrašas sėkmingai gautas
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
 *                   example: 20
 *                 totalPages:
 *                   type: integer
 *                   example: 4
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: integer
 *                       klausimas_id:
 *                         type: integer
 *                       pasirinktas_variantas:
 *                         type: integer
 *                         minimum: 1
 *                         maximum: 4
 *                       pateikta:
 *                         type: string
 *                         format: date-time
 *                       _links:
 *                         type: object
 *                         properties:
 *                           self:
 *                             type: string
 *                             example: /api/klausimai/1/atsakymai/1
 *                           collection:
 *                             type: string
 *                             example: /api/klausimai/1/atsakymai
 *       400:
 *         description: Neteisingas ID, puslapiavimo parametras arba variantas
 *       401:
 *         description: Trūksta arba negalioja access token
 *       403:
 *         description: Negalima peržiūrėti šių atsakymų
 *
 *       404:
 *         description: Klausimas nerastas
 */
router.get(
    '/',
    authenticateAccessToken,
    authorizeAnswerRead(),
    getAllAtsakymai
);

/**
 * @swagger
 * /api/klausimai/{klausimasId}/atsakymai/{id}:
 *   get:
 *     summary: Gauti atsakymą pagal ID
 *     tags: [Atsakymai]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: klausimasId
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
 *         description: Atsakymo duomenys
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
 *                       example: /api/klausimai/1/atsakymai/1
 *                     collection:
 *                       type: string
 *                       example: /api/klausimai/1/atsakymai
 *       400:
 *         description: Neteisingas klausimo arba atsakymo ID
 *       401:
 *         description: Trūksta arba negalioja access token
 *       403:
 *         description: Atsakymas priklauso kitam naudotojui arba apklausai
 *       404:
 *         description: Atsakymas nerastas
 */
router.get(
    '/:id',
    authenticateAccessToken,
    authorizeAnswerRead(),
    getAtsakymasById
);

/**
 * @swagger
 * /api/klausimai/{klausimasId}/atsakymai:
 *   post:
 *     summary: Sukurti naują atsakymą
 *     tags: [Atsakymai]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: klausimasId
 *         required: true
 *         schema:
 *           type: integer
 *         description: Klausimo ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - pasirinktas_variantas
 *             properties:
 *               pasirinktas_variantas:
 *                 type: integer
 *                 minimum: 1
 *                 maximum: 4
 *                 example: 2
 *                 description: 1 = A, 2 = B, 3 = C, 4 = D
 *     responses:
 *       201:
 *         description: Atsakymas sėkmingai sukurtas
 *       401:
 *         description: Trūksta arba negalioja access token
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
 *                       example: /api/klausimai/1/atsakymai/1
 *                     collection:
 *                       type: string
 *                       example: /api/klausimai/1/atsakymai
 *       400:
 *         description: Neteisingas klausimo ID
 *       404:
 *         description: Klausimas nerastas
 *       422:
 *         description: Neteisingi atsakymo duomenys
 */
router.post('/', authenticateAccessToken, createAtsakymas);

/**
 * @swagger
 * /api/klausimai/{klausimasId}/atsakymai/{id}:
 *   put:
 *     summary: Atnaujinti atsakymą
 *     tags: [Atsakymai]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: klausimasId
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
 *               - pasirinktas_variantas
 *             properties:
 *               pasirinktas_variantas:
 *                 type: integer
 *                 minimum: 1
 *                 maximum: 4
 *                 example: 3
 *                 description: 1 = A, 2 = B, 3 = C, 4 = D
 *     responses:
 *       200:
 *         description: Atsakymas sėkmingai atnaujintas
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
 *                       example: /api/klausimai/1/atsakymai/1
 *                     collection:
 *                       type: string
 *                       example: /api/klausimai/1/atsakymai
 *       400:
 *         description: Neteisingas klausimo arba atsakymo ID
 *       401:
 *         description: Trūksta arba negalioja access token
 *       403:
 *         description: Atsakymas priklauso kitam naudotojui
 *       404:
 *         description: Atsakymas nerastas
 *       422:
 *         description: Neteisingi atsakymo duomenys
 */
router.put(
    '/:id',
    authenticateAccessToken,
    requireAnswerOwner,
    updateAtsakymas
);

/**
 * @swagger
 * /api/klausimai/{klausimasId}/atsakymai/{id}:
 *   delete:
 *     summary: Ištrinti atsakymą
 *     tags: [Atsakymai]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: klausimasId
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
 *         description: Atsakymas sėkmingai ištrintas
 *       400:
 *         description: Neteisingas klausimo arba atsakymo ID
 *       401:
 *         description: Trūksta arba negalioja access token
 *       403:
 *         description: Atsakymas priklauso kitam naudotojui
 *       404:
 *         description: Atsakymas nerastas
 */
router.delete(
    '/:id',
    authenticateAccessToken,
    requireAnswerOwner,
    deleteAtsakymas
);
/**
 * @swagger
 * /api/apklausos/{apklausaId}/klausimai/{klausimasId}/atsakymai:
 *   get:
 *     summary: Gauti hierarchinius apklausos, klausimo ir atsakymų duomenis
 *     description: >
 *       Grąžina resursą, sukonstruotą iš trijų susijusių esybių:
 *       apklausos, konkretaus jos klausimo ir tam klausimui pateiktų atsakymų.
 *       Endpointas taip pat realizuoja hierarchinį scoping pagal URL.
 *     tags: [Atsakymai]
 *     security:
 *       - bearerAuth: []
 *
 *     parameters:
 *       - in: path
 *         name: apklausaId
 *         required: true
 *         schema:
 *           type: integer
 *           minimum: 1
 *         description: Apklausos ID
 *
 *       - in: path
 *         name: klausimasId
 *         required: true
 *         schema:
 *           type: integer
 *           minimum: 1
 *         description: Klausimo ID
 *
 *     responses:
 *       200:
 *         description: Hierarchiniai duomenys sėkmingai gauti
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *
 *                 apklausa:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: integer
 *                       example: 1
 *                     pavadinimas:
 *                       type: string
 *                       example: Programavimo kalbų apklausa
 *                     aprasymas:
 *                       type: string
 *                     sukurta:
 *                       type: string
 *                       format: date-time
 *                     _links:
 *                       type: object
 *                       properties:
 *                         self:
 *                           type: string
 *                           example: /api/apklausos/1
 *                         klausimai:
 *                           type: string
 *                           example: /api/apklausos/1/klausimai
 *
 *                 klausimas:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: integer
 *                       example: 1
 *                     apklausa_id:
 *                       type: integer
 *                       example: 1
 *                     klausimo_tekstas:
 *                       type: string
 *                       example: Kokia programavimo kalba jums labiausiai patinka?
 *                     a_variantas:
 *                       type: string
 *                       example: Python
 *                     b_variantas:
 *                       type: string
 *                       example: Java
 *                     c_variantas:
 *                       type: string
 *                       example: C++
 *                     d_variantas:
 *                       type: string
 *                       example: JavaScript
 *                     _links:
 *                       type: object
 *                       properties:
 *                         self:
 *                           type: string
 *                           example: /api/apklausos/1/klausimai/1
 *                         apklausa:
 *                           type: string
 *                           example: /api/apklausos/1
 *                         atsakymai:
 *                           type: string
 *                           example: /api/apklausos/1/klausimai/1/atsakymai
 *
 *                 atsakymai:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: integer
 *                         example: 1
 *                       klausimas_id:
 *                         type: integer
 *                         example: 1
 *                       pasirinktas_variantas:
 *                         type: integer
 *                         minimum: 1
 *                         maximum: 4
 *                         example: 2
 *                       pateikta:
 *                         type: string
 *                         format: date-time
 *                       _links:
 *                         type: object
 *                         properties:
 *                           self:
 *                             type: string
 *                             example: /api/klausimai/1/atsakymai/1
 *                           collection:
 *                             type: string
 *                             example: /api/apklausos/1/klausimai/1/atsakymai
 *
 *                 _links:
 *                   type: object
 *                   properties:
 *                     self:
 *                       type: string
 *                       example: /api/apklausos/1/klausimai/1/atsakymai
 *                     apklausa:
 *                       type: string
 *                       example: /api/apklausos/1
 *                     klausimas:
 *                       type: string
 *                       example: /api/apklausos/1/klausimai/1
 *
 *       400:
 *         description: Neteisingas apklausos arba klausimo ID
 *       401:
 *         description: Trūksta arba negalioja access token
 *       403:
 *         description: Apklausą valdo kitas kūrėjas arba nepakanka teisių
 *
 *       404:
 *         description: Apklausa arba klausimas nurodytoje apklausoje nerastas
 */
module.exports = router;