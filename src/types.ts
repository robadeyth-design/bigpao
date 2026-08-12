export interface BreadItem {
  id: string;
  name: string;
  category: string;
  factoryCost: number; // Preço de compra da fábrica (R$)
  resalePrice: number; // Preço de venda ao cliente (R$)
  unit: 'un' | 'kg' | 'pct' | 'cx';
  description?: string;
  active: boolean;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  email: string;
  address: string;
  city?: string;
  notes?: string;
  registeredAt: string;
}

export interface OrderItem {
  breadId: string;
  breadName: string;
  unit: 'un' | 'kg' | 'pct' | 'cx';
  factoryCost: number;
  resalePrice: number;
  quantity: number;
  subtotalCost: number;
  subtotalPrice: number;
  subtotalProfit: number;
}

export interface Order {
  id: string;
  code: string; // e.g. BP-1001
  customerId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  customerAddress: string;
  items: OrderItem[];
  totalCost: number;
  totalPrice: number;
  totalProfit: number;
  profitMarginPercent: number;
  notes?: string;
  createdAt: string;
  status: 'concluido' | 'pendente' | 'cancelado';
}

export type ExchangeReason =
  | 'Pão amassado / danificado'
  | 'Próximo do vencimento / Vencido'
  | 'Defeito de fábrica / Queimado'
  | 'Avaria na embalagem'
  | 'Reclamação do cliente (Sabor/Massa)'
  | 'Outros';

export interface BreadExchange {
  id: string;
  code: string; // e.g. TR-2001
  customerId: string;
  customerName: string;
  breadId: string;
  breadName: string;
  quantity: number;
  unit: 'un' | 'kg' | 'pct' | 'cx';
  factoryCost: number;
  resalePrice: number;
  reason: ExchangeReason;
  customReasonNotes: string; // Observação do motivo da troca
  actionTaken: 'Reposição enviada' | 'Abatimento no próximo pedido' | 'Devolução para fábrica' | 'Descarte com perda';
  lossValue: number; // Valor do custo da perda (R$)
  createdAt: string;
}

export interface CompanyInfo {
  name: string;
  tagline: string;
  cnpj: string;
  phone: string;
  email: string;
  address: string;
  receiptMessage: string;
}
