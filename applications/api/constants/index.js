'use strict';

const ROLES = {
  ADMIN: 'admin',
  STAFF: 'staff',
  CUSTOMER: 'customer',
};

const APP_META = {
  NAME: process.env.APP_NAME || 'Fresh Meadow Dairy API',
  VERSION: process.env.APP_VERSION || '1.2.0',
};

const ERROR_CODES = {
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  BAD_REQUEST: 'BAD_REQUEST',
  UNAUTHORIZED: 'UNAUTHORIZED',
  FORBIDDEN: 'FORBIDDEN',
  NOT_FOUND: 'NOT_FOUND',
  CONFLICT: 'CONFLICT',
  TOO_MANY_REQUESTS: 'TOO_MANY_REQUESTS',
  INTERNAL_SERVER_ERROR: 'INTERNAL_SERVER_ERROR',
};

const ORDER_STATUSES = [
  'Pending',
  'Confirmed',
  'Processing',
  'Preparing',
  'Shipped',
  'Delivered',
  'Cancelled',
];

const DEFAULT_SEED_PASSWORD = '123';

const DEFAULT_SEED_USERS = [
  {
    id: '11111111-1111-4111-8111-111111111101',
    username: 'vincent',
    name: 'Vincent Guizot',
    email: 'vincent@owner.com',
    role: ROLES.ADMIN,
    phoneNumber: '+62 811-2345-6789',
    address: 'Highland Meadow Estate #1, Lembang, West Java',
    avatar: '/assets/user-vincent.png',
    status: 'active',
  },
  {
    id: '11111111-1111-4111-8111-111111111102',
    username: 'admin',
    name: 'Fresh Meadow Admin',
    email: 'admin@mail.com',
    role: ROLES.ADMIN,
    phoneNumber: '+62 811-2345-6790',
    address: 'Highland Meadow Operations HQ, Lembang, West Java',
    avatar: '/assets/admin-avatar.png',
    status: 'active',
  },
  {
    id: '11111111-1111-4111-8111-111111111103',
    username: 'tests',
    name: 'QA Automation Admin',
    email: 'tests@mail.com',
    role: ROLES.ADMIN,
    phoneNumber: '+62 811-2345-6791',
    address: 'QA Cold-Chain Testing Lab, Bandung',
    avatar: '/assets/user-vincent.png',
    status: 'active',
  },
  {
    id: '11111111-1111-4111-8111-111111111104',
    username: 'dino',
    name: 'Dino Cold-Chain Staff',
    email: 'dino@mail.com',
    role: ROLES.STAFF,
    phoneNumber: '+62 812-3456-7890',
    address: 'Jl. Raya Lembang No. 108, West Bandung',
    avatar: '/assets/user-dimas.png',
    status: 'active',
  },
  {
    id: '11111111-1111-4111-8111-111111111105',
    username: 'dina',
    name: 'Dina Meadow Customer',
    email: 'dina@mail.com',
    role: ROLES.CUSTOMER,
    phoneNumber: '+62 813-1122-3344',
    address: 'Jl. Dago Asri No. 18, Coblong, Bandung 40135',
    avatar: '/assets/user-amelia.png',
    status: 'active',
  },
];

module.exports = {
  ROLES,
  APP_META,
  ERROR_CODES,
  ORDER_STATUSES,
  DEFAULT_SEED_PASSWORD,
  DEFAULT_SEED_USERS,
};
