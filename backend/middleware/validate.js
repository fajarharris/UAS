const { body, validationResult } = require('express-validator');

const handleValidation = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Data yang dikirim tidak valid.',
      errors: errors.array().map((e) => ({ field: e.path, message: e.msg })),
    });
  }
  next();
};

const validateRegister = [
  body('name').trim().notEmpty().withMessage('Nama wajib diisi'),
  body('email').isEmail().withMessage('Format email tidak valid').normalizeEmail(),
  body('password').isLength({ min: 6 }).withMessage('Password minimal 6 karakter'),
  body('role').optional().isIn(['admin', 'staff']).withMessage('Role harus admin atau staff'),
  handleValidation,
];

const validateLogin = [
  body('email').isEmail().withMessage('Format email tidak valid'),
  body('password').notEmpty().withMessage('Password wajib diisi'),
  handleValidation,
];

const validateVehicle = [
  body('name').trim().notEmpty().withMessage('Nama kendaraan wajib diisi'),
  body('type').isIn(['Mobil', 'Motor']).withMessage('Tipe harus Mobil atau Motor'),
  body('category').trim().notEmpty().withMessage('Kategori wajib diisi'),
  body('pricePerDay').isFloat({ min: 0 }).withMessage('Harga per hari harus angka positif'),
  body('plateNumber').trim().notEmpty().withMessage('Plat nomor wajib diisi'),
  handleValidation,
];

const validateRental = [
  body('customerName').trim().notEmpty().withMessage('Nama penyewa wajib diisi'),
  body('customerPhone')
    .trim()
    .matches(/^(\+62|62|0)8[1-9][0-9]{6,10}$/)
    .withMessage('Nomor HP tidak valid (gunakan format Indonesia, cth. 0812xxxxxxx)'),
  body('vehicleId').notEmpty().withMessage('Kendaraan wajib dipilih'),
  body('startDate').isISO8601().withMessage('Tanggal ambil tidak valid'),
  body('endDate')
    .isISO8601()
    .withMessage('Tanggal kembali tidak valid')
    .custom((value, { req }) => {
      if (new Date(value) <= new Date(req.body.startDate)) {
        throw new Error('Tanggal kembali harus setelah tanggal ambil');
      }
      return true;
    }),
  handleValidation,
];

module.exports = { validateRegister, validateLogin, validateVehicle, validateRental, handleValidation };
