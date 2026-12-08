require('dotenv').config();
const express = require('express');
const path = require('path');
const fs = require('fs');
const bikes = require('./bikes');
const rules = require('./rules');
const storage = require('./storage');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.static(path.join(__dirname, 'public')));
app.use(express.json());

// Логирование запросов
app.use((req, res, next) => {
  console.log(`${req.method} ${req.url}`);
  next();
});

// GET /
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// GET /bikes
app.get('/bikes', (req, res) => {
  const type = req.query.type;
  let result = bikes;
  if (type) {
    result = bikes.filter(bike => bike.type === type);
  }
  res.json(result);
});

// GET /bikes/:id
app.get('/bikes/:id', (req, res) => {
  const bike = bikes.find(b => b.id === Number(req.params.id));
  if (!bike) return res.status(404).json({ message: 'Велосипед не найден' });
  res.json(bike);
});

// GET /rentals
app.get('/rentals', (req, res) => {
  const rentals = storage.loadRentals();
  res.json(rentals);
});

// POST /rentals
app.post('/rentals', (req, res) => {
  const { customerName, bikeId, hourCount, isWeekend, needsHelmet } = req.body;

  // Проверки строго по порядку
  if (!customerName || customerName.length < 2) {
    return res.status(400).json({ message: 'Укажите имя клиента (минимум 2 символа)' });
  }
  if (!Number.isInteger(hourCount) || hourCount < 1 || hourCount > 8) {
    return res.status(400).json({ message: 'Число часов: целое от 1 до 8' });
  }
  const bike = rules.getBikeById(bikeId);
  if (!bike) {
    return res.status(400).json({ message: 'Нет такого велосипеда' });
  }
  if (!bike.isFree) {
    return res.status(409).json({ message: 'Велосипед уже занят' });
  }

  const totalPrice = rules.calculatePrice(bike, hourCount, isWeekend, needsHelmet);
  const rentals = storage.loadRentals();
  const newId = rentals.length > 0 ? rentals[rentals.length - 1].id + 1 : 1;

  const newRental = {
    id: newId,
    customerName,
    bikeId,
    bikeName: bike.name,
    hourCount,
    isWeekend,
    needsHelmet,
    totalPrice,
  };

  // Помечаем велосипед как занятый в памяти (для простоты)
  bike.isFree = false;

  rentals.push(newRental);
  storage.saveRentals(rentals);

  res.status(201).json(newRental);
});

// Обработчик 404
app.use((req, res) => {
  res.status(404).json({ message: 'Маршрут не найден' });
});

// Обработчик ошибок
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Ошибка сервера' });
});

app.listen(PORT, () => {
  console.log(`Сервер Express запущен: http://localhost:\${PORT}`);
});
