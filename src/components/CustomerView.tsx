import React, { useState } from 'react';
import { Customer, Order } from '../types';
import { formatDate, formatCurrency } from '../utils/calculations';
import { Users, Plus, Search, Edit2, Trash2, Mail, Phone, MapPin, ShoppingBag, Calendar } from 'lucide-react';

interface CustomerViewProps {
  customers: Customer[];
  orders: Order[];
  onAddCustomer: (customer: Omit<Customer, 'id' | 'registeredAt'>) => void;
  onUpdateCustomer: (customer: Customer) => void;
  onDeleteCustomer: (id: string) => void;
  onSelectCustomerForOrder?: (customer: Customer) => void;
}

export const CustomerView: React.FC<CustomerViewProps> = ({
  customers,
  orders,
  onAddCustomer,
  onUpdateCustomer,
  onDeleteCustomer,
  onSelectCustomerForOrder,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
  const [viewingHistoryCustomer, setViewingHistoryCustomer] = useState<Customer | null>(null);

  // Form State
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [notes, setNotes] = useState('');

  const filteredCustomers = customers.filter(
    (c) =>
      c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.phone.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleOpenAdd = () => {
    setEditingCustomer(null);
    setName('');
    setPhone('');
    setEmail('');
    setAddress('');
    setCity('São Paulo');
    setNotes('');
    setIsModalOpen(true);
  };

  const handleOpenEdit = (customer: Customer) => {
    setEditingCustomer(customer);
    setName(customer.name);
    setPhone(customer.phone);
    setEmail(customer.email);
    setAddress(customer.address);
    setCity(customer.city || '');
    setNotes(customer.notes || '');
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    if (editingCustomer) {
      onUpdateCustomer({
        ...editingCustomer,
        name: name.trim(),
        phone: phone.trim(),
        email: email.trim(),
        address: address.trim(),
        city: city.trim(),
        notes: notes.trim(),
      });
    } else {
      onAddCustomer({
        name: name.trim(),
        phone: phone.trim(),
        email: email.trim(),
        address: address.trim(),
        city: city.trim(),
        notes: notes.trim(),
      });
    }

    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="bg-white rounded-xl shadow-sm border border-amber-200 p-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <Users className="w-6 h-6 text-amber-700" />
            <h2 className="text-xl font-bold text-gray-900">Cadastro de Clientes</h2>
          </div>
          <p className="text-sm text-gray-600 mt-1">
            Gerencie sua carteira de clientes, padarias, lanchonetes e pontos de revenda.
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="bg-amber-600 hover:bg-amber-700 text-white font-bold px-4 py-2.5 rounded-lg shadow transition flex items-center justify-center space-x-2 text-sm"
        >
          <Plus className="w-4 h-4" />
          <span>Cadastrar Novo Cliente</span>
        </button>
      </div>

      {/* Search Input */}
      <div className="relative">
        <Search className="w-4 h-4 absolute left-3 top-3 text-gray-400" />
        <input
          type="text"
          placeholder="Buscar por nome do cliente, e-mail ou telefone..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-9 pr-4 py-2.5 text-sm bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
        />
      </div>

      {/* Customer Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredCustomers.length === 0 ? (
          <div className="col-span-full bg-white p-8 text-center rounded-xl border border-gray-200 text-gray-500">
            Nenhum cliente cadastrado com este nome.
          </div>
        ) : (
          filteredCustomers.map((customer) => {
            const customerOrders = orders.filter((o) => o.customerId === customer.id);
            const totalSpent = customerOrders.reduce((acc, o) => acc + o.totalPrice, 0);

            return (
              <div
                key={customer.id}
                className="bg-white rounded-xl border border-gray-200 shadow-xs hover:border-amber-300 transition p-5 space-y-3 relative group flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-bold text-gray-900 text-base">{customer.name}</h3>
                      <span className="text-[11px] text-gray-400 font-mono">
                        Cadastrado em {formatDate(customer.registeredAt)}
                      </span>
                    </div>

                    <div className="flex items-center space-x-1">
                      <button
                        onClick={() => handleOpenEdit(customer)}
                        className="p-1.5 text-gray-500 hover:text-amber-700 hover:bg-amber-50 rounded-lg transition"
                        title="Editar cliente"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => onDeleteCustomer(customer.id)}
                        className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
                        title="Excluir cliente"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="space-y-1.5 mt-3 text-xs text-gray-600">
                    {customer.phone && (
                      <div className="flex items-center space-x-2">
                        <Phone className="w-3.5 h-3.5 text-amber-700" />
                        <span className="font-mono">{customer.phone}</span>
                      </div>
                    )}

                    {customer.email && (
                      <div className="flex items-center space-x-2">
                        <Mail className="w-3.5 h-3.5 text-amber-700" />
                        <span className="truncate">{customer.email}</span>
                      </div>
                    )}

                    {customer.address && (
                      <div className="flex items-start space-x-2">
                        <MapPin className="w-3.5 h-3.5 text-amber-700 mt-0.5 shrink-0" />
                        <span>
                          {customer.address} {customer.city ? `- ${customer.city}` : ''}
                        </span>
                      </div>
                    )}

                    {customer.notes && (
                      <div className="bg-amber-50/60 p-2 rounded-lg text-amber-900 border border-amber-200/60 text-[11px] mt-2">
                        <strong>Obs:</strong> {customer.notes}
                      </div>
                    )}
                  </div>
                </div>

                {/* Footer Stats & Actions */}
                <div className="pt-3 border-t border-gray-100 flex items-center justify-between text-xs">
                  <div className="flex items-center space-x-3">
                    <span className="text-gray-500">
                      <strong>{customerOrders.length}</strong> pedidos
                    </span>
                    <span className="text-emerald-700 font-bold font-mono">
                      Total: {formatCurrency(totalSpent)}
                    </span>
                  </div>

                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => setViewingHistoryCustomer(customer)}
                      className="px-2.5 py-1 text-[11px] bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold rounded-md transition flex items-center space-x-1"
                    >
                      <ShoppingBag className="w-3 h-3" />
                      <span>Histórico</span>
                    </button>

                    {onSelectCustomerForOrder && (
                      <button
                        onClick={() => onSelectCustomerForOrder(customer)}
                        className="px-2.5 py-1 text-[11px] bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-md transition"
                      >
                        + Novo Pedido
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Modal Add / Edit Customer */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-xl max-w-md w-full border border-amber-200 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="bg-amber-800 text-white px-6 py-4 flex items-center justify-between">
              <h3 className="font-bold text-lg">
                {editingCustomer ? 'Editar Cliente' : 'Cadastrar Novo Cliente'}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-amber-200 hover:text-white font-bold text-xl"
              >
                &times;
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                  Nome do Cliente / Empresa *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Padaria Doce Sabor, João Silva..."
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:bg-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                    Telefone / WhatsApp
                  </label>
                  <input
                    type="text"
                    placeholder="(11) 99999-8888"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                    E-mail (para envio de cupom)
                  </label>
                  <input
                    type="email"
                    placeholder="cliente@email.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                  Endereço de Entrega
                </label>
                <input
                  type="text"
                  placeholder="Rua, número, bairro..."
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                  Cidade / Estado
                </label>
                <input
                  type="text"
                  placeholder="São Paulo, SP"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                  Observações Internas (Horário de entrega, etc.)
                </label>
                <textarea
                  rows={2}
                  placeholder="Ex: Entregar antes das 07h..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:bg-white"
                />
              </div>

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
                  {editingCustomer ? 'Salvar Alterações' : 'Cadastrar Cliente'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Customer History */}
      {viewingHistoryCustomer && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-xl max-w-2xl w-full border border-amber-200 overflow-hidden animate-in fade-in zoom-in-95 duration-150 max-h-[85vh] flex flex-col">
            <div className="bg-amber-900 text-white px-6 py-4 flex items-center justify-between shrink-0">
              <div>
                <h3 className="font-bold text-lg">{viewingHistoryCustomer.name}</h3>
                <p className="text-xs text-amber-200">Histórico de Pedidos Realizados</p>
              </div>
              <button
                onClick={() => setViewingHistoryCustomer(null)}
                className="text-amber-200 hover:text-white font-bold text-xl"
              >
                &times;
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-4">
              {orders.filter((o) => o.customerId === viewingHistoryCustomer.id).length === 0 ? (
                <p className="text-center text-gray-500 py-6">Este cliente ainda não realizou nenhum pedido.</p>
              ) : (
                orders
                  .filter((o) => o.customerId === viewingHistoryCustomer.id)
                  .map((order) => (
                    <div
                      key={order.id}
                      className="border border-gray-200 rounded-xl p-4 bg-amber-50/20 space-y-2"
                    >
                      <div className="flex items-center justify-between border-b border-gray-100 pb-2">
                        <span className="font-bold font-mono text-amber-900">{order.code}</span>
                        <span className="text-xs text-gray-500">{formatDate(order.createdAt)}</span>
                      </div>

                      <div className="space-y-1">
                        {order.items.map((item, idx) => (
                          <div key={idx} className="flex justify-between text-xs text-gray-700">
                            <span>
                              {item.quantity}x {item.breadName}
                            </span>
                            <span className="font-mono font-semibold">{formatCurrency(item.subtotalPrice)}</span>
                          </div>
                        ))}
                      </div>

                      <div className="pt-2 border-t border-gray-100 flex justify-between items-center text-xs">
                        <span className="text-gray-500">
                          Lucro Estimado: <strong className="text-emerald-700">{formatCurrency(order.totalProfit)}</strong>
                        </span>
                        <span className="font-bold text-sm text-gray-900 font-mono">
                          Total: {formatCurrency(order.totalPrice)}
                        </span>
                      </div>
                    </div>
                  ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
