const User = require('../models/User');

const getUsers = async (req, res, next) => {
  try {
    const { role, page = 1, limit = 10 } = req.query;

    let users = await User.getAll();
    if (role) users = users.filter((u) => u.role === role);

    const total = users.length;
    const pageNum = Number(page) || 1;
    const limitNum = Number(limit) || 10;
    const start = (pageNum - 1) * limitNum;
    const paginated = users.slice(start, start + limitNum);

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

const getUserById = async (req, res, next) => {
  try {
    const user = await User.getById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User tidak ditemukan.' });
    res.status(200).json({ success: true, data: user });
  } catch (err) {
    next(err);
  }
};

const updateUser = async (req, res, next) => {
  try {
    const existing = await User.getById(req.params.id);
    if (!existing) return res.status(404).json({ success: false, message: 'User tidak ditemukan.' });

    const { password, ...rest } = req.body; 
    await User.update(req.params.id, {
      name: rest.name ?? existing.name,
      email: rest.email ?? existing.email,
      phone: rest.phone ?? existing.phone,
      role: rest.role ?? existing.role,
    });

    const user = await User.getById(req.params.id);
    res.status(200).json({ success: true, message: 'User berhasil diupdate.', data: user });
  } catch (err) {
    next(err);
  }
};

const deleteUser = async (req, res, next) => {
  try {
    const user = await User.getById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User tidak ditemukan.' });

    await User.delete(req.params.id);
    res.status(200).json({ success: true, message: 'User berhasil dihapus.' });
  } catch (err) {
    next(err);
  }
};

module.exports = { getUsers, getUserById, updateUser, deleteUser };
