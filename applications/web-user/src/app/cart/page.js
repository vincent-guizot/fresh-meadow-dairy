'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ShoppingBag,
  Trash2,
  Plus,
  Minus,
  ArrowRight,
  ArrowLeft,
  ThermometerSnowflake,
  ShieldCheck,
  Truck,
  Clock,
  Sparkles,
  HelpCircle,
} from 'lucide-react';
import { useCart, useCustomerAuth, useMounted } from '../../hooks';

export default function CartPage() {
  const {
    items,
    totalItems,
    subtotal,
    coldPackingFee,
    deliveryFee,
    grandTotal,
    updateQuantity,
    removeItem,
    clearCart,
    isColdPackingSelected,
    toggleColdPacking,
    deliverySlot,
    setDeliverySlot,
    proceedToCheckout,
  } = useCart();

  const { isAuthenticated, openAuthModal } = useCustomerAuth();
  const isMounted = useMounted();

  const formatIDR = (val) =>
    new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0,
    }).format(val || 0);

  if (!isMounted) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
        <div className="animate-pulse flex flex-col items-center justify-center space-y-4">
          <div className="w-16 h-16 bg-fmd-cream-300 rounded-full" />
          <div className="h-6 w-48 bg-fmd-cream-300 rounded-md" />
        </div>
      </div>
    );
  }

  const isFreeColdPacking = subtotal >= 150000;

  return (
    <div className="min-h-[75vh] bg-[#FAF8F3] py-8 sm:py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <nav className="text-xs text-gray-500 mb-6 flex items-center space-x-2">
          <Link href="/" className="hover:text-fmd-blue-600 transition-colors">
            Beranda
          </Link>
          <span>/</span>
          <span className="font-semibold text-fmd-navy-700">Keranjang Belanja</span>
        </nav>

        {/* Page Title */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cold-50 border border-cold-200 text-cold-700 text-xs font-semibold mb-2">
              <ThermometerSnowflake className="w-3.5 h-3.5 text-cold-500 animate-cold-pulse" />
              <span>Cold-Chain Fulfillment (2°C - 4°C)</span>
            </div>
            <h1 className="font-serif font-bold text-3xl sm:text-4xl text-fmd-navy-700 tracking-tight">
              Keranjang Belanja Segar
            </h1>
            <p className="text-sm text-gray-500 mt-1">
              Produk segar dipanen dan dikemas langsung dengan insulasi dingin khusus dari peternakan.
            </p>
          </div>

          {items.length > 0 && (
            <div className="flex items-center gap-3">
              <button
                onClick={clearCart}
                className="px-4 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 border border-red-200 rounded-xl transition-colors flex items-center gap-1.5"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Kosongkan Keranjang</span>
              </button>
            </div>
          )}
        </div>

        {/* Content Layout */}
        {items.length === 0 ? (
          /* Empty State */
          <div className="bg-white rounded-3xl border border-fmd-cream-300 p-8 sm:p-16 text-center max-w-2xl mx-auto shadow-sm">
            <div className="w-20 h-20 rounded-full bg-fmd-cream-100 border border-fmd-cream-300 text-fmd-blue-500 flex items-center justify-center mx-auto mb-5 shadow-xs">
              <ShoppingBag className="w-10 h-10" />
            </div>
            <h2 className="font-serif font-bold text-2xl text-fmd-navy-700 mb-2">
              Keranjang Belanja Anda Masih Kosong
            </h2>
            <p className="text-sm text-gray-500 mb-8 max-w-md mx-auto leading-relaxed">
              Anda belum menambahkan susu murni pasteurisasi, Greek yogurt, atau keju artisanal kami ke dalam keranjang.
            </p>
            <Link
              href="/"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-fmd-blue-500 hover:bg-fmd-blue-600 text-white font-bold text-sm shadow-md shadow-fmd-blue-500/20 transition-all hover:scale-[1.02] active:scale-[0.98]"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Mulai Belanja Susu Segar</span>
            </Link>
          </div>
        ) : (
          /* Cart Grid */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left: Cart Items List */}
            <div className="lg:col-span-8 space-y-4">
              <div className="bg-white rounded-3xl border border-fmd-cream-300 shadow-sm overflow-hidden">
                <div className="p-4 sm:p-6 border-b border-fmd-cream-200 flex items-center justify-between">
                  <span className="font-bold text-sm text-fmd-navy-700 uppercase tracking-wider">
                    Daftar Produk ({totalItems} Item)
                  </span>
                  <span className="text-xs text-gray-500">Harga Satuan & Subtotal</span>
                </div>

                <div className="divide-y divide-fmd-cream-200">
                  <AnimatePresence initial={false}>
                    {items.map((item) => (
                      <motion.div
                        key={item.id}
                        layout
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="p-4 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                      >
                        {/* Image & Product Info */}
                        <div className="flex items-center gap-4 flex-1 min-w-0">
                          <div className="w-20 h-20 rounded-2xl bg-fmd-cream-50 border border-fmd-cream-300 shrink-0 p-2 flex items-center justify-center relative overflow-hidden">
                            <Image
                              src={item.image || '/assets/prod-milk.png'}
                              alt={item.name}
                              width={64}
                              height={64}
                              className="object-contain w-full h-full"
                              onError={(e) => {
                                e.currentTarget.src = '/assets/prod-milk.png';
                              }}
                            />
                            <div className="absolute top-1 left-1 bg-white/90 rounded px-1 text-[9px] font-bold text-cold-600 border border-cold-200">
                              2°C
                            </div>
                          </div>

                          <div className="min-w-0">
                            <span className="text-[10px] uppercase font-bold text-fmd-green-600 tracking-wider block mb-0.5">
                              {item.category || 'Fresh Meadow Dairy'}
                            </span>
                            <h3 className="font-bold text-sm sm:text-base text-fmd-navy-700 truncate hover:text-fmd-blue-600 transition-colors">
                              {item.name}
                            </h3>
                            <span className="text-xs text-gray-500 block mt-0.5 font-medium">
                              {formatIDR(item.price)} / botol
                            </span>
                          </div>
                        </div>

                        {/* Quantity Stepper & Subtotal */}
                        <div className="flex items-center justify-between sm:justify-end gap-6 w-full sm:w-auto pt-2 sm:pt-0 border-t sm:border-0 border-fmd-cream-100">
                          {/* Stepper */}
                          <div className="flex items-center border border-fmd-cream-300 rounded-xl overflow-hidden bg-fmd-cream-50">
                            <button
                              onClick={() => updateQuantity(item.id, -1)}
                              className="w-8 h-8 flex items-center justify-center text-gray-500 hover:bg-fmd-cream-200 transition-colors disabled:opacity-30"
                              disabled={item.quantity <= 1}
                              aria-label="Kurangi jumlah"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="w-10 text-center font-bold text-xs sm:text-sm text-fmd-navy-700">
                              {item.quantity}
                            </span>
                            <button
                              onClick={() => updateQuantity(item.id, 1)}
                              className="w-8 h-8 flex items-center justify-center text-gray-500 hover:bg-fmd-cream-200 transition-colors"
                              aria-label="Tambah jumlah"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          {/* Item Subtotal */}
                          <div className="text-right min-w-[90px]">
                            <span className="font-bold text-sm sm:text-base text-fmd-navy-700 block">
                              {formatIDR(item.price * item.quantity)}
                            </span>
                          </div>

                          {/* Delete Item */}
                          <button
                            onClick={() => removeItem(item.id)}
                            className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-colors"
                            aria-label="Hapus produk"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>

                {/* Back to Catalog Link */}
                <div className="p-4 sm:p-5 bg-fmd-cream-50/70 border-t border-fmd-cream-200 flex items-center justify-between">
                  <Link
                    href="/"
                    className="inline-flex items-center gap-2 text-xs font-bold text-fmd-blue-600 hover:text-fmd-blue-700 transition-colors"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Lanjut Pilih Produk Lain</span>
                  </Link>
                  <span className="text-[11px] text-gray-400">
                    Susu sapi pasteurisasi murni dari Lembang
                  </span>
                </div>
              </div>

              {/* Cold Chain Guarantee Note Card */}
              <div className="bg-gradient-to-r from-cold-50 to-white rounded-2xl border border-cold-200 p-4 sm:p-5 flex items-center gap-3.5 shadow-xs">
                <div className="w-10 h-10 rounded-xl bg-cold-100 text-cold-600 flex items-center justify-center shrink-0 border border-cold-200">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div className="text-xs">
                  <h4 className="font-bold text-fmd-navy-700">Garansi Kualitas Dingin Peternakan</h4>
                  <p className="text-gray-500 mt-0.5">
                    Semua pesanan dikirim dalam box khusus insulasi ber-icepack food grade untuk memastikan susu tetap berada pada suhu 2°C - 4°C hingga ke depan pintu Anda.
                  </p>
                </div>
              </div>
            </div>

            {/* Right: Order Summary Sidebar */}
            <div className="lg:col-span-4 space-y-4">
              <div className="bg-white rounded-3xl border border-fmd-cream-300 p-6 shadow-sm sticky top-28 space-y-5">
                <h3 className="font-serif font-bold text-xl text-fmd-navy-700 pb-3 border-b border-fmd-cream-200">
                  Ringkasan Belanja
                </h3>

                {/* Delivery Slot Selection */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-fmd-navy-700 uppercase tracking-wider block">
                    Pilih Waktu Pengantaran
                  </label>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <button
                      type="button"
                      onClick={() => setDeliverySlot('morning')}
                      className={`p-2.5 rounded-xl border text-left transition-all ${
                        deliverySlot === 'morning'
                          ? 'bg-fmd-blue-50 border-fmd-blue-500 text-fmd-blue-700 font-bold shadow-xs'
                          : 'bg-white border-fmd-cream-300 text-gray-600 hover:bg-fmd-cream-100'
                      }`}
                    >
                      <span className="block font-bold text-[11px]">Panen Pagi</span>
                      <span className="text-[10px] text-gray-500 block">06:00 - 08:00 AM</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeliverySlot('afternoon')}
                      className={`p-2.5 rounded-xl border text-left transition-all ${
                        deliverySlot === 'afternoon'
                          ? 'bg-fmd-blue-50 border-fmd-blue-500 text-fmd-blue-700 font-bold shadow-xs'
                          : 'bg-white border-fmd-cream-300 text-gray-600 hover:bg-fmd-cream-100'
                      }`}
                    >
                      <span className="block font-bold text-[11px]">Pengantaran Sore</span>
                      <span className="text-[10px] text-gray-500 block">03:00 - 05:00 PM</span>
                    </button>
                  </div>
                </div>

                {/* Thermal Insulated Cold Packing Option */}
                <div className="p-3 bg-fmd-cream-50 rounded-2xl border border-fmd-cream-300 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-fmd-navy-700 flex items-center gap-1.5">
                      <ThermometerSnowflake className="w-4 h-4 text-cold-500" />
                      <span>Kemasan Insulasi Dingin</span>
                    </span>
                    <span className="text-[11px] font-extrabold text-fmd-green-600">
                      {isFreeColdPacking ? 'GRATIS' : formatIDR(coldPackingFee)}
                    </span>
                  </div>
                  <p className="text-[11px] text-gray-500 leading-tight">
                    {isFreeColdPacking
                      ? '✓ Pembelian di atas Rp 150.000 berhak atas kemasan thermal gratis!'
                      : 'Box pendingin khusus dengan ice pack food-grade agar susu tetap dingin maksimal.'}
                  </p>
                </div>

                {/* Cost Breakdown */}
                <div className="space-y-2.5 text-xs text-gray-600 pt-2 border-t border-fmd-cream-200">
                  <div className="flex justify-between">
                    <span>Subtotal Produk</span>
                    <span className="font-semibold text-fmd-navy-700">{formatIDR(subtotal)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Insulasi Dingin</span>
                    <span className="font-semibold text-fmd-navy-700">
                      {coldPackingFee === 0 ? 'GRATIS' : formatIDR(coldPackingFee)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Ongkos Kirim Dingin</span>
                    <span className="font-semibold text-fmd-navy-700">
                      {deliveryFee === 0 ? 'GRATIS' : formatIDR(deliveryFee)}
                    </span>
                  </div>

                  <div className="flex justify-between items-center pt-3 border-t border-fmd-cream-300">
                    <span className="text-sm font-bold text-fmd-navy-700">Total Pembayaran</span>
                    <span className="font-serif font-bold text-xl text-fmd-blue-600">
                      {formatIDR(grandTotal)}
                    </span>
                  </div>
                </div>

                {/* Checkout CTA */}
                <button
                  onClick={proceedToCheckout}
                  className="w-full py-4 rounded-2xl bg-fmd-blue-500 hover:bg-fmd-blue-600 text-white font-bold text-sm shadow-md shadow-fmd-blue-500/20 flex items-center justify-center gap-2 transition-all hover:scale-[1.01] active:scale-[0.99]"
                >
                  <span>
                    {isAuthenticated ? 'Lanjut ke Pengiriman & Checkout' : 'Masuk untuk Checkout'}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                {!isAuthenticated && (
                  <p className="text-center text-[11px] text-gray-400">
                    Belum punya akun? Anda dapat mendaftar instan saat checkout.
                  </p>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
