require('dotenv').config();
const db = require('./config/db');
const User = require('./models/User');
const Vehicle = require('./models/Vehicle');

const vehicles = [
  { name: 'Honda Brio', type: 'Mobil', category: 'City Car', pricePerDay: 250000, plateNumber: 'BK 1234 XX', transmission: 'Matic', seats: 5, imageUrl: 'foto/brio3.jpg' },
  { name: 'Toyota Avanza', type: 'Mobil', category: 'MPV', pricePerDay: 300000, plateNumber: 'BK 1235 XX', transmission: 'Matic', seats: 7, imageUrl: 'foto/toyota avanza.jpg' },
  { name: 'Toyota Fortuner', type: 'Mobil', category: 'SUV', pricePerDay: 750000, plateNumber: 'BK 1236 XX', transmission: 'Matic', seats: 7, imageUrl: 'foto/toyota fortuner.jpg' },
  { name: 'Toyota Alphard', type: 'Mobil', category: 'Premium', pricePerDay: 2800000, plateNumber: 'BK 1239 XX', transmission: 'Matic', seats: 6, imageUrl: 'foto/toyota alphard.jpg' },
  { name: 'BYD Seal', type: 'Mobil', category: 'Elektrik', pricePerDay: 700000, plateNumber: 'BK 1240 XX', transmission: 'Matic', seats: 5, imageUrl: 'foto/byd.webp' },
  { name: 'Honda Beat', type: 'Motor', category: 'Matic', pricePerDay: 60000, plateNumber: 'BK 1237 XX', transmission: 'Matic', seats: 2, imageUrl: 'foto/motor/honda beat.jpg' },
  { name: 'Yamaha NMAX', type: 'Motor', category: 'Matic', pricePerDay: 120000, plateNumber: 'BK 1238 XX', transmission: 'Matic', seats: 2, imageUrl: 'foto/motor/yamaha nmax.jpg' },
  { name: 'Yamaha R15', type: 'Motor', category: 'Sport', pricePerDay: 110000, plateNumber: 'BK 1241 XX', transmission: 'Manual', seats: 2, imageUrl: 'foto/motor/r15.jpg' },
  { name: 'Honda CRF150L', type: 'Motor', category: 'Trail', pricePerDay: 150000, plateNumber: 'BK 1242 XX', transmission: 'Manual', seats: 2, imageUrl: 'foto/motor/Honda CRF150L.jpg' },
];

const seed = async () => {
  await db.connectDB();

  await db.execute('DELETE FROM rentals');
  await db.execute('DELETE FROM vehicles');
  await db.execute('DELETE FROM users');

  await User.create({
    name: 'Admin Utama',
    email: 'admin@rental.id',
    password: 'admin123',
    role: 'admin',
  });

  for (const v of vehicles) {
    await Vehicle.create(v);
  }

  console.log('Seed selesai.');
  console.log('Login admin -> email: admin@rental.id | password: admin123');
  await db.end();
  process.exit();
};

seed().catch((err) => {
  console.error('Gagal seed:', err.message);
  process.exit(1);
});
