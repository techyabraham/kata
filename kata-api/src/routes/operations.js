'use strict';

const express = require('express');
const controller = require('../controllers/operations');
const router = express.Router();

router.get('/', controller.list);
router.get('/:id', controller.get);

module.exports = router;