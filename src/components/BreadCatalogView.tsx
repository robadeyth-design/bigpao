import React, { useState } from 'react';
import { BreadItem } from '../types';
import { formatCurrency, formatPercent, getUnitProfit, getProfitMarginPercent, getMarkupPercent, getUnitLabel } from '../utils/calculations';
import { Plus, Edit2, Trash2, Search, TrendingUp, AlertTriangle, CheckCircle, Tag, DollarSign, Percent } from 'lucide-react';

interface BreadCatalogViewProps {
  breads: BreadItem[];
  onAddBread: (bread: Omit<BreadItem, 'id'>) => void;
  onUpdateBread: (bread: BreadItem) => void;
  onDeleteBread: (id: string) => void;
}

export const BreadCatalogView: React.FC<BreadCatalogViewProps> = ({
  breads,
  onAddBread,
  onUpdateBread,
  onDeleteBread,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('todos');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBread, setEditingBread] = useState<BreadItem | null>(null);

  // Form State
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Pães Tradicionais');
  const [factoryCost, setFactoryCost] = useState<number | ''>('');
  const [resalePrice, setResalePrice] = useState<number | ''>('');
  const [unit, setUnit] = useState<'un' | 'kg' | 'pct' | 'cx'>('un');
  const [description, setDescription] = useState('');

  const categories = ['todos', ...Array.from(new Set(breads.map((b) => b.category)))];

  const filteredBreads = breads.filter((b) => {
    const matchesSearch = b.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      b.category.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'todos' || b.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const handleOpenAddModal = () => {
    setEditingBread(null);
    setName('');
    setCategory('Pães Tradicionais');
    setFactoryCost('');
    setResalePrice('');
    setUnit('un');
    setDescription('');
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (bread: BreadItem) => {
    setEditingBread(bread);
    setName(bread.name);
    setCategory(bread.category);
    setFactoryCost(bread.factoryCost);
    setResalePrice(bread.resalePrice);
    setUnit(bread.unit);
    setDescription(bread.description || '');
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const costNum = Number(factoryCost) || 0;
    const priceNum = Number(resalePrice) || 0;

    if (editingBread) {
      onUpdateBread({
        ...editingBread,
        name: name.trim(),
        category,
        factoryCost: costNum,
        resalePrice: priceNum,
        unit,
        description: description.trim(),
      });
    } else {
      onAddBread({
        name: name.trim(),
        category,
        factoryCost: costNum,
        resalePrice: priceNum,
        unit,
        description: description.trim(),
        active: true,
      });
    }

    setIsModalOpen(false);
  };

  // Preview Calculations inside modal
  const previewCost = Number(factoryCost) || 0;
  const previewPrice = Number(resalePrice) || 0;
  const previewProfit = getUnitProfit(previewCost, previewPrice);
  const previewMargin = getProfitMarginPercent(previewCost, previewPrice);
  const previewMarkup = getMarkupPercent(previewCost, previewPrice);

  return (
    <div className="space-y-6">
      {/* Top Banner & Header */}
      <div className="bg-white rounded-xl shadow-sm border border-amber-200/80 p-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <span className="text-2xl">🥖</span>
            <h2 className="text-xl font-bold text-gray-900">Catálogo de Pães & Margem de Lucro</h2>
          </div>
          <p className="text-sm text-gray-600 mt-1">
            Cadastre os pães com o preço pago à fábrica e o preço de revenda ao cliente. O sistema calcula a margem automaticamente!
          </p>
        </div>

        <button
          onClick={handleOpenAddModal}
          className="bg-amber-600 hover:bg-amber-700 text-white font-bold px-4 py-2.5 rounded-lg shadow transition flex items-center justify-center space-x-2 text-sm"
        >
          <Plus className="w-4 h-4" />
          <span>Cadastrar Novo Pão</span>
        </button>
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3 top-3 text-gray-400" />
          <input
            type="text"
            placeholder="Buscar pão pelo nome ou categoria..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 text-sm bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
          />
        </div>

        <div className="flex gap-2 overflow-x-auto pb-1 sm:pb-0">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition ${
                selectedCategory === cat
                  ? 'bg-amber-700 text-white shadow-sm'
                  : 'bg-white border border-gray-200 text-gray-700 hover:bg-amber-50'
              }`}
            >
              {cat === 'todos' ? 'Todas Categorias' : cat}
            </button>
          ))}
        </div>
      </div>

      {/* Bread Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-amber-500/10 text-amber-950 font-bold border-b border-amber-200 text-xs uppercase tracking-wider">
                <th className="py-3 px-4">Pão / Produto</th>
                <th className="py-3 px-4">Categoria</th>
                <th className="py-3 px-4 text-right">Preço Fábrica (Custo)</th>
                <th className="py-3 px-4 text-right">Preço Revenda (Venda)</th>
                <th className="py-3 px-4 text-right">Lucro Unitário</th>
                <th className="py-3 px-4 text-center">Margem (%)</th>
                <th className="py-3 px-4 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredBreads.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-8 text-gray-500">
                    Nenhum pão encontrado no catálogo.
                  </td>
                </tr>
              ) : (
                filteredBreads.map((bread) => {
                  const profit = getUnitProfit(bread.factoryCost, bread.resalePrice);
                  const marginPercent = getProfitMarginPercent(bread.factoryCost, bread.resalePrice);
                  const markupPercent = getMarkupPercent(bread.factoryCost, bread.resalePrice);

                  return (
                    <tr key={bread.id} className="hover:bg-amber-50/40 transition">
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-gray-900">{bread.name}</div>
                        {bread.description && (
                          <div className="text-xs text-gray-500 truncate max-w-xs">{bread.description}</div>
                        )}
                        <span className="text-[10px] text-gray-400 font-mono">
                          Unidade: {getUnitLabel(bread.unit)}
                        </span>
                      </td>

                      <td className="py-3.5 px-4">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-amber-100 text-amber-900 border border-amber-200">
                          {bread.category}
                        </span>
                      </td>

                      <td className="py-3.5 px-4 text-right font-mono text-gray-700 font-semibold">
                        {formatCurrency(bread.factoryCost)}
                      </td>

                      <td className="py-3.5 px-4 text-right font-mono font-bold text-amber-900">
                        {formatCurrency(bread.resalePrice)}
                      </td>

                      <td className="py-3.5 px-4 text-right font-mono font-bold text-emerald-700">
                        +{formatCurrency(profit)}
                      </td>

                      <td className="py-3.5 px-4 text-center">
                        <div className="inline-flex flex-col items-center">
                          <span
                            className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-bold font-mono ${
                              marginPercent >= 50
                                ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                                : marginPercent >= 30
                                ? 'bg-blue-100 text-blue-800 border border-blue-300'
                                : 'bg-amber-100 text-amber-800 border border-amber-300'
                            }`}
                          >
                            <TrendingUp className="w-3 h-3 mr-1" />
                            {formatPercent(marginPercent)}
                          </span>
                          <span className="text-[10px] text-gray-400 mt-0.5">
                            (Markup: {formatPercent(markupPercent)})
                          </span>
                        </div>
                      </td>

                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end space-x-2">
                          <button
                            onClick={() => handleOpenEditModal(bread)}
                            className="p-1.5 text-gray-600 hover:text-amber-700 hover:bg-amber-100 rounded-lg transition"
                            title="Editar pão"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => onDeleteBread(bread.id)}
                            className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
                            title="Excluir pão"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Add / Edit Bread */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-xl max-w-lg w-full border border-amber-200 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            {/* Modal Header */}
            <div className="bg-gradient-to-r from-amber-700 to-amber-900 text-white px-6 py-4 flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <span className="text-xl">🥖</span>
                <h3 className="font-bold text-lg">
                  {editingBread ? 'Editar Pão no Catálogo' : 'Cadastrar Novo Pão'}
                </h3>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-amber-200 hover:text-white font-bold text-xl leading-none"
              >
                &times;
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                  Nome do Pão / Produto *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Pão Francês 50g, Pão Sovado, Baguete..."
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:bg-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                    Categoria
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:bg-white"
                  >
                    <option value="Pães Tradicionais">Pães Tradicionais</option>
                    <option value="Pães Especiais">Pães Especiais</option>
                    <option value="Pães Doces">Pães Doces</option>
                    <option value="Lanchonetes">Lanchonetes</option>
                    <option value="Salgados & Congelados">Salgados & Congelados</option>
                    <option value="Linha Saúde">Linha Saúde</option>
                    <option value="Outros">Outros</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                    Unidade de Medida
                  </label>
                  <select
                    value={unit}
                    onChange={(e) => setUnit(e.target.value as any)}
                    className="w-full px-3 py-2 text-sm bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:bg-white"
                  >
                    <option value="un">Unidade (un)</option>
                    <option value="pct">Pacote (pct)</option>
                    <option value="kg">Quilo (kg)</option>
                    <option value="cx">Caixa (cx)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                    Preço da Fábrica (Custo R$) *
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-2.5 text-xs text-gray-500 font-bold">R$</span>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      required
                      placeholder="0,00"
                      value={factoryCost}
                      onChange={(e) => setFactoryCost(e.target.value === '' ? '' : parseFloat(e.target.value))}
                      className="w-full pl-8 pr-3 py-2 text-sm bg-gray-50 border border-gray-300 rounded-lg font-mono focus:ring-2 focus:ring-amber-500 focus:bg-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                    Preço de Revenda (Venda R$) *
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-2.5 text-xs text-amber-700 font-bold">R$</span>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      required
                      placeholder="0,00"
                      value={resalePrice}
                      onChange={(e) => setResalePrice(e.target.value === '' ? '' : parseFloat(e.target.value))}
                      className="w-full pl-8 pr-3 py-2 text-sm bg-amber-50 border border-amber-300 rounded-lg font-mono font-bold text-amber-900 focus:ring-2 focus:ring-amber-500 focus:bg-white"
                    />
                  </div>
                </div>
              </div>

              {/* Automatic Margin Calculation Preview Card */}
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-3.5 space-y-2">
                <div className="text-xs font-bold text-amber-900 uppercase tracking-wider flex items-center space-x-1">
                  <TrendingUp className="w-3.5 h-3.5 text-amber-700" />
                  <span>Cálculo Automático de Margem de Venda:</span>
                </div>

                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="bg-white p-2 rounded-lg border border-amber-200">
                    <span className="text-[10px] text-gray-500 block uppercase">Lucro Unitário</span>
                    <span className="text-sm font-bold text-emerald-700 font-mono">
                      {formatCurrency(previewProfit)}
                    </span>
                  </div>

                  <div className="bg-white p-2 rounded-lg border border-amber-200">
                    <span className="text-[10px] text-gray-500 block uppercase">Margem de Lucro</span>
                    <span className="text-sm font-bold text-amber-800 font-mono">
                      {formatPercent(previewMargin)}
                    </span>
                  </div>

                  <div className="bg-white p-2 rounded-lg border border-amber-200">
                    <span className="text-[10px] text-gray-500 block uppercase">Markup p/ Fábrica</span>
                    <span className="text-sm font-bold text-blue-700 font-mono">
                      {formatPercent(previewMarkup)}
                    </span>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                  Observações / Descrição
                </label>
                <textarea
                  rows={2}
                  placeholder="Informaçoes adicionais do pão (peso, forma de conservação, etc...)"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:bg-white"
                />
              </div>

              {/* Modal Buttons */}
              <div className="flex justify-end space-x-3 pt-2 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-sm font-semibold text-gray-600 hover:text-gray-800"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-sm font-bold bg-amber-600 hover:bg-amber-700 text-white rounded-lg shadow transition"
                >
                  {editingBread ? 'Salvar Alterações' : 'Cadastrar Pão'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
