import api from '../config/api';

export const fetchUsers = async (role) => {
    const res = await api.get('/users', { params: role ? { role } : {} });
    return res.data;
};

export const createUser = async (payload) => {
    const res = await api.post('/users', payload);
    return res.data?.user || res.data;
};

export const updateUser = async (id, payload) => {
    const res = await api.put(`/users/${id}`, payload);
    return res.data;
};

export const deleteUser = async (id) => {
    await api.delete(`/users/${id}`);
};

export const fetchStats = async () => {
    const users = await fetchUsers();
    const doctors = users.filter(u => u.role === 'doctor').length;
    const staff = users.filter(u => u.role && u.role !== 'patient').length;
    return {
        doctors,
        staff,
        appointments: 0
    };
};

export default api;
