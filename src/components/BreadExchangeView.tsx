import React, { useState } from 'react';
import { BreadItem, Customer, BreadExchange, ExchangeReason } from '../types';
import { formatDate, formatCurrency, getUnitLabel } from '../utils/calculations';
import { RefreshCw, Plus, Search, AlertCircle, FileText, Trash2, DollarSign, User, MessageSquare } from 'lucide-react';

interface BreadExchangeViewProps {
  exchanges: BreadExchange[];
  breads: BreadItem[];
  customers: Customer[];
  onAddExchange: (exchange: Omit<BreadExchange, 'id' | 'code' | 'createdAt'>) => void;
  onDeleteExchange: (id: string) => void;
}

export const BreadExchangeView: React.FC<BreadExchangeViewProps> = ({
  exchanges,
  breads,
  customers,
  onAddExchange,
  onDeleteExchange,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedExchangeForDetail, setSelectedExchangeForDetail] = useState<BreadExchange | null>(null);

  // Form State
  const [selectedCustomerId, setSelectedCustomerId] = useState(customers[0]?.id || '');
  const [selectedBreadId, setSelectedBreadId] = useState(breads[0]?.id || '');
  const [quantity, setQuantity] = useState<number | ''>(1);
  const [reason, setReason] = useState<ExchangeReason>('Pão amassado / danificado');
  const [customReasonNotes, setCustomReasonNotes] = useState('');
  const [actionTaken, setActionTaken] = useState<'Reposição enviada' | 'Abatimento no próximo pedido' | 'Devolução para fábrica' | 'Descarte com perda'>('Reposição enviada');

  const reasonOptions: ExchangeReason[] = [
    'Pão amassado / danificado',
    'Próximo do vencimento / Vencido',
    'Defeito de fábrica / Queimado',
    'Avaria na embalagem',
    'Reclamação do cliente (Sabor/Massa)',
    'Outros',
  ];

  const filteredExchanges = exchanges.filter(
    (ex) =>
      ex.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      ex.breadName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      ex.reason.toLowerCase().includes(searchTerm.toLowerCase()) ||
      ex.customReasonNotes.toLowerCase().includes(searchTerm.toLowerCase()) ||
      ex.code.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Calculated Stats
  const totalExchangesCount = exchanges.length;
  const totalFinancialLoss = exchanges.reduce((acc, ex) => acc + ex.lossValue, 0);

  const handleOpenAddModal = () => {
    setSelectedCustomerId(customers[0]?.id || '');
    setSelectedBreadId(breads[0]?.id || '');
    setQuantity(1);
    setReason('Pão amassado / danificado');
    setCustomReasonNotes('');
    setActionTaken('Reposição enviada');
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const customer = customers.find((c) => c.id === selectedCustomerId);
    const bread = breads.find((b) => b.id === selectedBreadId);

    if (!customer || !bread) {
      alert('Selecione um cliente e um pão para a troca.');
      return;
    }

    const qty = Number(quantity) || 1;
    const lossValue = qty * bread.factoryCost; // Prejuízo no custo de fábrica

    onAddExchange({
      customerId: customer.id,
      customerName: customer.name,
      breadId: bread.id,
      breadName: bread.name,
      quantity: qty,
      unit: bread.unit,
      factoryCost: bread.factoryCost,
      resalePrice: bread.resalePrice,
      reason,
      customReasonNotes: customReasonNotes.trim() || 'Nenhuma observação adicional fornecida.',
      actionTaken,
      lossValue,
    });

    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-white rounded-xl shadow-sm border border-amber-200 p-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <RefreshCw className="w-6 h-6 text-orange-600" />
            <h2 className="text-xl font-bold text-gray-900">Área de Troca de Pães</h2>
          </div>
          <p className="text-sm text-gray-600 mt-1">
            Registre devoluções ou trocas de pães enviadas por clientes, detalhe o motivo da troca e controle o prejuízo financeiro.
          </p>
        </div>

        <button
          onClick={handleOpenAddModal}
          className="bg-orange-600 hover:bg-orange-700 text-white font-bold px-4 py-2.5 rounded-lg shadow transition flex items-center justify-center space-x-2 text-sm"
        >
          <Plus className="w-4 h-4" />
          <span>Registrar Nova Troca</span>
        </button>
      </div>

      {/* KPI Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-xs flex items-center space-x-3">
          <div className="w-10 h-10 bg-orange-100 text-orange-700 rounded-lg flex items-center justify-center font-bold text-lg">
            🔄
          </div>
          <div>
            <span className="text-xs text-gray-500 font-medium block">Total de Ocorrências</span>
            <span className="text-xl font-black text-gray-900 font-mono">{totalExchangesCount} Registro(s)</span>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-xs flex items-center space-x-3">
          <div className="w-10 h-10 bg-red-100 text-red-700 rounded-lg flex items-center justify-center font-bold text-lg">
            💸
          </div>
          <div>
            <span className="text-xs text-gray-500 font-medium block">Prejuízo Total (Custo Fábrica)</span>
            <span className="text-xl font-black text-red-700 font-mono">{formatCurrency(totalFinancialLoss)}</span>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-xs flex items-center space-x-3">
          <div className="w-10 h-10 bg-amber-100 text-amber-800 rounded-lg flex items-center justify-center font-bold text-lg">
            📋
          </div>
          <div>
            <span className="text-xs text-gray-500 font-medium block">Motivo Mais Frequente</span>
            <span className="text-xs font-bold text-amber-900 truncate block max-w-[180px]">
              {exchanges.length > 0 ? exchanges[0].reason : 'Nenhum registro'}
            </span>
          </div>
        </div>
      </div>

      {/* Search Input */}
      <div className="relative">
        <Search className="w-4 h-4 absolute left-3 top-3 text-gray-400" />
        <input
          type="text"
          placeholder="Buscar troca por cliente, pão, código ou motivo..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-9 pr-4 py-2.5 text-sm bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
        />
      </div>

      {/* Exchanges Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-orange-500/10 text-orange-950 font-bold border-b border-orange-200 text-xs uppercase tracking-wider">
                <th className="py-3 px-4">Código / Data</th>
                <th className="py-3 px-4">Cliente</th>
                <th className="py-3 px-4">Pão Trocado</th>
                <th className="py-3 px-4 text-center">Quantidade</th>
                <th className="py-3 px-4">Motivo Principal</th>
                <th className="py-3 px-4">Observação do Motivo</th>
                <th className="py-3 px-4 text-right">Prejuízo (R$)</th>
                <th className="py-3 px-4 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredExchanges.length === 0 ? (
                <tr>
                  <td colSpan={8} className="text-center py-8 text-gray-500">
                    Nenhuma troca ou devolução de pão registrada.
                  </td>
                </tr>
              ) : (
                filteredExchanges.map((ex) => (
                  <tr key={ex.id} className="hover:bg-orange-50/30 transition">
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-orange-950 font-mono text-xs">{ex.code}</div>
                      <div className="text-[10px] text-gray-500">{formatDate(ex.createdAt)}</div>
                    </td>

                    <td className="py-3.5 px-4 font-bold text-gray-900">{ex.customerName}</td>

                    <td className="py-3.5 px-4 font-medium text-gray-800">{ex.breadName}</td>

                    <td className="py-3.5 px-4 text-center font-mono font-bold text-gray-900">
                      {ex.quantity} {getUnitLabel(ex.unit)}
                    </td>

                    <td className="py-3.5 px-4">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-orange-100 text-orange-900 border border-orange-200">
                        {ex.reason}
                      </span>
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="text-xs text-gray-600 max-w-xs truncate italic" title={ex.customReasonNotes}>
                        "{ex.customReasonNotes}"
                      </div>
                    </td>

                    <td className="py-3.5 px-4 text-right font-mono font-bold text-red-600">
                      -{formatCurrency(ex.lossValue)}
                    </td>

                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end space-x-2">
                        <button
                          onClick={() => setSelectedExchangeForDetail(ex)}
                          className="p-1.5 text-gray-600 hover:text-orange-800 hover:bg-orange-100 rounded-lg transition"
                          title="Ver Detalhes do Motivo"
                        >
                          <FileText className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => onDeleteExchange(ex.id)}
                          className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
                          title="Excluir Registro"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Register New Exchange */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-xl max-w-lg w-full border border-orange-200 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="bg-gradient-to-r from-orange-700 to-amber-900 text-white px-6 py-4 flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <RefreshCw className="w-5 h-5 text-orange-200" />
                <h3 className="font-bold text-lg">Registrar Troca de Pão</h3>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-orange-200 hover:text-white font-bold text-xl leading-none"
              >
                &times;
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs">
              <div>
                <label className="block font-bold text-gray-700 uppercase tracking-wider mb-1">
                  Cliente que Solicitou a Troca *
                </label>
                <select
                  value={selectedCustomerId}
                  onChange={(e) => setSelectedCustomerId(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 font-medium"
                >
                  {customers.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-2">
                  <label className="block font-bold text-gray-700 uppercase tracking-wider mb-1">
                    Pão a ser Trocado *
                  </label>
                  <select
                    value={selectedBreadId}
                    onChange={(e) => setSelectedBreadId(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 font-medium"
                  >
                    {breads.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.name} (Custo: {formatCurrency(b.factoryCost)})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-gray-700 uppercase tracking-wider mb-1">
                    Quantidade *
                  </label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value === '' ? '' : parseInt(e.target.value))}
                    className="w-full px-3 py-2 text-sm bg-gray-50 border border-gray-300 rounded-lg font-mono font-bold focus:ring-2 focus:ring-orange-500"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-gray-700 uppercase tracking-wider mb-1">
                  Motivo Principal da Troca *
                </label>
                <select
                  value={reason}
                  onChange={(e) => setReason(e.target.value as ExchangeReason)}
                  className="w-full px-3 py-2 text-sm bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 font-semibold text-orange-950"
                >
                  {reasonOptions.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </div>

              {/* Explicit Field for Observação do Motivo da Troca */}
              <div>
                <label className="block font-bold text-gray-700 uppercase tracking-wider mb-1 flex items-center space-x-1">
                  <MessageSquare className="w-3.5 h-3.5 text-orange-700" />
                  <span>Observação Detalhada do Motivo da Troca *</span>
                </label>
                <textarea
                  rows={3}
                  required
                  placeholder="Escreva a justificativa detalhada do cliente (Ex: Pão veio queimado no fundo, massa crua por dentro, amassou na entrega da fábrica...)"
                  value={customReasonNotes}
                  onChange={(e) => setCustomReasonNotes(e.target.value)}
                  className="w-full p-3 text-xs bg-orange-50/40 border border-orange-300 rounded-lg focus:ring-2 focus:ring-orange-500 font-medium text-gray-800"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-700 uppercase tracking-wider mb-1">
                  Ação Tomada / Solução
                </label>
                <select
                  value={actionTaken}
                  onChange={(e) => setActionTaken(e.target.value as any)}
                  className="w-full px-3 py-2 text-sm bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                >
                  <option value="Reposição enviada">Reposição enviada (Novo lote entregue)</option>
                  <option value="Abatimento no próximo pedido">Abatimento no próximo pedido</option>
                  <option value="Devolução para fábrica">Devolução enviada de volta à fábrica</option>
                  <option value="Descarte com perda">Descarte com perda total</option>
                </select>
              </div>

              <div className="flex justify-end space-x-3 pt-2 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 font-semibold text-gray-600 hover:text-gray-800"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 font-bold bg-orange-600 hover:bg-orange-700 text-white rounded-lg shadow transition"
                >
                  Registrar Troca
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Exchange Detail Modal */}
      {selectedExchangeForDetail && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-xl max-w-md w-full border border-orange-200 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="bg-orange-900 text-white px-6 py-4 flex items-center justify-between">
              <div>
                <h3 className="font-bold text-base">Ocorrência de Troca: {selectedExchangeForDetail.code}</h3>
                <p className="text-xs text-orange-200">{formatDate(selectedExchangeForDetail.createdAt)}</p>
              </div>
              <button
                onClick={() => setSelectedExchangeForDetail(null)}
                className="text-orange-200 hover:text-white font-bold text-xl"
              >
                &times;
              </button>
            </div>

            <div className="p-6 space-y-4 text-xs">
              <div className="bg-orange-50 border border-orange-200 rounded-xl p-3 space-y-1">
                <div><strong>Cliente:</strong> {selectedExchangeForDetail.customerName}</div>
                <div><strong>Pão Trocado:</strong> {selectedExchangeForDetail.breadName}</div>
                <div><strong>Quantidade:</strong> {selectedExchangeForDetail.quantity} {getUnitLabel(selectedExchangeForDetail.unit)}</div>
                <div className="text-red-700 font-bold"><strong>Prejuízo:</strong> {formatCurrency(selectedExchangeForDetail.lossValue)}</div>
              </div>

              <div>
                <strong className="block text-gray-700 uppercase tracking-wider mb-1">Motivo do Problema:</strong>
                <span className="inline-block px-3 py-1 bg-orange-100 text-orange-950 font-bold rounded-lg border border-orange-300">
                  {selectedExchangeForDetail.reason}
                </span>
              </div>

              <div className="bg-gray-50 border border-gray-200 p-3 rounded-xl space-y-1">
                <strong className="block text-gray-700 uppercase tracking-wider">Observação Registrada:</strong>
                <p className="text-gray-800 italic leading-relaxed">"{selectedExchangeForDetail.customReasonNotes}"</p>
              </div>

              <div>
                <strong className="block text-gray-700 uppercase tracking-wider mb-1">Ação Executada:</strong>
                <span className="font-bold text-emerald-800">{selectedExchangeForDetail.actionTaken}</span>
              </div>

              <div className="pt-2 border-t border-gray-100 text-right">
                <button
                  onClick={() => setSelectedExchangeForDetail(null)}
                  className="px-4 py-2 bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold rounded-lg"
                >
                  Fechar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
