import api from '../config/api';

const statusToUi = {
    scheduled: 'Pending',
    completed: 'Completed',
    cancelled: 'Cancelled'
};

const toTime = (date) => {
    if (!date) return '';
    const d = new Date(date);
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
};

export const fetchReceptionStats = async () => {
    const [appointmentsRes, patientsRes] = await Promise.all([
        api.get('/appointments'),
        api.get('/patients')
    ]);
    return {
        todayAppointments: appointmentsRes.data.length,
        newPatients: patientsRes.data.length,
        activeDoctors: 0
    };
};

export const fetchPatients = async () => {
    const res = await api.get('/patients');
    return res.data.map(p => ({
        ...p,
        id: p._id || p.id,
        name: p.userId?.name || p.name,
        contact: p.userId?.contact?.phone || ''
    }));
};

export const registerPatient = async (patientData) => {
    // Reception creates a patient user via auth register to avoid admin-only user route
    const registerRes = await api.post('/auth/register', {
        name: patientData.name,
        email: patientData.email,
        password: patientData.password || 'patient123',
        role: 'patient',
        contact: {
            phone: patientData.contact,
            address: patientData.address || ''
        }
    });
    const newUser = registerRes.data?.user;
    const profileRes = await api.post('/patients', { userId: newUser.id || newUser._id });
    return { ...profileRes.data, user: newUser };
};

export const bookAppointment = async (appointmentData) => {
    const payload = {
        patientId: appointmentData.patientId,
        doctorId: appointmentData.doctorId,
        appointmentDate: appointmentData.date,
        startTime: appointmentData.time,
        createdBy: 'reception',
        reason: appointmentData.reason
    };
    const res = await api.post('/appointments', payload);
    const appt = res.data.appointment || res.data;
    return {
        ...appt,
        id: appt._id || appt.id,
        status: statusToUi[appt.status] || appt.status || 'Pending',
        time: toTime(appt.appointmentDate),
        date: appt.appointmentDate,
        patientName: appt.patient?.name || '',
        doctorName: appt.doctor?.name || ''
    };
};

export const fetchAppointments = async () => {
    const res = await api.get('/appointments');
    return res.data.map(a => ({
        ...a,
        id: a._id || a.id,
        status: statusToUi[a.status] || a.status,
        time: toTime(a.appointmentDate),
        date: a.appointmentDate,
        patientName: a.patient?.name || '',
        doctorName: a.doctor?.name || ''
    }));
};

export default api;
