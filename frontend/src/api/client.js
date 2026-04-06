import axios from 'axios';

const client = axios.create({
  baseURL: 'http://localhost:8000',
  headers: { 'Content-Type': 'application/json' },
});

client.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

client.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

export const authAPI = {
  login: (data) => client.post('/api/auth/login', data),
  register: (data) => client.post('/api/auth/register', data),
  me: () => client.get('/api/auth/me'),
};

export const srsAPI = {
  generate: (data) => client.post('/api/srs/generate', data),
  getById: (id) => client.get(`/api/srs/${id}`),
  delete: (id) => client.delete(`/api/srs/${id}`),
};

export const documentsAPI = {
  getAll: () => client.get('/api/documents'),
};

export const exportAPI = {
  downloadDocx: (id) => client.get(`/api/export/${id}/docx`, { responseType: 'blob' }),
  downloadPdf: (id) => client.get(`/api/export/${id}/pdf`, { responseType: 'blob' }),
};

export const usersAPI = {
  getProfile: () => client.get('/api/users/profile'),
  updateProfile: (data) => client.put('/api/users/profile', data),
  changePassword: (data) => client.put('/api/users/password', data),
};

export default client;
