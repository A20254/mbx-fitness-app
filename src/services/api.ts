import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// DEBUG: Log API configuration
console.log('[API] Initializing with base URL:', API_BASE_URL);
console.log('[API] Is mobile/device:', typeof window !== 'undefined' ? 'yes' : 'no');

// Create Axios instance with default config
const api = axios.create({
    baseURL: API_BASE_URL,
    timeout: 60000, // 60 seconds - increased for video uploads
    headers: {
        'Content-Type': 'application/json',
    },
});

// Request interceptor
api.interceptors.request.use(
    (config) => {
        // You can add auth tokens here in the future
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Response interceptor
api.interceptors.response.use(
    (response) => {
        return response.data;
    },
    (error) => {
        // Better error message extraction for network errors and timeouts
        let message = 'An unexpected error occurred';
        
        if (error.response?.data?.message) {
            // Server responded with error message
            message = error.response.data.message;
        } else if (error.code === 'ECONNABORTED') {
            // Timeout error
            message = 'Request timed out. Please try again.';
        } else if (error.code === 'ERR_NETWORK') {
            // Network error (CORS, server down, etc.)
            message = 'Network error. Please check your connection and try again.';
            console.error('[API] Network error details:', error.message, 'URL:', error.config?.url);
        } else if (error.message) {
            message = error.message;
        }
        
        console.error('API Error:', message);
        // Attach message to error for easier access in catch blocks
        error.apiMessage = message;
        return Promise.reject(error);
    }
);

// ──────────────────────────────────────
// API Service Functions
// ──────────────────────────────────────

// Services
export const fetchServices = () => api.get('/services');

// Pricing Plans
export const fetchPricingPlans = () => api.get('/pricing');

// Testimonials
export const fetchTestimonials = () => api.get('/testimonials');

// Facilities
export const fetchFacilities = () => api.get('/facilities');

// Contact
export const submitContactMessage = (data: {
    name: string;
    email: string;
    phone?: string;
    message: string;
}) => api.post('/contact', data);

// Memberships
export const submitMembership = (data: {
    full_name: string;
    email: string;
    phone?: string;
    plan_id: number;
}) => api.post('/memberships', data);

// Tour Bookings
export const submitTourBooking = (data: {
    name: string;
    email: string;
    phone?: string;
    preferred_date?: string;
    preferred_time?: string;
}) => api.post('/tours', data);

export const fetchTourBookings = () => api.get('/tours');

export const updateBookingStatus = (id: number, status: string) =>
    api.patch(`/tours/${id}`, { status });

// Site Media
export const fetchSiteMedia = () => api.get('/media');

export const uploadSiteMedia = (formData: FormData) =>
    api.post('/media/upload', formData, {
        headers: {
            'Content-Type': 'multipart/form-data',
        },
    });

// Memberships
export const fetchMemberships = () => api.get('/memberships');

// Health Check
export const healthCheck = () => api.get('/health');

export default api;
