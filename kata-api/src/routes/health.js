'use strict';

const express = require('express');
const { health, status } = require('../controllers/health');
const router = express.Router();

router.get('/health', health);
router.get('/status', status);

module.exports = router;