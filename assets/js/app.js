const STORAGE_KEYS = {
  users: 'carepoint_users',
  currentUser: 'carepoint_current_user',
  appointments: 'carepoint_appointments',
  doctors: 'carepoint_doctors',
  flash: 'carepoint_flash'
};

const defaultDoctors = [
  {id:1,full_name:'Dr. Sara Al-Harbi',specialty:'Cardiology',experience_years:11,consultation_fee:300,bio:'Expert in heart health, patient recovery plans, and preventive cardiology.'},
  {id:2,full_name:'Dr. Faisal Nasser',specialty:'Dermatology',experience_years:8,consultation_fee:220,bio:'Specialist in skin care, acne treatment, and advanced dermatology consultations.'},
  {id:3,full_name:'Dr. Reem Abdullah',specialty:'Pediatrics',experience_years:10,consultation_fee:250,bio:"Focused on children's wellness, growth monitoring, and family-centered care."},
  {id:4,full_name:'Dr. Omar Khaled',specialty:'Orthopedics',experience_years:13,consultation_fee:340,bio:'Treats bone, joint, and sports-related conditions with modern methods.'},
  {id:5,full_name:'Dr. Lina Hassan',specialty:'Neurology',experience_years:9,consultation_fee:320,bio:'Handles headaches, nerve disorders, and neurological assessment with care.'},
  {id:6,full_name:'Dr. Ahmed Tarek',specialty:'General Medicine',experience_years:7,consultation_fee:180,bio:'Provides complete primary care, health checks, and chronic disease follow-up.'}
];

document.addEventListener('DOMContentLoaded', () => {
  seedDoctors();
  renderShell();
  showFlashMessages();

  const page = document.body.dataset.page;
  if (page === 'doctors') initDoctorsPage();
  if (page === 'register') initRegisterPage();
  if (page === 'login') initLoginPage();
  if (page === 'book') initBookingPage();
  if (page === 'dashboard') initDashboardPage();
});

function renderShell() {
  const header = document.getElementById('site-header');
  const footer = document.getElementById('site-footer');
  if (header) header.innerHTML = getHeaderHTML();
  if (footer) footer.innerHTML = getFooterHTML();

  document.querySelector('#logoutBtn')?.addEventListener('click', (e) => {
    e.preventDefault();
    localStorage.removeItem(STORAGE_KEYS.currentUser);
    setFlash({type:'success', text:'You have been logged out successfully.'});
    window.location.href = 'index.html';
  });
}

function getHeaderHTML() {
  const user = getCurrentUser();
  const page = document.body.dataset.page;
  return `
  <header class="site-header">
    <div class="container nav-wrap">
      <a class="brand" href="index.html">
        <span class="brand-badge">C+</span>
        <div>
          <strong>CarePoint Clinic</strong>
          <small>Smart Appointment System</small>
        </div>
      </a>
      <nav class="main-nav">
        <a href="index.html" ${page==='home' ? 'class="active-link"' : ''}>Home</a>
        <a href="doctors.html" ${page==='doctors' ? 'class="active-link"' : ''}>Doctors</a>
        ${user ? `
          <a href="dashboard.html" ${page==='dashboard' ? 'class="active-link"' : ''}>Dashboard</a>
          <a href="#" id="logoutBtn" class="btn btn-outline small">Logout</a>
        ` : `
          <a href="login.html" ${page==='login' ? 'class="active-link"' : ''}>Login</a>
          <a href="register.html" class="btn btn-primary small">Register</a>
        `}
      </nav>
    </div>
  </header>`;
}

function getFooterHTML() {
  return `
  <footer class="site-footer">
    <div class="container footer-grid">
      <div>
        <h4>CarePoint Clinic</h4>
        <p>Modern care, easy booking, and a smooth digital experience for patients.</p>
      </div>
      <div>
        <h4>Quick Links</h4>
        <a href="index.html">Home</a>
        <a href="doctors.html">Doctors</a>
        <a href="login.html">Login</a>
      </div>
      <div>
        <h4>Contact</h4>
        <p>Email: S230016617@seu.edu.sa</p>
        <p>Phone: +966 53 123 8026</p>
      </div>
    </div>
  </footer>`;
}

function seedDoctors() {
  if (!localStorage.getItem(STORAGE_KEYS.doctors)) {
    localStorage.setItem(STORAGE_KEYS.doctors, JSON.stringify(defaultDoctors));
  }
  if (!localStorage.getItem(STORAGE_KEYS.users)) {
    localStorage.setItem(STORAGE_KEYS.users, JSON.stringify([]));
  }
  if (!localStorage.getItem(STORAGE_KEYS.appointments)) {
    localStorage.setItem(STORAGE_KEYS.appointments, JSON.stringify([]));
  }
}

function getDoctors() { return JSON.parse(localStorage.getItem(STORAGE_KEYS.doctors) || '[]'); }
function getUsers() { return JSON.parse(localStorage.getItem(STORAGE_KEYS.users) || '[]'); }
function getAppointments() { return JSON.parse(localStorage.getItem(STORAGE_KEYS.appointments) || '[]'); }
function getCurrentUser() { return JSON.parse(localStorage.getItem(STORAGE_KEYS.currentUser) || 'null'); }
function setCurrentUser(user) { localStorage.setItem(STORAGE_KEYS.currentUser, JSON.stringify(user)); }
function saveUsers(users) { localStorage.setItem(STORAGE_KEYS.users, JSON.stringify(users)); }
function saveAppointments(items) { localStorage.setItem(STORAGE_KEYS.appointments, JSON.stringify(items)); }
function setFlash(message) { localStorage.setItem(STORAGE_KEYS.flash, JSON.stringify(message)); }

function showFlashMessages() {
  const flash = JSON.parse(localStorage.getItem(STORAGE_KEYS.flash) || 'null');
  if (!flash) return;
  const targets = ['registerMessage', 'loginMessage', 'bookingMessage', 'dashboardMessage'];
  for (const id of targets) {
    const el = document.getElementById(id);
    if (el) {
      el.innerHTML = `<div class="alert alert-${flash.type}">${flash.text}</div>`;
      localStorage.removeItem(STORAGE_KEYS.flash);
      break;
    }
  }
}

function initDoctorsPage() {
  const doctors = getDoctors();
  const doctorGrid = document.getElementById('doctorGrid');
  const specialtyFilter = document.getElementById('specialtyFilter');
  const searchInput = document.getElementById('doctorSearch');

  const specialties = [...new Set(doctors.map(d => d.specialty))].sort();
  specialties.forEach(spec => {
    const option = document.createElement('option');
    option.value = spec.toLowerCase();
    option.textContent = spec;
    specialtyFilter.appendChild(option);
  });

  const renderDoctors = () => {
    const term = searchInput.value.toLowerCase().trim();
    const spec = specialtyFilter.value;
    const filtered = doctors.filter(doc => {
      const matchTerm = doc.full_name.toLowerCase().includes(term) || doc.specialty.toLowerCase().includes(term);
      const matchSpec = spec === 'all' || doc.specialty.toLowerCase() === spec;
      return matchTerm && matchSpec;
    });

    doctorGrid.innerHTML = filtered.map(doctor => `
      <article class="doctor-card" data-name="${escapeHTML(doctor.full_name)}" data-specialty="${escapeHTML(doctor.specialty)}">
        <span class="tag">${escapeHTML(doctor.specialty)}</span>
        <h3>${escapeHTML(doctor.full_name)}</h3>
        <p class="muted">${escapeHTML(doctor.bio)}</p>
        <p><strong>Experience:</strong> ${doctor.experience_years} years</p>
        <p><strong>Fee:</strong> ${doctor.consultation_fee} SAR</p>
        <a href="${getCurrentUser() ? `book.html?doctor_id=${doctor.id}` : 'login.html'}" class="btn ${getCurrentUser() ? 'btn-primary' : 'btn-outline'} small">
          ${getCurrentUser() ? 'Book Appointment' : 'Login to Book'}
        </a>
      </article>
    `).join('') || `<div class="center-empty full-span"><h3>No doctors found</h3><p class="muted">Try another search term or specialty.</p></div>`;
  };

  searchInput.addEventListener('input', renderDoctors);
  specialtyFilter.addEventListener('change', renderDoctors);
  renderDoctors();
}

function initRegisterPage() {
  const form = document.getElementById('registrationForm');
  form?.addEventListener('submit', (event) => {
    event.preventDefault();
    const full_name = form.full_name.value.trim();
    const email = form.email.value.trim().toLowerCase();
    const phone = form.phone.value.trim();
    const password = form.password.value;
    const confirm = form.confirm_password.value;

    if (!full_name || !email || !phone || !password) {
      return showInline('registerMessage', 'error', 'Please fill in all required fields.');
    }
    if (password.length < 6) {
      alert('Password must be at least 6 characters long.');
      return;
    }
    if (password !== confirm) {
      alert('Passwords do not match.');
      return;
    }

    const users = getUsers();
    if (users.some(u => u.email === email)) {
      return showInline('registerMessage', 'error', 'This email is already registered.');
    }

    const newUser = {
      id: Date.now(),
      full_name,
      email,
      phone,
      password
    };
    users.push(newUser);
    saveUsers(users);
    setFlash({type:'success', text:'Registration completed successfully. Please log in.'});
    alert('Registration successful. You can now log in.');
    window.location.href = 'login.html';
  });
}

function initLoginPage() {
  const form = document.getElementById('loginForm');
  form?.addEventListener('submit', (event) => {
    event.preventDefault();
    const email = form.email.value.trim().toLowerCase();
    const password = form.password.value;
    const users = getUsers();
    const user = users.find(u => u.email === email && u.password === password);
    if (!user) {
      return showInline('loginMessage', 'error', 'Invalid email or password.');
    }
    setCurrentUser({id: user.id, full_name: user.full_name, email: user.email, phone: user.phone});
    setFlash({type:'success', text:`Welcome back, ${user.full_name}!`});
    window.location.href = 'dashboard.html';
  });
}

function initBookingPage() {
  const user = requireAuth();
  if (!user) return;

  const form = document.getElementById('bookingForm');
  const doctors = getDoctors();
  const select = document.getElementById('doctor_id');
  const appointmentDate = document.getElementById('appointment_date');
  const appointmentTime = document.getElementById('appointment_time');
  const phoneField = document.getElementById('phone');
  const statusWrap = document.getElementById('statusWrap');
  const statusField = document.getElementById('status');
  const submitBtn = document.getElementById('bookingSubmit');
  const params = new URLSearchParams(window.location.search);
  const editId = params.get('id');
  const presetDoctorId = params.get('doctor_id');

  doctors.forEach(doc => {
    const option = document.createElement('option');
    option.value = String(doc.id);
    option.textContent = `${doc.full_name} - ${doc.specialty}`;
    select.appendChild(option);
  });

  phoneField.value = user.phone || '';

  const today = new Date();
  today.setDate(today.getDate() + 1);
  appointmentDate.min = today.toISOString().split('T')[0];

  const fillTimeSlots = (selectedValue = '') => {
    const selected = new Date(appointmentDate.value);
    const day = selected.getDay();
    const slotsWeekday = ['09:00', '10:00', '11:00', '13:00', '14:00', '15:00'];
    const slotsSaturday = ['10:00', '11:00', '12:00'];
    const slots = day === 5 ? slotsSaturday : (day === 6 ? [] : slotsWeekday);

    appointmentTime.innerHTML = '<option value="">Select time</option>';
    if (slots.length === 0 && appointmentDate.value) {
      appointmentTime.innerHTML += '<option value="">No slots available on this day</option>';
      return;
    }

    slots.forEach(slot => {
      const opt = document.createElement('option');
      opt.value = slot;
      opt.textContent = slot;
      if (slot === selectedValue) opt.selected = true;
      appointmentTime.appendChild(opt);
    });
  };

  appointmentDate.addEventListener('change', () => fillTimeSlots());
  phoneField.addEventListener('input', () => {
    phoneField.value = phoneField.value.replace(/[^0-9+\-\s]/g, '');
  });

  if (presetDoctorId) select.value = presetDoctorId;

  if (editId) {
    const appointment = getAppointments().find(item => String(item.id) === String(editId) && item.user_id === user.id);
    if (!appointment) {
      setFlash({type:'error', text:'Appointment not found.'});
      window.location.href = 'dashboard.html';
      return;
    }
    document.getElementById('bookingEyebrow').textContent = 'Update booking';
    document.getElementById('bookingTitle').textContent = 'Edit your appointment';
    submitBtn.textContent = 'Update Appointment';
    statusWrap.style.display = 'block';
    select.value = String(appointment.doctor_id);
    phoneField.value = appointment.patient_phone;
    appointmentDate.value = appointment.appointment_date;
    fillTimeSlots(appointment.appointment_time);
    statusField.value = appointment.status;
    form.notes.value = appointment.notes || '';
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const requiredFields = form.querySelectorAll('[data-required="true"]');
    let valid = true;

    requiredFields.forEach(field => {
      const errorTarget = document.querySelector(`[data-error-for="${field.name}"]`);
      if (!String(field.value).trim()) {
        valid = false;
        field.style.borderColor = '#ef4444';
        if (errorTarget) errorTarget.textContent = 'This field is required.';
      } else {
        field.style.borderColor = '#d9e0ee';
        if (errorTarget) errorTarget.textContent = '';
      }
    });

    if (!valid) {
      alert('Please fix the validation errors before submitting the form.');
      return;
    }

    const appointments = getAppointments();
    const payload = {
      id: editId ? Number(editId) : Date.now(),
      user_id: user.id,
      doctor_id: Number(form.doctor_id.value),
      patient_phone: form.phone.value.trim(),
      appointment_date: form.appointment_date.value,
      appointment_time: form.appointment_time.value,
      status: editId ? form.status.value : 'Pending',
      notes: form.notes.value.trim()
    };

    if (editId) {
      const index = appointments.findIndex(item => item.id === payload.id && item.user_id === user.id);
      if (index >= 0) appointments[index] = payload;
      setFlash({type:'success', text:'Appointment updated successfully.'});
    } else {
      appointments.push(payload);
      setFlash({type:'success', text:'Appointment created successfully.'});
    }

    saveAppointments(appointments);
    alert(editId ? 'Appointment updated successfully.' : 'Appointment form submitted successfully.');
    window.location.href = 'dashboard.html';
  });
}

function initDashboardPage() {
  const user = requireAuth();
  if (!user) return;
  document.getElementById('dashboardWelcome').textContent = `Welcome, ${user.full_name}`;

  const doctorsById = Object.fromEntries(getDoctors().map(doc => [doc.id, doc]));
  const appointments = getAppointments()
    .filter(item => item.user_id === user.id)
    .sort((a, b) => `${a.appointment_date} ${a.appointment_time}`.localeCompare(`${b.appointment_date} ${b.appointment_time}`));

  document.getElementById('totalAppointments').textContent = appointments.length;
  document.getElementById('confirmedAppointments').textContent = appointments.filter(a => a.status === 'Confirmed').length;
  document.getElementById('pendingAppointments').textContent = appointments.filter(a => a.status === 'Pending').length;

  const container = document.getElementById('appointmentsContainer');
  if (!appointments.length) {
    container.innerHTML = `
      <div class="center-empty">
        <h3>No appointments yet</h3>
        <p class="muted">Start by booking your first clinic visit.</p>
        <a href="book.html" class="btn btn-primary">Book Appointment</a>
      </div>`;
    return;
  }

  container.innerHTML = `
    <table>
      <thead>
        <tr>
          <th>Doctor</th>
          <th>Date</th>
          <th>Time</th>
          <th>Status</th>
          <th>Notes</th>
          <th>Actions</th>
        </tr>
      </thead>
      <tbody>
        ${appointments.map(appointment => {
          const doctor = doctorsById[appointment.doctor_id] || {full_name: 'Unknown Doctor', specialty: 'N/A'};
          const statusClass = appointment.status === 'Confirmed' ? 'status-confirmed' : appointment.status === 'Cancelled' ? 'status-cancelled' : 'status-pending';
          return `
            <tr>
              <td><strong>${escapeHTML(doctor.full_name)}</strong><br><span class="muted">${escapeHTML(doctor.specialty)}</span></td>
              <td>${escapeHTML(appointment.appointment_date)}</td>
              <td>${escapeHTML(appointment.appointment_time)}</td>
              <td><span class="badge-status ${statusClass}">${escapeHTML(appointment.status)}</span></td>
              <td>${escapeHTML(appointment.notes || 'No notes')}</td>
              <td>
                <div class="action-row">
                  <a href="book.html?id=${appointment.id}" class="btn btn-outline small">Edit</a>
                  <button class="btn btn-danger small delete-appointment" data-id="${appointment.id}">Delete</button>
                </div>
              </td>
            </tr>`;
        }).join('')}
      </tbody>
    </table>`;

  container.querySelectorAll('.delete-appointment').forEach(button => {
    button.addEventListener('click', () => {
      if (!confirm('Delete this appointment?')) return;
      const id = Number(button.dataset.id);
      const updated = getAppointments().filter(item => !(item.id === id && item.user_id === user.id));
      saveAppointments(updated);
      setFlash({type:'success', text:'Appointment deleted successfully.'});
      window.location.reload();
    });
  });
}

function requireAuth() {
  const user = getCurrentUser();
  if (!user) {
    setFlash({type:'info', text:'Please log in first to continue.'});
    window.location.href = 'login.html';
    return null;
  }
  return user;
}

function showInline(targetId, type, text) {
  const target = document.getElementById(targetId);
  if (target) target.innerHTML = `<div class="alert alert-${type}">${text}</div>`;
}

function escapeHTML(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}
