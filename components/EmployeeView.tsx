import React, { useState, useEffect } from 'react';
import { ShoppingCart, Plus, History } from 'lucide-react';
import { getProducts, addTransaction, getTransactions } from '../services/storageService';
import { Product, Transaction } from '../types';

export const EmployeeView: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [selectedProductId, setSelectedProductId] = useState<string>('');
  const [quantity, setQuantity] = useState<number>(1);
  const [message, setMessage] = useState<string>('');

  useEffect(() => {
    refreshData();
  }, []);

  const refreshData = () => {
    setProducts(getProducts());
    setTransactions(getTransactions().sort((a, b) => b.timestamp - a.timestamp).slice(0, 10)); // Show last 10
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProductId) return;

    try {
      const product = products.find(p => p.id === selectedProductId);
      if (!product) return;

      addTransaction(selectedProductId, quantity, product.defaultPrice);
      setMessage(`Berhasil: Terjual ${quantity}x ${product.name}`);
      setTimeout(() => setMessage(''), 3000);
      
      // Reset form
      setQuantity(1);
      refreshData();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <header className="mb-8">
        <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
          <ShoppingCart className="w-8 h-8 text-blue-600" />
          Kasir / Karyawan
        </h1>
        <p className="text-gray-500">Catat setiap penjualan di sini.</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Input Form */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h2 className="text-lg font-semibold mb-4 text-gray-700">Input Penjualan Baru</h2>
          
          {message && (
            <div className="mb-4 p-3 bg-green-50 text-green-700 rounded-md text-sm font-medium animate-pulse">
              {message}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Pilih Produk</label>
              <select 
                required
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition"
                value={selectedProductId}
                onChange={(e) => setSelectedProductId(e.target.value)}
              >
                <option value="">-- Pilih Produk --</option>
                {products.map(p => (
                  <option key={p.id} value={p.id}>
                    {p.name} (Rp {p.defaultPrice.toLocaleString()})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Jumlah (Qty)</label>
              <input 
                type="number" 
                min="1"
                required
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition"
                value={quantity}
                onChange={(e) => setQuantity(parseInt(e.target.value) || 0)}
              />
            </div>

            <button 
              type="submit"
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-lg flex items-center justify-center gap-2 transition"
            >
              <Plus className="w-5 h-5" />
              Catat Transaksi
            </button>
          </form>
        </div>

        {/* Recent History */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h2 className="text-lg font-semibold mb-4 text-gray-700 flex items-center gap-2">
            <History className="w-5 h-5" />
            Riwayat Terakhir
          </h2>
          <div className="overflow-y-auto max-h-[400px]">
            {transactions.length === 0 ? (
              <p className="text-gray-400 text-center py-8">Belum ada transaksi hari ini.</p>
            ) : (
              <ul className="space-y-3">
                {transactions.map((t) => (
                  <li key={t.id} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                    <div>
                      <p className="font-medium text-gray-800">{t.productName}</p>
                      <p className="text-xs text-gray-500">
                        {new Date(t.timestamp).toLocaleTimeString()} • {t.quantity} items
                      </p>
                    </div>
                    <div className="text-right">
                      <span className="block font-bold text-green-600">
                        + Rp {t.totalRevenue.toLocaleString()}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};