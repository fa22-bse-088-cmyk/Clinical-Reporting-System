import api from '../config/api';

export const createPrescription = async (payload) => {
  const res = await api.post('/prescriptions', payload);
  return res.data;
};

export const fetchByDoctor = async (doctorId) => {
  const res = await api.get(`/prescriptions/doctor/${doctorId}`);
  return res.data;
};

export const fetchByPatient = async (patientId) => {
  const res = await api.get(`/prescriptions/patient/${patientId}`);
  return res.data;
};

export default {
  createPrescription,
  fetchByDoctor,
  fetchByPatient,
};

