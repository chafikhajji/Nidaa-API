const express = require('express');
const router = express.Router();
const intangibleController = require('../controllers/intangibleController');
const { apiKeyAuth } = require('../middleware/auth');

/**
 * @swagger
 * /v1/intangible:
 *   get:
 *     summary: Get all intangible heritage practices
 *     tags: [Intangible]
 *     security:
 *       - ApiKeyAuth: []
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [stable, vulnerable, endangered, critical]
 *         description: Filter by preservation status
 *       - in: query
 *         name: type
 *         schema:
 *           type: string
 *           enum: [sonic, ritual, temporal]
 *         description: Filter by heritage type
 *       - in: query
 *         name: urgency_min
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 5
 *         description: Filter by minimum urgency level
 *     responses:
 *       200:
 *         description: List of intangible heritage practices
 */
router.get('/', apiKeyAuth, intangibleController.getAll);

/**
 * @swagger
 * /v1/intangible/endangered:
 *   get:
 *     summary: Get endangered practices requiring urgent preservation
 *     tags: [Intangible]
 *     security:
 *       - ApiKeyAuth: []
 *     responses:
 *       200:
 *         description: List of endangered practices
 */
router.get('/endangered', apiKeyAuth, intangibleController.getEndangered);

/**
 * @swagger
 * /v1/intangible/{id}:
 *   get:
 *     summary: Get intangible heritage practice by ID
 *     tags: [Intangible]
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
 *         description: Practice details
 *       404:
 *         description: Practice not found
 */
router.get('/:id', apiKeyAuth, intangibleController.getById);

module.exports = router;