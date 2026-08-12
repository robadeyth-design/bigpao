import { BreadItem, OrderItem, BreadExchange } from '../types';

/**
 * Format currency to Brazilian Real (R$)
 */
export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value || 0);
}

/**
 * Format percentage
 */
export function formatPercent(value: number): string {
  return `${(value || 0).toFixed(1)}%`;
}

/**
 * Format ISO Date string to Brazilian format (DD/MM/YYYY HH:mm)
 */
export function formatDate(isoString: string): string {
  if (!isoString) return '';
  const date = new Date(isoString);
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

/**
 * Format ISO Date string to short date (DD/MM/YYYY)
 */
export function formatShortDate(isoString: string): string {
  if (!isoString) return '';
  const date = new Date(isoString);
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(date);
}

/**
 * Calculate profit per unit (R$)
 */
export function getUnitProfit(factoryCost: number, resalePrice: number): number {
  return Math.max(0, resalePrice - factoryCost);
}

/**
 * Calculate profit margin percentage on sales price
 * Margin = ((Resale - FactoryCost) / Resale) * 100
 */
export function getProfitMarginPercent(factoryCost: number, resalePrice: number): number {
  if (resalePrice <= 0) return 0;
  const profit = resalePrice - factoryCost;
  return (profit / resalePrice) * 100;
}

/**
 * Calculate markup percentage on factory cost
 * Markup = ((Resale - FactoryCost) / FactoryCost) * 100
 */
export function getMarkupPercent(factoryCost: number, resalePrice: number): number {
  if (factoryCost <= 0) return 0;
  const profit = resalePrice - factoryCost;
  return (profit / factoryCost) * 100;
}

/**
 * Unit label display helper
 */
export function getUnitLabel(unit: 'un' | 'kg' | 'pct' | 'cx'): string {
  switch (unit) {
    case 'un':
      return 'unidade(s)';
    case 'kg':
      return 'kg';
    case 'pct':
      return 'pacote(s)';
    case 'cx':
      return 'caixa(s)';
    default:
      return unit;
  }
}

/**
 * Generate formatted plain-text receipt for WhatsApp or Email body
 */
export function generateTextReceipt(
  companyName: string,
  companyPhone: string,
  orderCode: string,
  customerName: string,
  dateStr: string,
  items: OrderItem[],
  totalPrice: number,
  notes?: string
): string {
  const lines: string[] = [];
  lines.push(`🥖 ===============================`);
  lines.push(`   ${companyName.toUpperCase()} - CUPOM DE PEDIDO`);
  lines.push(`   Atendimento: ${companyPhone}`);
  lines.push(`=================================`);
  lines.push(`Pedido: ${orderCode}`);
  lines.push(`Data: ${formatDate(dateStr)}`);
  lines.push(`Cliente: ${customerName}`);
  lines.push(`---------------------------------`);
  lines.push(`ITENS DO PEDIDO:`);
  
  items.forEach((item, index) => {
    const itemTotal = formatCurrency(item.subtotalPrice);
    const unitPrice = formatCurrency(item.resalePrice);
    lines.push(`${index + 1}. ${item.breadName}`);
    lines.push(`   ${item.quantity} ${getUnitLabel(item.unit)} x ${unitPrice} = ${itemTotal}`);
  });

  lines.push(`---------------------------------`);
  lines.push(`VALOR TOTAL: ${formatCurrency(totalPrice)}`);
  if (notes) {
    lines.push(`Obs: ${notes}`);
  }
  lines.push(`=================================`);
  lines.push(`Obrigado pela preferência! BIG PÃO 🥖`);
  lines.push(`=================================`);

  return lines.join('\n');
}

/**
 * Generate Mailto link for sending coupon via client email app
 */
export function generateMailtoUrl(
  toEmail: string,
  subject: string,
  bodyText: string
): string {
  const encodedSubject = encodeURIComponent(subject);
  const encodedBody = encodeURIComponent(bodyText);
  return `mailto:${toEmail}?subject=${encodedSubject}&body=${encodedBody}`;
}
