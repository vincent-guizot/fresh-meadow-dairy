import { describe, it, expect } from 'vitest';
import { ApiError, unwrapItem, unwrapList, unwrapPage } from '../src/services/api';
import { COLD_CHAIN_TEMP_RANGE, DEFAULT_DEMO_CUSTOMER } from '../src/constants';

describe('Storefront Contract Kit API envelope helpers', () => {
  it('unwraps 6-key item, list, and paginated envelopes cleanly', () => {
    const itemEnvelope = {
      success: true,
      message: 'Order created successfully',
      data: { id: 'uuid-order-1', orderId: 'FMD-240101' },
      meta: null,
      error: null,
      requestId: 'req-store-1',
    };
    expect(unwrapItem(itemEnvelope)).toEqual({ id: 'uuid-order-1', orderId: 'FMD-240101' });

    const pageEnvelope = {
      success: true,
      message: 'Products retrieved successfully',
      data: [{ id: 'p-1' }, { id: 'p-2' }],
      meta: {
        pagination: {
          page: 1,
          limit: 2,
          total: 12,
          totalPages: 6,
          hasNextPage: true,
          hasPrevPage: false,
        },
      },
      error: null,
      requestId: 'req-store-2',
    };
    expect(unwrapList(pageEnvelope)).toHaveLength(2);
    const page = unwrapPage(pageEnvelope);
    expect(page.pagination?.hasNextPage).toBe(true);
    expect(page.pagination?.hasPrevPage).toBe(false);
  });

  it('exposes structured ApiError and cold-chain constants', () => {
    const err = new ApiError({
      message: 'Unauthorized',
      status: 401,
      code: 'UNAUTHORIZED',
      requestId: 'req-unauth',
    });
    expect(err.status).toBe(401);
    expect(err.code).toBe('UNAUTHORIZED');
    expect(COLD_CHAIN_TEMP_RANGE).toBe('2°C - 4°C');
    expect(DEFAULT_DEMO_CUSTOMER.email).toBe('dina@mail.com');
  });
});
