import React, { useState } from 'react';
import { ViewState } from './types';
import { EmployeeView } from './components/EmployeeView';
import { OwnerView } from './components/OwnerView';
import { Users, Briefcase, ArrowLeft, LogOut } from 'lucide-react';
import { clearAllData } from './services/storageService';

export default function App() {
  const [view, setView] = useState<ViewState>(ViewState.LANDING);

  const LandingPage = () => (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 p-4">
      <div className="text-center mb-10">
        <h1 className="text-5xl font-extrabold text-gray-900 mb-2 tracking-tight">Next.</h1>
        <p className="text-gray-500 text-lg">Profit Tracking & Business Intelligence</p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full max-w-2xl">
        <button 
          onClick={() => setView(ViewState.EMPLOYEE)}
          className="group relative bg-white p-8 rounded-2xl shadow-sm hover:shadow-xl border border-gray-200 hover:border-blue-500 transition-all duration-300 text-left"
        >
          <div className="bg-blue-100 w-12 h-12 rounded-lg flex items-center justify-center mb-4 group-hover:bg-blue-600 transition-colors">
            <Users className="w-6 h-6 text-blue-600 group-hover:text-white" />
          </div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Employee</h2>
          <p className="text-gray-500">Catat transaksi penjualan harian dengan cepat dan mudah.</p>
        </button>

        <button 
          onClick={() => setView(ViewState.OWNER)}
          className="group relative bg-white p-8 rounded-2xl shadow-sm hover:shadow-xl border border-gray-200 hover:border-indigo-500 transition-all duration-300 text-left"
        >
          <div className="bg-indigo-100 w-12 h-12 rounded-lg flex items-center justify-center mb-4 group-hover:bg-indigo-600 transition-colors">
            <Briefcase className="w-6 h-6 text-indigo-600 group-hover:text-white" />
          </div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Owner</h2>
          <p className="text-gray-500">Atur HPP, pantau Net Profit, dan dapatkan insight AI.</p>
        </button>
      </div>

      <div className="mt-12">
        <button 
          onClick={() => {
            if(confirm('Hapus semua data (Reset Aplikasi)?')) clearAllData();
          }}
          className="text-xs text-gray-400 hover:text-red-500 underline"
        >
          Reset Semua Data (Demo Only)
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-gray-900">
      {view !== ViewState.LANDING && (
        <nav className="bg-white border-b border-gray-200 sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between h-16">
              <div className="flex items-center">
                <button 
                  onClick={() => setView(ViewState.LANDING)}
                  className="mr-4 p-2 rounded-full hover:bg-gray-100 text-gray-500"
                >
                  <ArrowLeft className="w-5 h-5" />
                </button>
                <span className="font-bold text-xl tracking-tight">Next.</span>
                <span className="ml-2 px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-600 border border-gray-200">
                  {view === ViewState.EMPLOYEE ? 'Karyawan Mode' : 'Owner Mode'}
                </span>
              </div>
              <div className="flex items-center">
                <button 
                  onClick={() => setView(ViewState.LANDING)}
                  className="text-sm font-medium text-gray-500 hover:text-red-600 flex items-center gap-1"
                >
                  <LogOut className="w-4 h-4" /> Keluar
                </button>
              </div>
            </div>
          </div>
        </nav>
      )}

      <main>
        {view === ViewState.LANDING && <LandingPage />}
        {view === ViewState.EMPLOYEE && <EmployeeView />}
        {view === ViewState.OWNER && <OwnerView />}
      </main>
    </div>
  );
}