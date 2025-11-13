const express = require('express');
const router = express.Router();
const caseSuspectsController = require('../controllers/caseSuspects.controller.js');
const auth = require('../controllers/auth.controller.js');

router.get('/', caseSuspectsController.getAllCaseSuspects);
router.post('/', auth.authenticate, caseSuspectsController.assignSuspectToCase);
router.delete('/', auth.authenticate, caseSuspectsController.removeSuspectFromCase);

module.exports = router;
