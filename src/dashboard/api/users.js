import axiosInstance from './axiosInstance';

export const getUsers = async () => (await axiosInstance.get('/users')).data;
export const createUser = async (data) => (await axiosInstance.post('/users', data)).data;
export const deleteUser = async (id) => (await axiosInstance.delete(`/users/${id}`)).data;
export const changePassword = async (currentPassword, newPassword) =>
  (await axiosInstance.put('/users/password', { currentPassword, newPassword })).data;
