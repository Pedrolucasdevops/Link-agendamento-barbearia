const dateList = document.querySelector("#date-list");
const timeList = document.querySelector("#time-list");
const selectedDateLabel = document.querySelector("#selected-date-label");
const confirmation = document.querySelector("#confirmation");
const confirmationMessage = document.querySelector("#confirmation-message");
const whatsappLink = document.querySelector("#whatsapp-link");
const customerName = document.querySelector("#customer-name");
const customerPhone = document.querySelector("#customer-phone");

const dayNames = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"];
const monthNames = [
  "janeiro",
  "fevereiro",
  "março",
  "abril",
  "maio",
  "junho",
  "julho",
  "agosto",
  "setembro",
  "outubro",
  "novembro",
  "dezembro",
];
const availableTimes = ["09:00", "10:00", "11:00", "13:00", "14:00", "15:00", "16:00", "17:00"];
let dateOffset = 0;
let selectedDate;
let selectedTime = "";
let selectedService = document.querySelector(".service-option.selected");
let selectedBarber = document.querySelector(".barber-option.selected");

function formatDate(date) {
  return `${date.getDate()} de ${monthNames[date.getMonth()]}`;
}

function renderDates() {
  dateList.replaceChildren();
  const today = new Date();
  today.setHours(12, 0, 0, 0);
  today.setDate(today.getDate() + dateOffset);

  for (let index = 0; index < 5; index += 1) {
    const date = new Date(today);
    date.setDate(today.getDate() + index);

    const button = document.createElement("button");
    button.type = "button";
    button.className = "date-option";
    button.setAttribute("aria-pressed", "false");
    button.setAttribute("aria-label", `${dayNames[date.getDay()]}, ${formatDate(date)}`);
    button.innerHTML = `
      <span>${index === 0 && dateOffset === 0 ? "hoje" : dayNames[date.getDay()]}</span>
      <strong>${String(date.getDate()).padStart(2, "0")}</strong>
      <small>${monthNames[date.getMonth()].slice(0, 3)}</small>
    `;
    button.addEventListener("click", () => selectDate(date, button));
    dateList.append(button);

    if (selectedDate && date.toDateString() === selectedDate.toDateString()) {
      selectDate(date, button, false);
    }
  }

  if (!selectedDate || ![...dateList.children].some((button) => button.classList.contains("selected"))) {
    selectDate(today, dateList.firstElementChild, false);
  }
}

function renderTimes() {
  timeList.replaceChildren();
  selectedTime = "";
  availableTimes.forEach((time) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "time-option";
    button.textContent = time;
    button.setAttribute("aria-pressed", "false");
    button.addEventListener("click", () => {
      timeList.querySelectorAll(".time-option").forEach((option) => {
        option.classList.remove("selected");
        option.setAttribute("aria-pressed", "false");
      });
      button.classList.add("selected");
      button.setAttribute("aria-pressed", "true");
      selectedTime = time;
      confirmation.hidden = true;
    });
    timeList.append(button);
  });
}

function selectDate(date, button, resetTime = true) {
  selectedDate = date;
  dateList.querySelectorAll(".date-option").forEach((option) => {
    option.classList.remove("selected");
    option.setAttribute("aria-pressed", "false");
  });
  button.classList.add("selected");
  button.setAttribute("aria-pressed", "true");
  selectedDateLabel.textContent = formatDate(date);
  confirmation.hidden = true;
  if (resetTime) renderTimes();
}

document.querySelector("#previous-dates").addEventListener("click", () => {
  dateOffset = Math.max(0, dateOffset - 5);
  renderDates();
});

document.querySelector("#next-dates").addEventListener("click", () => {
  dateOffset += 5;
  renderDates();
});

document.querySelectorAll(".service-option").forEach((button) => {
  button.addEventListener("click", () => {
    selectedService.classList.remove("selected");
    selectedService.setAttribute("aria-pressed", "false");
    selectedService = button;
    selectedService.classList.add("selected");
    selectedService.setAttribute("aria-pressed", "true");
    confirmation.hidden = true;
  });
});

document.querySelectorAll(".barber-option").forEach((button) => {
  button.addEventListener("click", () => {
    selectedBarber.classList.remove("selected");
    selectedBarber.setAttribute("aria-pressed", "false");
    selectedBarber = button;
    selectedBarber.classList.add("selected");
    selectedBarber.setAttribute("aria-pressed", "true");
    confirmation.hidden = true;
  });
});

customerName.addEventListener("input", () => {
  customerName.setCustomValidity("");
  confirmation.hidden = true;
});

customerPhone.addEventListener("input", () => {
  customerPhone.setCustomValidity("");
  confirmation.hidden = true;
});

document.querySelector("#confirm-button").addEventListener("click", () => {
  customerName.setCustomValidity(
    customerName.value.trim() ? "" : "Informe seu nome para continuar.",
  );
  if (!customerName.reportValidity()) return;

  const phoneDigits = customerPhone.value.replace(/\D/g, "");
  const hasCountryCode = phoneDigits.startsWith("55") && [12, 13].includes(phoneDigits.length);
  const nationalPhone = hasCountryCode ? phoneDigits.slice(2) : phoneDigits;
  if (![10, 11].includes(nationalPhone.length)) {
    customerPhone.setCustomValidity("Informe um telefone com DDD e número (10 ou 11 dígitos).");
    customerPhone.reportValidity();
    return;
  }
  customerPhone.setCustomValidity("");
  if (!customerPhone.reportValidity()) return;

  if (!selectedTime) {
    confirmationMessage.textContent = "Selecione um horário disponível para continuar.";
    whatsappLink.hidden = true;
    confirmation.hidden = false;
    timeList.querySelector(".time-option")?.focus();
    return;
  }

  const message = [
    `Olá, ${customerName.value.trim()}! Seu agendamento foi realizado com sucesso.`,
    "",
    `• Profissional: ${selectedBarber.dataset.barber}`,
    `• Quando: ${formatDate(selectedDate)} às ${selectedTime}`,
    "• Onde: Barba Roxa (endereço incompleto)",
    "",
    "Lembrete: Tente chegar com 5 minutinhos de antecedência.",
    "Obrigado!",
  ].join("\n");

  confirmationMessage.textContent = message;
  const appointment = {
    id: `ag-${Date.now()}`,
    name: customerName.value.trim(),
    phone: hasCountryCode ? phoneDigits : `55${phoneDigits}`,
    service: selectedService.dataset.service,
    barber: selectedBarber.dataset.barber,
    date: selectedDate.toISOString(),
    time: selectedTime,
    status: "Confirmado",
  };
  const storedAppointments = JSON.parse(localStorage.getItem("barbaRoxaAppointments") || "[]");
  storedAppointments.unshift(appointment);
  localStorage.setItem("barbaRoxaAppointments", JSON.stringify(storedAppointments));

  whatsappLink.href =
    `https://wa.me/${hasCountryCode ? phoneDigits : `55${phoneDigits}`}` +
    `?text=${encodeURIComponent(message)}`;
  whatsappLink.hidden = false;
  confirmation.hidden = false;
});

renderTimes();
renderDates();
