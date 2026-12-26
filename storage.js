const STORAGE_KEYS = {
  patients: "medicare_patients",
  doctors: "medicare_doctors",
  appointments: "medicare_appointments",
  bills: "medicare_bills",
};

const DEFAULT_DATA = {
  patients: [
    { id: 1, name: "Karim Uddin", age: 34, gender: "Male", blood: "O+", phone: "01711-223344", condition: "Hypertension" },
    { id: 2, name: "Sabina Yasmin", age: 27, gender: "Female", blood: "A+", phone: "01812-334455", condition: "Migraine & Checkup" },
    { id: 3, name: "Rafiqul Islam", age: 52, gender: "Male", blood: "B+", phone: "01913-445566", condition: "Cardiac Evaluation" },
  ],
  doctors: [
    { id: 1, name: "Dr. Farhana Yasmin", spec: "Cardiology", fee: 1200, schedule: "Sun-Thu, 10am-4pm", status: "Available" },
    { id: 2, name: "Dr. Tariq Mahmud", spec: "Neurology", fee: 1000, schedule: "Sat-Wed, 2pm-8pm", status: "Available" },
    { id: 3, name: "Dr. Nabila Rahman", spec: "Medicine", fee: 800, schedule: "Daily, 9am-2pm", status: "On Leave" },
  ],
  appointments: [
    { id: 1, patientId: 1, doctorId: 1, date: "2026-12-27", time: "10:30", department: "Cardiology", status: "Scheduled" },
    { id: 2, patientId: 2, doctorId: 2, date: "2026-12-26", time: "16:00", department: "Neurology", status: "Completed" },
    { id: 3, patientId: 3, doctorId: 1, date: "2026-12-28", time: "11:15", department: "Cardiology", status: "Scheduled" },
  ],
  bills: [
    { id: 1001, patientId: 1, service: "ECG & Cardiology Consultation", amount: 2200, status: "Paid" },
    { id: 1002, patientId: 2, service: "MRI & Neurology Visit", amount: 4500, status: "Unpaid" },
    { id: 1003, patientId: 3, service: "Blood Panel & Checkup", amount: 1800, status: "Paid" },
  ],
};

const Storage = {
  init() {
    if (!localStorage.getItem(STORAGE_KEYS.patients)) localStorage.setItem(STORAGE_KEYS.patients, JSON.stringify(DEFAULT_DATA.patients));
    if (!localStorage.getItem(STORAGE_KEYS.doctors)) localStorage.setItem(STORAGE_KEYS.doctors, JSON.stringify(DEFAULT_DATA.doctors));
    if (!localStorage.getItem(STORAGE_KEYS.appointments)) localStorage.setItem(STORAGE_KEYS.appointments, JSON.stringify(DEFAULT_DATA.appointments));
    if (!localStorage.getItem(STORAGE_KEYS.bills)) localStorage.setItem(STORAGE_KEYS.bills, JSON.stringify(DEFAULT_DATA.bills));
  },
  getPatients() { return JSON.parse(localStorage.getItem(STORAGE_KEYS.patients) || "[]"); },
  savePatients(data) { localStorage.setItem(STORAGE_KEYS.patients, JSON.stringify(data)); },
  getDoctors() { return JSON.parse(localStorage.getItem(STORAGE_KEYS.doctors) || "[]"); },
  saveDoctors(data) { localStorage.setItem(STORAGE_KEYS.doctors, JSON.stringify(data)); },
  getAppointments() { return JSON.parse(localStorage.getItem(STORAGE_KEYS.appointments) || "[]"); },
  saveAppointments(data) { localStorage.setItem(STORAGE_KEYS.appointments, JSON.stringify(data)); },
  getBills() { return JSON.parse(localStorage.getItem(STORAGE_KEYS.bills) || "[]"); },
  saveBills(data) { localStorage.setItem(STORAGE_KEYS.bills, JSON.stringify(data)); },
  resetAll() {
    localStorage.setItem(STORAGE_KEYS.patients, JSON.stringify(DEFAULT_DATA.patients));
    localStorage.setItem(STORAGE_KEYS.doctors, JSON.stringify(DEFAULT_DATA.doctors));
    localStorage.setItem(STORAGE_KEYS.appointments, JSON.stringify(DEFAULT_DATA.appointments));
    localStorage.setItem(STORAGE_KEYS.bills, JSON.stringify(DEFAULT_DATA.bills));
  },
};
