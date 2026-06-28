import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// Create axios instance
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Add token to requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Handle response errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  register: async (data) => {
    const response = await api.post('/auth/register', data);
    return response.data;
  },
  login: async (credentials) => {
    const response = await api.post('/auth/login', credentials);
    if (response.data.data?.token) {
      localStorage.setItem('token', response.data.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.data.user));
    }
    return response.data;
  },
  
  verify2FA: async (userId, otp) => {
    const response = await api.post('/auth/login/verify-2fa', { userId, otp });
    if (response.data.data?.token) {
      localStorage.setItem('token', response.data.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.data.user));
    }
    return response.data;
  },
  
  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },

  getCurrentUser: async () => {
    const response = await api.get('/auth/me');
    return response.data;
  },
  updateProfile: async (data) => {
    const response = await api.put('/auth/profile', data);
    if (response.data.data?.user) {
      localStorage.setItem('user', JSON.stringify(response.data.data.user));
    }
    return response.data;
  },

  // === Password & OTP Flow ===
  sendOTP: async () => {
    const response = await api.post('/auth/otp/send');
    return response.data;
  },
  verifyOTP: async (otp) => {
    const response = await api.post('/auth/otp/verify', { otp });
    return response.data;
  },
  changePassword: async (data) => {
    const response = await api.post('/auth/password/change', data);
    return response.data;
  },
  forgotPassword: async (email) => {
    const response = await api.post('/auth/password/forgot', { email });
    return response.data;
  },
  resetPassword: async (data) => {
    const response = await api.post('/auth/password/reset', data);
    return response.data;
  }
};

// Submission API
export const submissionAPI = {
  evaluateCode: async (data) => {
    const response = await api.post('/submissions/evaluate', data);
    return response.data;
  },

  rewriteCode: async (data) => {
    const response = await api.post('/submissions/rewrite', data);
    return response.data;
  },
  
  explainConcept: async (data) => {
    const response = await api.post('/submissions/explain', data);
    return response.data;
  },
  
  getHistory: async (params) => {
    const response = await api.get('/submissions/history', { params });
    return response.data;
  },
  
  getSubmission: async (id) => {
    const response = await api.get(`/submissions/${id}`);
    return response.data;
  },
  
  getDashboard: async () => {
    const response = await api.get('/submissions/stats/dashboard');
    return response.data;
  },
  createShareLink: async (id) => {
    const response = await api.post(`/submissions/share/${id}`);
    return response.data;
  },
  getPublicSubmission: async (hash) => {
    const response = await api.get(`/submissions/public/${hash}`);
    return response.data;
  }
};

// Community API
export const communityAPI = {
  shareSolution: async (data) => {
    const response = await api.post('/community/share', data);
    return response.data;
  },
  getSolutions: async (challengeId, params) => {
    const response = await api.get(`/community/solutions/${challengeId}`, { params });
    return response.data;
  },
  voteSolution: async (id, type) => {
    const response = await api.post(`/community/solutions/${id}/vote`, { type });
    return response.data;
  },
  submitReview: async (data) => {
    const response = await api.post('/community/reviews', data);
    return response.data;
  },
  getMySolutions: async () => {
    const response = await api.get('/community/my');
    return response.data;
  },
  getGlobalSolutions: async () => {
    const response = await api.get('/community/all');
    return response.data;
  }
};

// Leaderboard API
export const leaderboardAPI = {
  getRankings: async (params) => {
    const response = await api.get('/leaderboards', { params });
    return response.data;
  },
  getClimbProgress: async () => {
    const response = await api.get('/leaderboards/climb');
    return response.data;
  },
  getHallOfFame: async () => {
    const response = await api.get('/leaderboards/hall-of-fame');
    return response.data;
  }
};

// Groups API
export const groupAPI = {
  createGroup: async (data) => {
    const response = await api.post('/groups', data);
    return response.data;
  },
  getGroups: async (params) => {
    const response = await api.get('/groups', { params });
    return response.data;
  },
  joinGroup: async (id, data) => {
    const response = await api.post(`/groups/${id}/join`, data);
    return response.data;
  }
};

export default api;
