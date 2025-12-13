import api from '../config/api';

const statusToUi = {
    scheduled: 'Pending',
    completed: 'Completed',
    cancelled: 'Cancelled'
};

const uiToStatus = {
    Pending: 'scheduled',
    Confirmed: 'scheduled',
    Completed: 'completed',
    Cancelled: 'cancelled'
};

const toTimeRange = (start, end) => {
    if (!start) return '';
    const startDate = new Date(start);
    const endDate = end ? new Date(end) : null;
    const opts = { hour: '2-digit', minute: '2-digit' };
    return `${startDate.toLocaleTimeString([], opts)}${endDate ? ` - ${endDate.toLocaleTimeString([], opts)}` : ''}`;
};

const normalizeAppointment = (appt) => ({
    id: appt._id || appt.id,
    patientId: appt.patientId || appt.patient?._id,
    doctorId: appt.doctorId,
    patientName: appt.patient?.name || appt.patient?.fullName || 'Unknown patient',
    status: statusToUi[appt.status] || appt.status || 'Pending',
    reason: appt.reason || '',
    time: toTimeRange(appt.appointmentDate, appt.appointmentEnd),
    date: appt.appointmentDate
});

export const fetchDoctorAppointments = async (doctorProfileId) => {
    if (!doctorProfileId) return [];
    const res = await api.get('/appointments', { params: { doctorId: doctorProfileId } });
    return res.data.map(normalizeAppointment);
};

export const updateAppointmentStatus = async (id, uiStatus) => {
    const status = uiToStatus[uiStatus] || uiToStatus[uiStatus?.charAt(0).toUpperCase() + uiStatus?.slice(1)] || 'scheduled';
    const res = await api.patch(`/appointments/${id}/status`, { status });
    return normalizeAppointment(res.data);
};

export const fetchPatientHistory = async (patientId) => {
    // Placeholder until backend history endpoint exists
    return Promise.resolve({
        profile: null,
        visits: [],
        labReports: []
    });
};

export const fetchPatients = async () => {
    const res = await api.get('/patients');
    // Normalize if needed, or return raw. The endpoint returns patient objects populated with user
    return res.data;
};

export const updateDoctorProfile = async (id, data) => {
    const res = await api.put(`/doctors/${id}`, data);
    return res.data;
};

export const fetchDoctors = async () => {
    const res = await api.get('/doctors');
    return res.data;
};

export const createLabRequest = async (requestData) => {
    const res = await api.post('/test-requests', requestData);
    return res.data;
};

export const getLabRequests = async (filters = {}) => {
    const params = new URLSearchParams(filters).toString();
    const res = await api.get(`/test-requests?${params}`);
    return res.data;
};

export const getLabTests = async (filters = {}) => {
    const params = new URLSearchParams(filters).toString();
    const res = await api.get(`/lab-tests?${params}`);
    return res.data;
};

export default api;
