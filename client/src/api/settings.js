import api from './axios';

// Locations (admin)
export const getLocations = async () => {
  const { data } = await api.get('/locations');
  return data;
};

export const createLocation = async (payload) => {
  const { data } = await api.post('/locations', payload);
  return data;
};

export const updateLocation = async (id, payload) => {
  const { data } = await api.patch(`/locations/${id}`, payload);
  return data;
};

export const deactivateLocation = async (id) => {
  const { data } = await api.patch(`/locations/${id}/deactivate`);
  return data;
};

export const reactivateLocation = async (id) => {
  const { data } = await api.patch(`/locations/${id}/reactivate`);
  return data;
};

// Categories (admin)
export const getCategories = async () => {
  const { data } = await api.get('/categories');
  return data;
};

export const createCategory = async (payload) => {
  const { data } = await api.post('/categories', payload);
  return data;
};

export const updateCategory = async (id, payload) => {
  const { data } = await api.patch(`/categories/${id}`, payload);
  return data;
};

export const deactivateCategory = async (id) => {
  const { data } = await api.patch(`/categories/${id}/deactivate`);
  return data;
};

export const reactivateCategory = async (id) => {
  const { data } = await api.patch(`/categories/${id}/reactivate`);
  return data;
};
