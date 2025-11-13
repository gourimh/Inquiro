const express = require('express');
const router = express.Router();
const casesController = require('../controllers/cases.controller.js');
const auth = require('../controllers/auth.controller.js');

router.get('/', casesController.getAllCases);
router.get('/:id', casesController.getCaseById);
router.post('/', auth.authenticate, casesController.createCase);
router.put('/:id', auth.authenticate, casesController.updateCase);
router.delete('/:id', auth.authenticate, casesController.deleteCase);

module.exports = router;
