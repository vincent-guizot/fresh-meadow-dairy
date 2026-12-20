import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { storageService } from '../services/storageService';
import { rolePermissions } from '../data/mockData';
import {
  loginApi,
  getMeApi,
  getProductsApi,
  createProductApi,
  updateProductApi,
  deleteProductApi,
  getCategoriesApi,
  createCategoryApi,
  updateCategoryApi,
  deleteCategoryApi,
  getOrdersApi,
  updateOrderStatusApi,
  approveOrderApi,
  getCustomersApi,
  createCustomerApi,
  updateCustomerApi,
  deleteCustomerApi,
  getStaffApi,
  createStaffApi,
  updateStaffApi,
  deleteStaffApi,
  getInventoryApi,
  getStockMovementsApi,
  recordStockApi
} from '../services/api';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [currentUser, setCurrentUserState] = useState(() => storageService.getCurrentUser());
  const [products, setProductsState] = useState(() => storageService.getProducts());
  const [categories, setCategoriesState] = useState(() => storageService.getCategories());
  const [inventory, setInventoryState] = useState(() => storageService.getInventory());
  const [stockMovements, setStockMovementsState] = useState(() => storageService.getStockMovements());
  const [orders, setOrdersState] = useState(() => storageService.getOrders());
  const [transactions, setTransactionsState] = useState(() => storageService.getTransactions());
  const [payments, setPaymentsState] = useState(() => storageService.getPayments());
  const [customers, setCustomersState] = useState(() => storageService.getCustomers());
  const [staff, setStaffState] = useState(() => storageService.getStaff());
  const [settings, setSettingsState] = useState(() => storageService.getSettings());
  const [timeFilter, setTimeFilterState] = useState(() => storageService.getTimeFilter());
  
  // Mobile sidebar drawer state
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  // Global Toast System
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((message, type = 'success', duration = 4000) => {
    const id = Date.now() + Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { id, message, type }]);
    if (duration > 0) {
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, duration);
    }
  }, []);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Fetch live database entities from backend API
  const refreshAll = useCallback(async () => {
    try {
      const [prods, cats, ords, custs, stff, inv, moves] = await Promise.allSettled([
        getProductsApi(),
        getCategoriesApi(),
        getOrdersApi(),
        getCustomersApi(),
        getStaffApi(),
        getInventoryApi(),
        getStockMovementsApi()
      ]);

      if (prods.status === 'fulfilled' && Array.isArray(prods.value)) {
        const normalizedProds = prods.value.map((p) => ({
          ...p,
          id: p.id,
          name: p.name,
          sku: p.sku || `FM-${(p.category || 'DAI').slice(0, 3).toUpperCase()}-00${p.id}`,
          category: p.categoryDetail?.name || p.category || 'Milk',
          price: Number(p.price) || 0,
          stock: Number(p.stock) || 0,
          status: p.status || (Number(p.stock) === 0 ? 'Out of Stock' : Number(p.stock) <= 10 ? 'Low Stock' : 'Active'),
          image: p.image || '/assets/prod-milk.png',
          coverImage: p.image || '/assets/prod-milk.png',
          images: [p.image || '/assets/prod-milk.png'],
          storageType: p.storageTemp ? `Chilled (${p.storageTemp})` : 'Chilled (2°C - 4°C)',
          shelfLifeDays: 7,
          updatedAt: p.updatedAt ? new Date(p.updatedAt).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }) : 'Today'
        }));
        setProductsState(normalizedProds);
      }

      if (cats.status === 'fulfilled' && Array.isArray(cats.value)) {
        const normalizedCats = cats.value.map((c) => ({
          ...c,
          id: c.id,
          name: c.name,
          slug: c.slug || (c.name ? c.name.toLowerCase().replace(/\s+/g, '-') : 'cat'),
          description: c.description || `Fresh dairy products in ${c.name} category`,
          status: c.status || 'Active',
          icon: c.icon || '🥛',
          productsCount: c.productsCount !== undefined ? c.productsCount : 0
        }));
        setCategoriesState(normalizedCats);
      }

      if (ords.status === 'fulfilled' && Array.isArray(ords.value)) {
        const normalizedOrds = ords.value.map((o) => ({
          ...o,
          id: o.orderNumber || `ORD-${o.id}`,
          orderNumber: o.orderNumber || `ORD-${o.id}`,
          customer: o.customerName || (o.customer ? o.customer.name : 'Customer'),
          customerName: o.customerName || (o.customer ? o.customer.name : 'Customer'),
          customerEmail: o.customerEmail || (o.customer ? o.customer.email : ''),
          customerPhone: o.customerPhone || (o.customer ? o.customer.phoneNumber : ''),
          total: Number(o.total) || 0,
          subtotal: Number(o.subtotal) || Number(o.total) || 0,
          status: o.status || 'Pending',
          paymentStatus: o.paymentStatus || 'Pending',
          paymentMethod: o.paymentMethod || 'QRIS',
          date: o.createdAt ? new Date(o.createdAt).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }) : 'Today',
          itemsSummary: o.items && o.items.length > 0 ? o.items.map(i => `${i.name} (x${i.quantity})`).join(', ') : 'Fresh Dairy Order'
        }));
        setOrdersState(normalizedOrds);

        // Derive transactions from real database orders
        const derivedTxns = normalizedOrds.map((o) => ({
          id: `TXN-${o.id}`,
          orderId: o.orderNumber || o.id,
          customer: o.customer,
          amount: o.total,
          method: o.paymentMethod,
          status: o.paymentStatus === 'Paid' ? 'Success' : o.paymentStatus === 'Refunded' ? 'Refunded' : 'Pending',
          date: o.date,
          reference: `REF-${o.id}`
        }));
        setTransactionsState(derivedTxns);

        // Derive payments from real database orders
        const derivedPayments = normalizedOrds.map((o) => ({
          id: `PAY-${o.id}`,
          orderId: o.orderNumber || o.id,
          customer: o.customer,
          paymentMethod: o.paymentMethod,
          amount: o.total,
          status: o.paymentStatus === 'Paid' ? 'Completed' : o.paymentStatus === 'Refunded' ? 'Refunded' : 'Pending',
          date: o.date
        }));
        setPaymentsState(derivedPayments);
      }

      if (custs.status === 'fulfilled' && Array.isArray(custs.value)) {
        const normalizedCusts = custs.value.map((c) => ({
          ...c,
          id: c.id,
          name: c.name || c.username,
          email: c.email,
          phone: c.phoneNumber || c.phone || '-',
          phoneNumber: c.phoneNumber || c.phone || '-',
          status: c.status === 'active' ? 'Active' : c.status === 'inactive' ? 'Inactive' : 'Active',
          avatar: c.avatar || '/assets/user-vincent.png',
          totalSpent: c.totalSpent || 0,
          ordersCount: c.ordersCount || 0
        }));
        setCustomersState(normalizedCusts);
      }

      if (stff.status === 'fulfilled' && Array.isArray(stff.value)) {
        const normalizedStaff = stff.value.map((s) => ({
          ...s,
          id: s.id,
          name: s.name || s.username,
          email: s.email,
          role: s.role === 'admin' ? 'Admin' : s.role === 'staff' ? 'Staff' : s.role || 'Staff',
          status: s.status === 'active' ? 'Active' : s.status || 'Active',
          avatar: s.avatar || '/assets/user-vincent.png'
        }));
        setStaffState(normalizedStaff);
      }

      if (inv.status === 'fulfilled' && Array.isArray(inv.value)) {
        const normalizedInv = inv.value.map((item) => ({
          ...item,
          productName: item.productName || item.name || 'Dairy Product',
          name: item.name || item.productName || 'Dairy Product',
          productSize: item.productSize || item.unit || '1000 ml',
          sku: item.sku || `FM-DAI-00${item.productId || item.id}`,
          batchNumber: item.batchNumber || `BCH-${item.productId || item.id}`,
          available: Number(item.available ?? item.stock) || 0,
          stock: Number(item.stock ?? item.available) || 0,
          status: item.status || (Number(item.available ?? item.stock) === 0 ? 'Out of Stock' : Number(item.available ?? item.stock) <= 10 ? 'Low Stock' : 'Healthy'),
          daysLeft: item.daysLeft !== undefined ? item.daysLeft : 14,
          storageType: item.storageType || 'Chilled',
          expiryDate: item.expiryDate || '14 Hari',
          image: item.image || '/assets/prod-milk.png'
        }));
        setInventoryState(normalizedInv);
      }

      if (moves.status === 'fulfilled' && Array.isArray(moves.value)) {
        setStockMovementsState(moves.value);
      }
    } catch (err) {
      console.warn('API refresh error, keeping existing state:', err.message);
    }
  }, []);

  // Initial load from Postgres API
  useEffect(() => {
    refreshAll();
  }, [refreshAll]);

  // Auth - Validated against PostgreSQL Users database
  const login = useCallback(async (email, password) => {
    try {
      const cleanEmail = (email || '').trim();
      const cleanPass = password || '';

      if (!cleanEmail || !cleanPass) {
        throw new Error('Email dan password wajib diisi.');
      }

      // Authenticate directly with backend server
      const res = await loginApi({
        email: cleanEmail,
        username: cleanEmail,
        password: cleanPass
      });

      const { access_token, user } = res;
      if (!user) {
        throw new Error('Data pengguna tidak ditemukan.');
      }

      // Validation 1: Role permission check (Only Admin & Staff allowed in CMS)
      const normalizedRole = (user.role || '').toLowerCase();
      if (normalizedRole !== 'admin' && normalizedRole !== 'staff') {
        throw new Error('Akses ditolak. Akun Anda terdaftar sebagai Pelanggan (Customer). Hanya akun Staff dan Administrator yang diizinkan mengakses CMS Fresh Meadow Dairy.');
      }

      // Validation 2: Status check
      if (user.status && user.status.toLowerCase() !== 'active') {
        throw new Error('Akun Anda sedang dinonaktifkan atau ditangguhkan. Silakan hubungi IT Administrator.');
      }

      const userSession = {
        id: user.id,
        username: user.username,
        name: user.name || user.username,
        email: user.email,
        role: user.role === 'admin' ? 'Admin' : 'Staff',
        status: user.status === 'active' ? 'Active' : user.status,
        avatar: user.avatar || (user.role === 'admin' ? '/assets/user-vincent.png' : '/assets/user-amelia.png'),
        phoneNumber: user.phoneNumber,
        address: user.address
      };

      // Persist session & JWT token
      storageService.setToken(access_token);
      storageService.setCurrentUser(userSession);
      setCurrentUserState(userSession);

      // Refresh live application entities with authenticated token
      refreshAll();

      addToast(`Selamat datang kembali, ${userSession.name}!`, 'success');
      return userSession;
    } catch (err) {
      const msg = err.response?.data?.msg || err.response?.data?.message || err.message || 'Gagal masuk. Periksa kembali email dan password Anda.';
      addToast(msg, 'error');
      throw new Error(msg);
    }
  }, [addToast, refreshAll]);

  const logout = useCallback(() => {
    storageService.logout();
    setCurrentUserState(null);
    addToast('Anda telah berhasil keluar (logout).', 'info');
  }, [addToast]);

  // Demo Role Switcher
  const switchRole = useCallback((roleName) => {
    const defaultStaff = storageService.getStaff().find(s => s.role === roleName) || {
      id: `role-${roleName.toLowerCase()}`,
      name: `${roleName} Demo User`,
      email: `${roleName.toLowerCase().replace(/\s+/g, '')}@freshmeadow.com`,
      role: roleName,
      avatar: '/assets/user-vincent.png'
    };
    storageService.setCurrentUser(defaultStaff);
    setCurrentUserState(defaultStaff);
    addToast(`Switched active demo role to ${roleName}`, 'info');
  }, [addToast]);

  // Time filter
  const setTimeFilter = useCallback((filter) => {
    storageService.setTimeFilter(filter);
    setTimeFilterState(filter);
  }, []);

  // Products actions
  const saveProduct = useCallback(async (productData) => {
    try {
      let result;
      if (productData.id && !String(productData.id).startsWith('prod-')) {
        result = await updateProductApi(productData.id, productData);
      } else {
        result = await createProductApi(productData);
      }
      await refreshAll();
      addToast('Product successfully saved to catalog.', 'success');
      return result;
    } catch (err) {
      const updated = storageService.saveProduct(productData);
      setProductsState(updated);
      addToast('Product saved locally.', 'success');
      return updated;
    }
  }, [addToast, refreshAll]);

  const deleteProduct = useCallback(async (id) => {
    try {
      if (id && !String(id).startsWith('prod-')) {
        await deleteProductApi(id);
      }
      await refreshAll();
      addToast('Product removed from catalog.', 'info');
    } catch (err) {
      const updated = storageService.deleteProduct(id);
      setProductsState(updated);
      addToast('Product removed locally.', 'info');
    }
  }, [addToast, refreshAll]);

  const toggleProductStatus = useCallback((id) => {
    const updated = storageService.toggleProductStatus(id);
    setProductsState(updated);
    addToast('Product status updated.', 'success');
    return updated;
  }, [addToast]);

  // Categories actions
  const saveCategory = useCallback(async (categoryData) => {
    try {
      let result;
      if (categoryData.id && !String(categoryData.id).startsWith('cat-')) {
        result = await updateCategoryApi(categoryData.id, categoryData);
      } else {
        result = await createCategoryApi(categoryData);
      }
      await refreshAll();
      addToast('Category saved successfully.', 'success');
      return result;
    } catch (err) {
      const updated = storageService.saveCategory(categoryData);
      setCategoriesState(updated);
      addToast('Category saved locally.', 'success');
      return updated;
    }
  }, [addToast, refreshAll]);

  const deleteCategory = useCallback(async (id) => {
    try {
      if (id && !String(id).startsWith('cat-')) {
        await deleteCategoryApi(id);
      }
      await refreshAll();
      addToast('Category removed.', 'info');
    } catch (err) {
      const updated = storageService.deleteCategory(id);
      setCategoriesState(updated);
      addToast('Category removed locally.', 'info');
    }
  }, [addToast, refreshAll]);

  const reorderCategories = useCallback((orderedIds) => {
    const updated = storageService.reorderCategories(orderedIds);
    setCategoriesState(updated);
    addToast('Category storefront display order updated.', 'success');
    return updated;
  }, [addToast]);

  // Inventory actions
  const recordStockMovement = useCallback(async (movementData) => {
    try {
      const result = await recordStockApi({
        productId: movementData.productId,
        type: movementData.type,
        quantity: movementData.quantity,
        reason: movementData.reason,
        batchNumber: movementData.batchNumber,
        recordedBy: currentUser ? currentUser.name : 'Vincent Guizot'
      });
      await refreshAll();
      addToast(`Stock recorded successfully (${movementData.type})!`, 'success');
      return result;
    } catch (err) {
      const result = storageService.recordStockMovement({
        ...movementData,
        recordedBy: currentUser ? currentUser.name : 'Vincent Guizot'
      });
      setStockMovementsState(result.movements);
      setInventoryState(result.inventory);
      setProductsState(result.products);
      addToast(`Stock recorded locally (${movementData.type})!`, 'success');
      return result;
    }
  }, [currentUser, addToast, refreshAll]);

  // Orders actions: Update Status & Approve
  const updateOrderStatus = useCallback(async (orderId, newStatus, note) => {
    try {
      await updateOrderStatusApi(orderId, newStatus, note);
      setOrdersState((prev) =>
        prev.map((o) => (o.id === orderId || o.orderNumber === orderId ? { ...o, status: newStatus } : o))
      );
      addToast(`Status pesanan ${orderId} berhasil diubah ke "${newStatus}".`, 'success');
      await refreshAll();
    } catch (err) {
      const updated = storageService.updateOrderStatus(orderId, newStatus);
      setOrdersState(updated);
      addToast(`Status pesanan ${orderId} diubah ke "${newStatus}".`, 'success');
    }
  }, [addToast, refreshAll]);

  const approveOrder = useCallback(async (orderId) => {
    try {
      await approveOrderApi(orderId);
      setOrdersState((prev) =>
        prev.map((o) => (o.id === orderId || o.orderNumber === orderId ? { ...o, status: 'Confirmed' } : o))
      );
      addToast(`Pesanan ${orderId} berhasil disetujui oleh Admin!`, 'success');
      await refreshAll();
    } catch (err) {
      updateOrderStatus(orderId, 'Confirmed', 'Disetujui oleh admin');
    }
  }, [updateOrderStatus, addToast, refreshAll]);

  // Payments actions
  const verifyPayment = useCallback((paymentId) => {
    const result = storageService.verifyPayment(paymentId);
    if (result) {
      setPaymentsState(result.payments);
      setTransactionsState(result.transactions);
      setOrdersState(result.orders);
      addToast(`Payment ${paymentId} manually verified!`, 'success');
    }
  }, [addToast]);

  const refundPayment = useCallback((paymentId, reason) => {
    const result = storageService.refundPayment(paymentId, reason);
    if (result) {
      setPaymentsState(result.payments);
      setTransactionsState(result.transactions);
      setOrdersState(result.orders);
      addToast(`Payment ${paymentId} marked as Refunded.`, 'warning');
    }
  }, [addToast]);

  // Customers actions (saves to Users table with role='customer')
  const saveCustomer = useCallback(async (customerData) => {
    try {
      let result;
      if (customerData.id && !String(customerData.id).startsWith('cust-')) {
        result = await updateCustomerApi(customerData.id, customerData);
      } else {
        result = await createCustomerApi(customerData);
      }
      await refreshAll();
      addToast('Customer profile saved successfully to database.', 'success');
      return result;
    } catch (err) {
      const updated = storageService.saveCustomer(customerData);
      setCustomersState(updated);
      addToast('Customer profile created locally.', 'success');
      return updated;
    }
  }, [addToast, refreshAll]);

  // Staff actions (saves to Users table with role='staff' or 'admin')
  const saveStaff = useCallback(async (staffData) => {
    try {
      let result;
      if (staffData.id && !String(staffData.id).startsWith('staff-')) {
        result = await updateStaffApi(staffData.id, staffData);
      } else {
        result = await createStaffApi(staffData);
      }
      await refreshAll();
      addToast(`Staff account for ${staffData.name} saved to database.`, 'success');
      return result;
    } catch (err) {
      const updated = storageService.saveStaff(staffData);
      setStaffState(updated);
      addToast(`Staff account for ${staffData.name} saved.`, 'success');
      return updated;
    }
  }, [addToast, refreshAll]);

  const updateStaffStatus = useCallback(async (id, status) => {
    try {
      if (id && !String(id).startsWith('staff-')) {
        await updateStaffApi(id, { status: status.toLowerCase() });
      }
      await refreshAll();
      addToast(`Staff member status changed to "${status}".`, 'info');
    } catch (err) {
      const updated = storageService.updateStaffStatus(id, status);
      setStaffState(updated);
      addToast(`Staff member status changed to "${status}".`, 'info');
    }
  }, [addToast, refreshAll]);

  // Settings actions
  const saveSettings = useCallback((newSettings) => {
    const updated = storageService.saveSettings(newSettings);
    setSettingsState(updated);
    addToast('Store settings saved successfully.', 'success');
    return updated;
  }, [addToast]);

  // Permission helpers
  const userRole = currentUser?.role || 'Admin';
  const permissions = rolePermissions[userRole] || rolePermissions.Admin;

  const canManageProducts = userRole === 'Admin' || userRole === 'Product Manager';
  const canManageInventory = userRole === 'Admin' || userRole === 'Inventory Staff';
  const canManageOrders = userRole === 'Admin' || userRole === 'Order Manager';
  const canManageStaff = userRole === 'Admin';
  const canConfigurePayments = userRole === 'Admin';
  const canChangeSettings = userRole === 'Admin';

  const value = {
    currentUser,
    login,
    logout,
    switchRole,
    userRole,
    permissions,
    canManageProducts,
    canManageInventory,
    canManageOrders,
    canManageStaff,
    canConfigurePayments,
    canChangeSettings,

    timeFilter,
    setTimeFilter,

    products,
    saveProduct,
    deleteProduct,
    toggleProductStatus,

    categories,
    saveCategory,
    deleteCategory,
    reorderCategories,

    inventory,
    stockMovements,
    recordStockMovement,

    orders,
    updateOrderStatus,
    approveOrder,

    transactions,

    payments,
    verifyPayment,
    refundPayment,

    customers,
    saveCustomer,

    staff,
    saveStaff,
    updateStaffStatus,

    settings,
    saveSettings,

    isMobileSidebarOpen,
    setIsMobileSidebarOpen,

    toasts,
    addToast,
    removeToast,
    refreshAll
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}
