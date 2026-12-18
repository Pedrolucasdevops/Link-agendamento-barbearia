const monthNames = [
  "janeiro", "fevereiro", "março", "abril", "maio", "junho",
  "julho", "agosto", "setembro", "outubro", "novembro", "dezembro",
];

const demoAppointments = [
  {
    id: "demo-1",
    name: "Rafael Santos",
    phone: "553899990000",
    service: "Corte + barba",
    barber: "Lucas",
    date: new Date().toISOString(),
    time: "09:00",
    status: "Confirmado",
  },
  {
    id: "demo-2",
    name: "Pedro Oliveira",
    phone: "553899991111",
    service: "Corte clássico",
    barber: "Lucas",
    date: new Date().toISOString(),
    time: "10:30",
    status: "Em atendimento",
  },
  {
    id: "demo-3",
    name: "Matheus Lima",
    phone: "553899992222",
    service: "Barba completa",
    barber: "Lucas",
    date: new Date().toISOString(),
    time: "14:00",
    status: "Confirmado",
  },
];

const storedAppointments = JSON.parse(localStorage.getItem("barbaRoxaAppointments") || "[]");
let appointments = [...storedAppointments, ...demoAppointments];
let selectedDay = new Date();
selectedDay.setHours(12, 0, 0, 0);
let activeFilter = "todos";

const appointmentList = document.querySelector("#appointment-list");
const agendaDate = document.querySelector("#agenda-date");
const searchInput = document.querySelector("#appointment-search");

function formatDay(date) {
  const today = new Date();
  today.setHours(12, 0, 0, 0);
  const prefix = date.toDateString() === today.toDateString()
    ? "Hoje"
    : date.toLocaleDateString("pt-BR", { weekday: "long" });
  return `${prefix}, ${date.getDate()} de ${monthNames[date.getMonth()]}`;
}

function isSameDay(dateValue, day) {
  const date = new Date(dateValue);
  return date.toDateString() === day.toDateString();
}

function statusClass(status) {
  return status.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/\s+/g, "-");
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function saveAppointments() {
  const onlineAppointments = appointments.filter((appointment) => appointment.id.startsWith("ag-"));
  localStorage.setItem("barbaRoxaAppointments", JSON.stringify(onlineAppointments));
}

function updateStats() {
  const dayAppointments = appointments.filter((appointment) => isSameDay(appointment.date, selectedDay));
  document.querySelector("#total-count").textContent = dayAppointments.length;
  document.querySelector("#confirmed-count").textContent =
    dayAppointments.filter((appointment) => appointment.status === "Confirmado").length;
  document.querySelector("#completed-count").textContent =
    dayAppointments.filter((appointment) => appointment.status === "Concluido").length;
}

function renderAppointments() {
  const query = searchInput.value.trim().toLower();
  const filtered = appointments
    .filter((appointment) => isSameDay(appointment.date, selectedDay))
    .filter((appointment) => activeFilter === "todos" || appointment.status === activeFilter)
    .filter((appointment) =>
      !query ||
      appointment.name.toLower().includes(query) ||
      appointment.service.toLower().includes(query) ||
      appointment.phone.includes(query),
    )
    .sort((a, b) => a.time.localeCompare(b.time));

  appointmentList.replaceChildren();
  agendaDate.textContent = formatDay(selectedDay);
  updateStats();

  if (!filtered.length) {
    const empty = document.createElement("div");
    empty.className = "empty-state";
    empty.innerHTML = "<div><strong>Nenhum agendamento</strong><span>Não há clientes encontrados para este filtro.</span></div>";
    appointmentList.append(empty);
    return;
  }

  filtered.forEach((appointment) => {
    const card = document.createElement("article");
    card.className = "appointment-card";
    const initials = appointment.name
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0])
      .join("")
      .toUpper();

    card.innerHTML = `
      <div class="appointment-time">${escapeHtml(appointment.time)}<span>${appointment.status === "Confirmado" ? "Confirmado" : "Agendado"}</span></div>
      <div class="customer">
        <span class="customer-avatar">${escapeHtml(initials)}</span>
        <div class="customer-info">
          <strong>${escapeHtml(appointment.name)}</strong>
          <small>${escapeHtml(appointment.phone.replace(/^55/, "+55 "))}</small>
        </div>
      </div>
      <div class="service-info">
        <strong>${escapeHtml(appointment.service)}</strong>
        <small>Com ${escapeHtml(appointment.barber)}</small>
      </div>
      <div class="appointment-actions">
        <span class="status-badge ${statusClass(appointment.status)}">${escapeHtml(appointment.status)}</span>
        <select class="status-select" aria-label="Alterar status de ${escapeHtml(appointment.name)}">
          <option value="Confirmado"${appointment.status === "Confirmado" ? " selected" : ""}>Confirmado</option>
          <option value="Em atendimento"${appointment.status === "Em atendimento" ? " selected" : ""}>Em atendimento</option>
          <option value="Concluido"${appointment.status === "Concluido" ? " selected" : ""}>Concluído</option>
        </select>
      </div>
    `;

    card.querySelector(".status-select").addEventListener("change", (event) => {
      appointment.status = event.target.value;
      saveAppointments();
      renderAppointments();
    });

    appointmentList.append(card);
  });
}

document.querySelector("#previous-day").addEventListener("click", () => {
  selectedDay.setDate(selectedDay.getDate() - 1);
  renderAppointments();
});

document.querySelector("#next-day").addEventListener("click", () => {
  selectedDay.setDate(selectedDay.getDate() + 1);
  renderAppointments();
});

document.querySelectorAll(".nav-item").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".nav-item").forEach((item) => item.classList.remove("active"));
    button.classList.add("active");
    activeFilter = button.dataset.filter;
    renderAppointments();
  });
});

searchInput.addEventListener("input", renderAppointments);

renderAppointments();
