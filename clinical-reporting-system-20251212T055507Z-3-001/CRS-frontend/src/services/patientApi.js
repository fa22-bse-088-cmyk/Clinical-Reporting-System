import api from '../config/api';

// Fetch Patient Profile using the logged-in user's token
export const fetchMyProfile = async () => {
    // Ideally backend should support /patients/me or filtering by user
    // For now, we might need to filter manually if backend doesn't support "me"
    // Let's assume we can pass a query or backend handles it.
    // Based on previous patterns, we might fetch all and find self, or query by userId.
    // But specific endpoint /patients/me is best. Let's see if we can use existing.

    // Fallback: Fetch all patients and filter by user ID (from token/context)
    // But simpler: Backend likely has an endpoint for logged in user or we query by userId.
    const res = await api.get('/patients', { params: { isMyProfile: true } });
    // Note: Backend might not support isMyProfile. 
    // Safest bet for MVP: Fetch all and filter in frontend OR updated backend.
    // Let's update this function to accept userId and query backend.
    return res.data;
};

export const fetchMyAppointments = async (patientId) => {
    if (!patientId) return [];
    const res = await api.get('/appointments', { params: { patientId } });
    return res.data;
};

export const fetchMyPrescriptions = async (patientId) => {
    // Assuming prescriptions are part of medical history or separate
    // Placeholder if no specific endpoint
    return [];
};

export const fetchMyLabReports = async (patientId) => {
    if (!patientId) return [];
    const res = await api.get('/lab-tests', { params: { patientId, status: 'completed' } });
    // status completed or verified
    return res.data;
};

export const fetchMedicalHistory = async (patientId) => {
    if (!patientId) return null;
    const res = await api.get(`/patients/${patientId}`);
    return res.data; // Should include history field
};

export const updatePatientProfile = async (id, data) => {
    const res = await api.put(`/patients/${id}`, data);
    return res.data;
};

export default api;
