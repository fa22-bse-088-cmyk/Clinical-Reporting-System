import { createContext, useContext, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../config/api';

const AuthContext = createContext(null);

const normalizeUser = (user) => ({
  ...user,
  id: user.id || user._id,
});

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const attachRoleProfile = async (baseUser) => {
    const enriched = normalizeUser(baseUser);
    try {
      if (enriched.role === 'doctor') {
        const res = await api.get('/doctors', { params: { userId: enriched.id } });
        let profile = res.data?.[0];
        if (!profile) {
          profile = await api.post('/doctors', { userId: enriched.id, isAvailable: true });
          profile = profile.data || profile;
        }
        return { ...enriched, doctorProfileId: profile?._id, specialization: profile?.specialization };
      }

      if (enriched.role === 'patient') {
        const res = await api.get('/patients', { params: { userId: enriched.id } });
        let profile = res.data?.[0];
        if (!profile) {
          profile = await api.post('/patients', { userId: enriched.id });
          profile = profile.data || profile;
        }
        return { ...enriched, patientProfileId: profile?._id };
      }
    } catch (err) {
      console.error('Failed to attach role profile', err);
    }
    return enriched;
  };

  useEffect(() => {
    // Check if user is logged in on initial load
    const checkAuth = async () => {
      const token = localStorage.getItem('token');
      const userData = localStorage.getItem('user');

      if (token && userData) {
        try {
          const storedUser = JSON.parse(userData);
          // Optionally validate token with backend
          // await api.get('/auth/me');
          setUser(storedUser);
        } catch (error) {
          console.error('Authentication error:', error);
          logout();
        }
      }
      setLoading(false);
    };

    checkAuth();
  }, []);

  const login = async (email, password) => {
    try {
      const response = await api.post('/auth/login', { email, password });
      const { token, user: rawUser } = response.data;
      localStorage.setItem('token', token);
      const preparedUser = await attachRoleProfile(rawUser);
      localStorage.setItem('user', JSON.stringify(preparedUser));

      setUser(preparedUser);
      return preparedUser; // Return the user object directly
    } catch (error) {
      console.error('Login error:', error);
      throw new Error(error.response?.data?.message || 'Login failed. Please try again.');
    }
  };

  const register = async (userData) => {
    try {
      const response = await api.post('/auth/register', userData);
      const { token, user: rawUser } = response.data;
      localStorage.setItem('token', token);
      const preparedUser = await attachRoleProfile(rawUser);
      localStorage.setItem('user', JSON.stringify(preparedUser));

      setUser(preparedUser);
      return { success: true };
    } catch (error) {
      console.error('Registration error:', error);
      return {
        success: false,
        error: error.response?.data?.message || 'Registration failed. Please try again.'
      };
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    navigate('/login');
  };

  const updateLocalUser = (updatedData) => {
    const newUser = { ...user, ...updatedData };
    localStorage.setItem('user', JSON.stringify(newUser));
    setUser(newUser);
  };

  const value = {
    user,
    isAuthenticated: !!user,
    isAdmin: user?.role === 'admin',
    login,
    register,
    logout,
    updateLocalUser,
    loading
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
