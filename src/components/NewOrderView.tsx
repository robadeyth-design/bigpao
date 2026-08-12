import React, { useState } from 'react';
import { BreadItem, Customer, Order, OrderItem } from '../types';
import { formatCurrency, formatPercent, getUnitProfit, getProfitMarginPercent, getUnitLabel } from '../utils/calculations';
import { ShoppingCart, Plus, Minus, Trash2, CheckCircle2, DollarSign, TrendingUp, User, Search, FileText } from 'lucide-react';

interface NewOrderViewProps {
  breads: BreadItem[];
  customers: Customer[];
  onSaveOrder: (order: Order) => void;
  onOpenReceipt: (order: Order) => void;
  preselectedCustomer?: Customer | null;
}

export const NewOrderView: React.FC<NewOrderViewProps> = ({
  breads,
  customers,
  onSaveOrder,
  onOpenReceipt,
  preselectedCustomer,
}) => {
  const [selectedCustomerId, setSelectedCustomerId] = useState<string>(
    preselectedCustomer ? preselectedCustomer.id : customers[0]?.id || ''
  );
  
  const [cartItems, setCartItems] = useState<OrderItem[]>([]);
  const [orderNotes, setOrderNotes] = useState<string>('');
  const [breadSearchTerm, setBreadSearchTerm] = useState<string>('');

  const activeCustomer = customers.find((c) => c.id === selectedCustomerId) || customers[0];

  const filteredBreads = breads.filter((b) =>
    b.active &&
    (b.name.toLowerCase().includes(breadSearchTerm.toLowerCase()) ||
     b.category.toLowerCase().includes(breadSearchTerm.toLowerCase()))
  );

  // Add bread to cart
  const handleAddToCart = (bread: BreadItem) => {
    setCartItems((prev) => {
      const existingIndex = prev.findIndex((i) => i.breadId === bread.id);
      if (existingIndex >= 0) {
        const updated = [...prev];
        const currentQty = updated[existingIndex].quantity + 1;
        updated[existingIndex] = {
          ...updated[existingIndex],
          quantity: currentQty,
          subtotalCost: currentQty * bread.factoryCost,
          subtotalPrice: currentQty * bread.resalePrice,
          subtotalProfit: currentQty * (bread.resalePrice - bread.factoryCost),
        };
        return updated;
      } else {
        return [
          ...prev,
          {
            breadId: bread.id,
            breadName: bread.name,
            unit: bread.unit,
            factoryCost: bread.factoryCost,
            resalePrice: bread.resalePrice,
            quantity: 1,
            subtotalCost: bread.factoryCost,
            subtotalPrice: bread.resalePrice,
            subtotalProfit: bread.resalePrice - bread.factoryCost,
          },
        ];
      }
    });
  };

  // Update quantity
  const handleUpdateQty = (breadId: string, newQty: number) => {
    if (newQty <= 0) {
      handleRemoveItem(breadId);
      return;
    }

    setCartItems((prev) =>
      prev.map((item) => {
        if (item.breadId === breadId) {
          return {
            ...item,
            quantity: newQty,
            subtotalCost: newQty * item.factoryCost,
            subtotalPrice: newQty * item.resalePrice,
            subtotalProfit: newQty * (item.resalePrice - item.factoryCost),
          };
        }
        return item;
      })
    );
  };

  const handleRemoveItem = (breadId: string) => {
    setCartItems((prev) => prev.filter((i) => i.breadId !== breadId));
  };

  // Totals calculations
  const totalCost = cartItems.reduce((acc, item) => acc + item.subtotalCost, 0);
  const totalPrice = cartItems.reduce((acc, item) => acc + item.subtotalPrice, 0);
  const totalProfit = cartItems.reduce((acc, item) => acc + item.subtotalProfit, 0);
  const totalMarginPercent = totalPrice > 0 ? (totalProfit / totalPrice) * 100 : 0;

  // Finalize order
  const handleSubmitOrder = () => {
    if (!activeCustomer) {
      alert('Selecione um cliente para o pedido.');
      return;
    }

    if (cartItems.length === 0) {
      alert('Adicione pelo menos um pão ao pedido.');
      return;
    }

    const orderCode = `BP-${Math.floor(1000 + Math.random() * 9000)}`;

    const newOrder: Order = {
      id: `ord-${Date.now()}`,
      code: orderCode,
      customerId: activeCustomer.id,
      customerName: activeCustomer.name,
      customerEmail: activeCustomer.email || '',
      customerPhone: activeCustomer.phone || '',
      customerAddress: activeCustomer.address || '',
      items: cartItems,
      totalCost,
      totalPrice,
      totalProfit,
      profitMarginPercent: Math.round(totalMarginPercent * 10) / 10,
      notes: orderNotes,
      createdAt: new Date().toISOString(),
      status: 'concluido',
    };

    onSaveOrder(newOrder);
    onOpenReceipt(newOrder);

    // Reset cart
    setCartItems([]);
    setOrderNotes('');
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-white rounded-xl shadow-sm border border-amber-200 p-5 flex items-center justify-between">
        <div>
          <div className="flex items-center space-x-2">
            <ShoppingCart className="w-6 h-6 text-amber-700" />
            <h2 className="text-xl font-bold text-gray-900">Novo Pedido / Lançamento de Venda</h2>
          </div>
          <p className="text-sm text-gray-600 mt-1">
            Selecione o cliente, escolha os pães e quantidade. O cálculo de margem e o cupom para envio de e-mail são gerados na hora!
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Side: Select Customer & Bread Picker (7 cols) */}
        <div className="lg:col-span-7 space-y-5">
          {/* 1. Customer Selector */}
          <div className="bg-white rounded-xl shadow-xs border border-gray-200 p-5 space-y-3">
            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider flex items-center space-x-2">
              <User className="w-4 h-4 text-amber-700" />
              <span>1. Selecionar Cliente *</span>
            </label>

            {customers.length === 0 ? (
              <p className="text-sm text-red-600 font-medium">
                Nenhum cliente cadastrado. Cadastre um cliente primeiro na aba Clientes.
              </p>
            ) : (
              <select
                value={selectedCustomerId}
                onChange={(e) => setSelectedCustomerId(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-gray-50 border border-gray-300 rounded-lg font-bold text-gray-900 focus:ring-2 focus:ring-amber-500 focus:bg-white"
              >
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} {c.phone ? `(${c.phone})` : ''}
                  </option>
                ))}
              </select>
            )}

            {activeCustomer && (
              <div className="bg-amber-50/80 rounded-lg p-3 border border-amber-200/80 text-xs text-amber-950 flex flex-wrap justify-between gap-2">
                <div>
                  <strong>E-mail:</strong> {activeCustomer.email || 'Não informado'}
                </div>
                <div>
                  <strong>Endereço:</strong> {activeCustomer.address || 'Não informado'}
                </div>
              </div>
            )}
          </div>

          {/* 2. Bread Picker */}
          <div className="bg-white rounded-xl shadow-xs border border-gray-200 p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <label className="text-xs font-bold text-gray-700 uppercase tracking-wider flex items-center space-x-2">
                <span className="text-lg">🥖</span>
                <span>2. Escolher Pães do Pedido</span>
              </label>

              <div className="relative w-full sm:w-64">
                <Search className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Buscar pão..."
                  value={breadSearchTerm}
                  onChange={(e) => setBreadSearchTerm(e.target.value)}
                  className="w-full pl-8 pr-3 py-1.5 text-xs bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[420px] overflow-y-auto pr-1">
              {filteredBreads.length === 0 ? (
                <div className="col-span-full text-center py-8 text-gray-400 text-xs">
                  Nenhum pão encontrado no catálogo.
                </div>
              ) : (
                filteredBreads.map((bread) => {
                  const profit = getUnitProfit(bread.factoryCost, bread.resalePrice);
                  const margin = getProfitMarginPercent(bread.factoryCost, bread.resalePrice);
                  const itemInCart = cartItems.find((i) => i.breadId === bread.id);

                  return (
                    <div
                      key={bread.id}
                      className={`border rounded-xl p-3 flex flex-col justify-between transition ${
                        itemInCart
                          ? 'border-amber-500 bg-amber-50/50 shadow-xs'
                          : 'border-gray-200 hover:border-amber-300 bg-white'
                      }`}
                    >
                      <div>
                        <div className="flex items-start justify-between gap-1">
                          <h4 className="font-bold text-gray-900 text-sm leading-tight">{bread.name}</h4>
                          <span className="text-[10px] bg-amber-100 text-amber-900 px-2 py-0.5 rounded-md font-semibold whitespace-nowrap">
                            {bread.category}
                          </span>
                        </div>

                        <div className="flex items-center space-x-3 mt-2 text-xs">
                          <div>
                            <span className="text-[10px] text-gray-400 block uppercase">Custo Fábrica</span>
                            <span className="font-mono text-gray-600 font-semibold">{formatCurrency(bread.factoryCost)}</span>
                          </div>

                          <div className="text-right">
                            <span className="text-[10px] text-gray-400 block uppercase">Preço Revenda</span>
                            <span className="font-mono font-bold text-amber-900">{formatCurrency(bread.resalePrice)}</span>
                          </div>

                          <div className="text-right">
                            <span className="text-[10px] text-emerald-600 block uppercase">Margem</span>
                            <span className="font-mono font-bold text-emerald-700">
                              +{formatPercent(margin)}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="mt-3 pt-2 border-t border-gray-100 flex items-center justify-between">
                        <span className="text-[10px] text-gray-400">
                          Por {getUnitLabel(bread.unit)}
                        </span>

                        {itemInCart ? (
                          <div className="flex items-center space-x-1.5 bg-amber-500 text-amber-950 px-2 py-1 rounded-lg">
                            <button
                              onClick={() => handleUpdateQty(bread.id, itemInCart.quantity - 1)}
                              className="p-0.5 hover:bg-amber-600 rounded text-white"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="font-bold text-xs px-1 font-mono">{itemInCart.quantity}</span>
                            <button
                              onClick={() => handleUpdateQty(bread.id, itemInCart.quantity + 1)}
                              className="p-0.5 hover:bg-amber-600 rounded text-white"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => handleAddToCart(bread)}
                            className="bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs px-3 py-1.5 rounded-lg shadow-xs transition flex items-center space-x-1"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            <span>Adicionar</span>
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>

        {/* Right Side: Order Summary & Real-time Profit Calculation (5 cols) */}
        <div className="lg:col-span-5 space-y-5">
          <div className="bg-white rounded-xl shadow-md border border-amber-300 overflow-hidden flex flex-col justify-between h-full">
            <div>
              {/* Order Box Header */}
              <div className="bg-gradient-to-r from-amber-800 to-amber-900 text-white p-4 flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-base flex items-center space-x-2">
                    <FileText className="w-4 h-4 text-amber-300" />
                    <span>Resumo da Venda</span>
                  </h3>
                  <p className="text-xs text-amber-200">
                    Cliente: {activeCustomer ? activeCustomer.name : 'Nenhum'}
                  </p>
                </div>
                <span className="bg-amber-500 text-amber-950 font-mono font-bold text-xs px-2.5 py-1 rounded-md">
                  {cartItems.length} {cartItems.length === 1 ? 'item' : 'itens'}
                </span>
              </div>

              {/* Items List */}
              <div className="p-4 space-y-3 max-h-[300px] overflow-y-auto">
                {cartItems.length === 0 ? (
                  <div className="text-center py-12 text-gray-400 space-y-2">
                    <span className="text-3xl block">🧺</span>
                    <p className="text-xs">O pedido está vazio. Selecione os pães ao lado.</p>
                  </div>
                ) : (
                  cartItems.map((item) => (
                    <div
                      key={item.breadId}
                      className="flex items-center justify-between p-2.5 bg-gray-50 rounded-lg border border-gray-200 text-xs"
                    >
                      <div className="flex-1 pr-2">
                        <div className="font-bold text-gray-900">{item.breadName}</div>
                        <div className="text-[10px] text-gray-500 font-mono">
                          {item.quantity} x {formatCurrency(item.resalePrice)} | Custo Fábrica: {formatCurrency(item.factoryCost)}
                        </div>
                      </div>

                      <div className="flex items-center space-x-3">
                        <div className="text-right">
                          <div className="font-bold font-mono text-gray-900">{formatCurrency(item.subtotalPrice)}</div>
                          <div className="text-[10px] text-emerald-600 font-mono font-semibold">
                            +{formatCurrency(item.subtotalProfit)}
                          </div>
                        </div>

                        <button
                          onClick={() => handleRemoveItem(item.breadId)}
                          className="text-gray-400 hover:text-red-600 p-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Observation Field */}
              <div className="px-4 pb-2">
                <label className="block text-[11px] font-bold text-gray-700 uppercase tracking-wider mb-1">
                  Observações do Pedido / Entrega
                </label>
                <textarea
                  rows={2}
                  placeholder="Ex: Entregar com pão bem quentinho, deixar nota fiscal..."
                  value={orderNotes}
                  onChange={(e) => setOrderNotes(e.target.value)}
                  className="w-full px-3 py-1.5 text-xs bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500"
                />
              </div>
            </div>

            {/* Total Financial Panel */}
            <div className="bg-amber-50/80 border-t border-amber-200 p-4 space-y-3">
              <div className="space-y-1.5 text-xs">
                <div className="flex justify-between text-gray-600">
                  <span>Custo Total com a Fábrica:</span>
                  <span className="font-mono font-semibold text-gray-800">{formatCurrency(totalCost)}</span>
                </div>

                <div className="flex justify-between text-emerald-800 font-bold">
                  <span>Lucro Líquido Estimado:</span>
                  <span className="font-mono">{formatCurrency(totalProfit)}</span>
                </div>

                <div className="flex justify-between text-amber-900 font-bold border-t border-amber-200/80 pt-1">
                  <span>Margem de Lucro Média:</span>
                  <span className="font-mono">{formatPercent(totalMarginPercent)}</span>
                </div>
              </div>

              <div className="pt-2 border-t border-amber-300/80 flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-gray-500 uppercase block font-bold">Valor Total a Cobrar</span>
                  <span className="text-xl font-black text-amber-950 font-mono">{formatCurrency(totalPrice)}</span>
                </div>

                <button
                  onClick={handleSubmitOrder}
                  disabled={cartItems.length === 0}
                  className={`px-5 py-3 rounded-xl font-extrabold text-sm shadow-md transition flex items-center space-x-2 ${
                    cartItems.length === 0
                      ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                      : 'bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-700 hover:to-amber-800 text-white shadow-lg transform hover:-translate-y-0.5'
                  }`}
                >
                  <CheckCircle2 className="w-5 h-5" />
                  <span>Gerar Cupom & Finalizar</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
