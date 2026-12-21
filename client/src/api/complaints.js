import api from './axios';

export const getComplaints = async (params = {}) => {
  // Drop empty filter values so query strings stay clean
  const cleanParams = Object.fromEntries(
    Object.entries(params).filter(([, value]) => value !== '' && value !== undefined && value !== null)
  );
  const { data } = await api.get('/complaints', { params: cleanParams });
  return data;
};

export const getComplaintById = async (id) => {
  const { data } = await api.get(`/complaints/${id}`);
  return data;
};

export const createComplaint = async (payload) => {
  const { data } = await api.post('/complaints', payload);
  return data;
};

export const assignComplaint = async (id, staff_id) => {
  const { data } = await api.patch(`/complaints/${id}/assign`, { staff_id });
  return data;
};

export const updateComplaintStatus = async (id, payload) => {
  const { data } = await api.patch(`/complaints/${id}/status`, payload);
  return data;
};

export const addComplaintComment = async (id, body) => {
  const { data } = await api.post(`/complaints/${id}/comments`, { body });
  return data;
};
