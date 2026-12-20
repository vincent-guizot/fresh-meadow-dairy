import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

const fallbackStorage = {
  getItem: () => null,
  setItem: () => {},
  removeItem: () => {},
};

export const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      isAuthModalOpen: false,
      authMode: 'login', // 'login' | 'register'
      isOrderHistoryModalOpen: false,
      orders: [],
      addresses: [
        {
          id: 'addr-default',
          label: 'Rumah (Utama)',
          recipientName: 'Pelanggan Fresh Meadow',
          recipientPhone: '+62 813-1122-3344',
          street: 'Jl. Surya Sumantri No. 42, RT 03/RW 05',
          city: 'Bandung',
          postalCode: '40164',
          notes: 'Pagar warna hitam, gantung di pouch cooler depan pagar bila subuh',
          isDefault: true,
        },
      ],

      // Modal Triggers
      openAuthModal: (mode = 'login') =>
        set({ isAuthModalOpen: true, authMode: mode }),
      closeAuthModal: () => set({ isAuthModalOpen: false }),
      setAuthMode: (mode) => set({ authMode: mode }),

      openOrderHistoryModal: () => set({ isOrderHistoryModalOpen: true }),
      closeOrderHistoryModal: () => set({ isOrderHistoryModalOpen: false }),

      // Auth Actions
      setAuth: (user, token) =>
        set((state) => {
          let updatedAddresses = [...state.addresses];
          if (user?.address && (!updatedAddresses.length || updatedAddresses[0].id === 'addr-default')) {
            updatedAddresses = [
              {
                id: `addr-${user.id || 'default'}`,
                label: 'Alamat Utama',
                recipientName: user.name || user.username || 'Penerima',
                recipientPhone: user.phone || user.phoneNumber || '+62 813-1122-3344',
                street: user.address,
                city: 'Bandung',
                postalCode: '40115',
                notes: 'Pouch pendingin Fresh Meadow Dairy',
                isDefault: true,
              },
            ];
          }
          return {
            user,
            token,
            isAuthenticated: true,
            isAuthModalOpen: false,
            addresses: updatedAddresses,
          };
        }),

      logout: () =>
        set({
          user: null,
          token: null,
          isAuthenticated: false,
        }),

      // Order Management
      addOrder: (order) =>
        set((state) => ({
          orders: [order, ...state.orders],
        })),

      updateUserProfile: (profileData) =>
        set((state) => ({
          user: { ...state.user, ...profileData },
        })),

      // Address Management
      addAddress: (newAddr) =>
        set((state) => {
          const id = `addr-${Date.now()}`;
          const isFirst = state.addresses.length === 0;
          const addressWithId = {
            id,
            isDefault: isFirst || !!newAddr.isDefault,
            ...newAddr,
          };
          const updatedAddresses = addressWithId.isDefault
            ? state.addresses.map((a) => ({ ...a, isDefault: false }))
            : [...state.addresses];
          return { addresses: [addressWithId, ...updatedAddresses] };
        }),

      updateAddress: (id, data) =>
        set((state) => {
          let updated = state.addresses.map((a) => (a.id === id ? { ...a, ...data } : a));
          if (data.isDefault) {
            updated = updated.map((a) => ({ ...a, isDefault: a.id === id }));
          }
          return { addresses: updated };
        }),

      deleteAddress: (id) =>
        set((state) => {
          const filtered = state.addresses.filter((a) => a.id !== id);
          if (filtered.length > 0 && !filtered.some((a) => a.isDefault)) {
            filtered[0].isDefault = true;
          }
          return { addresses: filtered };
        }),

      setDefaultAddress: (id) =>
        set((state) => ({
          addresses: state.addresses.map((a) => ({
            ...a,
            isDefault: a.id === id,
          })),
        })),
    }),
    {
      name: 'fresh-meadow-customer-auth',
      storage: createJSONStorage(() =>
        typeof window !== 'undefined' ? window.localStorage : fallbackStorage
      ),
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        isAuthenticated: state.isAuthenticated,
        orders: state.orders,
        addresses: state.addresses,
      }),
    }
  )
);
