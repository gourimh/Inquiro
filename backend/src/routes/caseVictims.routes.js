const express = require('express');
const router = express.Router();
const caseVictimsController = require('../controllers/caseVictims.controller.js');
const auth = require('../controllers/auth.controller.js');

router.get('/', caseVictimsController.getAllCaseVictims);
router.post('/', auth.authenticate, caseVictimsController.assignVictimToCase);
router.delete('/', auth.authenticate, caseVictimsController.removeVictimFromCase);

module.exports = router;
