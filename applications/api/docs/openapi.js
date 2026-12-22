'use strict';

const { APP_META, ORDER_STATUSES } = require('../constants');

const envelopeOf = (dataSchema, exampleMessage = 'Request processed successfully') => ({
  type: 'object',
  required: ['success', 'message', 'data', 'meta', 'error', 'requestId'],
  properties: {
    success: { type: 'boolean', example: true },
    message: { type: 'string', example: exampleMessage },
    data: dataSchema,
    meta: { type: 'object', nullable: true, example: null },
    error: { type: 'object', nullable: true, example: null },
    requestId: { type: 'string', nullable: true, example: '9c3f1f6a-8c2d-4c87-a088-58cb85a31099' },
  },
});

const paginatedEnvelopeOf = (itemSchema, exampleMessage = 'Records retrieved successfully') => ({
  type: 'object',
  required: ['success', 'message', 'data', 'meta', 'error', 'requestId'],
  properties: {
    success: { type: 'boolean', example: true },
    message: { type: 'string', example: exampleMessage },
    data: { type: 'array', items: itemSchema },
    meta: {
      type: 'object',
      properties: {
        pagination: { $ref: '#/components/schemas/PaginationMeta' },
      },
    },
    error: { type: 'object', nullable: true, example: null },
    requestId: { type: 'string', nullable: true, example: '9c3f1f6a-8c2d-4c87-a088-58cb85a31099' },
  },
});

const jsonContent = (schema) => ({
  'application/json': { schema },
});

const errorResponses = {
  400: { $ref: '#/components/responses/BadRequestError' },
  401: { $ref: '#/components/responses/UnauthorizedError' },
  403: { $ref: '#/components/responses/ForbiddenError' },
  404: { $ref: '#/components/responses/NotFoundError' },
  409: { $ref: '#/components/responses/ConflictError' },
};

const uuidPathParam = (description) => ({
  name: 'id',
  in: 'path',
  required: true,
  description,
  schema: { type: 'string', format: 'uuid' },
});

const orderIdPathParam = {
  name: 'id',
  in: 'path',
  required: true,
  description: 'Order UUID or Order Number (e.g., FMD-240101)',
  schema: { type: 'string', example: 'FMD-240101' },
};

const activityPageQueryParams = [
  { name: 'page', in: 'query', required: false, schema: { type: 'integer', minimum: 1, default: 1 } },
  { name: 'limit', in: 'query', required: false, schema: { type: 'integer', minimum: 1, maximum: 100, default: 20 } },
];

const productPageQueryParams = [
  { name: 'page', in: 'query', required: false, schema: { type: 'integer', minimum: 1, default: 1 } },
  { name: 'limit', in: 'query', required: false, schema: { type: 'integer', minimum: 1, maximum: 200, default: 50 } },
];

const pageQueryParams = [
  { name: 'page', in: 'query', required: false, schema: { type: 'integer', minimum: 1, default: 1 } },
  { name: 'limit', in: 'query', required: false, schema: { type: 'integer', minimum: 1, maximum: 200, default: 20 } },
];

const openApiSpec = {
  openapi: '3.0.3',
  info: {
    title: APP_META.NAME,
    version: APP_META.VERSION,
    description:
      'Fresh Meadow Dairy REST API — Complete request/response contracts for Operations CMS and Customer Storefront using the standardized 6-key response envelope (`success`, `message`, `data`, `meta`, `error`, `requestId`), UUID + `snake_case` PostgreSQL 17 schema, JWT access/refresh tokens, and admin observability.',
  },
  servers: [
    { url: 'http://localhost:3120', description: 'Local Development Server' },
    { url: 'http://localhost:3510', description: 'Docker Compose API Gateway' },
  ],
  tags: [
    { name: 'Observability', description: 'Health, version, public metadata, admin monitoring & audit logs' },
    { name: 'Auth', description: 'Authentication, registration, refresh token rotation, logout & profile' },
    { name: 'Users', description: 'Unified Admin, Staff, and Customer directory & management' },
    { name: 'Categories', description: 'Dairy product categories' },
    { name: 'Products', description: 'Cold-chain dairy product catalog & image upload' },
    { name: 'Orders', description: 'Customer checkout, order tracking & fulfillment status transitions' },
    { name: 'Inventory', description: 'Cold-storage stock levels and batch stock movements' },
    { name: 'Overview', description: 'Executive KPI statistics for Operations CMS' },
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        description: 'Paste JWT accessToken obtained from POST /auth/login',
      },
    },
    responses: {
      BadRequestError: {
        description: 'Validation error or bad request payload',
        content: jsonContent({ $ref: '#/components/schemas/ErrorEnvelope' }),
      },
      UnauthorizedError: {
        description: 'Missing, invalid, or expired JWT token',
        content: jsonContent({ $ref: '#/components/schemas/ErrorEnvelope' }),
      },
      ForbiddenError: {
        description: 'Authenticated user lacks required role or resource ownership',
        content: jsonContent({ $ref: '#/components/schemas/ErrorEnvelope' }),
      },
      NotFoundError: {
        description: 'Requested resource was not found',
        content: jsonContent({ $ref: '#/components/schemas/ErrorEnvelope' }),
      },
      ConflictError: {
        description: 'Unique constraint conflict (e.g., duplicate email, username, or slug)',
        content: jsonContent({ $ref: '#/components/schemas/ErrorEnvelope' }),
      },
    },
    schemas: {
      PaginationMeta: {
        type: 'object',
        required: ['page', 'limit', 'total', 'totalPages', 'hasNextPage', 'hasPrevPage'],
        properties: {
          page: { type: 'integer', example: 1 },
          limit: { type: 'integer', example: 20 },
          total: { type: 'integer', example: 12 },
          totalPages: { type: 'integer', example: 1 },
          hasNextPage: { type: 'boolean', example: false },
          hasPrevPage: { type: 'boolean', example: false },
        },
      },
      ErrorBody: {
        type: 'object',
        required: ['code'],
        properties: {
          code: {
            type: 'string',
            enum: [
              'VALIDATION_ERROR',
              'BAD_REQUEST',
              'UNAUTHORIZED',
              'FORBIDDEN',
              'NOT_FOUND',
              'CONFLICT',
              'TOO_MANY_REQUESTS',
              'INTERNAL_SERVER_ERROR',
            ],
            example: 'VALIDATION_ERROR',
          },
          details: {
            type: 'array',
            nullable: true,
            items: {
              type: 'object',
              properties: {
                field: { type: 'string' },
                message: { type: 'string' },
              },
              additionalProperties: true,
            },
            description: 'Optional field-level validation details',
          },
        },
      },
      ErrorEnvelope: {
        type: 'object',
        required: ['success', 'message', 'data', 'meta', 'error', 'requestId'],
        properties: {
          success: { type: 'boolean', example: false },
          message: { type: 'string', example: 'Resource not found' },
          data: { nullable: true, example: null },
          meta: { nullable: true, example: null },
          error: { $ref: '#/components/schemas/ErrorBody' },
          requestId: { type: 'string', nullable: true, example: '9c3f1f6a-8c2d-4c87-a088-58cb85a31099' },
        },
      },
      NullDataEnvelope: envelopeOf({ nullable: true, example: null }, 'Resource deleted successfully'),
      AuthTokens: {
        type: 'object',
        required: ['accessToken', 'refreshToken'],
        properties: {
          accessToken: { type: 'string', example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' },
          refreshToken: { type: 'string', example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' },
        },
      },
      User: {
        type: 'object',
        properties: {
          id: { type: 'string', format: 'uuid', example: '11111111-1111-4111-8111-111111111101' },
          username: { type: 'string', example: 'vincent' },
          name: { type: 'string', example: 'Vincent Guizot' },
          email: { type: 'string', format: 'email', example: 'vincent@owner.com' },
          role: { type: 'string', enum: ['admin', 'staff', 'customer'], example: 'admin' },
          status: { type: 'string', enum: ['active', 'inactive'], example: 'active' },
          phoneNumber: { type: 'string', nullable: true, example: '+62 811-2345-6789' },
          address: { type: 'string', nullable: true, example: 'Highland Meadow Estate #1, Lembang' },
          avatar: { type: 'string', nullable: true, example: '/assets/user-vincent.png' },
          lastLoginAt: { type: 'string', format: 'date-time', nullable: true },
          createdAt: { type: 'string', format: 'date-time' },
        },
      },
      UserDirectoryItem: {
        allOf: [
          { $ref: '#/components/schemas/User' },
          {
            type: 'object',
            properties: {
              status: { type: 'string', enum: ['Active', 'Inactive'], example: 'Active' },
              customer: { type: 'string', example: 'Dina Meadow Customer' },
              phone: { type: 'string', example: '+62 813-1122-3344' },
              totalOrders: { type: 'integer', example: 4 },
              ordersCount: { type: 'integer', example: 4 },
              totalSpent: { type: 'integer', example: 420000 },
              joinedDate: { type: 'string', example: '20 Des 2026' },
            },
          },
        ],
      },
      AuthPayload: {
        type: 'object',
        properties: {
          user: { $ref: '#/components/schemas/User' },
          tokens: { $ref: '#/components/schemas/AuthTokens' },
          accessToken: { type: 'string', example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' },
          refreshToken: { type: 'string', example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' },
          access_token: { type: 'string', example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' },
        },
      },
      LoginRequest: {
        type: 'object',
        required: ['password'],
        properties: {
          email: { type: 'string', format: 'email', example: 'vincent@owner.com' },
          username: { type: 'string', example: 'vincent', description: 'Optional alternative to email' },
          password: { type: 'string', example: '123' },
        },
      },
      RegisterUserRequest: {
        type: 'object',
        required: ['email', 'password'],
        properties: {
          username: { type: 'string', example: 'new_member', description: 'Optional; auto-derived from email or name if omitted' },
          name: { type: 'string', example: 'New Member' },
          email: { type: 'string', format: 'email', example: 'newmember@mail.com' },
          password: { type: 'string', example: '123' },
          role: { type: 'string', enum: ['admin', 'staff', 'customer'], default: 'customer' },
          phoneNumber: { type: 'string', example: '+62 812-0000-1111' },
          phone: { type: 'string', example: '+62 812-0000-1111', description: 'Alias for phoneNumber' },
          address: { type: 'string', example: 'Jl. Dago No. 10, Bandung' },
          avatar: { type: 'string', example: '/assets/user-amelia.png' },
          status: { type: 'string', enum: ['active', 'inactive'], default: 'active' },
        },
      },
      CreateUserRequest: {
        type: 'object',
        required: ['email'],
        properties: {
          username: { type: 'string', example: 'new_staff', description: 'Optional; auto-derived from email or name if omitted' },
          name: { type: 'string', example: 'New Staff Member' },
          email: { type: 'string', format: 'email', example: 'newstaff@mail.com' },
          password: { type: 'string', example: '123', default: '123', description: 'Defaults to 123 if omitted on POST /users' },
          role: { type: 'string', enum: ['admin', 'staff', 'customer'], default: 'customer' },
          phoneNumber: { type: 'string', example: '+62 812-0000-1111' },
          phone: { type: 'string', example: '+62 812-0000-1111', description: 'Alias for phoneNumber' },
          address: { type: 'string', example: 'Jl. Dago No. 10, Bandung' },
          avatar: { type: 'string', example: '/assets/user-amelia.png' },
          status: { type: 'string', enum: ['active', 'inactive'], default: 'active' },
        },
      },
      UpdateUserRequest: {
        type: 'object',
        properties: {
          username: { type: 'string', example: 'updated_user' },
          name: { type: 'string', example: 'Updated Name' },
          email: { type: 'string', format: 'email', example: 'updated@mail.com' },
          role: { type: 'string', enum: ['admin', 'staff', 'customer'] },
          phoneNumber: { type: 'string', example: '+62 812-9999-8888' },
          phone: { type: 'string', example: '+62 812-9999-8888', description: 'Alias for phoneNumber' },
          address: { type: 'string', example: 'Jl. Setiabudi No. 50, Bandung' },
          avatar: { type: 'string', example: '/assets/user-vincent.png' },
          status: { type: 'string', enum: ['active', 'inactive'] },
          password: { type: 'string', example: '123' },
        },
      },
      RefreshTokenRequest: {
        type: 'object',
        required: ['refreshToken'],
        properties: {
          refreshToken: { type: 'string', example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' },
        },
      },
      Category: {
        type: 'object',
        properties: {
          id: { type: 'string', format: 'uuid', example: '22222222-2222-4222-8222-222222222201' },
          name: { type: 'string', example: 'Milk' },
          slug: { type: 'string', example: 'milk' },
          description: { type: 'string', nullable: true, example: 'Pure pasteurized Jersey cow milk.' },
          icon: { type: 'string', nullable: true, example: 'Milk' },
          image: { type: 'string', nullable: true, example: '/assets/cat-milk.png' },
          status: { type: 'string', enum: ['active', 'inactive'], example: 'active' },
          createdAt: { type: 'string', format: 'date-time' },
          updatedAt: { type: 'string', format: 'date-time' },
        },
      },
      CategoryListItem: {
        allOf: [
          { $ref: '#/components/schemas/Category' },
          {
            type: 'object',
            properties: {
              productsCount: { type: 'integer', example: 3 },
            },
          },
        ],
      },
      CategoryRequest: {
        type: 'object',
        required: ['name'],
        properties: {
          name: { type: 'string', example: 'Artisan Cheese' },
          slug: { type: 'string', example: 'artisan-cheese' },
          description: { type: 'string', example: 'Aged cave cheeses crafted from highland milk.' },
          icon: { type: 'string', example: 'Shield' },
          image: { type: 'string', example: '/assets/cat-cheese.png' },
          status: { type: 'string', enum: ['active', 'inactive'], default: 'active' },
        },
      },
      UpdateCategoryRequest: {
        type: 'object',
        properties: {
          name: { type: 'string', example: 'Artisan Cheese' },
          slug: { type: 'string', example: 'artisan-cheese' },
          description: { type: 'string', example: 'Aged cave cheeses crafted from highland milk.' },
          icon: { type: 'string', example: 'Shield' },
          image: { type: 'string', example: '/assets/cat-cheese.png' },
          status: { type: 'string', enum: ['active', 'inactive'] },
        },
      },
      Product: {
        type: 'object',
        properties: {
          id: { type: 'string', format: 'uuid', example: '33333333-3333-4333-8333-333333333301' },
          name: { type: 'string', example: 'Highland Jersey Whole Milk' },
          info: { type: 'string', example: '100% pure grass-fed Jersey cow pasteurized milk.' },
          category: { type: 'string', example: 'Milk' },
          categoryId: { type: 'string', format: 'uuid', nullable: true },
          price: { type: 'integer', example: 34000 },
          stock: { type: 'integer', example: 64 },
          image: { type: 'string', example: '/assets/prod-milk.png' },
          volume: { type: 'string', example: '1000 ml' },
          expiredDate: { type: 'string', nullable: true, example: '2027-01-05' },
          storageTemp: { type: 'string', example: '2°C - 4°C' },
          userId: { type: 'string', format: 'uuid', nullable: true },
          creator: {
            type: 'object',
            nullable: true,
            properties: {
              id: { type: 'string', format: 'uuid' },
              username: { type: 'string' },
              name: { type: 'string' },
              email: { type: 'string', format: 'email' },
            },
          },
          categoryDetail: {
            type: 'object',
            nullable: true,
            properties: {
              id: { type: 'string', format: 'uuid' },
              name: { type: 'string' },
              slug: { type: 'string' },
              icon: { type: 'string', nullable: true },
            },
          },
          createdAt: { type: 'string', format: 'date-time' },
          updatedAt: { type: 'string', format: 'date-time' },
        },
      },
      ProductRequest: {
        type: 'object',
        required: ['name', 'info', 'price'],
        properties: {
          name: { type: 'string', example: 'Highland Jersey Whole Milk 1L' },
          info: { type: 'string', example: 'Pasteurized grass-fed whole milk with natural cream top.' },
          description: { type: 'string', description: 'Optional alias for info' },
          category: { type: 'string', example: 'Milk', default: 'Milk' },
          categoryId: { type: 'string', format: 'uuid', nullable: true },
          CategoryId: { type: 'string', format: 'uuid', nullable: true, description: 'Optional alias for categoryId' },
          price: { type: 'integer', minimum: 0, example: 34000 },
          regularPrice: { type: 'integer', minimum: 0, description: 'Optional alias for price' },
          stock: { type: 'integer', minimum: 0, default: 0, example: 50 },
          image: { type: 'string', example: '/assets/prod-milk.png' },
          coverImage: { type: 'string', description: 'Optional alias for image' },
          volume: { type: 'string', example: '1000 ml' },
          expiredDate: { type: 'string', example: '2027-01-15' },
          storageTemp: { type: 'string', example: '2°C - 4°C' },
        },
      },
      ProductMultipartRequest: {
        type: 'object',
        required: ['name', 'info', 'price'],
        properties: {
          name: { type: 'string', example: 'Highland Jersey Whole Milk 1L' },
          info: { type: 'string', example: 'Pasteurized grass-fed whole milk with natural cream top.' },
          category: { type: 'string', example: 'Milk', default: 'Milk' },
          categoryId: { type: 'string', format: 'uuid', nullable: true },
          price: { type: 'integer', minimum: 0, example: 34000 },
          stock: { type: 'integer', minimum: 0, default: 0, example: 50 },
          image: { type: 'string', format: 'binary', description: 'Image file upload (JPEG, PNG, WEBP, GIF, max 5MB)' },
          volume: { type: 'string', example: '1000 ml' },
          expiredDate: { type: 'string', example: '2027-01-15' },
          storageTemp: { type: 'string', example: '2°C - 4°C' },
        },
      },
      UpdateProductRequest: {
        type: 'object',
        properties: {
          name: { type: 'string', example: 'Highland Jersey Whole Milk 1L' },
          info: { type: 'string', example: 'Pasteurized grass-fed whole milk with natural cream top.' },
          description: { type: 'string', description: 'Optional alias for info' },
          category: { type: 'string', example: 'Milk' },
          categoryId: { type: 'string', format: 'uuid', nullable: true },
          CategoryId: { type: 'string', format: 'uuid', nullable: true, description: 'Optional alias for categoryId' },
          price: { type: 'integer', minimum: 0, example: 34000 },
          regularPrice: { type: 'integer', minimum: 0, description: 'Optional alias for price' },
          stock: { type: 'integer', minimum: 0, example: 50 },
          image: { type: 'string', example: '/assets/prod-milk.png' },
          coverImage: { type: 'string', description: 'Optional alias for image' },
          volume: { type: 'string', example: '1000 ml' },
          expiredDate: { type: 'string', example: '2027-01-15' },
          storageTemp: { type: 'string', example: '2°C - 4°C' },
        },
      },
      UpdateProductMultipartRequest: {
        type: 'object',
        properties: {
          name: { type: 'string', example: 'Highland Jersey Whole Milk 1L' },
          info: { type: 'string', example: 'Pasteurized grass-fed whole milk with natural cream top.' },
          category: { type: 'string', example: 'Milk' },
          categoryId: { type: 'string', format: 'uuid', nullable: true },
          price: { type: 'integer', minimum: 0, example: 34000 },
          stock: { type: 'integer', minimum: 0, example: 50 },
          image: { type: 'string', format: 'binary', description: 'Replacement image file upload (JPEG, PNG, WEBP, GIF, max 5MB)' },
          volume: { type: 'string', example: '1000 ml' },
          expiredDate: { type: 'string', example: '2027-01-15' },
          storageTemp: { type: 'string', example: '2°C - 4°C' },
        },
      },
      OrderItem: {
        type: 'object',
        properties: {
          id: { type: 'string', format: 'uuid' },
          orderId: { type: 'string', format: 'uuid' },
          productId: { type: 'string', format: 'uuid', nullable: true },
          name: { type: 'string', example: 'Highland Jersey Whole Milk' },
          price: { type: 'integer', example: 34000 },
          quantity: { type: 'integer', example: 2 },
          total: { type: 'integer', example: 68000 },
          image: { type: 'string', nullable: true, example: '/assets/prod-milk.png' },
          createdAt: { type: 'string', format: 'date-time' },
          updatedAt: { type: 'string', format: 'date-time' },
        },
      },
      OrderUserSummary: {
        type: 'object',
        nullable: true,
        properties: {
          id: { type: 'string', format: 'uuid' },
          username: { type: 'string', example: 'dina' },
          email: { type: 'string', format: 'email', example: 'dina@mail.com' },
          name: { type: 'string', example: 'Dina Meadow Customer' },
          phoneNumber: { type: 'string', nullable: true, example: '+62 813-1122-3344' },
          role: { type: 'string', enum: ['admin', 'staff', 'customer'], example: 'customer' },
        },
      },
      OrderTimelineEntry: {
        type: 'object',
        properties: {
          title: { type: 'string', example: 'Order Placed' },
          time: { type: 'string', example: '20 Des 2026, 06:15 WIB' },
          note: { type: 'string', example: 'Awaiting cold-chain dispatch confirmation' },
        },
      },
      OverviewOrder: {
        type: 'object',
        description: 'Raw Order record returned inside OverviewStats.recentOrders',
        properties: {
          id: { type: 'string', format: 'uuid', example: '44444444-4444-4444-8444-444444444401' },
          orderNumber: { type: 'string', example: 'FMD-240101' },
          userId: { type: 'string', format: 'uuid', nullable: true },
          customerName: { type: 'string', example: 'Dina Meadow Customer' },
          customerEmail: { type: 'string', format: 'email', nullable: true, example: 'dina@mail.com' },
          customerPhone: { type: 'string', nullable: true, example: '+62 813-1122-3344' },
          shippingAddress: { type: 'string', example: 'Jl. Dago Asri No. 18, Bandung' },
          deliverySlot: { type: 'string', enum: ['morning', 'afternoon'], example: 'morning' },
          isColdPacking: { type: 'boolean', example: true },
          notes: { type: 'string', nullable: true, example: 'Leave inside thermal cooler pouch' },
          status: { type: 'string', enum: ORDER_STATUSES, example: 'Pending' },
          paymentStatus: { type: 'string', enum: ['Paid', 'Pending', 'Refunded'], example: 'Paid' },
          paymentMethod: { type: 'string', example: 'QRIS' },
          subtotal: { type: 'integer', example: 113000 },
          shippingFee: { type: 'integer', example: 15000 },
          total: { type: 'integer', example: 128000 },
          timeline: {
            oneOf: [
              { type: 'string', description: 'JSON-encoded timeline entries' },
              { type: 'array', items: { $ref: '#/components/schemas/OrderTimelineEntry' } },
            ],
          },
          createdAt: { type: 'string', format: 'date-time' },
          updatedAt: { type: 'string', format: 'date-time' },
        },
      },
      Order: {
        type: 'object',
        properties: {
          id: { type: 'string', format: 'uuid', example: '44444444-4444-4444-8444-444444444401' },
          orderId: { type: 'string', example: 'FMD-240101' },
          orderNumber: { type: 'string', example: 'FMD-240101' },
          userId: { type: 'string', format: 'uuid', nullable: true },
          user: { $ref: '#/components/schemas/OrderUserSummary' },
          customer: { type: 'string', example: 'Dina Meadow Customer' },
          customerName: { type: 'string', example: 'Dina Meadow Customer' },
          customerEmail: { type: 'string', format: 'email', nullable: true, example: 'dina@mail.com' },
          customerPhone: { type: 'string', nullable: true, example: '+62 813-1122-3344' },
          shippingAddress: { type: 'string', example: 'Jl. Dago Asri No. 18, Bandung' },
          deliverySlot: { type: 'string', enum: ['morning', 'afternoon'], example: 'morning' },
          isColdPacking: { type: 'boolean', example: true },
          notes: { type: 'string', nullable: true, example: 'Leave inside thermal cooler pouch' },
          status: { type: 'string', enum: ORDER_STATUSES, example: 'Pending' },
          paymentStatus: { type: 'string', enum: ['Paid', 'Pending', 'Refunded'], example: 'Paid' },
          paymentMethod: { type: 'string', example: 'QRIS' },
          subtotal: { type: 'integer', example: 113000 },
          shippingFee: { type: 'integer', example: 15000 },
          total: { type: 'integer', example: 128000 },
          itemsSummary: { type: 'string', example: 'Highland Jersey Whole Milk × 2' },
          orderDate: { type: 'string', example: '20 Des 2026, 06:15' },
          timeline: { type: 'array', items: { $ref: '#/components/schemas/OrderTimelineEntry' } },
          items: { type: 'array', items: { $ref: '#/components/schemas/OrderItem' } },
          createdAt: { type: 'string', format: 'date-time' },
          updatedAt: { type: 'string', format: 'date-time' },
        },
      },
      CreateOrderRequest: {
        type: 'object',
        required: ['items'],
        properties: {
          userId: { type: 'string', format: 'uuid', nullable: true },
          UserId: { type: 'string', format: 'uuid', nullable: true, description: 'Optional alias for userId' },
          customerName: { type: 'string', example: 'Dina Meadow Customer' },
          customer: {
            oneOf: [
              { type: 'string', example: 'Dina Meadow Customer' },
              {
                type: 'object',
                properties: {
                  name: { type: 'string' },
                  email: { type: 'string', format: 'email' },
                  phone: { type: 'string' },
                  address: { type: 'string' },
                },
              },
            ],
            description: 'Optional alias for customer contact details',
          },
          customerEmail: { type: 'string', format: 'email', example: 'dina@mail.com' },
          customerPhone: { type: 'string', example: '+62 813-1122-3344' },
          shippingAddress: { type: 'string', example: 'Jl. Dago Asri No. 18, Bandung' },
          deliverySlot: { type: 'string', enum: ['morning', 'afternoon'], default: 'morning' },
          isColdPacking: { type: 'boolean', default: true },
          notes: { type: 'string', example: 'Hang inside front gate cooler pouch' },
          paymentMethod: { type: 'string', example: 'QRIS' },
          subtotal: { type: 'integer', example: 68000 },
          shippingFee: { type: 'integer', example: 15000 },
          total: { type: 'integer', example: 83000 },
          totalPrice: { type: 'integer', description: 'Optional alias for total' },
          items: {
            type: 'array',
            items: {
              type: 'object',
              required: ['quantity'],
              properties: {
                productId: { type: 'string', format: 'uuid', example: '33333333-3333-4333-8333-333333333301' },
                ProductId: { type: 'string', format: 'uuid', description: 'Optional alias for productId' },
                name: { type: 'string', example: 'Highland Jersey Whole Milk' },
                price: { type: 'integer', example: 34000 },
                quantity: { type: 'integer', minimum: 1, example: 2 },
                image: { type: 'string', example: '/assets/prod-milk.png' },
              },
            },
          },
        },
      },
      UpdateOrderStatusRequest: {
        type: 'object',
        required: ['status'],
        properties: {
          status: { type: 'string', enum: ORDER_STATUSES, example: 'Shipped' },
          note: { type: 'string', example: 'Dispatched via refrigerated cold-chain van' },
        },
      },
      InventoryItem: {
        type: 'object',
        properties: {
          id: { type: 'string', example: 'inv-33333333-3333-4333-8333-333333333301' },
          productId: { type: 'string', format: 'uuid' },
          name: { type: 'string', example: 'Highland Jersey Whole Milk' },
          productName: { type: 'string', example: 'Highland Jersey Whole Milk' },
          productSize: { type: 'string', example: '1000 ml' },
          sku: { type: 'string', example: 'FM-MIL-001' },
          batchNumber: { type: 'string', example: 'FM-BCH-001' },
          category: { type: 'string', example: 'Milk' },
          stock: { type: 'integer', example: 64 },
          available: { type: 'integer', example: 64 },
          lowStockAt: { type: 'integer', example: 10 },
          storageType: { type: 'string', example: 'Chilled (2°C - 4°C)' },
          tempRange: { type: 'string', example: '2°C - 4°C' },
          shelfLife: { type: 'string', example: '2027-01-05' },
          expiryDate: { type: 'string', example: '2027-01-05' },
          daysLeft: { type: 'integer', example: 16 },
          status: { type: 'string', enum: ['Healthy', 'Low Stock', 'Out of Stock'], example: 'Healthy' },
          image: { type: 'string', example: '/assets/prod-milk.png' },
          lastUpdated: { type: 'string', example: '20 Des 2026' },
        },
      },
      StockMovement: {
        type: 'object',
        properties: {
          id: { type: 'string', format: 'uuid' },
          productId: { type: 'string', format: 'uuid' },
          type: { type: 'string', enum: ['IN', 'OUT', 'ADJUSTMENT'], example: 'IN' },
          quantity: { type: 'integer', example: 20 },
          previousStock: { type: 'integer', example: 64 },
          newStock: { type: 'integer', example: 84 },
          reason: { type: 'string', nullable: true, example: 'Morning pasteurization restock' },
          batchNumber: { type: 'string', nullable: true, example: 'FMD-260101' },
          recordedBy: { type: 'string', nullable: true, example: 'Dino Cold-Chain Staff' },
          createdAt: { type: 'string', format: 'date-time' },
          updatedAt: { type: 'string', format: 'date-time' },
        },
      },
      StockMovementWithProduct: {
        allOf: [
          { $ref: '#/components/schemas/StockMovement' },
          {
            type: 'object',
            properties: {
              product: {
                type: 'object',
                nullable: true,
                properties: {
                  id: { type: 'string', format: 'uuid' },
                  name: { type: 'string', example: 'Highland Jersey Whole Milk' },
                  category: { type: 'string', example: 'Milk' },
                  image: { type: 'string', example: '/assets/prod-milk.png' },
                },
              },
            },
          },
        ],
      },
      RecordStockRequest: {
        type: 'object',
        required: ['productId', 'quantity'],
        properties: {
          productId: { type: 'string', format: 'uuid', example: '33333333-3333-4333-8333-333333333301' },
          ProductId: { type: 'string', format: 'uuid', description: 'Optional alias for productId' },
          type: { type: 'string', enum: ['IN', 'OUT', 'ADJUSTMENT'], default: 'IN' },
          quantity: { type: 'integer', minimum: 1, example: 20 },
          reason: { type: 'string', example: 'Morning highland milk delivery batch' },
          batchNumber: { type: 'string', example: 'FMD-BATCH-2612' },
          recordedBy: { type: 'string', example: 'Dino Cold-Chain Staff' },
        },
      },
      OverviewStats: {
        type: 'object',
        properties: {
          totalRevenue: { type: 'integer', example: 862000 },
          totalOrders: { type: 'integer', example: 5 },
          pendingOrders: { type: 'integer', example: 1 },
          processingOrders: { type: 'integer', example: 1 },
          inDeliveryOrders: { type: 'integer', example: 1 },
          completedOrders: { type: 'integer', example: 2 },
          totalProducts: { type: 'integer', example: 12 },
          lowStockCount: { type: 'integer', example: 2 },
          totalCustomers: { type: 'integer', example: 4 },
          totalStaff: { type: 'integer', example: 6 },
          coldStorageTemp: { type: 'string', example: '3.2°C' },
          recentOrders: { type: 'array', items: { $ref: '#/components/schemas/OverviewOrder' } },
        },
      },
      MonitoringData: {
        type: 'object',
        properties: {
          status: { type: 'string', example: 'healthy' },
          uptimeSeconds: { type: 'integer', example: 120 },
          database: {
            type: 'object',
            properties: {
              status: { type: 'string', example: 'up' },
              counts: {
                type: 'object',
                properties: {
                  users: { type: 'integer', example: 10 },
                  categories: { type: 'integer', example: 6 },
                  products: { type: 'integer', example: 12 },
                  orders: { type: 'integer', example: 5 },
                  stockMovements: { type: 'integer', example: 3 },
                  activityLogs: { type: 'integer', example: 14 },
                },
              },
            },
          },
          memory: {
            type: 'object',
            properties: {
              rssMb: { type: 'integer', example: 84 },
              heapUsedMb: { type: 'integer', example: 42 },
              heapTotalMb: { type: 'integer', example: 60 },
            },
          },
          timestamp: { type: 'string', format: 'date-time' },
        },
      },
      ActivityLog: {
        type: 'object',
        properties: {
          id: { type: 'string', format: 'uuid' },
          actorId: { type: 'string', format: 'uuid', nullable: true },
          actorEmail: { type: 'string', format: 'email', nullable: true, example: 'vincent@owner.com' },
          action: { type: 'string', example: 'AUTH_LOGIN' },
          resource: { type: 'string', nullable: true, example: 'users' },
          method: { type: 'string', nullable: true, example: 'POST' },
          path: { type: 'string', nullable: true, example: '/auth/login' },
          statusCode: { type: 'integer', nullable: true, example: 200 },
          requestId: { type: 'string', nullable: true },
          metadata: { type: 'object', nullable: true },
          created_at: { type: 'string', format: 'date-time' },
        },
      },
    },
  },
  paths: {
    '/': {
      get: {
        tags: ['Observability'],
        summary: 'API engine root status',
        responses: {
          200: {
            description: 'API engine status',
            content: jsonContent(
              envelopeOf(
                {
                  type: 'object',
                  properties: {
                    service: { type: 'string', example: APP_META.NAME },
                    version: { type: 'string', example: APP_META.VERSION },
                    status: { type: 'string', example: 'online' },
                    docsUrl: { type: 'string', example: '/api/docs' },
                    timestamp: { type: 'string', format: 'date-time' },
                  },
                },
                'Fresh Meadow Dairy API Engine is online',
              ),
            ),
          },
        },
      },
    },
    '/health': {
      get: {
        tags: ['Observability'],
        summary: 'Service & PostgreSQL health check',
        responses: {
          200: {
            description: 'Service health payload',
            content: jsonContent(
              envelopeOf(
                {
                  type: 'object',
                  properties: {
                    status: { type: 'string', enum: ['ok', 'degraded'], example: 'ok' },
                    service: { type: 'string', example: APP_META.NAME },
                    version: { type: 'string', example: APP_META.VERSION },
                    database: { type: 'string', enum: ['up', 'down'], example: 'up' },
                    uptime: { type: 'integer', example: 45 },
                    timestamp: { type: 'string', format: 'date-time' },
                  },
                },
                'Service is healthy',
              ),
            ),
          },
        },
      },
    },
    '/version': {
      get: {
        tags: ['Observability'],
        summary: 'Service version & runtime info',
        responses: {
          200: {
            description: 'Version metadata',
            content: jsonContent(
              envelopeOf(
                {
                  type: 'object',
                  properties: {
                    service: { type: 'string', example: APP_META.NAME },
                    version: { type: 'string', example: APP_META.VERSION },
                    environment: { type: 'string', example: 'development' },
                    nodeVersion: { type: 'string', example: 'v24.18.1' },
                    timestamp: { type: 'string', format: 'date-time' },
                  },
                },
                'Service version retrieved successfully',
              ),
            ),
          },
        },
      },
    },
    '/public': {
      get: {
        tags: ['Observability'],
        summary: 'Public platform capabilities & metadata',
        responses: {
          200: {
            description: 'Public platform metadata',
            content: jsonContent(
              envelopeOf(
                {
                  type: 'object',
                  properties: {
                    name: { type: 'string', example: 'Fresh Meadow Dairy' },
                    service: { type: 'string', example: APP_META.NAME },
                    version: { type: 'string', example: APP_META.VERSION },
                    coldChainStandard: { type: 'string', example: '2°C - 4°C Farm-to-Table Cold Chain' },
                    docsUrl: { type: 'string', example: '/api/docs' },
                    applications: {
                      type: 'object',
                      properties: {
                        cms: { type: 'string' },
                        storefront: { type: 'string' },
                      },
                    },
                  },
                },
                'Public platform metadata retrieved successfully',
              ),
            ),
          },
        },
      },
    },
    '/monitoring': {
      get: {
        tags: ['Observability'],
        summary: 'System monitoring metrics & DB counts (admin only)',
        security: [{ bearerAuth: [] }],
        responses: {
          200: {
            description: 'Monitoring metrics',
            content: jsonContent(
              envelopeOf({ $ref: '#/components/schemas/MonitoringData' }, 'Monitoring metrics retrieved successfully'),
            ),
          },
          401: errorResponses[401],
          403: errorResponses[403],
        },
      },
    },
    '/activities': {
      get: {
        tags: ['Observability'],
        summary: 'Paginated system audit activity logs (admin only)',
        security: [{ bearerAuth: [] }],
        parameters: activityPageQueryParams,
        responses: {
          200: {
            description: 'Paginated activity logs',
            content: jsonContent(
              paginatedEnvelopeOf({ $ref: '#/components/schemas/ActivityLog' }, 'Activity logs retrieved successfully'),
            ),
          },
          401: errorResponses[401],
          403: errorResponses[403],
        },
      },
    },
    '/auth/login': {
      post: {
        tags: ['Auth'],
        summary: 'Authenticate user and issue JWT access & refresh tokens',
        requestBody: {
          required: true,
          content: jsonContent({ $ref: '#/components/schemas/LoginRequest' }),
        },
        responses: {
          200: {
            description: 'Authenticated session payload',
            content: jsonContent(envelopeOf({ $ref: '#/components/schemas/AuthPayload' }, 'Login successful')),
          },
          401: errorResponses[401],
          403: errorResponses[403],
        },
      },
    },
    '/auth/register': {
      post: {
        tags: ['Auth'],
        summary: 'Register new user account',
        requestBody: {
          required: true,
          content: jsonContent({ $ref: '#/components/schemas/RegisterUserRequest' }),
        },
        responses: {
          201: {
            description: 'Created user and JWT session tokens',
            content: jsonContent(
              envelopeOf({ $ref: '#/components/schemas/AuthPayload' }, 'User registered successfully'),
            ),
          },
          400: {
            description: 'Validation error or duplicate email/username (error.code: VALIDATION_ERROR or CONFLICT)',
            content: jsonContent({ $ref: '#/components/schemas/ErrorEnvelope' }),
          },
        },
      },
    },
    '/auth/refresh': {
      post: {
        tags: ['Auth'],
        summary: 'Rotate JWT access and refresh tokens',
        requestBody: {
          required: true,
          content: jsonContent({ $ref: '#/components/schemas/RefreshTokenRequest' }),
        },
        responses: {
          200: {
            description: 'Rotated tokens and user payload',
            content: jsonContent(
              envelopeOf({ $ref: '#/components/schemas/AuthPayload' }, 'Tokens refreshed successfully'),
            ),
          },
          401: errorResponses[401],
        },
      },
    },
    '/auth/logout': {
      post: {
        tags: ['Auth'],
        summary: 'Revoke active refresh token session',
        security: [{ bearerAuth: [] }],
        responses: {
          200: {
            description: 'Session revoked',
            content: jsonContent(envelopeOf({ nullable: true, example: null }, 'Logged out successfully')),
          },
          401: errorResponses[401],
        },
      },
    },
    '/auth/me': {
      get: {
        tags: ['Auth'],
        summary: 'Retrieve current authenticated user profile',
        security: [{ bearerAuth: [] }],
        responses: {
          200: {
            description: 'Current user profile',
            content: jsonContent(
              envelopeOf({ $ref: '#/components/schemas/User' }, 'Authenticated user retrieved successfully'),
            ),
          },
          401: errorResponses[401],
          404: errorResponses[404],
        },
      },
    },
    '/users': {
      get: {
        tags: ['Users'],
        summary: 'List users filtered by role or search query',
        parameters: [
          {
            name: 'role',
            in: 'query',
            required: false,
            description: 'Filter by role (admin, staff, customer, or comma-separated e.g. staff,admin)',
            schema: { type: 'string', example: 'staff' },
          },
          { name: 'search', in: 'query', required: false, schema: { type: 'string' } },
          ...pageQueryParams,
        ],
        responses: {
          200: {
            description: 'Paginated user directory',
            content: jsonContent(
              paginatedEnvelopeOf({ $ref: '#/components/schemas/UserDirectoryItem' }, 'Users retrieved successfully'),
            ),
          },
        },
      },
      post: {
        tags: ['Users'],
        summary: 'Create user, staff, or customer record',
        requestBody: {
          required: true,
          content: jsonContent({ $ref: '#/components/schemas/CreateUserRequest' }),
        },
        responses: {
          201: {
            description: 'Created user record',
            content: jsonContent(
              envelopeOf({ $ref: '#/components/schemas/AuthPayload' }, 'User registered successfully'),
            ),
          },
          400: {
            description: 'Validation error or duplicate email/username (error.code: VALIDATION_ERROR or CONFLICT)',
            content: jsonContent({ $ref: '#/components/schemas/ErrorEnvelope' }),
          },
        },
      },
    },
    '/users/{id}': {
      get: {
        tags: ['Users'],
        summary: 'Get user by UUID',
        parameters: [uuidPathParam('User UUID')],
        responses: {
          200: {
            description: 'User details',
            content: jsonContent(envelopeOf({ $ref: '#/components/schemas/User' }, 'User retrieved successfully')),
          },
          404: errorResponses[404],
        },
      },
      put: {
        tags: ['Users'],
        summary: 'Update user profile, role, status, or password',
        parameters: [uuidPathParam('User UUID')],
        requestBody: {
          required: true,
          content: jsonContent({ $ref: '#/components/schemas/UpdateUserRequest' }),
        },
        responses: {
          200: {
            description: 'Updated user',
            content: jsonContent(envelopeOf({ $ref: '#/components/schemas/User' }, 'User updated successfully')),
          },
          400: errorResponses[400],
          404: errorResponses[404],
          409: errorResponses[409],
        },
      },
      delete: {
        tags: ['Users'],
        summary: 'Delete user by UUID',
        parameters: [uuidPathParam('User UUID')],
        responses: {
          200: {
            description: 'User deleted (data: null)',
            content: jsonContent({ $ref: '#/components/schemas/NullDataEnvelope' }),
          },
          404: errorResponses[404],
        },
      },
    },
    '/customers': {
      get: {
        tags: ['Users'],
        summary: 'List customer accounts (role=customer)',
        parameters: [
          { name: 'search', in: 'query', required: false, schema: { type: 'string' } },
          ...pageQueryParams,
        ],
        responses: {
          200: {
            description: 'Paginated customer list',
            content: jsonContent(
              paginatedEnvelopeOf({ $ref: '#/components/schemas/UserDirectoryItem' }, 'Users retrieved successfully'),
            ),
          },
        },
      },
    },
    '/staff': {
      get: {
        tags: ['Users'],
        summary: 'List staff & administrator accounts (role=staff,admin)',
        parameters: [
          { name: 'search', in: 'query', required: false, schema: { type: 'string' } },
          ...pageQueryParams,
        ],
        responses: {
          200: {
            description: 'Paginated staff & admin list',
            content: jsonContent(
              paginatedEnvelopeOf({ $ref: '#/components/schemas/UserDirectoryItem' }, 'Users retrieved successfully'),
            ),
          },
        },
      },
    },
    '/categories': {
      get: {
        tags: ['Categories'],
        summary: 'List dairy categories with live product counts',
        responses: {
          200: {
            description: 'Paginated categories list',
            content: jsonContent(
              paginatedEnvelopeOf({ $ref: '#/components/schemas/CategoryListItem' }, 'Categories retrieved successfully'),
            ),
          },
        },
      },
      post: {
        tags: ['Categories'],
        summary: 'Create a new dairy category',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: jsonContent({ $ref: '#/components/schemas/CategoryRequest' }),
        },
        responses: {
          201: {
            description: 'Created category',
            content: jsonContent(
              envelopeOf({ $ref: '#/components/schemas/Category' }, 'Category created successfully'),
            ),
          },
          400: errorResponses[400],
          401: errorResponses[401],
          409: errorResponses[409],
        },
      },
    },
    '/categories/{id}': {
      get: {
        tags: ['Categories'],
        summary: 'Get category detail with associated products',
        parameters: [uuidPathParam('Category UUID')],
        responses: {
          200: {
            description: 'Category with products',
            content: jsonContent(
              envelopeOf(
                {
                  allOf: [
                    { $ref: '#/components/schemas/Category' },
                    {
                      type: 'object',
                      properties: {
                        products: { type: 'array', items: { $ref: '#/components/schemas/Product' } },
                      },
                    },
                  ],
                },
                'Category retrieved successfully',
              ),
            ),
          },
          404: errorResponses[404],
        },
      },
      put: {
        tags: ['Categories'],
        summary: 'Update an existing category',
        security: [{ bearerAuth: [] }],
        parameters: [uuidPathParam('Category UUID')],
        requestBody: {
          required: true,
          content: jsonContent({ $ref: '#/components/schemas/UpdateCategoryRequest' }),
        },
        responses: {
          200: {
            description: 'Updated category',
            content: jsonContent(
              envelopeOf({ $ref: '#/components/schemas/Category' }, 'Category updated successfully'),
            ),
          },
          400: errorResponses[400],
          401: errorResponses[401],
          404: errorResponses[404],
          409: errorResponses[409],
        },
      },
      delete: {
        tags: ['Categories'],
        summary: 'Delete category by UUID',
        security: [{ bearerAuth: [] }],
        parameters: [uuidPathParam('Category UUID')],
        responses: {
          200: {
            description: 'Category deleted (data: null)',
            content: jsonContent({ $ref: '#/components/schemas/NullDataEnvelope' }),
          },
          401: errorResponses[401],
          404: errorResponses[404],
        },
      },
    },
    '/products': {
      get: {
        tags: ['Products'],
        summary: 'List cold-chain dairy products with optional filtering & pagination',
        parameters: [
          { name: 'category', in: 'query', required: false, schema: { type: 'string', example: 'Milk' } },
          { name: 'search', in: 'query', required: false, schema: { type: 'string', example: 'Jersey' } },
          ...productPageQueryParams,
        ],
        responses: {
          200: {
            description: 'Paginated product catalog',
            content: jsonContent(
              paginatedEnvelopeOf({ $ref: '#/components/schemas/Product' }, 'Products retrieved successfully'),
            ),
          },
        },
      },
      post: {
        tags: ['Products'],
        summary: 'Create a new dairy product (JSON or multipart/form-data image upload)',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': { schema: { $ref: '#/components/schemas/ProductRequest' } },
            'multipart/form-data': { schema: { $ref: '#/components/schemas/ProductMultipartRequest' } },
          },
        },
        responses: {
          201: {
            description: 'Created product',
            content: jsonContent(envelopeOf({ $ref: '#/components/schemas/Product' }, 'Product created successfully')),
          },
          400: errorResponses[400],
          401: errorResponses[401],
        },
      },
    },
    '/products/{id}': {
      get: {
        tags: ['Products'],
        summary: 'Get single product by UUID',
        parameters: [uuidPathParam('Product UUID')],
        responses: {
          200: {
            description: 'Product details',
            content: jsonContent(
              envelopeOf({ $ref: '#/components/schemas/Product' }, 'Product retrieved successfully'),
            ),
          },
          404: errorResponses[404],
        },
      },
      put: {
        tags: ['Products'],
        summary: 'Update product details or image (admin, staff, or owner)',
        security: [{ bearerAuth: [] }],
        parameters: [uuidPathParam('Product UUID')],
        requestBody: {
          required: true,
          content: {
            'application/json': { schema: { $ref: '#/components/schemas/UpdateProductRequest' } },
            'multipart/form-data': { schema: { $ref: '#/components/schemas/UpdateProductMultipartRequest' } },
          },
        },
        responses: {
          200: {
            description: 'Updated product',
            content: jsonContent(envelopeOf({ $ref: '#/components/schemas/Product' }, 'Product updated successfully')),
          },
          400: errorResponses[400],
          401: errorResponses[401],
          403: errorResponses[403],
          404: errorResponses[404],
        },
      },
      delete: {
        tags: ['Products'],
        summary: 'Delete product by UUID (admin, staff, or owner)',
        security: [{ bearerAuth: [] }],
        parameters: [uuidPathParam('Product UUID')],
        responses: {
          200: {
            description: 'Product deleted (data: null)',
            content: jsonContent({ $ref: '#/components/schemas/NullDataEnvelope' }),
          },
          401: errorResponses[401],
          403: errorResponses[403],
          404: errorResponses[404],
        },
      },
    },
    '/orders': {
      get: {
        tags: ['Orders'],
        summary: 'List customer orders with items and timeline',
        parameters: [
          {
            name: 'status',
            in: 'query',
            required: false,
            schema: { type: 'string', enum: [...ORDER_STATUSES, 'All Orders', 'All'] },
          },
          {
            name: 'paymentStatus',
            in: 'query',
            required: false,
            schema: { type: 'string', enum: ['Paid', 'Pending', 'Refunded', 'All'] },
          },
          { name: 'search', in: 'query', required: false, schema: { type: 'string', example: 'FMD-240101' } },
        ],
        responses: {
          200: {
            description: 'Paginated orders list',
            content: jsonContent(
              paginatedEnvelopeOf({ $ref: '#/components/schemas/Order' }, 'Orders retrieved successfully'),
            ),
          },
        },
      },
      post: {
        tags: ['Orders'],
        summary: 'Place a new cold-chain order and deduct product stock',
        requestBody: {
          required: true,
          content: jsonContent({ $ref: '#/components/schemas/CreateOrderRequest' }),
        },
        responses: {
          201: {
            description: 'Created order with generated orderNumber and items',
            content: jsonContent(envelopeOf({ $ref: '#/components/schemas/Order' }, 'Order created successfully')),
          },
          400: errorResponses[400],
        },
      },
    },
    '/orders/{id}': {
      get: {
        tags: ['Orders'],
        summary: 'Get order detail by UUID or Order Number',
        parameters: [orderIdPathParam],
        responses: {
          200: {
            description: 'Order details',
            content: jsonContent(envelopeOf({ $ref: '#/components/schemas/Order' }, 'Order retrieved successfully')),
          },
          404: errorResponses[404],
        },
      },
      delete: {
        tags: ['Orders'],
        summary: 'Delete order by UUID or Order Number',
        security: [{ bearerAuth: [] }],
        parameters: [orderIdPathParam],
        responses: {
          200: {
            description: 'Order deleted (data: null)',
            content: jsonContent({ $ref: '#/components/schemas/NullDataEnvelope' }),
          },
          401: errorResponses[401],
          404: errorResponses[404],
        },
      },
    },
    '/orders/{id}/status': {
      patch: {
        tags: ['Orders'],
        summary: 'Transition order fulfillment status and append timeline entry',
        security: [{ bearerAuth: [] }],
        parameters: [orderIdPathParam],
        requestBody: {
          required: true,
          content: jsonContent({ $ref: '#/components/schemas/UpdateOrderStatusRequest' }),
        },
        responses: {
          200: {
            description: 'Updated order with new timeline event',
            content: jsonContent(
              envelopeOf({ $ref: '#/components/schemas/Order' }, 'Order status updated to Shipped'),
            ),
          },
          400: errorResponses[400],
          401: errorResponses[401],
          404: errorResponses[404],
        },
      },
    },
    '/orders/{id}/approve': {
      patch: {
        tags: ['Orders'],
        summary: 'Approve pending order (transitions status to Confirmed)',
        security: [{ bearerAuth: [] }],
        parameters: [orderIdPathParam],
        responses: {
          200: {
            description: 'Approved order',
            content: jsonContent(envelopeOf({ $ref: '#/components/schemas/Order' }, 'Order approved successfully')),
          },
          401: errorResponses[401],
          404: errorResponses[404],
        },
      },
    },
    '/inventory': {
      get: {
        tags: ['Inventory'],
        summary: 'List cold-storage inventory items with SKU, batch, and stock status',
        responses: {
          200: {
            description: 'Paginated inventory items',
            content: jsonContent(
              paginatedEnvelopeOf({ $ref: '#/components/schemas/InventoryItem' }, 'Inventory retrieved successfully'),
            ),
          },
        },
      },
    },
    '/inventory/movements': {
      get: {
        tags: ['Inventory'],
        summary: 'List latest 50 cold-storage stock movements',
        responses: {
          200: {
            description: 'Paginated stock movement log',
            content: jsonContent(
              paginatedEnvelopeOf(
                { $ref: '#/components/schemas/StockMovementWithProduct' },
                'Stock movements retrieved successfully',
              ),
            ),
          },
        },
      },
    },
    '/inventory/record': {
      post: {
        tags: ['Inventory'],
        summary: 'Record stock IN, OUT, or ADJUSTMENT and update product stock atomically',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: jsonContent({ $ref: '#/components/schemas/RecordStockRequest' }),
        },
        responses: {
          201: {
            description: 'Recorded stock movement and updated product',
            content: jsonContent(
              envelopeOf(
                {
                  type: 'object',
                  properties: {
                    movement: { $ref: '#/components/schemas/StockMovement' },
                    product: { $ref: '#/components/schemas/Product' },
                  },
                },
                'Stock movement recorded successfully',
              ),
            ),
          },
          400: errorResponses[400],
          401: errorResponses[401],
          404: errorResponses[404],
        },
      },
    },
    '/overview': {
      get: {
        tags: ['Overview'],
        summary: 'Get CMS executive KPI overview statistics',
        responses: {
          200: {
            description: 'Executive KPI statistics',
            content: jsonContent(
              envelopeOf(
                { $ref: '#/components/schemas/OverviewStats' },
                'Overview statistics retrieved successfully',
              ),
            ),
          },
        },
      },
    },
    '/overview/stats': {
      get: {
        tags: ['Overview'],
        summary: 'Get CMS executive KPI overview statistics (alias of /overview)',
        responses: {
          200: {
            description: 'Executive KPI statistics',
            content: jsonContent(
              envelopeOf(
                { $ref: '#/components/schemas/OverviewStats' },
                'Overview statistics retrieved successfully',
              ),
            ),
          },
        },
      },
    },
  },
};

module.exports = { openApiSpec };
