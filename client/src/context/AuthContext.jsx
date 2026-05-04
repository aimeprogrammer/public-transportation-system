import React, { createContext, useState, useEffect } from 'react';
import axios from 'axios';

// Make sure this API URL matches your backend server address
const API_URL = 'http://localhost:5000/api';

// Add console log to verify the API URL
console.log('[Auth] Using API URL:', API_URL);

// Enable logging for debugging
const debugLog = (message, data) => {
  console.log(`[Auth] ${message}`, data || '');
};

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refreshDashboard, setRefreshDashboard] = useState(false);

  const triggerDashboardRefresh = () => {
    setRefreshDashboard(prev => !prev);
  };

  // Set up axios header with token
  const tokenRef = React.useRef(token);
  tokenRef.current = token;

  useEffect(() => {
    const interceptor = axios.interceptors.request.use(
      (config) => {
        const currentToken = tokenRef.current;
        if (currentToken) {
          config.headers.Authorization = `Bearer ${currentToken}`;
        }
        debugLog('Making request', { 
          url: config.url,
          hasAuthHeader: !!config.headers.Authorization
        });
        return config;
      },
      (error) => Promise.reject(error)
    );

    const responseInterceptor = axios.interceptors.response.use(
      response => {
        debugLog('Received response', { 
          url: response.config.url,
          status: response.status
        });
        return response;
      },
      error => {
        debugLog('Response error', { 
          url: error.config?.url,
          status: error.response?.status,
          message: error.response?.data?.message || error.message
        });
        return Promise.reject(error);
      }
    );

    return () => {
      axios.interceptors.request.eject(interceptor);
      axios.interceptors.response.eject(responseInterceptor);
    };
  }, []);

  useEffect(() => {
    const loadUser = async () => {
      if (!token) {
        setCurrentUser(null);
        setUserProfile(null);
        setLoading(false);
        return;
      }

      debugLog('Loading user profile with token', { tokenPrefix: token.substring(0, 10) });
      try {
        const config = {
          headers: { Authorization: `Bearer ${token}` }
        };
        debugLog('Making auth/me request with config', config);
        
        const res = await axios.get(`${API_URL}/auth/me`, config);
        debugLog('User profile loaded successfully', res.data);
        
        setCurrentUser(res.data.user);
        setUserProfile(res.data.profile);
        
        if (window.location.pathname === '/login' || window.location.pathname === '/') {
          redirectBasedOnRole(res.data.user.role);
        }
      } catch (err) {
        const errorMsg = err.response?.data?.message || 'Authentication failed';
        debugLog('Error loading user profile', { 
          status: err.response?.status, 
          message: errorMsg,
          error: err.message
        });
        console.error('Error loading user profile', err.response || err);
        
        if (err.response?.status === 401) {
          localStorage.removeItem('token');
          setToken(null);
          setCurrentUser(null);
          setUserProfile(null);
          setError('Authentication failed. Please login again.');
        } else {
          setError(`Failed to load profile: ${errorMsg}. Please try again later.`);
        }
      } finally {
        setLoading(false);
      }
    };

    loadUser();
  }, [token]);

  const login = async (username, password) => {
    try {
      setLoading(true);
      setError(null);
      
      debugLog('Attempting login with:', { username });
      const res = await axios.post(`${API_URL}/auth/login`, { username, password });
      debugLog('Login response:', res.data);
      const { token: authToken, user, profile } = res.data;
      
      localStorage.removeItem('token');
      localStorage.setItem('token', authToken);
      setToken(authToken);
      setCurrentUser(user);
      setUserProfile(profile);
      
      axios.defaults.headers.common['Authorization'] = `Bearer ${authToken}`;
      debugLog('Auth header set after login', { bearer: `Bearer ${authToken.substring(0, 10)}...` });
      
      setTimeout(() => {
        redirectBasedOnRole(user.role);
      }, 100);
      
      return true;
    } catch (err) {
      console.error('Login error', err);
      debugLog('Login error details:', { 
        status: err.response?.status,
        message: err.response?.data?.message, 
        error: err.message 
      });
      setError(err.response?.data?.message || 'Login failed. Please try again.');
      return false;
    } finally {
      setLoading(false);
    }
  };

  const registerCompany = async (userData) => {
    try {
      setLoading(true);
      setError(null);
      await axios.post(`${API_URL}/auth/register/company`, userData);
      return true;
    } catch (err) {
      console.error('Registration error', err);
      setError(err.response?.data?.message || 'Registration failed. Please try again.');
      return false;
    } finally {
      setLoading(false);
    }
  };

  const registerDriver = async (userData) => {
    try {
      setLoading(true);
      setError(null);
      await axios.post(`${API_URL}/auth/register/driver`, userData);
      return true;
    } catch (err) {
      console.error('Registration error', err);
      setError(err.response?.data?.message || 'Registration failed. Please try again.');
      return false;
    } finally {
      setLoading(false);
    }
  };

  const registerCustomer = async (userData) => {
    try {
      setLoading(true);
      setError(null);
      await axios.post(`${API_URL}/auth/register/customer`, userData);
      return true;
    } catch (err) {
      console.error('Registration error', err);
      setError(err.response?.data?.message || 'Registration failed. Please try again.');
      return false;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setCurrentUser(null);
    setUserProfile(null);
    delete axios.defaults.headers.common['Authorization'];
    window.location.href = '/login';
  };

  const redirectBasedOnRole = (role) => {
    debugLog('Redirecting based on role:', { role });
    let path = '/login';
    
    switch(role) {
      case 'admin':
        path = '/admin/dashboard';
        break;
      case 'company':
        path = '/company/dashboard';
        break;
      case 'driver':
        path = '/driver/dashboard';
        break;
      case 'customer':
        path = '/customer/dashboard';
        break;
      default:
        path = '/login';
    }
    
    window.location.href = path;
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        userProfile,
        loading,
        error,
        login,
        registerCompany,
        registerDriver,
        registerCustomer,
        logout,
        setError,
        refreshDashboard,
        triggerDashboardRefresh
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
