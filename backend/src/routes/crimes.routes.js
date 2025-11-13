const express = require('express');
const router = express.Router();
const crimesController = require('../controllers/crimes.controller.js');
const auth = require('../controllers/auth.controller.js');

router.get('/', crimesController.getAllCrimes);
router.get('/:id', crimesController.getCrimeById);
router.post('/', auth.authenticate, crimesController.createCrime);
router.put('/:id', auth.authenticate, crimesController.updateCrime);
router.delete('/:id', auth.authenticate, crimesController.deleteCrime);

module.exports = router;
