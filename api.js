// API Helper Functions
class APIClient {
    static async request(endpoint, method = 'GET', data = null) {
        const url = API_CONFIG.BASE_URL + endpoint;
        const token = localStorage.getItem(STORAGE_KEYS.TOKEN);

        const options = {
            method,
            headers: {
                'Content-Type': 'application/json',
                'Authorization': token ? `Bearer ${token}` : ''
            }
        };

        if (data) {
            options.body = JSON.stringify(data);
        }

        try {
            const response = await fetch(url, options);

            if (!response.ok) {
                if (response.status === 401) {
                    logout();
                }
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            return await response.json();
        } catch (error) {
            console.error('API Error:', error);
            showNotification('Error: ' + error.message, 'error');
            throw error;
        }
    }

    static get(endpoint) {
        return this.request(endpoint, 'GET');
    }

    static post(endpoint, data) {
        return this.request(endpoint, 'POST', data);
    }

    static put(endpoint, data) {
        return this.request(endpoint, 'PUT', data);
    }

    static delete(endpoint) {
        return this.request(endpoint, 'DELETE');
    }
}

// Notification System
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.textContent = message;
    document.body.appendChild(notification);

    setTimeout(() => {
        notification.remove();
    }, 3000);
}

// Auth APIs
async function login(email, password) {
    try {
        const response = await APIClient.post(API_CONFIG.ENDPOINTS.AUTH.LOGIN, {
            email,
            password
        });

        localStorage.setItem(STORAGE_KEYS.TOKEN, response.token);
        localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(response.user));

        return response;
    } catch (error) {
        throw error;
    }
}

async function register(userData) {
    try {
        return await APIClient.post(API_CONFIG.ENDPOINTS.AUTH.REGISTER, userData);
    } catch (error) {
        throw error;
    }
}

// Health Records APIs
async function addHealthRecord(data) {
    return APIClient.post(API_CONFIG.ENDPOINTS.HEALTH, data);
}

async function getHealthRecords(userId) {
    return APIClient.get(API_CONFIG.ENDPOINTS.HEALTH + '?userId=' + userId);
}

async function updateHealthRecord(recordId, data) {
    return APIClient.put(API_CONFIG.ENDPOINTS.HEALTH + '/' + recordId, data);
}

async function deleteHealthRecord(recordId) {
    return APIClient.delete(API_CONFIG.ENDPOINTS.HEALTH + '/' + recordId);
}

// Medical History APIs
async function addMedicalHistory(data) {
    return APIClient.post(API_CONFIG.ENDPOINTS.MEDICAL, data);
}

async function getMedicalHistory(userId) {
    return APIClient.get(API_CONFIG.ENDPOINTS.MEDICAL + '?userId=' + userId);
}

async function updateMedicalHistory(historyId, data) {
    return APIClient.put(API_CONFIG.ENDPOINTS.MEDICAL + '/' + historyId, data);
}

// Prescriptions APIs
async function addPrescription(data) {
    return APIClient.post(API_CONFIG.ENDPOINTS.PRESCRIPTIONS, data);
}

async function getPrescriptions(userId) {
    return APIClient.get(API_CONFIG.ENDPOINTS.PRESCRIPTIONS + '?userId=' + userId);
}

async function updatePrescription(prescId, data) {
    return APIClient.put(API_CONFIG.ENDPOINTS.PRESCRIPTIONS + '/' + prescId, data);
}

async function refillPrescription(prescId) {
    return APIClient.post(API_CONFIG.ENDPOINTS.PRESCRIPTIONS + '/' + prescId + '/refill', {});
}

// Appointments APIs
async function bookAppointment(data) {
    return APIClient.post(API_CONFIG.ENDPOINTS.APPOINTMENTS, data);
}

async function getAppointments(userId) {
    return APIClient.get(API_CONFIG.ENDPOINTS.APPOINTMENTS + '?userId=' + userId);
}

async function updateAppointment(appointmentId, data) {
    return APIClient.put(API_CONFIG.ENDPOINTS.APPOINTMENTS + '/' + appointmentId, data);
}

async function cancelAppointment(appointmentId) {
    return APIClient.post(API_CONFIG.ENDPOINTS.APPOINTMENTS + '/' + appointmentId + '/cancel', {});
}
