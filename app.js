Storage.init();

let aptFilter = "all";

const sidebar = document.getElementById("sidebar");
const pageTitle = document.getElementById("pageTitle");
document.getElementById("currentDate").textContent = new Date().toLocaleDateString("en-US", {
  weekday: "short", year: "numeric", month: "short", day: "numeric",
});

function showToast(msg) {
  const container = document.getElementById("toastContainer");
  const toast = document.createElement("div");
  toast.className = "toast";
  toast.textContent = msg;
  container.appendChild(toast);
  setTimeout(() => toast.remove(), 3000);
}

function openModal(id) { document.getElementById(id).classList.add("open"); }
function closeModal(id) { document.getElementById(id).classList.remove("open"); }
document.querySelectorAll("[data-close]").forEach((btn) => btn.addEventListener("click", () => closeModal(btn.dataset.close)));

document.querySelectorAll(".nav-item").forEach((item) => {
  item.addEventListener("click", () => {
    document.querySelectorAll(".nav-item").forEach((n) => n.classList.remove("active"));
    item.classList.add("active");
    const sec = item.dataset.section;
    document.querySelectorAll(".section").forEach((s) => s.classList.remove("active"));
    document.getElementById(`section-${sec}`).classList.add("active");
    pageTitle.textContent = item.querySelector("span").textContent;
    sidebar.classList.remove("open");
  });
});

document.getElementById("menuToggle").addEventListener("click", () => sidebar.classList.add("open"));
document.getElementById("closeSidebar").addEventListener("click", () => sidebar.classList.remove("open"));

function renderAll() {
  renderDashboard();
  renderPatients();
  renderDoctors();
  renderAppointments();
  renderBilling();
}

function renderDashboard() {
  const patients = Storage.getPatients();
  const doctors = Storage.getDoctors();
  const appointments = Storage.getAppointments();
  const bills = Storage.getBills();

  const availDocs = doctors.filter((d) => d.status === "Available").length;
  const revenue = bills.filter((b) => b.status === "Paid").reduce((sum, b) => sum + Number(b.amount), 0);

  document.getElementById("statTotalPatients").textContent = patients.length;
  document.getElementById("statAvailableDoctors").textContent = availDocs;
  document.getElementById("statAppointments").textContent = appointments.length;
  document.getElementById("statRevenue").textContent = `৳${revenue.toLocaleString()}`;

  const tbody = document.getElementById("recentAppointmentsBody");
  tbody.innerHTML = "";
  appointments.slice(0, 5).forEach((a) => {
    const p = patients.find((x) => x.id === a.patientId);
    const d = doctors.find((x) => x.id === a.doctorId);
    const badgeClass = a.status === "Completed" ? "badge-success" : a.status === "Cancelled" ? "badge-danger" : "badge-info";
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td><strong>${p ? p.name : "Unknown"}</strong></td>
      <td>${d ? d.name : "Unknown"}</td>
      <td>${a.date} • ${a.time}</td>
      <td>${a.department}</td>
      <td><span class="badge ${badgeClass}">${a.status}</span></td>
    `;
    tbody.appendChild(tr);
  });
}

// Patients
function renderPatients() {
  const patients = Storage.getPatients();
  const q = document.getElementById("patientSearch").value.toLowerCase();
  const filtered = patients.filter(
    (p) => p.name.toLowerCase().includes(q) || p.phone.toLowerCase().includes(q) || p.blood.toLowerCase().includes(q)
  );
  const tbody = document.getElementById("patientsTableBody");
  tbody.innerHTML = "";
  filtered.forEach((p) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>#${p.id}</td>
      <td><strong>${p.name}</strong></td>
      <td>${p.age}y / ${p.gender}</td>
      <td><span class="badge badge-info">${p.blood}</span></td>
      <td>${p.phone}</td>
      <td>${p.condition}</td>
      <td class="action-btns">
        <button class="btn btn-sm btn-danger" onclick="deletePatient(${p.id})"><i class="fa-solid fa-trash"></i></button>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

document.getElementById("patientSearch").addEventListener("input", renderPatients);
document.getElementById("openAddPatientModal").addEventListener("click", () => {
  document.getElementById("patientForm").reset();
  openModal("patientModal");
});

document.getElementById("patientForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const patients = Storage.getPatients();
  const newId = patients.length ? Math.max(...patients.map((p) => p.id)) + 1 : 1;
  patients.push({
    id: newId,
    name: document.getElementById("patientName").value.trim(),
    age: Number(document.getElementById("patientAge").value),
    gender: document.getElementById("patientGender").value,
    blood: document.getElementById("patientBlood").value,
    phone: document.getElementById("patientPhone").value.trim(),
    condition: document.getElementById("patientCondition").value.trim(),
  });
  Storage.savePatients(patients);
  closeModal("patientModal");
  showToast("Patient registered!");
  renderAll();
});

window.deletePatient = function (id) {
  if (!confirm("Remove this patient record?")) return;
  Storage.savePatients(Storage.getPatients().filter((p) => p.id !== id));
  showToast("Patient removed.");
  renderAll();
};

// Doctors
function renderDoctors() {
  const doctors = Storage.getDoctors();
  const q = document.getElementById("doctorSearch").value.toLowerCase();
  const filtered = doctors.filter((d) => d.name.toLowerCase().includes(q) || d.spec.toLowerCase().includes(q));
  const tbody = document.getElementById("doctorsTableBody");
  tbody.innerHTML = "";
  filtered.forEach((d) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td><strong>${d.name}</strong></td>
      <td>${d.spec}</td>
      <td>৳${Number(d.fee).toLocaleString()}</td>
      <td>${d.schedule}</td>
      <td><span class="badge ${d.status === "Available" ? "badge-success" : "badge-warning"}">${d.status}</span></td>
      <td class="action-btns">
        <button class="btn btn-sm btn-secondary" onclick="toggleDoctorStatus(${d.id})">Toggle</button>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

document.getElementById("doctorSearch").addEventListener("input", renderDoctors);
document.getElementById("openAddDoctorModal").addEventListener("click", () => {
  document.getElementById("doctorForm").reset();
  openModal("doctorModal");
});

document.getElementById("doctorForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const doctors = Storage.getDoctors();
  const newId = doctors.length ? Math.max(...doctors.map((d) => d.id)) + 1 : 1;
  doctors.push({
    id: newId,
    name: document.getElementById("doctorName").value.trim(),
    spec: document.getElementById("doctorSpec").value.trim(),
    fee: Number(document.getElementById("doctorFee").value),
    schedule: document.getElementById("doctorSchedule").value.trim(),
    status: document.getElementById("doctorStatus").value,
  });
  Storage.saveDoctors(doctors);
  closeModal("doctorModal");
  showToast("Doctor added!");
  renderAll();
});

window.toggleDoctorStatus = function (id) {
  const doctors = Storage.getDoctors();
  const doc = doctors.find((d) => d.id === id);
  if (doc) doc.status = doc.status === "Available" ? "On Leave" : "Available";
  Storage.saveDoctors(doctors);
  showToast("Doctor availability updated.");
  renderAll();
};

// Appointments
function openAppointmentDialog() {
  const patients = Storage.getPatients();
  const doctors = Storage.getDoctors();
  document.getElementById("aptPatientSelect").innerHTML = patients.map((p) => `<option value="${p.id}">${p.name}</option>`).join("");
  document.getElementById("aptDoctorSelect").innerHTML = doctors.map((d) => `<option value="${d.id}">${d.name} (${d.spec})</option>`).join("");
  document.getElementById("aptDate").value = new Date().toISOString().split("T")[0];
  openModal("appointmentModal");
}

document.getElementById("openAddAppointmentModal").addEventListener("click", openAppointmentDialog);
document.getElementById("quickBookBtn").addEventListener("click", openAppointmentDialog);

document.getElementById("appointmentForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const patientId = Number(document.getElementById("aptPatientSelect").value);
  const doctorId = Number(document.getElementById("aptDoctorSelect").value);
  const doc = Storage.getDoctors().find((d) => d.id === doctorId);
  const appointments = Storage.getAppointments();
  const newId = appointments.length ? Math.max(...appointments.map((a) => a.id)) + 1 : 1;
  appointments.unshift({
    id: newId,
    patientId,
    doctorId,
    date: document.getElementById("aptDate").value,
    time: document.getElementById("aptTime").value,
    department: doc ? doc.spec : "General",
    status: "Scheduled",
  });
  Storage.saveAppointments(appointments);
  closeModal("appointmentModal");
  showToast("Appointment booked!");
  renderAll();
});

function renderAppointments() {
  const patients = Storage.getPatients();
  const doctors = Storage.getDoctors();
  const list = Storage.getAppointments().filter((a) => aptFilter === "all" || a.status === aptFilter);
  const tbody = document.getElementById("appointmentsTableBody");
  tbody.innerHTML = "";
  list.forEach((a) => {
    const p = patients.find((x) => x.id === a.patientId);
    const d = doctors.find((x) => x.id === a.doctorId);
    const badgeClass = a.status === "Completed" ? "badge-success" : a.status === "Cancelled" ? "badge-danger" : "badge-info";
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td><strong>${p ? p.name : "Unknown"}</strong></td>
      <td>${d ? d.name : "Unknown"}</td>
      <td>${a.date} • ${a.time}</td>
      <td>${a.department}</td>
      <td><span class="badge ${badgeClass}">${a.status}</span></td>
      <td class="action-btns">
        ${a.status === "Scheduled"
          ? `<button class="btn btn-sm btn-success" onclick="updateAptStatus(${a.id}, 'Completed')">Complete</button>
             <button class="btn btn-sm btn-danger" onclick="updateAptStatus(${a.id}, 'Cancelled')">Cancel</button>`
          : `<span class="badge badge-info">Closed</span>`}
      </td>
    `;
    tbody.appendChild(tr);
  });
}

window.updateAptStatus = function (id, status) {
  const appointments = Storage.getAppointments();
  const target = appointments.find((a) => a.id === id);
  if (target) target.status = status;
  Storage.saveAppointments(appointments);
  showToast(`Appointment marked as ${status}.`);
  renderAll();
};

document.querySelectorAll("[data-apt-filter]").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll("[data-apt-filter]").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    aptFilter = btn.dataset.aptFilter;
    renderAppointments();
  });
});

// Billing
document.getElementById("openAddBillModal").addEventListener("click", () => {
  const patients = Storage.getPatients();
  document.getElementById("billPatientSelect").innerHTML = patients.map((p) => `<option value="${p.id}">${p.name}</option>`).join("");
  document.getElementById("billingForm").reset();
  openModal("billingModal");
});

document.getElementById("billingForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const bills = Storage.getBills();
  const newId = bills.length ? Math.max(...bills.map((b) => b.id)) + 1 : 1001;
  bills.unshift({
    id: newId,
    patientId: Number(document.getElementById("billPatientSelect").value),
    service: document.getElementById("billService").value.trim(),
    amount: Number(document.getElementById("billAmount").value),
    status: document.getElementById("billStatus").value,
  });
  Storage.saveBills(bills);
  closeModal("billingModal");
  showToast("Invoice created!");
  renderAll();
});

function renderBilling() {
  const patients = Storage.getPatients();
  const bills = Storage.getBills();
  const tbody = document.getElementById("billingTableBody");
  tbody.innerHTML = "";
  bills.forEach((b) => {
    const p = patients.find((x) => x.id === b.patientId);
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td><strong>INV-${b.id}</strong></td>
      <td>${p ? p.name : "Unknown"}</td>
      <td>${b.service}</td>
      <td>৳${Number(b.amount).toLocaleString()}</td>
      <td><span class="badge ${b.status === "Paid" ? "badge-success" : "badge-warning"}">${b.status}</span></td>
      <td>
        ${b.status === "Unpaid"
          ? `<button class="btn btn-sm btn-success" onclick="markBillPaid(${b.id})">Mark Paid</button>`
          : `<span class="badge badge-success">Paid</span>`}
      </td>
    `;
    tbody.appendChild(tr);
  });
}

window.markBillPaid = function (id) {
  const bills = Storage.getBills();
  const target = bills.find((b) => b.id === id);
  if (target) target.status = "Paid";
  Storage.saveBills(bills);
  showToast("Invoice marked as Paid!");
  renderAll();
};

document.getElementById("resetDataBtn").addEventListener("click", () => {
  if (!confirm("Reset all hospital data to defaults?")) return;
  Storage.resetAll();
  showToast("Sample data restored!");
  renderAll();
});

renderAll();
