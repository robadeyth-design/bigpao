import React from 'react';
import { Wheat, ShoppingBag, Users, ShoppingCart, RefreshCw, BarChart3, Receipt, Settings } from 'lucide-react';
import { CompanyInfo } from '../types';

interface HeaderProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  companyInfo: CompanyInfo;
  stats: {
    totalSales: number;
    totalProfit: number;
    exchangesCount: number;
    customersCount: number;
  };
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  companyInfo,
  stats,
}) => {
  const navItems = [
    { id: 'dashboard', label: 'Painel Geral', icon: BarChart3 },
    { id: 'new-order', label: 'Novo Pedido', icon: ShoppingCart, highlight: true },
    { id: 'orders', label: 'Pedidos & Cupons', icon: Receipt },
    { id: 'breads', label: 'Catálogo & Margens', icon: Wheat },
    { id: 'customers', label: 'Clientes', icon: Users },
    { id: 'exchanges', label: 'Troca de Pães', icon: RefreshCw, badge: stats.exchangesCount > 0 ? stats.exchangesCount : null },
    { id: 'settings', label: 'Configurações', icon: Settings },
  ];

  return (
    <header className="bg-gradient-to-r from-amber-700 via-amber-800 to-yellow-900 text-white shadow-lg border-b border-amber-600">
      {/* Top Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          
          {/* Logo & Brand */}
          <div className="flex items-center space-x-3 cursor-pointer" onClick={() => setActiveTab('dashboard')}>
            <div className="w-12 h-12 bg-amber-500 text-amber-950 rounded-xl flex items-center justify-center font-extrabold text-2xl shadow-md border-2 border-amber-300 transform transition hover:scale-105">
              🍞
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h1 className="text-2xl font-black tracking-tight text-amber-100 font-serif">
                  BIG PÃO
                </h1>
                <span className="bg-amber-500/30 text-amber-200 text-xs px-2 py-0.5 rounded-full border border-amber-400/40 font-mono font-semibold">
                  SISTEMA DE VENDAS
                </span>
              </div>
              <p className="text-xs text-amber-200/90 font-medium">
                {companyInfo.tagline}
              </p>
            </div>
          </div>

          {/* Quick Metrics Bar */}
          <div className="flex items-center space-x-3 overflow-x-auto pb-1 md:pb-0 text-xs">
            <div className="bg-amber-950/40 backdrop-blur-sm border border-amber-600/50 rounded-lg px-3 py-1.5 flex items-center space-x-2 whitespace-nowrap">
              <ShoppingBag className="w-4 h-4 text-amber-400" />
              <div>
                <span className="text-amber-300 block text-[10px]">CLIENTES</span>
                <span className="font-bold text-amber-100">{stats.customersCount} Cadastrados</span>
              </div>
            </div>

            <div className="bg-amber-950/40 backdrop-blur-sm border border-amber-600/50 rounded-lg px-3 py-1.5 flex items-center space-x-2 whitespace-nowrap">
              <RefreshCw className="w-4 h-4 text-orange-400" />
              <div>
                <span className="text-amber-300 block text-[10px]">TROCAS</span>
                <span className="font-bold text-orange-200">{stats.exchangesCount} Registradas</span>
              </div>
            </div>

            <button
              onClick={() => setActiveTab('new-order')}
              className="bg-amber-400 hover:bg-amber-300 text-amber-950 font-bold px-4 py-2 rounded-lg shadow-md hover:shadow-lg transition-all flex items-center space-x-2 text-xs uppercase tracking-wider"
            >
              <ShoppingCart className="w-4 h-4" />
              <span>Lançar Venda</span>
            </button>
          </div>

        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="bg-amber-950/60 border-t border-amber-700/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex space-x-1 sm:space-x-2 overflow-x-auto py-2 scrollbar-none">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center space-x-2 px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                    isActive
                      ? 'bg-amber-500 text-amber-950 shadow-md font-bold'
                      : item.highlight
                      ? 'bg-amber-600/40 text-amber-100 hover:bg-amber-600/70 border border-amber-500/40'
                      : 'text-amber-200 hover:bg-amber-900/60 hover:text-white'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-amber-950' : 'text-amber-300'}`} />
                  <span>{item.label}</span>
                  {item.badge !== undefined && item.badge !== null && (
                    <span className="ml-1 px-1.5 py-0.2 bg-orange-600 text-white rounded-full text-[10px] font-bold">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>
      </div>
    </header>
  );
};
