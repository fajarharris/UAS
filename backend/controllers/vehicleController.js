const Vehicle = require('../models/Vehicle');
const getVehicles = async (req, res, next) => {
  try {
    const { type, status, search, page = 1, limit = 10 } = req.query;

    let vehicles = await Vehicle.getAll();
    if (type) vehicles = vehicles.filter((v) => v.type === type);
    if (status) vehicles = vehicles.filter((v) => v.status === status);
    if (search) {
      const term = String(search).toLowerCase();
      vehicles = vehicles.filter((v) => v.name.toLowerCase().includes(term));
    }

    const total = vehicles.length;
    const pageNum = Number(page) || 1;
    const limitNum = Number(limit) || 10;
    const start = (pageNum - 1) * limitNum;
    const paginated = vehicles.slice(start, start + limitNum);

    res.status(200).json({
      success: true,
      count: paginated.length,
      total,
      page: pageNum,
      totalPages: Math.ceil(total / limitNum) || 1,
      data: paginated,
    });
  } catch (err) {
    next(err);
  }
};

const getVehicleById = async (req, res, next) => {
  try {
    const vehicle = await Vehicle.getById(req.params.id);
    if (!vehicle) return res.status(404).json({ success: false, message: 'Kendaraan tidak ditemukan.' });
    res.status(200).json({ success: true, data: vehicle });
  } catch (err) {
    next(err);
  }
};

const createVehicle = async (req, res, next) => {
  try {
    const id = await Vehicle.create(req.body);
    const vehicle = await Vehicle.getById(id);
    res.status(201).json({ success: true, message: 'Kendaraan berhasil ditambahkan.', data: vehicle });
  } catch (err) {
    next(err);
  }
};

const updateVehicle = async (req, res, next) => {
  try {
    const existing = await Vehicle.getById(req.params.id);
    if (!existing) return res.status(404).json({ success: false, message: 'Kendaraan tidak ditemukan.' });

    await Vehicle.update(req.params.id, {
      name: req.body.name ?? existing.name,
      type: req.body.type ?? existing.type,
      category: req.body.category ?? existing.category,
      pricePerDay: req.body.pricePerDay ?? existing.price_per_day,
      plateNumber: req.body.plateNumber ?? existing.plate_number,
      transmission: req.body.transmission ?? existing.transmission,
      seats: req.body.seats ?? existing.seats,
      status: req.body.status ?? existing.status,
      imageUrl: req.body.imageUrl ?? existing.image_url,
    });

    const vehicle = await Vehicle.getById(req.params.id);
    res.status(200).json({ success: true, message: 'Kendaraan berhasil diupdate.', data: vehicle });
  } catch (err) {
    next(err);
  }
};

const deleteVehicle = async (req, res, next) => {
  try {
    const vehicle = await Vehicle.getById(req.params.id);
    if (!vehicle) return res.status(404).json({ success: false, message: 'Kendaraan tidak ditemukan.' });

    await Vehicle.delete(req.params.id);
    res.status(200).json({ success: true, message: 'Kendaraan berhasil dihapus.' });
  } catch (err) {
    next(err);
  }
};

module.exports = { getVehicles, getVehicleById, createVehicle, updateVehicle, deleteVehicle };
