const fs = require('fs');
const path = require('path');

const logDir = path.join(__dirname, '..', 'logs');
if (!fs.existsSync(logDir)) fs.mkdirSync(logDir, { recursive: true });

const logger = (req, res, next) => {
  const start = Date.now();

  res.on('finish', () => {
    const duration = Date.now() - start;
    const line = `[${new Date().toISOString()}] ${req.method} ${req.originalUrl} - ${res.statusCode} - ${duration}ms - IP:${req.ip}`;

    console.log(line);
    fs.appendFile(path.join(logDir, 'access.log'), line + '\n', (err) => {
      if (err) console.error('[LOGGER] Gagal menulis log ke file:', err.message);
    });
  });

  next();
};

module.exports = logger;
