import { describe, it, expect } from "vitest";
import { ApiError, unwrapItem, unwrapList, unwrapPage } from "../src/services/api";
import { DEMO_QUICK_ACCOUNTS, ROLES } from "../src/constants";

describe("CMS Contract Kit API envelope helpers", () => {
  it("unwraps 6-key item, list, and paginated envelopes cleanly", () => {
    const itemEnv = {
      success: true,
      message: "Product retrieved successfully",
      data: { id: "uuid-1", name: "Whole Milk" },
      meta: null,
      error: null,
      requestId: "req-1",
    };
    expect(unwrapItem(itemEnv)).toEqual({ id: "uuid-1", name: "Whole Milk" });

    const pageEnv = {
      success: true,
      message: "Products retrieved successfully",
      data: [{ id: "uuid-1" }, { id: "uuid-2" }],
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
      requestId: "req-2",
    };
    expect(unwrapList(pageEnv)).toHaveLength(2);
    const page = unwrapPage(pageEnv);
    expect(page.items).toHaveLength(2);
    expect(page.pagination?.hasNextPage).toBe(true);
    expect(page.pagination?.hasPrevPage).toBe(false);
  });

  it("exposes standardized ApiError and demo account constants", () => {
    const err = new ApiError({
      message: "Forbidden",
      status: 403,
      code: "FORBIDDEN",
      requestId: "req-err",
    });
    expect(err.status).toBe(403);
    expect(err.code).toBe("FORBIDDEN");
    expect(ROLES.ADMIN).toBe("admin");
    expect(DEMO_QUICK_ACCOUNTS.some((a) => a.email === "vincent@owner.com")).toBe(true);
  });
});
