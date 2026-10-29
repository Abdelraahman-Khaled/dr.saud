import axiosInstance from './axiosInstance';

// POST /login { email, password } -> { user }; the server sets the session cookie.
export const signIn = async ({ email, password }) => (await axiosInstance.post('/login', { email, password })).data;

export const signOut = async () => {
  await axiosInstance.post('/logout');
};
