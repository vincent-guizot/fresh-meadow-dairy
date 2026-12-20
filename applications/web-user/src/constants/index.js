export const APP_NAME = process.env.NEXT_PUBLIC_APP_NAME || 'Fresh Meadow Dairy';

export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3120';

export const COLD_CHAIN_TEMP_RANGE = '2°C - 4°C';

export const DELIVERY_SLOTS = [
  { id: 'morning', label: 'Subuh Dingin (06:00 - 08:00 WIB)' },
  { id: 'afternoon', label: 'Sore Segar (16:00 - 18:00 WIB)' },
];

export const DEFAULT_DEMO_CUSTOMER = {
  email: 'dina@mail.com',
  password: '123',
};
