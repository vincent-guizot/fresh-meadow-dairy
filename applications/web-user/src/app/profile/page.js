'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  User,
  Package,
  MapPin,
  Edit3,
  CheckCircle2,
  Clock,
  Calendar,
  ThermometerSnowflake,
  ShieldCheck,
  Plus,
  Trash2,
  ChevronRight,
  LogOut,
  Sparkles,
  ArrowRight,
  Building,
  Home,
  Check,
  AlertCircle,
  X,
  CreditCard,
} from 'lucide-react';
import { useCustomerAuth, useMounted } from '../../hooks';

function ProfileContent() {
  const {
    user,
    isAuthenticated,
    orders = [],
    addresses = [],
    addAddress,
    updateAddress,
    deleteAddress,
    setDefaultAddress,
    updateUserProfile,
    openAuthModal,
    logout,
  } = useCustomerAuth();

  const isMounted = useMounted();
  const searchParams = useSearchParams();
  const initialTab = searchParams.get('tab') || 'overview';

  const [activeTab, setActiveTab] = useState(initialTab);
  const [successMessage, setSuccessMessage] = useState('');

  // Edit Profile Form State
  const [editForm, setEditForm] = useState({
    name: '',
    phone: '',
    avatar: '/assets/user-amelia.png',
  });

  // Add/Edit Address Modal State
  const [isAddressModalOpen, setIsAddressModalOpen] = useState(false);
  const [editingAddressId, setEditingAddressId] = useState(null);
  const [addressForm, setAddressForm] = useState({
    label: 'Rumah',
    recipientName: '',
    recipientPhone: '',
    street: '',
    city: 'Bandung',
    postalCode: '',
    notes: '',
    isDefault: false,
  });

  // Selected Order Detail Modal State
  const [selectedOrder, setSelectedOrder] = useState(null);

  useEffect(() => {
    const tabFromUrl = searchParams.get('tab');
    if (tabFromUrl) {
      setActiveTab(tabFromUrl);
    }
  }, [searchParams]);

  useEffect(() => {
    if (user) {
      setEditForm({
        name: user.name || user.username || '',
        phone: user.phone || user.phoneNumber || '',
        avatar: user.avatar || '/assets/user-amelia.png',
      });
    }
  }, [user]);

  const showNotification = (msg) => {
    setSuccessMessage(msg);
    setTimeout(() => setSuccessMessage(''), 3500);
  };

  const handleSaveProfile = (e) => {
    e.preventDefault();
    if (!editForm.name.trim()) {
      alert('Nama tidak boleh kosong.');
      return;
    }
    updateUserProfile({
      name: editForm.name.trim(),
      phone: editForm.phone.trim(),
      avatar: editForm.avatar,
    });
    showNotification('Profil Anda berhasil diperbarui!');
  };

  const handleOpenAddAddress = () => {
    setEditingAddressId(null);
    setAddressForm({
      label: 'Rumah',
      recipientName: user?.name || user?.username || '',
      recipientPhone: user?.phone || user?.phoneNumber || '',
      street: '',
      city: 'Bandung',
      postalCode: '',
      notes: 'Pagar depan rumah, gantung di pouch cooler',
      isDefault: addresses.length === 0,
    });
    setIsAddressModalOpen(true);
  };

  const handleOpenEditAddress = (addr) => {
    setEditingAddressId(addr.id);
    setAddressForm({
      label: addr.label || 'Rumah',
      recipientName: addr.recipientName || '',
      recipientPhone: addr.recipientPhone || '',
      street: addr.street || '',
      city: addr.city || 'Bandung',
      postalCode: addr.postalCode || '',
      notes: addr.notes || '',
      isDefault: !!addr.isDefault,
    });
    setIsAddressModalOpen(true);
  };

  const handleSaveAddress = (e) => {
    e.preventDefault();
    if (!addressForm.street.trim() || !addressForm.recipientName.trim()) {
      alert('Mohon lengkapi nama penerima dan alamat jalan.');
      return;
    }

    if (editingAddressId) {
      updateAddress(editingAddressId, addressForm);
      showNotification('Alamat berhasil diperbarui!');
    } else {
      addAddress(addressForm);
      showNotification('Alamat baru berhasil ditambahkan!');
    }
    setIsAddressModalOpen(false);
  };

  const formatIDR = (val) =>
    new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0,
    }).format(val || 0);

  const availableAvatars = [
    '/assets/user-amelia.png',
    '/assets/user-vincent.png',
    '/assets/user-dimas.png',
    '/assets/user-nadia.png',
    '/assets/user-rizky.png',
    '/assets/user-siti.png',
  ];

  if (!isMounted) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center animate-pulse">
        <div className="w-16 h-16 bg-fmd-cream-300 rounded-full mx-auto mb-4" />
        <div className="h-6 w-48 bg-fmd-cream-300 rounded-md mx-auto" />
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return (
      <div className="min-h-[70vh] bg-[#FAF8F3] py-16 flex items-center justify-center px-4">
        <div className="bg-white rounded-3xl border border-fmd-cream-300 p-8 sm:p-12 text-center max-w-md w-full shadow-sm">
          <div className="w-16 h-16 rounded-2xl bg-fmd-cream-100 border border-fmd-cream-300 text-fmd-blue-500 flex items-center justify-center mx-auto mb-4 shadow-xs">
            <User className="w-8 h-8" />
          </div>
          <h2 className="font-serif font-bold text-2xl text-fmd-navy-700 mb-2">
            Akses Profil Pelanggan
          </h2>
          <p className="text-xs sm:text-sm text-gray-500 mb-6 leading-relaxed">
            Silakan masuk atau daftarkan akun pelanggan Anda untuk melihat riwayat pesanan, mengelola buku alamat, dan memperbarui data profil.
          </p>
          <button
            onClick={() => openAuthModal('login')}
            className="w-full py-3.5 rounded-2xl bg-fmd-blue-500 hover:bg-fmd-blue-600 text-white font-bold text-xs sm:text-sm shadow-md shadow-fmd-blue-500/20 transition-all hover:scale-[1.01] active:scale-[0.99]"
          >
            Masuk / Buat Akun Baru
          </button>
        </div>
      </div>
    );
  }

  const displayName = user.name || user.username || user.email.split('@')[0];

  return (
    <div className="min-h-[80vh] bg-[#FAF8F3] py-8 sm:py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Breadcrumb */}
        <nav className="text-xs text-gray-500 flex items-center space-x-2">
          <Link href="/" className="hover:text-fmd-blue-600 transition-colors">
            Beranda
          </Link>
          <span>/</span>
          <span className="font-semibold text-fmd-navy-700">Akun Pelanggan</span>
        </nav>

        {/* Success Alert */}
        {successMessage && (
          <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl text-xs sm:text-sm flex items-center gap-2.5 shadow-xs animate-fadeIn">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            <span className="font-semibold">{successMessage}</span>
          </div>
        )}

        {/* Profile Header Hero Card */}
        <div className="bg-white rounded-3xl border border-fmd-cream-300 p-6 sm:p-8 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-center gap-4 sm:gap-6">
            <div className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-fmd-cream-100 border-2 border-fmd-blue-200 overflow-hidden shadow-xs shrink-0 flex items-center justify-center">
              <Image
                src={user.avatar || '/assets/user-amelia.png'}
                alt={displayName}
                width={96}
                height={96}
                className="object-cover w-full h-full"
                onError={(e) => {
                  e.currentTarget.src = '/assets/user-amelia.png';
                }}
              />
            </div>

            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-fmd-yellow-50 border border-fmd-yellow-300 text-fmd-yellow-700 text-[10px] font-extrabold uppercase tracking-wider mb-1.5">
                <Sparkles className="w-3 h-3 text-fmd-yellow-600" />
                <span>Cold-Chain Member</span>
              </div>
              <h1 className="font-serif font-bold text-2xl sm:text-3xl text-fmd-navy-700">
                {displayName}
              </h1>
              <p className="text-xs text-gray-500 mt-0.5">
                {user.email} • {user.phone || user.phoneNumber || 'Belum ada nomor telepon'}
              </p>
            </div>
          </div>

          {/* Quick Metrics */}
          <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
            <div className="bg-fmd-cream-50 border border-fmd-cream-200 rounded-2xl px-4 py-2.5 text-center min-w-[100px]">
              <span className="block text-[10px] font-bold uppercase tracking-wider text-gray-400">
                Pesanan
              </span>
              <span className="text-lg font-bold text-fmd-navy-700">{orders.length}</span>
            </div>
            <div className="bg-fmd-cream-50 border border-fmd-cream-200 rounded-2xl px-4 py-2.5 text-center min-w-[100px]">
              <span className="block text-[10px] font-bold uppercase tracking-wider text-gray-400">
                Buku Alamat
              </span>
              <span className="text-lg font-bold text-fmd-navy-700">{addresses.length}</span>
            </div>
            <div className="bg-fmd-cream-50 border border-fmd-cream-200 rounded-2xl px-4 py-2.5 text-center min-w-[100px]">
              <span className="block text-[10px] font-bold uppercase tracking-wider text-gray-400">
                Cold Points
              </span>
              <span className="text-lg font-bold text-fmd-blue-600">
                {orders.length * 150} pts
              </span>
            </div>
          </div>
        </div>

        {/* Tab Navigation Controls */}
        <div className="flex items-center gap-2 border-b border-fmd-cream-300 pb-2 overflow-x-auto">
          <button
            onClick={() => setActiveTab('overview')}
            className={`px-4 py-2.5 rounded-2xl font-bold text-xs sm:text-sm flex items-center gap-2 transition-all ${
              activeTab === 'overview'
                ? 'bg-fmd-blue-500 text-white shadow-sm shadow-fmd-blue-500/20'
                : 'text-gray-600 hover:bg-white hover:text-fmd-navy-700'
            }`}
          >
            <User className="w-4 h-4" />
            <span>Ringkasan Akun</span>
          </button>

          <button
            onClick={() => setActiveTab('orders')}
            className={`px-4 py-2.5 rounded-2xl font-bold text-xs sm:text-sm flex items-center gap-2 transition-all ${
              activeTab === 'orders'
                ? 'bg-fmd-blue-500 text-white shadow-sm shadow-fmd-blue-500/20'
                : 'text-gray-600 hover:bg-white hover:text-fmd-navy-700'
            }`}
          >
            <Package className="w-4 h-4" />
            <span>Riwayat Transaksi</span>
            {orders.length > 0 && (
              <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-extrabold ${
                activeTab === 'orders' ? 'bg-white text-fmd-blue-600' : 'bg-fmd-cream-200 text-gray-700'
              }`}>
                {orders.length}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('addresses')}
            className={`px-4 py-2.5 rounded-2xl font-bold text-xs sm:text-sm flex items-center gap-2 transition-all ${
              activeTab === 'addresses'
                ? 'bg-fmd-blue-500 text-white shadow-sm shadow-fmd-blue-500/20'
                : 'text-gray-600 hover:bg-white hover:text-fmd-navy-700'
            }`}
          >
            <MapPin className="w-4 h-4" />
            <span>Buku Alamat Pengiriman</span>
            <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-extrabold ${
              activeTab === 'addresses' ? 'bg-white text-fmd-blue-600' : 'bg-fmd-cream-200 text-gray-700'
            }`}>
              {addresses.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('edit')}
            className={`px-4 py-2.5 rounded-2xl font-bold text-xs sm:text-sm flex items-center gap-2 transition-all ${
              activeTab === 'edit'
                ? 'bg-fmd-blue-500 text-white shadow-sm shadow-fmd-blue-500/20'
                : 'text-gray-600 hover:bg-white hover:text-fmd-navy-700'
            }`}
          >
            <Edit3 className="w-4 h-4" />
            <span>Edit Profil</span>
          </button>

          <button
            onClick={logout}
            className="ml-auto px-4 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 rounded-xl transition-colors flex items-center gap-1.5"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Keluar</span>
          </button>
        </div>

        {/* Tab 1: Ringkasan Akun */}
        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white rounded-3xl border border-fmd-cream-300 p-6 space-y-4 shadow-sm">
              <h3 className="font-serif font-bold text-lg text-fmd-navy-700 pb-2 border-b border-fmd-cream-200">
                Informasi Pelanggan
              </h3>
              <div className="space-y-3 text-xs">
                <div>
                  <span className="text-gray-400 block mb-0.5 font-medium">Nama Lengkap</span>
                  <span className="font-bold text-sm text-fmd-navy-700">{displayName}</span>
                </div>
                <div>
                  <span className="text-gray-400 block mb-0.5 font-medium">Alamat Email</span>
                  <span className="font-medium text-fmd-navy-700">{user.email}</span>
                </div>
                <div>
                  <span className="text-gray-400 block mb-0.5 font-medium">No. Telepon / WhatsApp</span>
                  <span className="font-medium text-fmd-navy-700">
                    {user.phone || user.phoneNumber || 'Belum ditambahkan'}
                  </span>
                </div>
                <div>
                  <span className="text-gray-400 block mb-0.5 font-medium">Status Keanggotaan</span>
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 font-bold border border-emerald-200">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Akun Aktif & Terverifikasi</span>
                  </span>
                </div>
              </div>

              <button
                onClick={() => setActiveTab('edit')}
                className="w-full py-2.5 rounded-xl bg-fmd-cream-100 hover:bg-fmd-cream-200 text-fmd-navy-700 font-bold text-xs border border-fmd-cream-300 flex items-center justify-center gap-1.5 transition-colors mt-4"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>Perbarui Data Akun</span>
              </button>
            </div>

            {/* Default Shipping Address Card */}
            <div className="bg-white rounded-3xl border border-fmd-cream-300 p-6 space-y-4 shadow-sm">
              <div className="flex items-center justify-between pb-2 border-b border-fmd-cream-200">
                <h3 className="font-serif font-bold text-lg text-fmd-navy-700">
                  Alamat Pengiriman Utama
                </h3>
                <button
                  onClick={() => setActiveTab('addresses')}
                  className="text-xs font-bold text-fmd-blue-600 hover:underline"
                >
                  Kelola Semua
                </button>
              </div>

              {addresses.length === 0 ? (
                <div className="py-6 text-center text-xs text-gray-500 space-y-3">
                  <p>Anda belum menyimpan alamat pengiriman.</p>
                  <button
                    onClick={handleOpenAddAddress}
                    className="px-4 py-2 bg-fmd-blue-500 text-white rounded-xl font-bold"
                  >
                    + Tambah Alamat Sekarang
                  </button>
                </div>
              ) : (
                <div className="space-y-3 text-xs">
                  {(() => {
                    const primary = addresses.find((a) => a.isDefault) || addresses[0];
                    return (
                      <>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-sm text-fmd-navy-700">{primary.label}</span>
                          <span className="px-2 py-0.5 bg-fmd-blue-50 text-fmd-blue-600 font-bold text-[10px] rounded-full border border-fmd-blue-200">
                            Utama
                          </span>
                        </div>
                        <p className="font-semibold text-fmd-navy-700">
                          {primary.recipientName} ({primary.recipientPhone})
                        </p>
                        <p className="text-gray-600 leading-relaxed">
                          {primary.street}, {primary.city} {primary.postalCode}
                        </p>
                        {primary.notes && (
                          <div className="p-2.5 rounded-xl bg-fmd-cream-50 border border-fmd-cream-200 text-gray-500 text-[11px]">
                            <strong>Catatan Pengiriman:</strong> {primary.notes}
                          </div>
                        )}
                      </>
                    );
                  })()}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Tab 2: Riwayat Transaksi */}
        {activeTab === 'orders' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-serif font-bold text-xl text-fmd-navy-700">
                  Riwayat Pesanan & Transaksi
                </h3>
                <p className="text-xs text-gray-500">
                  Lacak status susu segar Anda dari peternakan hingga tiba di depan pintu.
                </p>
              </div>
              <Link
                href="/"
                className="px-4 py-2 rounded-xl bg-fmd-blue-500 text-white font-bold text-xs hover:bg-fmd-blue-600 transition-colors shadow-xs"
              >
                Pesan Susu Lagi
              </Link>
            </div>

            {orders.length === 0 ? (
              <div className="bg-white rounded-3xl border border-fmd-cream-300 p-12 text-center max-w-xl mx-auto space-y-4 shadow-sm">
                <div className="w-16 h-16 rounded-full bg-fmd-cream-100 border border-fmd-cream-200 text-fmd-blue-500 flex items-center justify-center mx-auto">
                  <Package className="w-8 h-8" />
                </div>
                <h4 className="font-serif font-bold text-xl text-fmd-navy-700">
                  Belum Ada Riwayat Transaksi
                </h4>
                <p className="text-xs text-gray-500 max-w-sm mx-auto">
                  Semua transaksi susu dan produk olahan dairy yang Anda lakukan akan tercatat di sini lengkap dengan nota dan status pendingin.
                </p>
                <Link
                  href="/"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-fmd-blue-500 text-white font-bold text-xs shadow-xs hover:bg-fmd-blue-600 transition-colors"
                >
                  <span>Mulai Belanja</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {orders.map((ord, idx) => (
                  <div
                    key={ord.orderId || ord.id || idx}
                    className="bg-white rounded-3xl border border-fmd-cream-300 p-5 sm:p-6 shadow-sm hover:border-fmd-blue-300 transition-all space-y-4"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-fmd-cream-200">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-2xl bg-fmd-blue-50 border border-fmd-blue-200 text-fmd-blue-600 flex items-center justify-center font-bold text-xs">
                          #{idx + 1}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-sm text-fmd-navy-700">
                              {ord.orderId || ord.id || 'FMD-ORD'}
                            </span>
                            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200 uppercase">
                              {ord.status || 'Pending'}
                            </span>
                          </div>
                          <span className="text-[11px] text-gray-400 block mt-0.5">
                            {ord.createdAt ? new Date(ord.createdAt).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' }) : 'Hari Ini'}
                          </span>
                        </div>
                      </div>

                      <div className="text-left sm:text-right">
                        <span className="text-[10px] uppercase font-bold text-gray-400 block">Total Transaksi</span>
                        <span className="font-serif font-bold text-base text-fmd-blue-600">
                          {formatIDR(ord.totalPrice || ord.total || 0)}
                        </span>
                      </div>
                    </div>

                    {/* Order Details Preview */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                      <div className="p-3 bg-fmd-cream-50 rounded-xl border border-fmd-cream-200 space-y-1">
                        <span className="text-[10px] font-bold text-gray-400 uppercase">Tujuan Pengiriman</span>
                        <p className="font-semibold text-fmd-navy-700 truncate">
                          {ord.customer?.name || ord.customerName || displayName}
                        </p>
                        <p className="text-gray-500 text-[11px] truncate">
                          {ord.customer?.address || ord.shippingAddress || 'Alamat Tersimpan'}
                        </p>
                      </div>

                      <div className="p-3 bg-fmd-cream-50 rounded-xl border border-fmd-cream-200 space-y-1">
                        <span className="text-[10px] font-bold text-gray-400 uppercase">Jadwal Panen</span>
                        <p className="font-semibold text-fmd-navy-700 flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 text-fmd-blue-500" />
                          <span>{ord.deliverySlot === 'afternoon' ? 'Sore (15:00 - 17:00 WIB)' : 'Panen Pagi (06:00 - 08:00 AM)'}</span>
                        </p>
                        <span className="text-[11px] text-emerald-600 font-bold block">
                          ✓ Rantai Dingin Terjamin (2°C - 4°C)
                        </span>
                      </div>

                      <div className="p-3 bg-fmd-cream-50 rounded-xl border border-fmd-cream-200 space-y-1">
                        <span className="text-[10px] font-bold text-gray-400 uppercase">Ringkasan Produk</span>
                        <p className="font-semibold text-fmd-navy-700 truncate">
                          {ord.items && ord.items.length > 0
                            ? ord.items.map((it) => `${it.name} (x${it.quantity})`).join(', ')
                            : 'Produk Olahan Susu Segar'}
                        </p>
                        <button
                          onClick={() => setSelectedOrder(ord)}
                          className="text-[11px] font-bold text-fmd-blue-600 hover:underline block pt-0.5"
                        >
                          Lihat Struk Lengkap →
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 3: Buku Alamat Pengiriman */}
        {activeTab === 'addresses' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-serif font-bold text-xl text-fmd-navy-700">
                  Buku Alamat Pengiriman
                </h3>
                <p className="text-xs text-gray-500">
                  Kelola alamat rumah, apartemen, atau kantor yang akan otomatis muncul pada dropdown checkout.
                </p>
              </div>

              <button
                onClick={handleOpenAddAddress}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-fmd-blue-500 hover:bg-fmd-blue-600 text-white font-bold text-xs shadow-md shadow-fmd-blue-500/20 transition-all hover:scale-[1.01]"
              >
                <Plus className="w-4 h-4" />
                <span>Tambah Alamat Baru</span>
              </button>
            </div>

            {addresses.length === 0 ? (
              <div className="bg-white rounded-3xl border border-fmd-cream-300 p-12 text-center max-w-md mx-auto space-y-4 shadow-sm">
                <div className="w-14 h-14 rounded-full bg-fmd-cream-100 border border-fmd-cream-200 text-fmd-blue-500 flex items-center justify-center mx-auto">
                  <MapPin className="w-7 h-7" />
                </div>
                <h4 className="font-serif font-bold text-lg text-fmd-navy-700">
                  Belum Ada Alamat Tersimpan
                </h4>
                <p className="text-xs text-gray-500">
                  Tambahkan alamat pengiriman pertama Anda agar checkout semakin cepat dan praktis.
                </p>
                <button
                  onClick={handleOpenAddAddress}
                  className="px-5 py-2.5 rounded-xl bg-fmd-blue-500 text-white font-bold text-xs shadow-xs"
                >
                  + Tambah Alamat Sekarang
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {addresses.map((addr) => (
                  <div
                    key={addr.id}
                    className={`bg-white rounded-3xl border p-5 sm:p-6 shadow-sm flex flex-col justify-between transition-all ${
                      addr.isDefault
                        ? 'border-fmd-blue-500 ring-2 ring-fmd-blue-500/10'
                        : 'border-fmd-cream-300 hover:border-fmd-cream-400'
                    }`}
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-sm text-fmd-navy-700 flex items-center gap-1.5">
                            {addr.label?.toLowerCase().includes('kantor') ? (
                              <Building className="w-4 h-4 text-fmd-blue-500" />
                            ) : (
                              <Home className="w-4 h-4 text-fmd-blue-500" />
                            )}
                            <span>{addr.label || 'Alamat'}</span>
                          </span>

                          {addr.isDefault && (
                            <span className="px-2.5 py-0.5 rounded-full bg-fmd-blue-50 text-fmd-blue-600 font-bold text-[10px] border border-fmd-blue-200">
                              Utama
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => handleOpenEditAddress(addr)}
                            className="p-1.5 text-gray-400 hover:text-fmd-blue-600 hover:bg-fmd-cream-100 rounded-lg transition-colors"
                            title="Edit Alamat"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          {addresses.length > 1 && (
                            <button
                              onClick={() => deleteAddress(addr.id)}
                              className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                              title="Hapus Alamat"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>

                      <div className="text-xs space-y-1">
                        <p className="font-semibold text-fmd-navy-700">
                          {addr.recipientName} ({addr.recipientPhone})
                        </p>
                        <p className="text-gray-600 leading-relaxed">
                          {addr.street}, {addr.city} {addr.postalCode}
                        </p>
                        {addr.notes && (
                          <p className="text-[11px] text-gray-400 italic pt-1">
                            &quot;{addr.notes}&quot;
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="pt-4 mt-4 border-t border-fmd-cream-200 flex items-center justify-between">
                      {!addr.isDefault ? (
                        <button
                          onClick={() => {
                            setDefaultAddress(addr.id);
                            showNotification(`Alamat "${addr.label}" dijadikan alamat utama.`);
                          }}
                          className="text-xs font-bold text-fmd-blue-600 hover:underline"
                        >
                          Jadikan Alamat Utama
                        </button>
                      ) : (
                        <span className="text-[11px] font-bold text-emerald-600 flex items-center gap-1">
                          <Check className="w-3.5 h-3.5" />
                          <span>Alamat Default Checkout</span>
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 4: Edit Profil */}
        {activeTab === 'edit' && (
          <div className="bg-white rounded-3xl border border-fmd-cream-300 p-6 sm:p-8 max-w-2xl mx-auto shadow-sm space-y-6">
            <div>
              <h3 className="font-serif font-bold text-xl text-fmd-navy-700">
                Perbarui Informasi Profil
              </h3>
              <p className="text-xs text-gray-500 mt-0.5">
                Ubah nama lengkap, nomor WhatsApp, serta foto avatar akun pelanggan Anda.
              </p>
            </div>

            <form onSubmit={handleSaveProfile} className="space-y-5">
              {/* Avatar Selector */}
              <div>
                <label className="block text-xs font-bold text-fmd-navy-700 mb-2">
                  Pilih Foto Profil (Avatar)
                </label>
                <div className="flex items-center gap-3 flex-wrap">
                  {availableAvatars.map((av) => (
                    <button
                      key={av}
                      type="button"
                      onClick={() => setEditForm({ ...editForm, avatar: av })}
                      className={`relative w-14 h-14 rounded-2xl overflow-hidden border-2 transition-all p-0.5 ${
                        editForm.avatar === av
                          ? 'border-fmd-blue-500 scale-105 shadow-md shadow-fmd-blue-500/20'
                          : 'border-fmd-cream-300 opacity-70 hover:opacity-100'
                      }`}
                    >
                      <Image
                        src={av}
                        alt="Avatar choice"
                        width={56}
                        height={56}
                        className="object-cover w-full h-full rounded-xl"
                      />
                      {editForm.avatar === av && (
                        <div className="absolute inset-0 bg-fmd-blue-600/30 flex items-center justify-center">
                          <Check className="w-4 h-4 text-white drop-shadow" />
                        </div>
                      )}
                    </button>
                  ))}
                </div>
              </div>

              {/* Name Input */}
              <div>
                <label className="block text-xs font-bold text-fmd-navy-700 mb-1">
                  Nama Lengkap *
                </label>
                <input
                  type="text"
                  required
                  value={editForm.name}
                  onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                  placeholder="Nama Lengkap"
                  className="w-full px-4 py-2.5 text-xs sm:text-sm bg-fmd-cream-50 border border-fmd-cream-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-fmd-blue-500/30 focus:border-fmd-blue-500 text-fmd-navy-700"
                />
              </div>

              {/* Email (Readonly) */}
              <div>
                <label className="block text-xs font-bold text-gray-400 mb-1">
                  Alamat Email (Akun Terdaftar)
                </label>
                <input
                  type="email"
                  disabled
                  value={user.email}
                  className="w-full px-4 py-2.5 text-xs sm:text-sm bg-gray-50 border border-gray-200 rounded-xl text-gray-500 cursor-not-allowed"
                />
              </div>

              {/* Phone Input */}
              <div>
                <label className="block text-xs font-bold text-fmd-navy-700 mb-1">
                  No. WhatsApp / Telepon
                </label>
                <input
                  type="tel"
                  value={editForm.phone}
                  onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                  placeholder="0812-3456-7890"
                  className="w-full px-4 py-2.5 text-xs sm:text-sm bg-fmd-cream-50 border border-fmd-cream-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-fmd-blue-500/30 focus:border-fmd-blue-500 text-fmd-navy-700"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setActiveTab('overview')}
                  className="px-5 py-2.5 rounded-xl border border-fmd-cream-300 text-gray-600 font-bold text-xs hover:bg-fmd-cream-100 transition-colors"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-fmd-blue-500 hover:bg-fmd-blue-600 text-white font-bold text-xs shadow-md shadow-fmd-blue-500/20 transition-all hover:scale-[1.01]"
                >
                  Simpan Perubahan
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Modal: Add / Edit Address */}
        {isAddressModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-fmd-navy-900/60 backdrop-blur-xs animate-fadeIn">
            <div className="bg-white rounded-3xl max-w-lg w-full border border-fmd-cream-300 shadow-modal overflow-hidden animate-slideUp">
              <div className="px-6 py-4 bg-fmd-cream-100 border-b border-fmd-cream-300 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-fmd-blue-500" />
                  <h3 className="font-serif font-bold text-base text-fmd-navy-700">
                    {editingAddressId ? 'Edit Alamat Pengiriman' : 'Tambah Alamat Pengiriman Baru'}
                  </h3>
                </div>
                <button
                  onClick={() => setIsAddressModalOpen(false)}
                  className="w-8 h-8 rounded-full bg-white hover:bg-fmd-cream-200 text-gray-500 flex items-center justify-center border border-fmd-cream-300"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleSaveAddress} className="p-6 space-y-4 text-xs">
                <div>
                  <label className="block font-bold text-fmd-navy-700 mb-1">
                    Label Alamat (Contoh: Rumah, Kantor, Villa) *
                  </label>
                  <input
                    type="text"
                    required
                    value={addressForm.label}
                    onChange={(e) => setAddressForm({ ...addressForm, label: e.target.value })}
                    placeholder="Rumah Utama"
                    className="w-full px-3.5 py-2.5 bg-fmd-cream-50 border border-fmd-cream-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-fmd-blue-500"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-fmd-navy-700 mb-1">
                      Nama Penerima *
                    </label>
                    <input
                      type="text"
                      required
                      value={addressForm.recipientName}
                      onChange={(e) => setAddressForm({ ...addressForm, recipientName: e.target.value })}
                      placeholder="Nama Lengkap"
                      className="w-full px-3.5 py-2.5 bg-fmd-cream-50 border border-fmd-cream-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-fmd-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-fmd-navy-700 mb-1">
                      No. WhatsApp / HP *
                    </label>
                    <input
                      type="tel"
                      required
                      value={addressForm.recipientPhone}
                      onChange={(e) => setAddressForm({ ...addressForm, recipientPhone: e.target.value })}
                      placeholder="0812-3456-7890"
                      className="w-full px-3.5 py-2.5 bg-fmd-cream-50 border border-fmd-cream-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-fmd-blue-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-fmd-navy-700 mb-1">
                    Alamat Lengkap & Nomor Rumah *
                  </label>
                  <textarea
                    required
                    rows={2}
                    value={addressForm.street}
                    onChange={(e) => setAddressForm({ ...addressForm, street: e.target.value })}
                    placeholder="Jl. Dataran Tinggi No. 42, RT 02/RW 04"
                    className="w-full px-3.5 py-2 bg-fmd-cream-50 border border-fmd-cream-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-fmd-blue-500 resize-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-fmd-navy-700 mb-1">Kota</label>
                    <input
                      type="text"
                      value={addressForm.city}
                      onChange={(e) => setAddressForm({ ...addressForm, city: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-fmd-cream-50 border border-fmd-cream-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-fmd-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-fmd-navy-700 mb-1">Kode Pos</label>
                    <input
                      type="text"
                      value={addressForm.postalCode}
                      onChange={(e) => setAddressForm({ ...addressForm, postalCode: e.target.value })}
                      placeholder="40164"
                      className="w-full px-3.5 py-2.5 bg-fmd-cream-50 border border-fmd-cream-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-fmd-blue-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-fmd-navy-700 mb-1">
                    Catatan Kurir Rantai Dingin
                  </label>
                  <input
                    type="text"
                    value={addressForm.notes}
                    onChange={(e) => setAddressForm({ ...addressForm, notes: e.target.value })}
                    placeholder="Contoh: Pagar hitam, gantung di cooler box"
                    className="w-full px-3.5 py-2 bg-fmd-cream-50 border border-fmd-cream-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-fmd-blue-500"
                  />
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <input
                    type="checkbox"
                    id="modalDefaultAddress"
                    checked={addressForm.isDefault}
                    onChange={(e) => setAddressForm({ ...addressForm, isDefault: e.target.checked })}
                    className="w-4 h-4 text-fmd-blue-500 rounded border-fmd-cream-300 focus:ring-fmd-blue-500"
                  />
                  <label htmlFor="modalDefaultAddress" className="font-semibold text-fmd-navy-700 cursor-pointer">
                    Jadikan sebagai alamat pengiriman utama (default)
                  </label>
                </div>

                <div className="pt-3 flex items-center justify-end gap-2.5 border-t border-fmd-cream-200">
                  <button
                    type="button"
                    onClick={() => setIsAddressModalOpen(false)}
                    className="px-4 py-2.5 rounded-xl border border-fmd-cream-300 text-gray-600 font-bold hover:bg-fmd-cream-100"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl bg-fmd-blue-500 text-white font-bold hover:bg-fmd-blue-600 shadow-xs"
                  >
                    Simpan Alamat
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Modal: Order Receipt Detail */}
        {selectedOrder && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-fmd-navy-900/60 backdrop-blur-xs animate-fadeIn">
            <div className="bg-white rounded-3xl max-w-lg w-full border border-fmd-cream-300 shadow-modal overflow-hidden animate-slideUp">
              <div className="px-6 py-4 bg-fmd-cream-100 border-b border-fmd-cream-300 flex items-center justify-between">
                <div>
                  <h3 className="font-serif font-bold text-base text-fmd-navy-700">
                    Struk Pesanan #{selectedOrder.orderId || selectedOrder.id}
                  </h3>
                  <span className="text-[11px] text-gray-500">
                    Susu Pasteurisasi Segar dari Peternakan Lembang
                  </span>
                </div>
                <button
                  onClick={() => setSelectedOrder(null)}
                  className="w-8 h-8 rounded-full bg-white hover:bg-fmd-cream-200 text-gray-500 flex items-center justify-center border border-fmd-cream-300"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-6 space-y-4 text-xs max-h-[75vh] overflow-y-auto">
                {/* Status Badge */}
                <div className="flex items-center justify-between p-3 bg-fmd-cream-50 rounded-2xl border border-fmd-cream-200">
                  <span className="font-bold text-gray-500">Status Pesanan:</span>
                  <span className="px-3 py-1 bg-amber-50 text-amber-700 font-bold rounded-full border border-amber-200 uppercase text-[10px]">
                    {selectedOrder.status || 'Pending'}
                  </span>
                </div>

                {/* Items */}
                <div className="space-y-2">
                  <h4 className="font-bold uppercase tracking-wider text-gray-400 text-[10px]">
                    Daftar Produk
                  </h4>
                  <div className="divide-y divide-fmd-cream-200 border border-fmd-cream-200 rounded-2xl p-3 bg-fmd-cream-50/50">
                    {selectedOrder.items && selectedOrder.items.length > 0 ? (
                      selectedOrder.items.map((it, i) => (
                        <div key={i} className="py-2 first:pt-0 last:pb-0 flex items-center justify-between">
                          <div>
                            <span className="font-bold text-fmd-navy-700 block">{it.name}</span>
                            <span className="text-gray-400 text-[11px]">{it.quantity} × {formatIDR(it.price)}</span>
                          </div>
                          <span className="font-bold text-fmd-navy-700">{formatIDR(it.price * it.quantity)}</span>
                        </div>
                      ))
                    ) : (
                      <p className="text-gray-400 py-2">Paket Pesanan Susu Dingin</p>
                    )}
                  </div>
                </div>

                {/* Shipping & Payment Summary */}
                <div className="space-y-1.5 pt-2 border-t border-fmd-cream-200 text-gray-600">
                  <div className="flex justify-between">
                    <span>Subtotal:</span>
                    <span className="font-semibold text-fmd-navy-700">{formatIDR(selectedOrder.subtotal || 0)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Biaya Kirim & Insulasi Dingin:</span>
                    <span className="font-semibold text-fmd-navy-700">{formatIDR(selectedOrder.shippingFee || selectedOrder.deliveryFee || 0)}</span>
                  </div>
                  <div className="flex justify-between pt-2 border-t border-fmd-cream-300 text-sm font-bold text-fmd-navy-700">
                    <span>Total Tagihan:</span>
                    <span className="font-serif font-bold text-base text-fmd-blue-600">
                      {formatIDR(selectedOrder.totalPrice || selectedOrder.total || 0)}
                    </span>
                  </div>
                </div>

                <button
                  onClick={() => setSelectedOrder(null)}
                  className="w-full py-3 bg-fmd-blue-500 text-white rounded-xl font-bold text-xs hover:bg-fmd-blue-600 transition-colors shadow-xs"
                >
                  Tutup Struk
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function ProfilePage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-7xl mx-auto px-4 py-20 text-center animate-pulse">
          <div className="w-16 h-16 bg-fmd-cream-300 rounded-full mx-auto mb-4" />
          <div className="h-6 w-48 bg-fmd-cream-300 rounded-md mx-auto" />
        </div>
      }
    >
      <ProfileContent />
    </Suspense>
  );
}
