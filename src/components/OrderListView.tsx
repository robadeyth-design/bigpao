import React, { useState } from 'react';
import { Order, CompanyInfo } from '../types';
import { formatDate, formatCurrency, formatPercent } from '../utils/calculations';
import { ReceiptModal } from './ReceiptModal';
import { Search, Receipt, Calendar, User, TrendingUp, Mail, FileText, Ban } from 'lucide-react';

interface OrderListViewProps {
  orders: Order[];
  companyInfo: CompanyInfo;
  onCancelOrder: (id: string) => void;
}

export const OrderListView: React.FC<OrderListViewProps> = ({
  orders,
  companyInfo,
  onCancelOrder,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedOrderForReceipt, setSelectedOrderForReceipt] = useState<Order | null>(null);

  const filteredOrders = orders.filter(
    (o) =>
      o.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      o.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (o.customerEmail && o.customerEmail.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-xl shadow-sm border border-amber-200 p-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <Receipt className="w-6 h-6 text-amber-700" />
            <h2 className="text-xl font-bold text-gray-900">Histórico de Pedidos & Cupons</h2>
          </div>
          <p className="text-sm text-gray-600 mt-1">
            Consulte todas as vendas realizadas, acesse os cupons gerados e envie por e-mail ou WhatsApp a qualquer momento.
          </p>
        </div>
      </div>

      {/* Search Input */}
      <div className="relative">
        <Search className="w-4 h-4 absolute left-3 top-3 text-gray-400" />
        <input
          type="text"
          placeholder="Buscar por código do pedido (Ex: BP-1001), nome do cliente ou e-mail..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-9 pr-4 py-2.5 text-sm bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
        />
      </div>

      {/* Orders Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-amber-500/10 text-amber-950 font-bold border-b border-amber-200 text-xs uppercase tracking-wider">
                <th className="py-3 px-4">Código / Data</th>
                <th className="py-3 px-4">Cliente</th>
                <th className="py-3 px-4">Itens</th>
                <th className="py-3 px-4 text-right">Valor Total (R$)</th>
                <th className="py-3 px-4 text-right">Lucro (R$)</th>
                <th className="py-3 px-4 text-center">Margem (%)</th>
                <th className="py-3 px-4 text-center">Status</th>
                <th className="py-3 px-4 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={8} className="text-center py-8 text-gray-500">
                    Nenhum pedido encontrado.
                  </td>
                </tr>
              ) : (
                filteredOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-amber-50/30 transition">
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-amber-950 font-mono text-sm">{order.code}</div>
                      <div className="text-[11px] text-gray-500">{formatDate(order.createdAt)}</div>
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="font-bold text-gray-900">{order.customerName}</div>
                      {order.customerEmail && (
                        <div className="text-xs text-gray-500 flex items-center space-x-1">
                          <Mail className="w-3 h-3 text-amber-700" />
                          <span>{order.customerEmail}</span>
                        </div>
                      )}
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="text-xs text-gray-700 max-w-xs space-y-0.5">
                        {order.items.slice(0, 2).map((item, idx) => (
                          <div key={idx} className="truncate">
                            • {item.quantity}x {item.breadName}
                          </div>
                        ))}
                        {order.items.length > 2 && (
                          <div className="text-[10px] text-amber-800 font-bold">
                            + {order.items.length - 2} outros itens
                          </div>
                        )}
                      </div>
                    </td>

                    <td className="py-3.5 px-4 text-right font-mono font-bold text-gray-900 text-sm">
                      {formatCurrency(order.totalPrice)}
                    </td>

                    <td className="py-3.5 px-4 text-right font-mono font-bold text-emerald-700">
                      +{formatCurrency(order.totalProfit)}
                    </td>

                    <td className="py-3.5 px-4 text-center font-mono font-bold text-amber-900">
                      {formatPercent(order.profitMarginPercent)}
                    </td>

                    <td className="py-3.5 px-4 text-center">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold ${
                          order.status === 'concluido'
                            ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                            : 'bg-red-100 text-red-800 border border-red-200'
                        }`}
                      >
                        {order.status === 'concluido' ? 'Concluído' : 'Cancelado'}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end space-x-2">
                        <button
                          onClick={() => setSelectedOrderForReceipt(order)}
                          className="bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs px-3 py-1.5 rounded-lg shadow-xs transition flex items-center space-x-1"
                          title="Ver Cupom / Enviar por E-mail"
                        >
                          <Receipt className="w-3.5 h-3.5" />
                          <span>Cupom</span>
                        </button>

                        {order.status === 'concluido' && (
                          <button
                            onClick={() => onCancelOrder(order.id)}
                            className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
                            title="Cancelar pedido"
                          >
                            <Ban className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Receipt Modal */}
      {selectedOrderForReceipt && (
        <ReceiptModal
          order={selectedOrderForReceipt}
          companyInfo={companyInfo}
          onClose={() => setSelectedOrderForReceipt(null)}
        />
      )}
    </div>
  );
};
