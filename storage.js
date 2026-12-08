const fs = require('fs');
const path = require('path');

const rentalsPath = path.join(__dirname, '../data/rentals.json');

function ensureDataDir() {
  const dir = path.join(__dirname, '../data');
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  if (!fs.existsSync(rentalsPath)) {
    fs.writeFileSync(rentalsPath, '');
  }
}

function loadRentals() {
  ensureDataDir();
  const data = fs.readFileSync(rentalsPath, 'utf8');
  return JSON.parse(data);
}

function saveRentals(rentals) {
  ensureDataDir();
  fs.writeFileSync(rentalsPath, JSON.stringify(rentals, null, 2));
}

module.exports = { loadRentals, saveRentals };
