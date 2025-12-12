import api from '../config/api';

export const listAppointments = async (params = {}) => {
  const res = await api.get('/appointments', { params });
  return res.data;
};

export const createAppointment = async (payload) => {
  const res = await api.post('/appointments', payload);
  return res.data.appointment || res.data;
};

export const updateAppointmentStatus = async (id, status) => {
  const res = await api.patch(`/appointments/${id}/status`, { status });
  return res.data;
};

export default {
  listAppointments,
  createAppointment,
  updateAppointmentStatus,
};

