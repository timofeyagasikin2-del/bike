"use strict";

const TYPE_MAP = {
  "городской": "city",
  "горный": "mountain",
  "детский": "kids",
};

let allBikes = [];


async function loadBikes() {
  try {
    const response = await fetch("/bikes");
    if (!response.ok) throw new Error("Не удалось загрузить велосипеды");
    allBikes = await response.json();
    renderBikes(allBikes);
  } catch (err) {
    console.error("Ошибка загрузки:", err);
  }
}

function renderBikes(bikes) {
  const cards = document.querySelectorAll(".bike-card");
  cards.forEach((card) => {
    const titleEl = card.querySelector("h3");
    if (!titleEl) return;


    const bike = bikes.find((b) => titleEl.textContent.includes(b.name));
    if (!bike) return;

    const statusEl = card.querySelector(".status-free, .status-busy");
    if (statusEl) {
      statusEl.textContent = bike.isFree ? "свободен" : "занят";
      statusEl.className = bike.isFree ? "status-free" : "status-busy";
    }
  });
}

document.addEventListener("DOMContentLoaded", () => {
  loadBikes();

  const form = document.querySelector("form");
  if (!form) return;


  let messageBox = document.getElementById("booking-result");
  if (!messageBox) {
    messageBox = document.createElement("p");
    messageBox.id = "booking-result";
    messageBox.style.marginTop = "12px";
    messageBox.style.fontWeight = "bold";
    form.appendChild(messageBox);
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    messageBox.textContent = "";

    const nameInput = form.querySelector('input[type="text"], input[name*="name"]');
    const selectType = form.querySelector("select");
    const hoursInput = form.querySelector('input[type="number"], input[name*="hour"]');
    const weekendInput = form.querySelector('input[type="radio"][value*="weekend"], input[value*="выходн"], input[name*="weekend"]:checked');
    const helmetInput = form.querySelector('input[type="checkbox"]');

    const customerName = nameInput ? nameInput.value.trim() : "";
    const rawType = selectType ? selectType.value.trim().toLowerCase() : "";
    const mappedType = TYPE_MAP[rawType] || rawType;
    const hourCount = hoursInput ? Number(hoursInput.value) : 0;

    let isWeekend = false;
    const checkedRadio = form.querySelector('input[type="radio"]:checked');
    if (checkedRadio) {
      const labelText = checkedRadio.parentElement ? checkedRadio.parentElement.textContent.toLowerCase() : "";
      isWeekend = checkedRadio.value.includes("weekend") || checkedRadio.value.includes("выходн") || labelText.includes("выходн");
    }

    const needsHelmet = helmetInput ? helmetInput.checked : false;

    const freeBike = allBikes.find((b) => b.type === mappedType && b.isFree);
    if (!freeBike) {
      messageBox.style.color = "#b03030";
      messageBox.textContent = "Ошибка: свободных велосипедов этого типа сейчас нет.";
      return;
    }

    try {
      const response = await fetch("/rentals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName,
          bikeId: freeBike.id,
          hourCount,
          isWeekend,
          needsHelmet,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        messageBox.style.color = "#b03030";
        messageBox.textContent = `Ошибка: ${data.message || "проверьте данные формы"}`;
        return;
      }

      messageBox.style.color = "#1b7a3d";
      messageBox.textContent = `Бронь оформлена! ${data.customerName} — ${data.bikeName}: ${data.totalPrice} ₽`;
      form.reset();
      await loadBikes();
    } catch (err) {
      messageBox.style.color = "#b03030";
      messageBox.textContent = "Ошибка соединения с сервером.";
    }
  });
});