import api from './axios';

export const getUsers = async (role = 'staff') => {
  const { data } = await api.get('/users', { params: { role } });
  return data;
};

export const createStaff = async (payload) => {
  const { data } = await api.post('/users/staff', payload);
  return data;
};

export const deactivateUser = async (id) => {
  const { data } = await api.patch(`/users/${id}/deactivate`);
  return data;
};

export const reactivateUser = async (id) => {
  const { data } = await api.patch(`/users/${id}/reactivate`);
  return data;
};
