import React, { useState } from 'react';
import { CompanyInfo } from '../types';
import { Settings, Save, RotateCcw, Download, Upload, Building2, Phone, Mail, MapPin, FileText } from 'lucide-react';

interface SettingsViewProps {
  companyInfo: CompanyInfo;
  onSaveCompanyInfo: (info: CompanyInfo) => void;
  onResetData: () => void;
  onExportData: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  companyInfo,
  onSaveCompanyInfo,
  onResetData,
  onExportData,
}) => {
  const [info, setInfo] = useState<CompanyInfo>(companyInfo);
  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveCompanyInfo(info);
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Top Banner */}
      <div className="bg-white rounded-xl shadow-sm border border-amber-200 p-5 flex items-center space-x-3">
        <Settings className="w-6 h-6 text-amber-700" />
        <div>
          <h2 className="text-xl font-bold text-gray-900">Configurações do Negócio</h2>
          <p className="text-sm text-gray-600">
            Configure o nome da empresa, dados de contato e mensagem padrão para impressão nos cupons de venda.
          </p>
        </div>
      </div>

      {/* Form Card */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-bold text-gray-700 uppercase tracking-wider mb-1">
                Nome do Estabelecimento / Revenda
              </label>
              <input
                type="text"
                required
                value={info.name}
                onChange={(e) => setInfo({ ...info, name: e.target.value })}
                className="w-full px-3 py-2 text-sm bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 font-bold"
              />
            </div>

            <div>
              <label className="block font-bold text-gray-700 uppercase tracking-wider mb-1">
                Slogan / Subtítulo
              </label>
              <input
                type="text"
                value={info.tagline}
                onChange={(e) => setInfo({ ...info, tagline: e.target.value })}
                className="w-full px-3 py-2 text-sm bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block font-bold text-gray-700 uppercase tracking-wider mb-1">
                CNPJ / CPF
              </label>
              <input
                type="text"
                value={info.cnpj}
                onChange={(e) => setInfo({ ...info, cnpj: e.target.value })}
                className="w-full px-3 py-2 text-sm bg-gray-50 border border-gray-300 rounded-lg font-mono"
              />
            </div>

            <div>
              <label className="block font-bold text-gray-700 uppercase tracking-wider mb-1">
                Telefone / WhatsApp
              </label>
              <input
                type="text"
                value={info.phone}
                onChange={(e) => setInfo({ ...info, phone: e.target.value })}
                className="w-full px-3 py-2 text-sm bg-gray-50 border border-gray-300 rounded-lg font-mono"
              />
            </div>

            <div>
              <label className="block font-bold text-gray-700 uppercase tracking-wider mb-1">
                E-mail Principal
              </label>
              <input
                type="email"
                value={info.email}
                onChange={(e) => setInfo({ ...info, email: e.target.value })}
                className="w-full px-3 py-2 text-sm bg-gray-50 border border-gray-300 rounded-lg"
              />
            </div>
          </div>

          <div>
            <label className="block font-bold text-gray-700 uppercase tracking-wider mb-1">
              Endereço Completo
            </label>
            <input
              type="text"
              value={info.address}
              onChange={(e) => setInfo({ ...info, address: e.target.value })}
              className="w-full px-3 py-2 text-sm bg-gray-50 border border-gray-300 rounded-lg"
            />
          </div>

          <div>
            <label className="block font-bold text-gray-700 uppercase tracking-wider mb-1">
              Mensagem do Rodapé do Cupom
            </label>
            <textarea
              rows={2}
              value={info.receiptMessage}
              onChange={(e) => setInfo({ ...info, receiptMessage: e.target.value })}
              className="w-full p-3 text-xs bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 font-medium"
            />
          </div>

          <div className="pt-3 border-t border-gray-100 flex items-center justify-between">
            {savedSuccess ? (
              <span className="text-xs font-bold text-emerald-700 flex items-center space-x-1">
                <span>✓ Dados salvos com sucesso!</span>
              </span>
            ) : (
              <span className="text-[11px] text-gray-400">
                Os dados serão exibidos no topo e no cabeçalho do cupom.
              </span>
            )}

            <button
              type="submit"
              className="px-5 py-2.5 font-bold bg-amber-600 hover:bg-amber-700 text-white rounded-lg shadow transition flex items-center space-x-1.5"
            >
              <Save className="w-4 h-4" />
              <span>Salvar Configurações</span>
            </button>
          </div>

        </form>
      </div>

      {/* Backup & Data Controls */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 space-y-4">
        <h3 className="font-bold text-gray-900 text-sm">Gerenciamento de Dados & Backup</h3>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={onExportData}
            className="px-4 py-2 bg-gray-800 hover:bg-gray-900 text-white font-bold text-xs rounded-lg transition flex items-center space-x-1.5"
          >
            <Download className="w-4 h-4" />
            <span>Exportar Backup (JSON)</span>
          </button>

          <button
            type="button"
            onClick={() => {
              if (confirm('Tem certeza que deseja restaurar os dados de exemplo padrão?')) {
                onResetData();
              }
            }}
            className="px-4 py-2 bg-red-100 hover:bg-red-200 text-red-800 font-bold text-xs rounded-lg transition flex items-center space-x-1.5"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Restaurar Dados Iniciais de Exemplo</span>
          </button>
        </div>
      </div>
    </div>
  );
};
