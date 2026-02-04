'use strict';

const express = require('express');
const controller = require('../controllers/playlists');
const router = express.Router();

router.post('/main/build', controller.buildMain);

module.exports = router;