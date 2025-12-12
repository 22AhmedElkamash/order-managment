// API helper - automatically detects environment
const getApiUrl = () => {
  // In production (Vercel), use current origin
  if (process.env.NODE_ENV === 'production') {
    return window.location.origin + '/api';
  }
  // In development, use localhost
  return 'http://localhost:3001/api';
};

export const API_BASE = getApiUrl();

// Helper function for axios
export const apiRequest = async (method, endpoint, data = null) => {
  const axios = (await import('axios')).default;
  const url = `${API_BASE}${endpoint}`;
  
  try {
    switch (method.toUpperCase()) {
      case 'GET':
        return await axios.get(url);
      case 'POST':
        return await axios.post(url, data);
      case 'PUT':
        return await axios.put(url, data);
      case 'DELETE':
        return await axios.delete(url);
      default:
        throw new Error(`Unsupported method: ${method}`);
    }
  } catch (error) {
    console.error(`API ${method} ${endpoint} error:`, error);
    throw error;
  }
};

