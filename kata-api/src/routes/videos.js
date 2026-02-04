'use strict';

const express = require('express');
const controller = require('../controllers/videos');
const router = express.Router();

router.get('/', controller.list);

module.exports = router;