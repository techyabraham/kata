'use strict';

const express = require('express');
const controller = require('../controllers/stream');
const router = express.Router();

router.post('/start', controller.start);
router.post('/stop', controller.stop);
router.post('/restart', controller.restart);
router.get('/state', controller.state);

module.exports = router;