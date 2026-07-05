const express = require('express');
const router = express.Router();
const {
  getVehicles,
  getVehicleById,
  createVehicle,
  updateVehicle,
  deleteVehicle,
} = require('../controllers/vehicleController');
const { verifyToken, requireRole } = require('../middleware/auth');
const { validateVehicle } = require('../middleware/validate');

router.get('/', getVehicles);
router.get('/:id', getVehicleById);
router.post('/', verifyToken, requireRole('admin', 'staff'), validateVehicle, createVehicle);
router.put('/:id', verifyToken, requireRole('admin', 'staff'), updateVehicle);
router.delete('/:id', verifyToken, requireRole('admin'), deleteVehicle);

module.exports = router;
