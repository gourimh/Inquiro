const express = require('express');
const router = express.Router();
const suspectsController = require('../controllers/suspects.controller.js');
const auth = require('../controllers/auth.controller.js');

router.get('/', suspectsController.getAllSuspects);
router.get('/:id', suspectsController.getSuspectById);
router.post('/', auth.authenticate, suspectsController.createSuspect);
router.put('/:id', auth.authenticate, suspectsController.updateSuspect);
router.delete('/:id', auth.authenticate, suspectsController.deleteSuspect);

module.exports = router;
