// API Configuration
const API_CONFIG = {
    BASE_URL: 'http://localhost:5000/api',
    TIMEOUT: 10000,
    ENDPOINTS: {
        AUTH: {
            LOGIN: '/auth/login',
            REGISTER: '/auth/register',
            LOGOUT: '/auth/logout',
            PROFILE: '/auth/profile'
        },
        HEALTH: '/health-records',
        MEDICAL: '/medical-history',
        PRESCRIPTIONS: '/prescriptions',
        APPOINTMENTS: '/appointments'
    }
};

// Local Storage Keys
const STORAGE_KEYS = {
    TOKEN: 'medai_token',
    USER: 'medai_user',
    PREFERENCES: 'medai_preferences'
};
