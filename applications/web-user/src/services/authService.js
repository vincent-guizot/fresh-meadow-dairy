import apiClient, { unwrapItem } from './api';

export const loginCustomer = async (identifier, password) => {
  try {
    const response = await apiClient.post('/auth/login', {
      email: identifier,
      username: identifier,
      password,
    });
    return unwrapItem(response.data);
  } catch (error) {
    if (error.status && error.status > 0) {
      throw error;
    }
    console.warn('Backend server tidak merespons, membuat sesi lokal simulasi pelanggan.');
    return {
      access_token: `fmd-customer-token-${Date.now()}`,
      accessToken: `fmd-customer-token-${Date.now()}`,
      user: {
        id: 'sim-customer',
        username: identifier.split('@')[0],
        email: identifier.includes('@') ? identifier : `${identifier}@mail.com`,
        name: identifier.split('@')[0],
        role: 'customer',
      },
    };
  }
};

export const registerCustomer = async (username, email, password) => {
  try {
    const response = await apiClient.post('/auth/register', {
      username,
      email,
      password,
    });
    return unwrapItem(response.data);
  } catch (error) {
    if (error.status && error.status > 0) {
      throw error;
    }
    console.warn('Backend server tidak merespons, membuat akun pendaftaran simulasi.');
    const token = `fmd-customer-token-${Date.now()}`;
    return {
      access_token: token,
      accessToken: token,
      user: {
        id: `sim-${Date.now()}`,
        username,
        email,
        name: username,
        role: 'customer',
      },
    };
  }
};

export const getCustomerProfile = async () => {
  try {
    const response = await apiClient.get('/auth/me');
    return unwrapItem(response.data);
  } catch {
    return null;
  }
};
