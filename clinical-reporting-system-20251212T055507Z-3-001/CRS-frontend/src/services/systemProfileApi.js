import api from '../config/api';

export const fetchSystemProfile = async () => {
    const res = await api.get('/system-profile');
    return res.data;
};

export const updateSystemProfile = async (data) => {
    const res = await api.put('/system-profile', data);
    return res.data;
};
