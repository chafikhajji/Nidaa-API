const express = require('express');
const router = express.Router();
const mosqueController = require('../controllers/mosqueController');
const { apiKeyAuth } = require('../middleware/auth');

/**
 * @swagger
 * /v1/mosques:
 *   get:
 *     summary: Get all mosques
 *     tags: [Mosques]
 *     security:
 *       - ApiKeyAuth: []
 *     parameters:
 *       - in: query
 *         name: region
 *         schema:
 *           type: string
 *         description: Filter by region (e.g., tunis_medina, kairouan)
 *       - in: query
 *         name: style
 *         schema:
 *           type: string
 *         description: Filter by architectural style
 *     responses:
 *       200:
 *         description: List of mosques
 *       401:
 *         description: Unauthorized - Invalid or missing API key
 */
router.get('/', apiKeyAuth, mosqueController.getAll);

/**
 * @swagger
 * /v1/mosques/{id}:
 *   get:
 *     summary: Get mosque by ID
 *     tags: [Mosques]
 *     security:
 *       - ApiKeyAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Mosque ID
 *     responses:
 *       200:
 *         description: Mosque details
 *       404:
 *         description: Mosque not found
 */
router.get('/:id', apiKeyAuth, mosqueController.getById);

/**
 * @swagger
 * /v1/mosques/{id}/visiting-info:
 *   get:
 *     summary: Get visiting information for a mosque
 *     tags: [Mosques]
 *     security:
 *       - ApiKeyAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Visiting information
 */
router.get('/:id/visiting-info', apiKeyAuth, mosqueController.getVisitingInfo);

module.exports = router;