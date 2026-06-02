import axios from 'axios';
import Constants from 'expo-constants';

const getBaseUrl = () => {
  // Use platform-specific host for Android emulator
  // The app should set REACT_NATIVE_ENV or use developers to switch if needed
  return (Constants.manifest && Constants.manifest.extra && Constants.manifest.extra.apiUrl) || 'http://localhost:3000';
};

const api = axios.create({
  baseURL: getBaseUrl() + '/api',
  headers: {
    'Content-Type': 'application/json'
  }
});

// token will be attached in AuthContext via setAuthToken
export function setAuthToken(token) {
  if (token) {
    api.defaults.headers.common.Authorization = `Bearer ${token}`;
  } else {
    delete api.defaults.headers.common.Authorization;
  }
}

export default api;
