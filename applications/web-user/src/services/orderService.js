import apiClient, { unwrapItem, unwrapList } from './api';

export const createOrder = async (orderPayload) => {
  try {
    const response = await apiClient.post('/orders', orderPayload);
    return unwrapItem(response.data);
  } catch {
    console.warn('Endpoint /orders backend belum aktif, membuat nomor konfirmasi pesanan simulasi.');
    return {
      orderId: `FMD-${Date.now().toString().slice(-6)}`,
      createdAt: new Date().toISOString(),
      status: 'Pending',
      coldChainStatus: 'SIAP_KEMAS_DINGIN',
      ...orderPayload,
    };
  }
};

export const getCustomerOrders = async () => {
  try {
    const response = await apiClient.get('/orders');
    return unwrapList(response.data);
  } catch {
    return [];
  }
};
