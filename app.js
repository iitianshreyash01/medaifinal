// Global Variables
let currentUser = null;
let currentPage = 'login';

// Initialize App
document.addEventListener('DOMContentLoaded', function() {
    const token = localStorage.getItem(STORAGE_KEYS.TOKEN);
    const user = localStorage.getItem(STORAGE_KEYS.USER);

    if (token && user) {
        currentUser = JSON.parse(user);
        navigateTo('home');
    } else {
        navigateTo('login');
    }
});

// Navigation
function navigateTo(page) {
    // Hide all pages
    document.querySelectorAll('.page').forEach(p => {
        p.classList.remove('active');
    });

    // Show selected page
    const pageElement = document.getElementById(page + 'Page');
    if (pageElement) {
        pageElement.classList.add('active');
        currentPage = page;
    }

    // Load page data
    if (page === 'home' && currentUser) {
        loadDashboardData();
    } else if (page === 'health') {
        loadHealthRecords();
    } else if (page === 'medical') {
        loadMedicalHistory();
    } else if (page === 'prescriptions') {
        loadPrescriptions();
    } else if (page === 'appointments') {
        loadAppointments();
    }
}

// Authentication Handlers
async function handleLogin(event) {
    event.preventDefault();

    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;

    try {
        await login(email, password);
        showNotification('Login successful!', 'success');
        navigateTo('home');
    } catch (error) {
        showNotification('Login failed. Please check your credentials.', 'error');
    }
}

async function handleRegister(event) {
    event.preventDefault();

    const userData = {
        fullName: document.getElementById('registerName').value,
        email: document.getElementById('registerEmail').value,
        password: document.getElementById('registerPassword').value,
        dateOfBirth: document.getElementById('registerDOB').value,
        gender: document.getElementById('registerGender').value
    };

    try {
        await register(userData);
        showNotification('Registration successful! Please login.', 'success');
        navigateTo('login');
    } catch (error) {
        showNotification('Registration failed. Please try again.', 'error');
    }
}

function logout() {
    localStorage.removeItem(STORAGE_KEYS.TOKEN);
    localStorage.removeItem(STORAGE_KEYS.USER);
    currentUser = null;
    navigateTo('login');
    showNotification('Logged out successfully', 'success');
}

// Dashboard Functions
async function loadDashboardData() {
    if (!currentUser) return;

    try {
        // Load all data
        const [healthRecords, prescriptions, appointments] = await Promise.all([
            getHealthRecords(currentUser.email).catch(() => ({ records: [] })),
            getPrescriptions(currentUser.email).catch(() => ({ prescriptions: [] })),
            getAppointments(currentUser.email).catch(() => ({ appointments: [] }))
        ]);

        // Update dashboard stats
        document.getElementById('lastCheckup').textContent = 
            healthRecords.records && healthRecords.records.length > 0 
                ? 'Today' 
                : 'No records';
        document.getElementById('medCount').textContent = 
            prescriptions.prescriptions ? prescriptions.prescriptions.length : '0';
        document.getElementById('upcomingCount').textContent = 
            appointments.appointments ? appointments.appointments.length : '0';
    } catch (error) {
        console.error('Error loading dashboard data:', error);
    }
}

// Health Records Functions
function showHealthForm() {
    document.getElementById('healthFormContainer').style.display = 'block';
}

function hideHealthForm() {
    document.getElementById('healthFormContainer').style.display = 'none';
    document.getElementById('healthFormContainer').querySelectorAll('input, textarea').forEach(el => el.value = '');
}

async function handleAddHealthRecord(event) {
    event.preventDefault();

    if (!currentUser) return;

    const data = {
        userId: currentUser.email,
        heartRate: document.getElementById('heartRate').value,
        bloodPressure: document.getElementById('bloodPressure').value,
        temperature: document.getElementById('temperature').value,
        weight: document.getElementById('weight').value,
        bloodSugar: document.getElementById('bloodSugar').value,
        oxygenLevel: document.getElementById('oxygenLevel').value,
        notes: document.getElementById('healthNotes').value
    };

    try {
        await addHealthRecord(data);
        showNotification('Health record added successfully!', 'success');
        hideHealthForm();
        loadHealthRecords();
    } catch (error) {
        showNotification('Failed to add health record', 'error');
    }
}

async function loadHealthRecords() {
    if (!currentUser) return;

    try {
        const response = await getHealthRecords(currentUser.email);
        const records = response.records || [];

        const listContainer = document.getElementById('healthRecordsList');
        listContainer.innerHTML = '';

        records.forEach(record => {
            const recordElement = createHealthRecordElement(record);
            listContainer.appendChild(recordElement);
        });

        if (records.length === 0) {
            listContainer.innerHTML = '<p style="text-align: center; color: var(--text-secondary); padding: 2rem;">No health records yet. Add one to get started!</p>';
        }
    } catch (error) {
        console.error('Error loading health records:', error);
    }
}

function createHealthRecordElement(record) {
    const div = document.createElement('div');
    div.className = 'record-item';
    div.innerHTML = `
        <div class="record-header">
            <h3>${new Date(record.timestamp).toLocaleDateString()}</h3>
            <div class="record-actions">
                <button onclick="deleteHealthRecordItem('${record.id}')">Delete</button>
            </div>
        </div>
        <div class="record-details">
            ${record.heartRate ? `<div class="record-field"><label>Heart Rate</label><value>${record.heartRate} bpm</value></div>` : ''}
            ${record.bloodPressure ? `<div class="record-field"><label>Blood Pressure</label><value>${record.bloodPressure}</value></div>` : ''}
            ${record.temperature ? `<div class="record-field"><label>Temperature</label><value>${record.temperature}°F</value></div>` : ''}
            ${record.weight ? `<div class="record-field"><label>Weight</label><value>${record.weight} kg</value></div>` : ''}
            ${record.bloodSugar ? `<div class="record-field"><label>Blood Sugar</label><value>${record.bloodSugar} mg/dL</value></div>` : ''}
            ${record.oxygenLevel ? `<div class="record-field"><label>O2 Level</label><value>${record.oxygenLevel}%</value></div>` : ''}
        </div>
        ${record.notes ? `<p style="margin-top: 1rem; color: var(--text-secondary); font-size: 0.9rem;"><strong>Notes:</strong> ${record.notes}</p>` : ''}
    `;
    return div;
}

async function deleteHealthRecordItem(recordId) {
    if (confirm('Are you sure you want to delete this record?')) {
        try {
            await deleteHealthRecord(recordId);
            showNotification('Record deleted successfully', 'success');
            loadHealthRecords();
        } catch (error) {
            showNotification('Failed to delete record', 'error');
        }
    }
}

// Medical History Functions
function showMedicalForm() {
    document.getElementById('medicalFormContainer').style.display = 'block';
}

function hideMedicalForm() {
    document.getElementById('medicalFormContainer').style.display = 'none';
    document.getElementById('medicalFormContainer').querySelectorAll('input, textarea, select').forEach(el => el.value = '');
}

async function handleAddMedical(event) {
    event.preventDefault();

    if (!currentUser) return;

    const data = {
        userId: currentUser.email,
        condition: document.getElementById('condition').value,
        diagnosis_date: document.getElementById('diagnosisDate').value,
        status: document.getElementById('medicalStatus').value,
        treatment: document.getElementById('treatment').value,
        notes: document.getElementById('medicalNotes').value
    };

    try {
        await addMedicalHistory(data);
        showNotification('Medical condition added successfully!', 'success');
        hideMedicalForm();
        loadMedicalHistory();
    } catch (error) {
        showNotification('Failed to add medical history', 'error');
    }
}

async function loadMedicalHistory() {
    if (!currentUser) return;

    try {
        const response = await getMedicalHistory(currentUser.email);
        const history = response.history || [];

        const listContainer = document.getElementById('medicalHistoryList');
        listContainer.innerHTML = '';

        history.forEach(entry => {
            const element = createMedicalHistoryElement(entry);
            listContainer.appendChild(element);
        });

        if (history.length === 0) {
            listContainer.innerHTML = '<p style="text-align: center; color: var(--text-secondary); padding: 2rem;">No medical history recorded yet.</p>';
        }
    } catch (error) {
        console.error('Error loading medical history:', error);
    }
}

function createMedicalHistoryElement(entry) {
    const div = document.createElement('div');
    div.className = 'record-item';
    div.innerHTML = `
        <div class="record-header">
            <h3>${entry.condition}</h3>
            <div class="record-actions">
                <button onclick="deleteMedicalEntry('${entry.id}')">Delete</button>
            </div>
        </div>
        <div class="record-details">
            <div class="record-field"><label>Status</label><value>${entry.status}</value></div>
            <div class="record-field"><label>Diagnosis Date</label><value>${entry.diagnosis_date}</value></div>
            <div class="record-field"><label>Treatment</label><value>${entry.treatment || 'N/A'}</value></div>
        </div>
        ${entry.notes ? `<p style="margin-top: 1rem; color: var(--text-secondary); font-size: 0.9rem;"><strong>Notes:</strong> ${entry.notes}</p>` : ''}
    `;
    return div;
}

async function deleteMedicalEntry(entryId) {
    if (confirm('Are you sure?')) {
        try {
            loadMedicalHistory();
            showNotification('Entry deleted', 'success');
        } catch (error) {
            showNotification('Failed to delete', 'error');
        }
    }
}

// Prescriptions Functions
function showPrescriptionForm() {
    document.getElementById('prescriptionFormContainer').style.display = 'block';
}

function hidePrescriptionForm() {
    document.getElementById('prescriptionFormContainer').style.display = 'none';
    document.getElementById('prescriptionFormContainer').querySelectorAll('input, textarea, select').forEach(el => el.value = '');
}

async function handleAddPrescription(event) {
    event.preventDefault();

    if (!currentUser) return;

    const data = {
        userId: currentUser.email,
        medicationName: document.getElementById('medName').value,
        dosage: document.getElementById('dosage').value,
        frequency: document.getElementById('frequency').value,
        startDate: document.getElementById('prescStartDate').value,
        endDate: document.getElementById('prescEndDate').value,
        prescribedBy: document.getElementById('prescribedBy').value,
        reason: document.getElementById('prescReason').value,
        refillsRemaining: parseInt(document.getElementById('refillsRemaining').value) || 0,
        notes: document.getElementById('prescNotes').value
    };

    try {
        await addPrescription(data);
        showNotification('Prescription added successfully!', 'success');
        hidePrescriptionForm();
        loadPrescriptions();
    } catch (error) {
        showNotification('Failed to add prescription', 'error');
    }
}

async function loadPrescriptions() {
    if (!currentUser) return;

    try {
        const response = await getPrescriptions(currentUser.email);
        const prescriptions = response.prescriptions || [];

        const listContainer = document.getElementById('prescriptionsList');
        listContainer.innerHTML = '';

        prescriptions.forEach(prescription => {
            const element = createPrescriptionElement(prescription);
            listContainer.appendChild(element);
        });

        if (prescriptions.length === 0) {
            listContainer.innerHTML = '<p style="text-align: center; color: var(--text-secondary); padding: 2rem;">No prescriptions yet.</p>';
        }
    } catch (error) {
        console.error('Error loading prescriptions:', error);
    }
}

function createPrescriptionElement(prescription) {
    const div = document.createElement('div');
    div.className = 'record-item';
    div.innerHTML = `
        <div class="record-header">
            <h3>${prescription.medicationName}</h3>
            <div class="record-actions">
                <button onclick="refillPrescriptionHandler('${prescription.id}')">Refill</button>
                <button onclick="deletePrescriptionHandler('${prescription.id}')">Delete</button>
            </div>
        </div>
        <div class="record-details">
            <div class="record-field"><label>Dosage</label><value>${prescription.dosage}</value></div>
            <div class="record-field"><label>Frequency</label><value>${prescription.frequency}</value></div>
            <div class="record-field"><label>Prescribed By</label><value>${prescription.prescribedBy}</value></div>
            <div class="record-field"><label>Refills Remaining</label><value>${prescription.refillsRemaining}</value></div>
            <div class="record-field"><label>Start Date</label><value>${prescription.startDate}</value></div>
            <div class="record-field"><label>End Date</label><value>${prescription.endDate}</value></div>
        </div>
        ${prescription.notes ? `<p style="margin-top: 1rem; color: var(--text-secondary); font-size: 0.9rem;"><strong>Notes:</strong> ${prescription.notes}</p>` : ''}
    `;
    return div;
}

async function refillPrescriptionHandler(prescId) {
    try {
        await refillPrescription(prescId);
        showNotification('Refill requested successfully!', 'success');
        loadPrescriptions();
    } catch (error) {
        showNotification('Failed to request refill', 'error');
    }
}

async function deletePrescriptionHandler(prescId) {
    if (confirm('Are you sure?')) {
        try {
            loadPrescriptions();
            showNotification('Prescription deleted', 'success');
        } catch (error) {
            showNotification('Failed to delete', 'error');
        }
    }
}

// Appointments Functions
function showAppointmentForm() {
    document.getElementById('appointmentFormContainer').style.display = 'block';
}

function hideAppointmentForm() {
    document.getElementById('appointmentFormContainer').style.display = 'none';
    document.getElementById('appointmentFormContainer').querySelectorAll('input, textarea, select').forEach(el => el.value = '');
}

async function handleAddAppointment(event) {
    event.preventDefault();

    if (!currentUser) return;

    const data = {
        userId: currentUser.email,
        doctorName: document.getElementById('doctorName').value,
        specialization: document.getElementById('specialization').value,
        appointmentDate: document.getElementById('appointmentDate').value,
        appointmentTime: document.getElementById('appointmentTime').value,
        location: document.getElementById('location').value,
        reason: document.getElementById('appointmentReason').value,
        notes: document.getElementById('appointmentNotes').value
    };

    try {
        await bookAppointment(data);
        showNotification('Appointment booked successfully!', 'success');
        hideAppointmentForm();
        loadAppointments();
    } catch (error) {
        showNotification('Failed to book appointment', 'error');
    }
}

async function loadAppointments() {
    if (!currentUser) return;

    try {
        const response = await getAppointments(currentUser.email);
        const appointments = response.appointments || [];

        const listContainer = document.getElementById('appointmentsList');
        listContainer.innerHTML = '';

        appointments.forEach(appointment => {
            const element = createAppointmentElement(appointment);
            listContainer.appendChild(element);
        });

        if (appointments.length === 0) {
            listContainer.innerHTML = '<p style="text-align: center; color: var(--text-secondary); padding: 2rem;">No appointments scheduled yet.</p>';
        }
    } catch (error) {
        console.error('Error loading appointments:', error);
    }
}

function createAppointmentElement(appointment) {
    const div = document.createElement('div');
    div.className = 'record-item';
    div.innerHTML = `
        <div class="record-header">
            <h3>Dr. ${appointment.doctorName}</h3>
            <div class="record-actions">
                <button onclick="cancelAppointmentHandler('${appointment.id}')">Cancel</button>
            </div>
        </div>
        <div class="record-details">
            <div class="record-field"><label>Specialization</label><value>${appointment.specialization}</value></div>
            <div class="record-field"><label>Date & Time</label><value>${appointment.appointmentDate} at ${appointment.appointmentTime}</value></div>
            <div class="record-field"><label>Location</label><value>${appointment.location}</value></div>
            <div class="record-field"><label>Reason</label><value>${appointment.reason}</value></div>
            <div class="record-field"><label>Status</label><value>${appointment.status}</value></div>
        </div>
        ${appointment.notes ? `<p style="margin-top: 1rem; color: var(--text-secondary); font-size: 0.9rem;"><strong>Notes:</strong> ${appointment.notes}</p>` : ''}
    `;
    return div;
}

async function cancelAppointmentHandler(appointmentId) {
    if (confirm('Are you sure you want to cancel this appointment?')) {
        try {
            await cancelAppointment(appointmentId);
            showNotification('Appointment cancelled', 'success');
            loadAppointments();
        } catch (error) {
            showNotification('Failed to cancel appointment', 'error');
        }
    }
}

// Add Notification CSS Dynamically
const style = document.createElement('style');
style.textContent = `
    .notification {
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 1rem 1.5rem;
        border-radius: 10px;
        color: white;
        font-weight: 600;
        z-index: 9999;
        animation: slideInRight 0.3s ease-out;
    }

    .notification-success {
        background: linear-gradient(135deg, #4caf50, #45a049);
    }

    .notification-error {
        background: linear-gradient(135deg, #ff006e, #ff4d94);
    }

    .notification-info {
        background: linear-gradient(135deg, #00d4ff, #0099cc);
    }

    @keyframes slideInRight {
        from {
            transform: translateX(400px);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
`;
document.head.appendChild(style);
