import axios from 'axios';

// Same-origin API (src/app/api). The session is an httpOnly cookie, so no token is stored in the
// browser; a 401 means the session ended and sends the user back to the sign-in page.
const axiosInstance = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
  withCredentials: true,
});

// The site uses trailing slashes (next.config.mjs), so /api/blogs would be redirected to /api/blogs/.
axiosInstance.interceptors.request.use((config) => {
  if (config.url && !config.url.endsWith('/')) config.url = `${config.url}/`;
  return config;
});

axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    const isLoginRequest = error.config?.url === '/login/';
    if (error.response?.status === 401 && !isLoginRequest && !window.location.pathname.endsWith('/signin')) {
      window.location.assign(new URL('/dashboard/signin', window.location.origin));
    }
    return Promise.reject(error);
  },
);

// The message to show in a toast for a failed request.
export const errorMessage = (error, fallback) => error?.response?.data?.message || error?.message || fallback;

export default axiosInstance;
