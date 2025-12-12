import api from '../config/api';

export const listTestRequests = async () => {
  const res = await api.get('/test-requests');
  return res.data;
};

export const listLabTests = async (params = {}) => {
  const res = await api.get('/lab-tests', { params });
  return res.data;
};

export const updateLabTestStatus = async (id, status, notes) => {
  const res = await api.put(`/lab-tests/${id}`, { status, notes });
  return res.data;
};

export const createLabTest = async (testData) => {
  const res = await api.post('/lab-tests', testData);
  return res.data;
};

export const getLabTest = async (id) => {
  const res = await api.get(`/lab-tests/${id}`);
  return res.data;
};

export const updateLabTest = async (id, data) => {
  const res = await api.put(`/lab-tests/${id}`, data);
  return res.data;
};

export default {
  listTestRequests,
  listLabTests,
  updateLabTestStatus,
  createLabTest,
  getLabTest,
  updateLabTest
};

