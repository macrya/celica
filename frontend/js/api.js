// API Configuration and Helper Functions

const API_BASE_URL = window.location.origin + '/api';

// Get token from localStorage
const getToken = () => localStorage.getItem('speakup_token');

// Set token to localStorage
const setToken = (token) => localStorage.setItem('speakup_token', token);

// Remove token from localStorage
const removeToken = () => localStorage.removeItem('speakup_token');

// Get current user from localStorage
const getCurrentUser = () => {
  const user = localStorage.getItem('speakup_user');
  return user ? JSON.parse(user) : null;
};

// Set current user to localStorage
const setCurrentUser = (user) => localStorage.setItem('speakup_user', JSON.stringify(user));

// Remove current user from localStorage
const removeCurrentUser = () => localStorage.removeItem('speakup_user');

// Check if user is authenticated
const isAuthenticated = () => !!getToken();

// Logout user
const logout = () => {
  removeToken();
  removeCurrentUser();
  window.location.href = '/index.html';
};

// Generic API request function
const apiRequest = async (endpoint, options = {}) => {
  const token = getToken();
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Something went wrong');
    }

    return data;
  } catch (error) {
    console.error('API Error:', error);
    throw error;
  }
};

// ============= AUTH API =============
const authAPI = {
  signup: async (userData) => {
    const data = await apiRequest('/auth/signup', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
    setToken(data.token);
    setCurrentUser(data.user);
    return data;
  },

  login: async (credentials) => {
    const data = await apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
    setToken(data.token);
    setCurrentUser(data.user);
    return data;
  },

  getCurrentUser: async () => {
    return await apiRequest('/auth/me');
  },
};

// ============= USERS API =============
const usersAPI = {
  getProfile: async (userId) => {
    return await apiRequest(`/users/${userId}`);
  },

  updateProfile: async (profileData) => {
    return await apiRequest('/users/profile', {
      method: 'PUT',
      body: JSON.stringify(profileData),
    });
  },

  updateSettings: async (settings) => {
    return await apiRequest('/users/settings', {
      method: 'PUT',
      body: JSON.stringify({ settings }),
    });
  },

  followUser: async (userId) => {
    return await apiRequest(`/users/${userId}/follow`, {
      method: 'POST',
    });
  },

  unfollowUser: async (userId) => {
    return await apiRequest(`/users/${userId}/unfollow`, {
      method: 'POST',
    });
  },

  getUserPosts: async (userId) => {
    return await apiRequest(`/users/${userId}/posts`);
  },
};

// ============= POSTS API =============
const postsAPI = {
  getAllPosts: async (filters = {}) => {
    const queryParams = new URLSearchParams(filters).toString();
    return await apiRequest(`/posts?${queryParams}`);
  },

  getPost: async (postId) => {
    return await apiRequest(`/posts/${postId}`);
  },

  getFeed: async (page = 1) => {
    return await apiRequest(`/posts/feed?page=${page}`);
  },

  getTrending: async () => {
    return await apiRequest('/posts/trending');
  },

  createPost: async (postData) => {
    return await apiRequest('/posts', {
      method: 'POST',
      body: JSON.stringify(postData),
    });
  },

  updatePost: async (postId, postData) => {
    return await apiRequest(`/posts/${postId}`, {
      method: 'PUT',
      body: JSON.stringify(postData),
    });
  },

  deletePost: async (postId) => {
    return await apiRequest(`/posts/${postId}`, {
      method: 'DELETE',
    });
  },

  likePost: async (postId) => {
    return await apiRequest(`/posts/${postId}/like`, {
      method: 'POST',
    });
  },

  voteOnPoll: async (postId, optionIndex) => {
    return await apiRequest(`/posts/${postId}/vote`, {
      method: 'POST',
      body: JSON.stringify({ optionIndex }),
    });
  },
};

// ============= ZONES API =============
const zonesAPI = {
  getAllZones: async (filters = {}) => {
    const queryParams = new URLSearchParams(filters).toString();
    return await apiRequest(`/zones?${queryParams}`);
  },

  getZone: async (slug) => {
    return await apiRequest(`/zones/${slug}`);
  },

  createZone: async (zoneData) => {
    return await apiRequest('/zones', {
      method: 'POST',
      body: JSON.stringify(zoneData),
    });
  },

  joinZone: async (zoneId) => {
    return await apiRequest(`/zones/${zoneId}/join`, {
      method: 'POST',
    });
  },

  leaveZone: async (zoneId) => {
    return await apiRequest(`/zones/${zoneId}/leave`, {
      method: 'POST',
    });
  },

  getZonePosts: async (zoneId, filters = {}) => {
    const queryParams = new URLSearchParams(filters).toString();
    return await apiRequest(`/zones/${zoneId}/posts?${queryParams}`);
  },
};

// ============= COMMENTS API =============
const commentsAPI = {
  getPostComments: async (postId) => {
    return await apiRequest(`/comments/post/${postId}`);
  },

  createComment: async (commentData) => {
    return await apiRequest('/comments', {
      method: 'POST',
      body: JSON.stringify(commentData),
    });
  },

  updateComment: async (commentId, content) => {
    return await apiRequest(`/comments/${commentId}`, {
      method: 'PUT',
      body: JSON.stringify({ content }),
    });
  },

  deleteComment: async (commentId) => {
    return await apiRequest(`/comments/${commentId}`, {
      method: 'DELETE',
    });
  },

  likeComment: async (commentId) => {
    return await apiRequest(`/comments/${commentId}/like`, {
      method: 'POST',
    });
  },
};

// ============= POLLS API =============
const pollsAPI = {
  getDailyCompetition: async () => {
    return await apiRequest('/polls/daily-competition');
  },

  getStats: async () => {
    return await apiRequest('/polls/stats');
  },
};
