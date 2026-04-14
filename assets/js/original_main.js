document.addEventListener('DOMContentLoaded', () => {
    const searchInput = document.querySelector('#doctorSearch');
    const specialtyFilter = document.querySelector('#specialtyFilter');
    const doctorCards = [...document.querySelectorAll('.doctor-card')];

    const filterDoctors = () => {
        const term = (searchInput?.value || '').toLowerCase().trim();
        const specialty = specialtyFilter?.value || 'all';

        doctorCards.forEach(card => {
            const name = card.dataset.name.toLowerCase();
            const spec = card.dataset.specialty.toLowerCase();
            const showName = name.includes(term) || spec.includes(term);
            const showSpecialty = specialty === 'all' || spec === specialty.toLowerCase();
            card.style.display = showName && showSpecialty ? 'block' : 'none';
        });
    };

    searchInput?.addEventListener('input', filterDoctors);
    specialtyFilter?.addEventListener('change', filterDoctors);

    const bookingForm = document.querySelector('#bookingForm');
    if (bookingForm) {
        const appointmentDate = document.querySelector('#appointment_date');
        const appointmentTime = document.querySelector('#appointment_time');
        const phoneField = document.querySelector('#phone');
        const popupOnSubmit = bookingForm.dataset.popup === 'true';

        const today = new Date();
        today.setDate(today.getDate() + 1);
        appointmentDate.min = today.toISOString().split('T')[0];

        appointmentDate?.addEventListener('change', () => {
            const selected = new Date(appointmentDate.value);
            const day = selected.getDay();
            const slotsWeekday = ['09:00', '10:00', '11:00', '13:00', '14:00', '15:00'];
            const slotsSaturday = ['10:00', '11:00', '12:00'];
            const slots = day === 5 ? slotsSaturday : (day === 6 ? [] : slotsWeekday);

            appointmentTime.innerHTML = '<option value="">Select time</option>';
            if (slots.length === 0) {
                appointmentTime.innerHTML += '<option value="">No slots available on this day</option>';
                return;
            }

            slots.forEach(slot => {
                const opt = document.createElement('option');
                opt.value = slot;
                opt.textContent = slot;
                appointmentTime.appendChild(opt);
            });
        });

        phoneField?.addEventListener('input', () => {
            phoneField.value = phoneField.value.replace(/[^0-9+\-\s]/g, '');
        });

        bookingForm.addEventListener('submit', (event) => {
            const requiredFields = bookingForm.querySelectorAll('[data-required="true"]');
            let valid = true;

            requiredFields.forEach(field => {
                const errorTarget = document.querySelector(`[data-error-for="${field.name}"]`);
                if (!field.value.trim()) {
                    valid = false;
                    field.style.borderColor = '#ef4444';
                    if (errorTarget) errorTarget.textContent = 'This field is required.';
                } else {
                    field.style.borderColor = '#d9e0ee';
                    if (errorTarget) errorTarget.textContent = '';
                }
            });

            if (!valid) {
                event.preventDefault();
                alert('Please fix the validation errors before submitting the form.');
                return;
            }

            if (popupOnSubmit) {
                alert('Appointment form submitted successfully.');
            }
        });
    }

    const registrationForm = document.querySelector('#registrationForm');
    if (registrationForm) {
        registrationForm.addEventListener('submit', (event) => {
            const password = document.querySelector('#password');
            const confirmPassword = document.querySelector('#confirm_password');
            if (password.value.length < 6) {
                event.preventDefault();
                alert('Password must be at least 6 characters long.');
                return;
            }
            if (password.value !== confirmPassword.value) {
                event.preventDefault();
                alert('Passwords do not match.');
            }
        });
    }
});
