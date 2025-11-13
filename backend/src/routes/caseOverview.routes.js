const express = require('express');
const router = express.Router();
const caseOverviewController = require('../controllers/caseOverview.controller.js');

router.get('/', caseOverviewController.getCaseOverview);

module.exports = router;
