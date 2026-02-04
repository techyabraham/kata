'use strict';

const express = require('express');
const controller = require('../controllers/logs');
const router = express.Router();

router.get('/stream', controller.streamLogs);

module.exports = router;