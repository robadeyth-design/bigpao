import React from 'react';
import { BreadItem, Customer, Order, BreadExchange } from '../types';
import { formatCurrency, formatPercent } from '../utils/calculations';
import { DollarSign, TrendingUp, ShoppingBag, Users, RefreshCw, ShoppingCart, Plus, ArrowRight, CheckCircle } from 'lucide-react';

interface DashboardViewProps {
  orders: Order[];
  breads: BreadItem[];
  customers: Customer[];
  exchanges: BreadExchange[];
  onNavigateTab: (tab: string) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  orders,
  breads,
  customers,
  exchanges,
  onNavigateTab,
}) => {
  const completedOrders = orders.filter((o) => o.status === 'concluido');

  const totalRevenue = completedOrders.reduce((acc, o) => acc + o.totalPrice, 0);
  const totalCost = completedOrders.reduce((acc, o) => acc + o.totalCost, 0);
  const totalProfit = completedOrders.reduce((acc, o) => acc + o.totalProfit, 0);
  const avgMarginPercent = totalRevenue > 0 ? (totalProfit / totalRevenue) * 100 : 0;
  const totalExchangeLoss = exchanges.reduce((acc, ex) => acc + ex.lossValue, 0);

  // Top Selling Breads calculation
  const breadSalesMap: Record<string, { name: string; qty: number; revenue: number; profit: number }> = {};
  completedOrders.forEach((order) => {
    order.items.forEach((item) => {
      if (!breadSalesMap[item.breadId]) {
        breadSalesMap[item.breadId] = {
          name: item.breadName,
          qty: 0,
          revenue: 0,
          profit: 0,
        };
      }
      breadSalesMap[item.breadId].qty += item.quantity;
      breadSalesMap[item.breadId].revenue += item.subtotalPrice;
      breadSalesMap[item.breadId].profit += item.subtotalProfit;
    });
  });

  const topBreads = Object.values(breadSalesMap)
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 5);

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-amber-800 via-amber-900 to-yellow-950 text-white rounded-2xl p-6 shadow-md border border-amber-700/60 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center space-x-2">
            <span className="text-3xl">🥖</span>
            <h2 className="text-2xl font-black font-serif tracking-tight">
              Painel de Vendas BIG PÃO
            </h2>
          </div>
          <p className="text-sm text-amber-200 max-w-xl">
            Acompanhe o desempenho das vendas de pães, margem de lucro em tempo real, pedidos realizados e controle de trocas.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => onNavigateTab('new-order')}
            className="bg-amber-400 hover:bg-amber-300 text-amber-950 font-extrabold px-4 py-2.5 rounded-xl shadow transition flex items-center space-x-2 text-xs uppercase"
          >
            <ShoppingCart className="w-4 h-4" />
            <span>Novo Pedido</span>
          </button>

          <button
            onClick={() => onNavigateTab('exchanges')}
            className="bg-amber-900/80 hover:bg-amber-900 text-white border border-amber-600 font-bold px-4 py-2.5 rounded-xl shadow transition flex items-center space-x-2 text-xs"
          >
            <RefreshCw className="w-4 h-4 text-orange-400" />
            <span>Área de Trocas</span>
          </button>
        </div>
      </div>

      {/* KPI Financial Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Card 1: Faturamento Total */}
        <div className="bg-white rounded-xl p-5 border border-gray-200 shadow-xs flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <div>
              <span className="text-xs text-gray-500 font-bold uppercase tracking-wider block">Faturamento Total</span>
              <span className="text-2xl font-black text-amber-950 font-mono mt-1 block">
                {formatCurrency(totalRevenue)}
              </span>
            </div>
            <div className="w-10 h-10 bg-amber-100 text-amber-900 rounded-xl flex items-center justify-center font-bold">
              💰
            </div>
          </div>
          <div className="mt-3 pt-2 border-t border-gray-100 text-[11px] text-gray-500 flex justify-between">
            <span>Em {completedOrders.length} pedido(s)</span>
            <span className="text-amber-800 font-semibold">Custo: {formatCurrency(totalCost)}</span>
          </div>
        </div>

        {/* Card 2: Lucro Líquido Estimado */}
        <div className="bg-white rounded-xl p-5 border border-emerald-200 shadow-xs flex flex-col justify-between bg-gradient-to-b from-emerald-50/30 to-white">
          <div className="flex justify-between items-start">
            <div>
              <span className="text-xs text-emerald-800 font-bold uppercase tracking-wider block">Lucro Líquido Estimado</span>
              <span className="text-2xl font-black text-emerald-700 font-mono mt-1 block">
                +{formatCurrency(totalProfit)}
              </span>
            </div>
            <div className="w-10 h-10 bg-emerald-100 text-emerald-800 rounded-xl flex items-center justify-center font-bold">
              <TrendingUp className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 pt-2 border-t border-emerald-100 text-[11px] text-emerald-900 flex justify-between font-bold">
            <span>Margem de Lucro Média:</span>
            <span>{formatPercent(avgMarginPercent)}</span>
          </div>
        </div>

        {/* Card 3: Clientes & Pães Cadastrados */}
        <div className="bg-white rounded-xl p-5 border border-gray-200 shadow-xs flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <div>
              <span className="text-xs text-gray-500 font-bold uppercase tracking-wider block">Base de Clientes</span>
              <span className="text-2xl font-black text-gray-900 font-mono mt-1 block">
                {customers.length} Clientes
              </span>
            </div>
            <div className="w-10 h-10 bg-blue-100 text-blue-800 rounded-xl flex items-center justify-center font-bold">
              <Users className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 pt-2 border-t border-gray-100 text-[11px] text-gray-500 flex justify-between">
            <span>Pães no Catálogo:</span>
            <span className="font-bold text-gray-800">{breads.length} tipos</span>
          </div>
        </div>

        {/* Card 4: Trocas & Devoluções */}
        <div className="bg-white rounded-xl p-5 border border-orange-200 shadow-xs flex flex-col justify-between bg-gradient-to-b from-orange-50/30 to-white">
          <div className="flex justify-between items-start">
            <div>
              <span className="text-xs text-orange-900 font-bold uppercase tracking-wider block">Trocas & Prejuízos</span>
              <span className="text-2xl font-black text-orange-950 font-mono mt-1 block">
                {exchanges.length} Trocas
              </span>
            </div>
            <div className="w-10 h-10 bg-orange-100 text-orange-800 rounded-xl flex items-center justify-center font-bold">
              <RefreshCw className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 pt-2 border-t border-orange-100 text-[11px] text-red-700 flex justify-between font-bold">
            <span>Custo do Prejuízo:</span>
            <span>-{formatCurrency(totalExchangeLoss)}</span>
          </div>
        </div>

      </div>

      {/* Main Grid: Top Breads & Recent Orders */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Top Selling Breads Ranking (6 cols) */}
        <div className="lg:col-span-6 bg-white rounded-xl p-5 border border-gray-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-gray-900 text-base flex items-center space-x-2">
              <span className="text-lg">🥖</span>
              <span>Pães Mais Vendidos</span>
            </h3>
            <button
              onClick={() => onNavigateTab('breads')}
              className="text-xs text-amber-800 hover:text-amber-950 font-bold flex items-center space-x-1"
            >
              <span>Ver Catálogo Completo</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-3">
            {topBreads.length === 0 ? (
              <p className="text-gray-400 text-xs py-6 text-center">Nenhuma venda registrada ainda.</p>
            ) : (
              topBreads.map((item, idx) => {
                const maxRevenue = topBreads[0].revenue || 1;
                const percentage = Math.min(100, Math.round((item.revenue / maxRevenue) * 100));

                return (
                  <div key={idx} className="space-y-1 text-xs">
                    <div className="flex justify-between items-center font-semibold text-gray-800">
                      <span>{idx + 1}. {item.name} ({item.qty} un/pct)</span>
                      <span className="font-mono text-amber-900 font-bold">{formatCurrency(item.revenue)}</span>
                    </div>

                    {/* Progress Bar */}
                    <div className="w-full bg-gray-100 h-2 rounded-full overflow-hidden">
                      <div
                        className="bg-gradient-to-r from-amber-500 to-amber-700 h-full rounded-full"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Recent Orders List (6 cols) */}
        <div className="lg:col-span-6 bg-white rounded-xl p-5 border border-gray-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-gray-900 text-base flex items-center space-x-2">
              <ShoppingBag className="w-4 h-4 text-amber-700" />
              <span>Últimos Pedidos Realizados</span>
            </h3>
            <button
              onClick={() => onNavigateTab('orders')}
              className="text-xs text-amber-800 hover:text-amber-950 font-bold flex items-center space-x-1"
            >
              <span>Ver Todos</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-3 max-h-[320px] overflow-y-auto">
            {orders.length === 0 ? (
              <p className="text-gray-400 text-xs py-6 text-center">Nenhum pedido realizado.</p>
            ) : (
              orders.slice(0, 4).map((order) => (
                <div
                  key={order.id}
                  className="p-3 bg-amber-50/30 border border-gray-200 rounded-xl flex items-center justify-between text-xs hover:border-amber-300 transition"
                >
                  <div>
                    <div className="font-bold font-mono text-amber-950">{order.code} - {order.customerName}</div>
                    <div className="text-[10px] text-gray-500">
                      {order.items.length} item(s) • Lucro: +{formatCurrency(order.totalProfit)}
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="font-bold font-mono text-gray-900 text-sm">{formatCurrency(order.totalPrice)}</div>
                    <span className="text-[10px] text-emerald-700 font-bold">{order.profitMarginPercent}% margem</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

      </div>
    </div>
  );
};
