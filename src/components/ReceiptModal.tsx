import React, { useState } from 'react';
import { Order, CompanyInfo } from '../types';
import { formatDate, formatCurrency, getUnitLabel, generateTextReceipt } from '../utils/calculations';
import { EmailModal } from './EmailModal';
import { Printer, Mail, Share2, Copy, Check, X, QrCode } from 'lucide-react';

interface ReceiptModalProps {
  order: Order;
  companyInfo: CompanyInfo;
  onClose: () => void;
}

export const ReceiptModal: React.FC<ReceiptModalProps> = ({
  order,
  companyInfo,
  onClose,
}) => {
  const [isEmailModalOpen, setIsEmailModalOpen] = useState(false);
  const [copiedSuccess, setCopiedSuccess] = useState(false);

  const receiptText = generateTextReceipt(
    companyInfo.name,
    companyInfo.phone,
    order.code,
    order.customerName,
    order.createdAt,
    order.items,
    order.totalPrice,
    order.notes
  );

  const handlePrint = () => {
    window.print();
  };

  const handleCopyText = () => {
    navigator.clipboard.writeText(receiptText);
    setCopiedSuccess(true);
    setTimeout(() => setCopiedSuccess(false), 2000);
  };

  const handleShareWhatsApp = () => {
    const encodedText = encodeURIComponent(receiptText);
    const whatsappUrl = `https://api.whatsapp.com/send?text=${encodedText}`;
    window.open(whatsappUrl, '_blank');
  };

  return (
    <>
      <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto">
        <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full border border-amber-300 overflow-hidden my-8 animate-in fade-in zoom-in-95 duration-150 flex flex-col">
          
          {/* Modal Top Bar */}
          <div className="bg-amber-900 text-white px-5 py-3 flex items-center justify-between shrink-0 print:hidden">
            <div className="flex items-center space-x-2">
              <span className="text-xl">🧾</span>
              <h3 className="font-bold text-sm">Comprovante de Venda / Cupom</h3>
            </div>
            <button
              onClick={onClose}
              className="text-amber-200 hover:text-white font-bold text-xl leading-none"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Thermal Paper Styled Card */}
          <div className="p-6 bg-amber-50/40 text-gray-800 font-mono text-xs space-y-4 print:p-0 print:bg-white" id="printable-receipt">
            
            {/* Header / Brand */}
            <div className="text-center space-y-1 border-b border-dashed border-gray-400 pb-3">
              <div className="text-2xl font-black text-amber-950 tracking-tight font-serif">
                🥖 {companyInfo.name} 🥖
              </div>
              <div className="text-[10px] text-gray-600 uppercase font-semibold">
                {companyInfo.tagline}
              </div>
              <div className="text-[10px] text-gray-500">
                CNPJ: {companyInfo.cnpj} | Tel: {companyInfo.phone}
              </div>
              <div className="text-[10px] text-gray-500">{companyInfo.address}</div>
            </div>

            {/* Order & Customer Metadata */}
            <div className="space-y-1 text-[11px] border-b border-dashed border-gray-400 pb-3">
              <div className="flex justify-between font-bold text-amber-950 text-xs">
                <span>CUPOM Nº:</span>
                <span>{order.code}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>DATA / HORA:</span>
                <span>{formatDate(order.createdAt)}</span>
              </div>
              <div className="flex justify-between text-gray-800 font-semibold">
                <span>CLIENTE:</span>
                <span className="text-right truncate max-w-[180px]">{order.customerName}</span>
              </div>
              {order.customerPhone && (
                <div className="flex justify-between text-gray-600">
                  <span>CONTATO:</span>
                  <span>{order.customerPhone}</span>
                </div>
              )}
            </div>

            {/* Items Table */}
            <div>
              <div className="grid grid-cols-12 text-[10px] font-bold text-gray-600 uppercase border-b border-gray-300 pb-1 mb-2">
                <span className="col-span-6">ITEM / QTD</span>
                <span className="col-span-3 text-right">UNIT (R$)</span>
                <span className="col-span-3 text-right">TOTAL (R$)</span>
              </div>

              <div className="space-y-2 border-b border-dashed border-gray-400 pb-3">
                {order.items.map((item, index) => (
                  <div key={index} className="grid grid-cols-12 text-[11px] items-center">
                    <div className="col-span-6 pr-1">
                      <span className="font-bold text-gray-900 block">{item.breadName}</span>
                      <span className="text-[10px] text-gray-500">
                        {item.quantity} {getUnitLabel(item.unit)}
                      </span>
                    </div>

                    <div className="col-span-3 text-right text-gray-600">
                      {formatCurrency(item.resalePrice)}
                    </div>

                    <div className="col-span-3 text-right font-bold text-gray-900">
                      {formatCurrency(item.subtotalPrice)}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Order Totals */}
            <div className="space-y-1 pt-1 border-b border-dashed border-gray-400 pb-3">
              <div className="flex justify-between font-black text-sm text-amber-950">
                <span>VALOR TOTAL:</span>
                <span>{formatCurrency(order.totalPrice)}</span>
              </div>

              {order.notes && (
                <div className="text-[10px] text-gray-600 italic mt-2 bg-amber-100/60 p-2 rounded border border-amber-200">
                  <strong>Obs:</strong> {order.notes}
                </div>
              )}
            </div>

            {/* Internal Profit Summary (Hidden on Print if desired, or small) */}
            <div className="bg-emerald-50 border border-emerald-200 rounded p-2 text-[10px] text-emerald-900 flex justify-between print:hidden">
              <span>Lucro Estimado Desta Venda:</span>
              <strong className="font-mono">{formatCurrency(order.totalProfit)} ({order.profitMarginPercent}%)</strong>
            </div>

            {/* Receipt Footer */}
            <div className="text-center text-[10px] text-gray-500 space-y-2 pt-2">
              <div className="flex justify-center my-1">
                <QrCode className="w-12 h-12 text-gray-700 opacity-80" />
              </div>
              <p className="italic">{companyInfo.receiptMessage}</p>
              <p className="font-bold text-amber-900">BIG PÃO - O MELHOR PÃO DA CIDADE!</p>
            </div>

          </div>

          {/* Modal Action Buttons (Hidden when printing) */}
          <div className="p-4 bg-gray-50 border-t border-gray-200 space-y-2 print:hidden">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              
              <button
                onClick={handlePrint}
                className="px-3 py-2 bg-gray-800 hover:bg-gray-900 text-white font-bold rounded-lg text-xs transition flex items-center justify-center space-x-1"
                title="Imprimir cupom impresso"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Imprimir</span>
              </button>

              <button
                onClick={() => setIsEmailModalOpen(true)}
                className="px-3 py-2 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-lg text-xs transition flex items-center justify-center space-x-1 shadow-xs"
                title="Enviar por e-mail ao cliente"
              >
                <Mail className="w-3.5 h-3.5" />
                <span>E-mail</span>
              </button>

              <button
                onClick={handleShareWhatsApp}
                className="px-3 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg text-xs transition flex items-center justify-center space-x-1"
                title="Enviar cupom pelo WhatsApp"
              >
                <Share2 className="w-3.5 h-3.5" />
                <span>WhatsApp</span>
              </button>

              <button
                onClick={handleCopyText}
                className="px-3 py-2 bg-white border border-gray-300 hover:bg-gray-100 text-gray-800 font-bold rounded-lg text-xs transition flex items-center justify-center space-x-1"
              >
                {copiedSuccess ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5 text-gray-600" />}
                <span>{copiedSuccess ? 'Copiado!' : 'Copiar'}</span>
              </button>

            </div>

            <button
              onClick={onClose}
              className="w-full py-2 bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold text-xs rounded-lg transition"
            >
              Fechar
            </button>
          </div>

        </div>
      </div>

      {/* Nested Email Modal */}
      {isEmailModalOpen && (
        <EmailModal
          order={order}
          companyInfo={companyInfo}
          onClose={() => setIsEmailModalOpen(false)}
        />
      )}
    </>
  );
};
