const express = require('express');
const router = express.Router();
const adhanController = require('../controllers/adhanController');
const { apiKeyAuth } = require('../middleware/auth');

/**
 * @swagger
 * /v1/adhan:
 *   get:
 *     summary: Get all adhan recordings
 *     tags: [Adhan]
 *     security:
 *       - ApiKeyAuth: []
 *     parameters:
 *       - in: query
 *         name: mosque_id
 *         schema:
 *           type: string
 *         description: Filter by mosque ID
 *       - in: query
 *         name: tabaa
 *         schema:
 *           type: string
 *         description: Filter by maqam/tabaa (e.g., saba, rast, hijaz)
 *       - in: query
 *         name: prayer_time
 *         schema:
 *           type: string
 *         description: Filter by prayer time (fajr, dhuhr, asr, maghrib, isha)
 *       - in: query
 *         name: tempo
 *         schema:
 *           type: string
 *         description: Filter by tempo (slow, moderate, fast)
 *     responses:
 *       200:
 *         description: List of adhan recordings
 *       401:
 *         description: Unauthorized
 */
router.get('/', apiKeyAuth, adhanController.getAll);

/**
 * @swagger
 * /v1/adhan/{id}:
 *   get:
 *     summary: Get adhan recording by ID
 *     tags: [Adhan]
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
 *         description: Adhan recording details
 *       404:
 *         description: Recording not found
 */
router.get('/:id', apiKeyAuth, adhanController.getById);

/**
 * @swagger
 * /v1/adhan/{id}/stream:
 *   get:
 *     summary: Get streaming URL for adhan audio
 *     tags: [Adhan]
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
 *         description: Audio streaming information
 */
router.get('/:id/stream', apiKeyAuth, adhanController.streamAudio);

module.exports = router;