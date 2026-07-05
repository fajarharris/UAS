const Rental = require('../models/rental');
const Vehicle = require('../models/Vehicle');

const attachVehicle = async (rental) => {
  if (!rental) return rental;
  const vehicle = await Vehicle.getById(rental.vehicle_id);
  return { ...rental, vehicle };
};

const getRentals = async (req, res, next) => {
  try {
    const { status, startDate, endDate, page = 1, limit = 10 } = req.query;

    let rentals = await Rental.getAll();

    if (status) rentals = rentals.filter((r) => r.status === status);
    if (startDate) {
      const from = new Date(startDate);
      rentals = rentals.filter((r) => new Date(r.start_date) >= from);
    }
    if (endDate) {
      const to = new Date(endDate);
      rentals = rentals.filter((r) => new Date(r.start_date) <= to);
    }

    const total = rentals.length;
    const pageNum = Number(page) || 1;
    const limitNum = Number(limit) || 10;
    const start = (pageNum - 1) * limitNum;
    const paginated = rentals.slice(start, start + limitNum);

    const data = await Promise.all(paginated.map(attachVehicle));

    res.status(200).json({
      success: true,
      count: data.length,
      total,
      page: pageNum,
      totalPages: Math.ceil(total / limitNum) || 1,
      data,
    });
  } catch (err) {
    next(err);
  }
};

const getRentalById = async (req, res, next) => {
  try {
    const rental = await Rental.getById(req.params.id);
    if (!rental) return res.status(404).json({ success: false, message: 'Data rental tidak ditemukan.' });
    res.status(200).json({ success: true, data: await attachVehicle(rental) });
  } catch (err) {
    next(err);
  }
};

const createRental = async (req, res, next) => {
  try {
    const vehicle = await Vehicle.getById(req.body.vehicleId);
    if (!vehicle) return res.status(404).json({ success: false, message: 'Kendaraan tidak ditemukan.' });

    const days = Math.ceil(
      (new Date(req.body.endDate) - new Date(req.body.startDate)) / (1000 * 60 * 60 * 24)
    ) || 1;
    const driverFee = req.body.withDriver ? days * 150000 : 0;
    const totalPrice = vehicle.price_per_day * days + driverFee;

    const id = await Rental.create({ ...req.body, totalPrice });
    const rental = await Rental.getById(id);
    const populated = await attachVehicle(rental);
    const io = req.app.get('io');
    if (io) io.emit('newRental', populated);

    res.status(201).json({ success: true, message: 'Rental berhasil dibuat.', data: populated });
  } catch (err) {
    next(err);
  }
};

const updateRental = async (req, res, next) => {
  try {
    const existing = await Rental.getById(req.params.id);
    if (!existing) return res.status(404).json({ success: false, message: 'Data rental tidak ditemukan.' });

    await Rental.update(req.params.id, {
      customerName: req.body.customerName ?? existing.customer_name,
      customerPhone: req.body.customerPhone ?? existing.customer_phone,
      vehicleId: req.body.vehicleId ?? existing.vehicle_id,
      startDate: req.body.startDate ?? existing.start_date,
      endDate: req.body.endDate ?? existing.end_date,
      withDriver: req.body.withDriver ?? existing.with_driver,
      totalPrice: req.body.totalPrice ?? existing.total_price,
      status: req.body.status ?? existing.status,
    });

    const rental = await attachVehicle(await Rental.getById(req.params.id));

    const io = req.app.get('io');
    if (io) io.emit('rentalUpdated', rental);

    res.status(200).json({ success: true, message: 'Rental berhasil diupdate.', data: rental });
  } catch (err) {
    next(err);
  }
};

const confirmPayment = async (req, res, next) => {
  try {
    let rental = await Rental.getById(req.params.id);
    if (!rental) return res.status(404).json({ success: false, message: 'Data rental tidak ditemukan.' });

    if (rental.status === 'Lunas') {
      return res.status(200).json({ success: true, message: 'Rental ini sudah lunas.', data: await attachVehicle(rental) });
    }
    if (rental.status === 'Dibatalkan') {
      return res.status(400).json({ success: false, message: 'Rental ini sudah dibatalkan, tidak bisa dibayar.' });
    }

    await Rental.updateStatus(req.params.id, 'Lunas');
    rental = await attachVehicle(await Rental.getById(req.params.id));

    const io = req.app.get('io');
    if (io) io.emit('rentalUpdated', rental);

    res.status(200).json({ success: true, message: 'Pembayaran dikonfirmasi.', data: rental });
  } catch (err) {
    next(err);
  }
};

const deleteRental = async (req, res, next) => {
  try {
    const rental = await Rental.getById(req.params.id);
    if (!rental) return res.status(404).json({ success: false, message: 'Data rental tidak ditemukan.' });

    await Rental.delete(req.params.id);

    const io = req.app.get('io');
    if (io) io.emit('rentalDeleted', { id: req.params.id });

    res.status(200).json({ success: true, message: 'Rental berhasil dihapus.' });
  } catch (err) {
    next(err);
  }
};

module.exports = { getRentals, getRentalById, createRental, updateRental, deleteRental, confirmPayment };
