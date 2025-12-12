import api from '../config/api';

export const registerPatient = async (patientData) => {
    const res = await api.post('/patients/register', patientData);
    return res.data;
};

export const fetchPatients = async () => {
    const res = await api.get('/patients');
    return res.data;
};

export const fetchDoctors = async () => {
    const res = await api.get('/doctors');
    return res.data;
};

export const fetchAppointments = async (filters = {}) => {
    const params = new URLSearchParams(filters).toString();
    const res = await api.get(`/appointments?${params}`);
    return res.data;
};

export const createAppointment = async (apptData) => {
    const res = await api.post('/appointments', apptData);
    return res.data;
};



export const updateAppointmentStatus = async (id, status) => {
    const res = await api.patch(`/appointments/${id}/status`, { status });
    return res.data;
};

export const fetchTestRequests = async () => {
    const res = await api.get('/test-requests');
    return res.data;
};

export const createTestRequest = async (requestData) => {
    const res = await api.post('/test-requests', requestData);
    return res.data;
};
