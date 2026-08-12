import React, { useState } from 'react';
import { Order, CompanyInfo } from '../types';
import { generateTextReceipt, generateMailtoUrl } from '../utils/calculations';
import { Mail, Send, Copy, Check, ExternalLink } from 'lucide-react';

interface EmailModalProps {
  order: Order;
  companyInfo: CompanyInfo;
  onClose: () => void;
}

export const EmailModal: React.FC<EmailModalProps> = ({
  order,
  companyInfo,
  onClose,
}) => {
  const defaultSubject = `Cupom de Pedido ${order.code} - ${companyInfo.name}`;
  const defaultBody = generateTextReceipt(
    companyInfo.name,
    companyInfo.phone,
    order.code,
    order.customerName,
    order.createdAt,
    order.items,
    order.totalPrice,
    order.notes
  );

  const [toEmail, setToEmail] = useState(order.customerEmail || '');
  const [subject, setSubject] = useState(defaultSubject);
  const [bodyText, setBodyText] = useState(defaultBody);
  const [sentSuccess, setSentSuccess] = useState(false);
  const [copiedText, setCopiedText] = useState(false);

  const handleSimulateSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!toEmail) {
      alert('Informe o e-mail do cliente.');
      return;
    }
    setSentSuccess(true);
    setTimeout(() => {
      setSentSuccess(false);
      onClose();
    }, 2500);
  };

  const handleOpenMailClient = () => {
    if (!toEmail) {
      alert('Informe o e-mail do cliente.');
      return;
    }
    const mailtoUrl = generateMailtoUrl(toEmail, subject, bodyText);
    window.open(mailtoUrl, '_blank');
  };

  const handleCopyText = () => {
    navigator.clipboard.writeText(bodyText);
    setCopiedText(true);
    setTimeout(() => setCopiedText(false), 2000);
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full border border-amber-300 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        
        {/* Modal Header */}
        <div className="bg-gradient-to-r from-amber-800 to-amber-950 text-white px-6 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Mail className="w-5 h-5 text-amber-400" />
            <h3 className="font-bold text-lg">Enviar Cupom por E-mail</h3>
          </div>
          <button
            onClick={onClose}
            className="text-amber-200 hover:text-white font-bold text-xl leading-none"
          >
            &times;
          </button>
        </div>

        {/* Form Body */}
        {sentSuccess ? (
          <div className="p-8 text-center space-y-3">
            <div className="w-16 h-16 bg-emerald-100 text-emerald-700 rounded-full flex items-center justify-center mx-auto text-3xl font-bold animate-bounce">
              ✓
            </div>
            <h4 className="text-xl font-bold text-emerald-900">E-mail Enviado com Sucesso!</h4>
            <p className="text-sm text-gray-600">
              O cupom do pedido <strong>{order.code}</strong> foi enviado para <strong>{toEmail}</strong>.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSimulateSend} className="p-6 space-y-4 text-xs">
            <div>
              <label className="block text-[11px] font-bold text-gray-700 uppercase tracking-wider mb-1">
                E-mail do Destinatário *
              </label>
              <input
                type="email"
                required
                placeholder="cliente@email.com"
                value={toEmail}
                onChange={(e) => setToEmail(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:bg-white"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-gray-700 uppercase tracking-wider mb-1">
                Assunto da Mensagem
              </label>
              <input
                type="text"
                required
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:bg-white font-medium"
              />
            </div>

            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="block text-[11px] font-bold text-gray-700 uppercase tracking-wider">
                  Corpo do Cupom (TextoFormatado)
                </label>
                <button
                  type="button"
                  onClick={handleCopyText}
                  className="text-amber-700 hover:text-amber-900 text-[10px] font-bold flex items-center space-x-1"
                >
                  {copiedText ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                  <span>{copiedText ? 'Copiado!' : 'Copiar Texto'}</span>
                </button>
              </div>

              <textarea
                rows={8}
                value={bodyText}
                onChange={(e) => setBodyText(e.target.value)}
                className="w-full p-3 font-mono text-[11px] bg-amber-50/50 border border-amber-200 rounded-lg focus:ring-2 focus:ring-amber-500 text-gray-800 leading-relaxed"
              />
            </div>

            {/* Action Buttons */}
            <div className="pt-2 border-t border-gray-100 flex flex-col sm:flex-row justify-between gap-2">
              <button
                type="button"
                onClick={handleOpenMailClient}
                className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-800 font-bold rounded-lg transition flex items-center justify-center space-x-1.5"
              >
                <ExternalLink className="w-3.5 h-3.5 text-gray-600" />
                <span>Abrir Aplicativo de E-mail</span>
              </button>

              <div className="flex space-x-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-3 py-2 font-semibold text-gray-600 hover:text-gray-800"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 font-bold bg-amber-600 hover:bg-amber-700 text-white rounded-lg shadow transition flex items-center space-x-1.5"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Enviar Cupom Agora</span>
                </button>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
