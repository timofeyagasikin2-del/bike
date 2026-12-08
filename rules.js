const bikes = require('./bikes');

function getBikeById(id) {
  return bikes.find(bike => bike.id === id);
}

function calculatePrice(bike, hours, isWeekend, needsHelmet) {
  let price = bike.pricePerHour * hours;

  if (hours >= 4) {
    price *= 0.8; // скидка 20%
  } else if (hours >= 2) {
    price *= 0.9; // скидка 10%
  }

  if (isWeekend) {
    price += 100;
  }

  if (needsHelmet) {
    price += 50;
  }

  return Math.round(price);
}

function validateRental(customerName, hours, bikeId, isWeekend, needsHelmet) {
  if (!customerName || customerName.length < 2) {
    return { valid: false, error: 'Укажите имя клиента (минимум 2 символа)' };
  }
  if (!Number.isInteger(hours) || hours < 1 || hours > 8) {
    return { valid: false, error: 'Число часов: целое от 1 до 8' };
  }
  const bike = getBikeById(bikeId);
  if (!bike) {
    return { valid: false, error: 'Нет такого велосипеда' };
  }
  if (!bike.isFree) {
    return { valid: false, error: 'Велосипед уже занят' };
  }
  return { valid: true, bike, price: calculatePrice(bike, hours, isWeekend, needsHelmet) };
}

module.exports = { getBikeById, calculatePrice, validateRental };
