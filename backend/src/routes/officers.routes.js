const express = require('express');
const router = express.Router();
const officersController = require('../controllers/officers.controller.js');
const auth = require('../controllers/auth.controller.js');

router.get('/', officersController.getAllOfficers);
router.get('/:id', officersController.getOfficerById);
router.post('/', auth.authenticate, officersController.createOfficer);
router.put('/:id', auth.authenticate, officersController.updateOfficer);
router.delete('/:id', auth.authenticate, officersController.deleteOfficer);

module.exports = router;
