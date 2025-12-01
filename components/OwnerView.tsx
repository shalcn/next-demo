import React, { useState, useEffect } from 'react';
import { 
  Briefcase, 
  TrendingUp, 
  DollarSign, 
  Package, 
  Sparkles, 
  AlertCircle,
  Save,
  Trash2
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { getProducts, saveProduct, deleteProduct, getTransactions } from '../services/storageService';
import { getBusinessInsights } from '../services/geminiService';
import { Product, Transaction } from '../types';

export const OwnerView: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'products'>('dashboard');
  
  // Dashboard Stats
  const [totalRevenue, setTotalRevenue] = useState(0);
  const [totalProfit, setTotalProfit] = useState(0);
  
  // Product Form State
  const [editingProduct, setEditingProduct] = useState<Partial<Product>>({});
  
  // AI State
  const [aiInsight, setAiInsight] = useState<string>('');
  const [loadingAi, setLoadingAi] = useState(false);

  useEffect(() => {
    refreshData();
  }, []);

  const refreshData = () => {
    const loadedProducts = getProducts();
    const loadedTransactions = getTransactions();
    
    setProducts(loadedProducts);
    setTransactions(loadedTransactions);

    // Calculate Totals
    const rev = loadedTransactions.reduce((acc, t) => acc + t.totalRevenue, 0);
    const cost = loadedTransactions.reduce((acc, t) => acc + t.totalCost, 0);
    setTotalRevenue(rev);
    setTotalProfit(rev - cost);
  };

  const handleGenerateInsight = async () => {
    if (transactions.length === 0) {
      setAiInsight("Belum ada data transaksi untuk dianalisis.");
      return;
    }
    setLoadingAi(true);
    setAiInsight('');
    const insight = await getBusinessInsights(transactions, products);
    setAiInsight(insight || "Gagal mendapatkan insight.");
    setLoadingAi(false);
  };

  const handleSaveProduct = () => {
    if (!editingProduct.name || !editingProduct.hpp || !editingProduct.defaultPrice) return;
    
    const newProduct: Product = {
      id: editingProduct.id || Date.now().toString(),
      name: editingProduct.name,
      hpp: Number(editingProduct.hpp),
      defaultPrice: Number(editingProduct.defaultPrice)
    };
    
    saveProduct(newProduct);
    setEditingProduct({});
    refreshData();
  };

  const handleDeleteProduct = (id: string) => {
    if (confirm('Apakah anda yakin ingin menghapus produk ini?')) {
      deleteProduct(id);
      refreshData();
    }
  };

  // Prepare Chart Data (Group by Product)
  const chartData = products.map(p => {
    const productSales = transactions.filter(t => t.productId === p.id);
    const revenue = productSales.reduce((acc, t) => acc + t.totalRevenue, 0);
    const profit = productSales.reduce((acc, t) => acc + (t.totalRevenue - t.totalCost), 0);
    return {
      name: p.name,
      Revenue: revenue,
      Profit: profit
    };
  }).filter(d => d.Revenue > 0);

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <header className="mb-8 flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
            <Briefcase className="w-8 h-8 text-indigo-600" />
            Owner Dashboard
          </h1>
          <p className="text-gray-500">Kelola HPP & Pantau Net Profit.</p>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={() => setActiveTab('dashboard')}
            className={`px-4 py-2 rounded-lg font-medium transition ${activeTab === 'dashboard' ? 'bg-indigo-600 text-white' : 'bg-white text-gray-600 hover:bg-gray-50'}`}
          >
            Laporan & Insight
          </button>
          <button 
            onClick={() => setActiveTab('products')}
            className={`px-4 py-2 rounded-lg font-medium transition ${activeTab === 'products' ? 'bg-indigo-600 text-white' : 'bg-white text-gray-600 hover:bg-gray-50'}`}
          >
            Kelola Produk & HPP
          </button>
        </div>
      </header>

      {activeTab === 'dashboard' ? (
        <div className="space-y-6">
          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2 bg-green-100 rounded-lg text-green-600">
                  <TrendingUp className="w-6 h-6" />
                </div>
                <h3 className="text-gray-500 font-medium">Total Revenue</h3>
              </div>
              <p className="text-3xl font-bold text-gray-800">Rp {totalRevenue.toLocaleString()}</p>
            </div>
            
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2 bg-indigo-100 rounded-lg text-indigo-600">
                  <DollarSign className="w-6 h-6" />
                </div>
                <h3 className="text-gray-500 font-medium">Net Profit</h3>
              </div>
              <p className="text-3xl font-bold text-indigo-600">Rp {totalProfit.toLocaleString()}</p>
              <p className="text-xs text-gray-400 mt-1">Revenue - Total HPP</p>
            </div>

            <div className="bg-gradient-to-br from-indigo-600 to-purple-700 p-6 rounded-xl shadow-md text-white">
              <div className="flex items-center gap-2 mb-3">
                <Sparkles className="w-5 h-5 text-yellow-300" />
                <h3 className="font-semibold">AI Assistant</h3>
              </div>
              {aiInsight ? (
                 <div className="text-sm opacity-90 leading-relaxed bg-white/10 p-3 rounded-lg max-h-32 overflow-y-auto" dangerouslySetInnerHTML={{ __html: aiInsight }} />
              ) : (
                <p className="text-sm opacity-80 mb-4">
                  Analisis data penjualanmu dengan Gemini AI untuk strategi profit yang lebih baik.
                </p>
              )}
              {!aiInsight && (
                <button 
                  onClick={handleGenerateInsight}
                  disabled={loadingAi}
                  className="w-full mt-2 py-2 bg-white text-indigo-700 font-bold rounded-lg text-sm hover:bg-indigo-50 transition disabled:opacity-50"
                >
                  {loadingAi ? 'Menganalisis...' : 'Analisis Profit Sekarang'}
                </button>
              )}
            </div>
          </div>

          {/* Chart */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <h3 className="text-lg font-bold text-gray-700 mb-6">Performa Profit per Produk</h3>
            <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="name" tick={{fontSize: 12}} />
                  <YAxis tickFormatter={(val) => `Rp${val/1000}k`} />
                  <Tooltip formatter={(value: number) => `Rp ${value.toLocaleString()}`} />
                  <Legend />
                  <Bar dataKey="Revenue" fill="#94a3b8" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Profit" fill="#4f46e5" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Add/Edit Product Form */}
          <div className="md:col-span-1 bg-white p-6 rounded-xl shadow-sm border border-gray-100 h-fit sticky top-6">
            <h2 className="text-lg font-bold text-gray-800 mb-4">
              {editingProduct.id ? 'Edit Produk' : 'Tambah Produk Baru'}
            </h2>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-600">Nama Produk</label>
                <input 
                  type="text" 
                  className="w-full p-2 border rounded-md focus:ring-2 focus:ring-indigo-500 outline-none"
                  value={editingProduct.name || ''}
                  onChange={e => setEditingProduct({...editingProduct, name: e.target.value})}
                  placeholder="Contoh: Kopi Susu"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-sm font-medium text-gray-600">HPP (Modal)</label>
                  <input 
                    type="number" 
                    className="w-full p-2 border rounded-md focus:ring-2 focus:ring-indigo-500 outline-none"
                    value={editingProduct.hpp || ''}
                    onChange={e => setEditingProduct({...editingProduct, hpp: Number(e.target.value)})}
                    placeholder="0"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600">Harga Jual</label>
                  <input 
                    type="number" 
                    className="w-full p-2 border rounded-md focus:ring-2 focus:ring-indigo-500 outline-none"
                    value={editingProduct.defaultPrice || ''}
                    onChange={e => setEditingProduct({...editingProduct, defaultPrice: Number(e.target.value)})}
                    placeholder="0"
                  />
                </div>
              </div>
              <button 
                onClick={handleSaveProduct}
                className="w-full bg-indigo-600 text-white py-2 rounded-lg font-medium hover:bg-indigo-700 flex items-center justify-center gap-2"
              >
                <Save className="w-4 h-4" />
                Simpan Produk
              </button>
              {editingProduct.id && (
                <button 
                  onClick={() => setEditingProduct({})}
                  className="w-full border border-gray-300 text-gray-600 py-2 rounded-lg font-medium hover:bg-gray-50"
                >
                  Batal
                </button>
              )}
            </div>
          </div>

          {/* Product List */}
          <div className="md:col-span-2 bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
              <Package className="w-5 h-5" />
              Daftar Produk & HPP
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-gray-200 text-gray-500 text-sm">
                    <th className="py-3 px-2">Nama Produk</th>
                    <th className="py-3 px-2">HPP (Modal)</th>
                    <th className="py-3 px-2">Harga Jual</th>
                    <th className="py-3 px-2">Margin</th>
                    <th className="py-3 px-2 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map(p => (
                    <tr key={p.id} className="border-b border-gray-100 hover:bg-gray-50 group">
                      <td className="py-3 px-2 font-medium text-gray-800">{p.name}</td>
                      <td className="py-3 px-2 text-red-500">Rp {p.hpp.toLocaleString()}</td>
                      <td className="py-3 px-2 text-green-600">Rp {p.defaultPrice.toLocaleString()}</td>
                      <td className="py-3 px-2 text-indigo-600 font-semibold">
                        Rp {(p.defaultPrice - p.hpp).toLocaleString()}
                      </td>
                      <td className="py-3 px-2 text-right">
                        <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition">
                          <button 
                            onClick={() => setEditingProduct(p)}
                            className="text-blue-500 hover:bg-blue-50 p-1 rounded"
                          >
                            Edit
                          </button>
                          <button 
                            onClick={() => handleDeleteProduct(p.id)}
                            className="text-red-500 hover:bg-red-50 p-1 rounded"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {products.length === 0 && (
                <div className="text-center py-10 text-gray-400 flex flex-col items-center">
                  <AlertCircle className="w-8 h-8 mb-2 opacity-50" />
                  Belum ada produk. Tambahkan di form sebelah kiri.
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};