const express = require('express');
const router = express.Router();
const victimsController = require('../controllers/victims.controller.js');
const auth = require('../controllers/auth.controller.js');

// CRUD routes
router.get('/', victimsController.getAllVictims);
router.get('/:id', victimsController.getVictimById);
router.post('/', auth.authenticate, victimsController.createVictim);
router.put('/:id', auth.authenticate, victimsController.updateVictim);
router.delete('/:id', auth.authenticate, victimsController.deleteVictim);

module.exports = router;
