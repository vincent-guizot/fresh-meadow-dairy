export const APP_NAME =
  (typeof import.meta !== "undefined" && import.meta.env?.VITE_APP_NAME) ||
  "Fresh Meadow Dairy CMS";

export const API_BASE_URL =
  (typeof import.meta !== "undefined" && import.meta.env?.VITE_API_URL) ||
  (typeof process !== "undefined" && process.env?.REACT_APP_API_URL) ||
  "http://localhost:3120";

export const ROLES = {
  ADMIN: "admin",
  STAFF: "staff",
  CUSTOMER: "customer",
};

export const ORDER_STATUSES = [
  "Pending",
  "Confirmed",
  "Processing",
  "Preparing",
  "Shipped",
  "Delivered",
  "Cancelled",
];

export const DEMO_QUICK_ACCOUNTS = [
  { label: "Owner (Vincent)", email: "vincent@owner.com", password: "123", role: "admin" },
  { label: "Admin", email: "admin@mail.com", password: "123", role: "admin" },
  { label: "Staff (Dino)", email: "dino@mail.com", password: "123", role: "staff" },
  { label: "Customer (Dina - Test Guard)", email: "dina@mail.com", password: "123", role: "customer" },
];
