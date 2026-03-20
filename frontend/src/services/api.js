import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL + '/api',
});

export const getPotholes = async (params) => {
  const { data } = await api.get('/potholes', { params });
  return data.data;
};

export const getAnalytics = async () => {
  const { data } = await api.get('/potholes/analytics');
  return data.data;
};

export const createReport = async (formData) => {
  const { data } = await api.post('/potholes', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data.data;
};

export const updateStatus = async (id, status) => {
  const { data } = await api.put(`/potholes/${id}`, { status });
  return data.data;
};

export const deleteReport = async (id) => {
  const { data } = await api.delete(`/potholes/${id}`);
  return data;
};
