const express = require('express');
const router = express.Router();
const {
  getRentals,
  getRentalById,
  createRental,
  updateRental,
  deleteRental,
  confirmPayment,
} = require('../controllers/rentalController');
const { verifyToken, requireRole } = require('../middleware/auth');
const { validateRental } = require('../middleware/validate');

router.get('/', getRentals);
router.get('/:id', getRentalById);
router.post('/', validateRental, createRental); // publik: customer booking dari form.html
router.patch('/:id/pay', confirmPayment); // publik: customer konfirmasi bayar dari pembayaran.html
router.put('/:id', verifyToken, updateRental); // admin: edit tanggal/status
router.delete('/:id', verifyToken, requireRole('admin'), deleteRental);

module.exports = router;
