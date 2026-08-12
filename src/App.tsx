import React, { useState, useEffect } from 'react';
import { BreadItem, Customer, Order, BreadExchange, CompanyInfo } from './types';
import { initialCompanyInfo, initialBreads, initialCustomers, initialOrders, initialExchanges } from './data/initialData';
import { Header } from './components/Header';
import { DashboardView } from './components/DashboardView';
import { BreadCatalogView } from './components/BreadCatalogView';
import { CustomerView } from './components/CustomerView';
import { NewOrderView } from './components/NewOrderView';
import { OrderListView } from './components/OrderListView';
import { BreadExchangeView } from './components/BreadExchangeView';
import { SettingsView } from './components/SettingsView';
import { ReceiptModal } from './components/ReceiptModal';

export default function App() {
  const [activeTab, setActiveTab] = useState<string>('dashboard');

  // LocalStorage helper initialization
  const [companyInfo, setCompanyInfo] = useState<CompanyInfo>(() => {
    const saved = localStorage.getItem('bigpao_company');
    return saved ? JSON.parse(saved) : initialCompanyInfo;
  });

  const [breads, setBreads] = useState<BreadItem[]>(() => {
    const saved = localStorage.getItem('bigpao_breads');
    return saved ? JSON.parse(saved) : initialBreads;
  });

  const [customers, setCustomers] = useState<Customer[]>(() => {
    const saved = localStorage.getItem('bigpao_customers');
    return saved ? JSON.parse(saved) : initialCustomers;
  });

  const [orders, setOrders] = useState<Order[]>(() => {
    const saved = localStorage.getItem('bigpao_orders');
    return saved ? JSON.parse(saved) : initialOrders;
  });

  const [exchanges, setExchanges] = useState<BreadExchange[]>(() => {
    const saved = localStorage.getItem('bigpao_exchanges');
    return saved ? JSON.parse(saved) : initialExchanges;
  });

  // Receipt Modal state when user creates or views a coupon
  const [activeReceiptOrder, setActiveReceiptOrder] = useState<Order | null>(null);
  const [preselectedCustomer, setPreselectedCustomer] = useState<Customer | null>(null);

  // Sync to LocalStorage
  useEffect(() => {
    localStorage.setItem('bigpao_company', JSON.stringify(companyInfo));
  }, [companyInfo]);

  useEffect(() => {
    localStorage.setItem('bigpao_breads', JSON.stringify(breads));
  }, [breads]);

  useEffect(() => {
    localStorage.setItem('bigpao_customers', JSON.stringify(customers));
  }, [customers]);

  useEffect(() => {
    localStorage.setItem('bigpao_orders', JSON.stringify(orders));
  }, [orders]);

  useEffect(() => {
    localStorage.setItem('bigpao_exchanges', JSON.stringify(exchanges));
  }, [exchanges]);

  // Breads CRUD
  const handleAddBread = (newBread: Omit<BreadItem, 'id'>) => {
    const bread: BreadItem = {
      ...newBread,
      id: `b-${Date.now()}`,
    };
    setBreads((prev) => [bread, ...prev]);
  };

  const handleUpdateBread = (updatedBread: BreadItem) => {
    setBreads((prev) => prev.map((b) => (b.id === updatedBread.id ? updatedBread : b)));
  };

  const handleDeleteBread = (id: string) => {
    if (confirm('Tem certeza que deseja remover este pão do catálogo?')) {
      setBreads((prev) => prev.filter((b) => b.id !== id));
    }
  };

  // Customers CRUD
  const handleAddCustomer = (newCustomer: Omit<Customer, 'id' | 'registeredAt'>) => {
    const customer: Customer = {
      ...newCustomer,
      id: `c-${Date.now()}`,
      registeredAt: new Date().toISOString(),
    };
    setCustomers((prev) => [customer, ...prev]);
  };

  const handleUpdateCustomer = (updatedCustomer: Customer) => {
    setCustomers((prev) => prev.map((c) => (c.id === updatedCustomer.id ? updatedCustomer : c)));
  };

  const handleDeleteCustomer = (id: string) => {
    if (confirm('Tem certeza que deseja excluir este cliente?')) {
      setCustomers((prev) => prev.filter((c) => c.id !== id));
    }
  };

  // Orders Actions
  const handleSaveOrder = (newOrder: Order) => {
    setOrders((prev) => [newOrder, ...prev]);
  };

  const handleCancelOrder = (orderId: string) => {
    if (confirm('Tem certeza que deseja cancelar este pedido?')) {
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status: 'cancelado' } : o))
      );
    }
  };

  // Bread Exchanges CRUD
  const handleAddExchange = (newExchange: Omit<BreadExchange, 'id' | 'code' | 'createdAt'>) => {
    const exchange: BreadExchange = {
      ...newExchange,
      id: `ex-${Date.now()}`,
      code: `TR-${Math.floor(2000 + Math.random() * 8000)}`,
      createdAt: new Date().toISOString(),
    };
    setExchanges((prev) => [exchange, ...prev]);
  };

  const handleDeleteExchange = (id: string) => {
    if (confirm('Deseja excluir este registro de troca de pão?')) {
      setExchanges((prev) => prev.filter((ex) => ex.id !== id));
    }
  };

  // Backup & Reset
  const handleResetData = () => {
    setCompanyInfo(initialCompanyInfo);
    setBreads(initialBreads);
    setCustomers(initialCustomers);
    setOrders(initialOrders);
    setExchanges(initialExchanges);
    localStorage.clear();
  };

  const handleExportData = () => {
    const backupData = {
      companyInfo,
      breads,
      customers,
      orders,
      exchanges,
      exportedAt: new Date().toISOString(),
    };
    const jsonStr = JSON.stringify(backupData, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `backup_big_pao_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
  };

  // Quick action from customer view to open order tab
  const handleSelectCustomerForOrder = (customer: Customer) => {
    setPreselectedCustomer(customer);
    setActiveTab('new-order');
  };

  const totalSales = orders.filter((o) => o.status === 'concluido').reduce((acc, o) => acc + o.totalPrice, 0);
  const totalProfit = orders.filter((o) => o.status === 'concluido').reduce((acc, o) => acc + o.totalProfit, 0);

  return (
    <div className="min-h-screen bg-stone-100/80 text-gray-900 flex flex-col font-sans antialiased selection:bg-amber-500 selection:text-white">
      {/* Header Bar */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        companyInfo={companyInfo}
        stats={{
          totalSales,
          totalProfit,
          exchangesCount: exchanges.length,
          customersCount: customers.length,
        }}
      />

      {/* Main Content Body */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {activeTab === 'dashboard' && (
          <DashboardView
            orders={orders}
            breads={breads}
            customers={customers}
            exchanges={exchanges}
            onNavigateTab={setActiveTab}
          />
        )}

        {activeTab === 'breads' && (
          <BreadCatalogView
            breads={breads}
            onAddBread={handleAddBread}
            onUpdateBread={handleUpdateBread}
            onDeleteBread={handleDeleteBread}
          />
        )}

        {activeTab === 'customers' && (
          <CustomerView
            customers={customers}
            orders={orders}
            onAddCustomer={handleAddCustomer}
            onUpdateCustomer={handleUpdateCustomer}
            onDeleteCustomer={handleDeleteCustomer}
            onSelectCustomerForOrder={handleSelectCustomerForOrder}
          />
        )}

        {activeTab === 'new-order' && (
          <NewOrderView
            breads={breads}
            customers={customers}
            onSaveOrder={handleSaveOrder}
            onOpenReceipt={(order) => setActiveReceiptOrder(order)}
            preselectedCustomer={preselectedCustomer}
          />
        )}

        {activeTab === 'orders' && (
          <OrderListView
            orders={orders}
            companyInfo={companyInfo}
            onCancelOrder={handleCancelOrder}
          />
        )}

        {activeTab === 'exchanges' && (
          <BreadExchangeView
            exchanges={exchanges}
            breads={breads}
            customers={customers}
            onAddExchange={handleAddExchange}
            onDeleteExchange={handleDeleteExchange}
          />
        )}

        {activeTab === 'settings' && (
          <SettingsView
            companyInfo={companyInfo}
            onSaveCompanyInfo={setCompanyInfo}
            onResetData={handleResetData}
            onExportData={handleExportData}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="bg-amber-950 text-amber-200/80 py-4 text-center text-xs border-t border-amber-900 mt-auto">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>
            © 2026 <strong>BIG PÃO</strong> - Sistema de Vendas e Gestão de Margem de Pães
          </span>
          <span className="font-mono text-[11px] text-amber-400/80">
            {companyInfo.phone} • {companyInfo.email}
          </span>
        </div>
      </footer>

      {/* Global Receipt Modal when active */}
      {activeReceiptOrder && (
        <ReceiptModal
          order={activeReceiptOrder}
          companyInfo={companyInfo}
          onClose={() => setActiveReceiptOrder(null)}
        />
      )}
    </div>
  );
}
