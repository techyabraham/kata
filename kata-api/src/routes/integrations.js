'use strict';

const express = require('express');
const controller = require('../controllers/integrations');
const router = express.Router();

router.post('/gdrive/sync', controller.sync);

module.exports = router;