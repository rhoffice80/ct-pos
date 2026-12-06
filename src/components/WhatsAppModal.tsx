import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { Order, Branch } from '../types';
import { t } from '../translations';
import { Send, Copy, Check, X, MessageSquare, ExternalLink } from 'lucide-react';

interface WhatsAppModalProps {
  order: Order | null;
  onClose: () => void;
}

export const WhatsAppModal: React.FC<WhatsAppModalProps> = ({ order, onClose }) => {
  const { language, branches, markWhatsAppSent, formatPrice } = useApp();
  const [copied, setCopied] = useState(false);
  const [messageText, setMessageText] = useState('');

  useEffect(() => {
    if (!order) return;

    const branch: Branch | undefined = branches.find((b) => b.id === order.branchId);
    const branchNameAr = branch?.nameAr || 'المغسلة';
    const branchNameEn = branch?.nameEn || 'Laundry Service';
    const branchName = `${branchNameAr} / ${branchNameEn}`;

    const itemCount = order.items.reduce((sum, item) => sum + item.quantity, 0);
    const totalAmountFormatted = formatPrice(order.totalAmount);
    const rawTemplate = t(language, 'whatsappMessageTemplate');

    const formatted = rawTemplate
      .replace(/{client_name}/g, order.clientName)
      .replace(/{receipt_no}/g, order.receiptNumber)
      .replace(/{branch_name_ar}/g, branchNameAr)
      .replace(/{branch_name_en}/g, branchNameEn)
      .replace(/{branch_name}/g, branchName)
      .replace(/{total_amount}/g, totalAmountFormatted)
      .replace(/{item_count}/g, itemCount.toString());

    setMessageText(formatted);
  }, [order, language, branches]);

  if (!order) return null;

  // Clean phone number format for WhatsApp (ensure Oman country code +968 or properly formatted international number)
  let rawPhone = order.clientPhone.trim();
  let cleanPhone = rawPhone.replace(/\D/g, '');

  if (cleanPhone.startsWith('00')) {
    cleanPhone = cleanPhone.substring(2);
  }
  if (cleanPhone.startsWith('0')) {
    cleanPhone = '968' + cleanPhone.substring(1);
  } else if (!cleanPhone.startsWith('968') && cleanPhone.length === 8) {
    cleanPhone = '968' + cleanPhone;
  }

  // Generate both api.whatsapp.com and wa.me URLs
  const whatsappApiUrl = `https://api.whatsapp.com/send?phone=${cleanPhone}&text=${encodeURIComponent(messageText)}`;
  const whatsappWaMeUrl = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(messageText)}`;

  const handleCopy = () => {
    navigator.clipboard.writeText(messageText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleMarkSent = () => {
    markWhatsAppSent(order.id);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden border border-emerald-100">
        
        {/* Modal Header */}
        <div className="bg-emerald-600 px-6 py-4 text-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-emerald-200" />
            <h3 className="font-semibold text-lg">{t(language, 'whatsappModalTitle')}</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-emerald-100 hover:text-white hover:bg-emerald-700 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-6 space-y-5">
          
          <div className="flex items-center justify-between bg-slate-50 p-3 rounded-lg border border-slate-200 text-xs text-slate-700">
            <div>
              <span className="text-slate-500">{t(language, 'clientName')}:</span>{' '}
              <strong className="text-slate-900">{order.clientName}</strong>
            </div>
            <div>
              <span className="text-slate-500">{t(language, 'clientPhone')}:</span>{' '}
              <strong dir="ltr" className="font-mono text-emerald-700">{order.clientPhone}</strong>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">
              {t(language, 'whatsappPreview')}
            </label>
            <textarea
              value={messageText}
              onChange={(e) => setMessageText(e.target.value)}
              rows={10}
              className="w-full bg-emerald-50/60 border border-emerald-200 rounded-xl p-3.5 text-xs font-sans text-slate-800 whitespace-pre-line leading-relaxed focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
            />
          </div>

          {/* Action Buttons */}
          <div className="space-y-3 pt-2">
            <div className="flex flex-wrap items-center justify-end gap-3">
              <button
                type="button"
                onClick={handleCopy}
                className="flex items-center gap-2 px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl transition-all"
              >
                {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4 text-slate-500" />}
                {copied ? (language === 'ar' ? 'تم النسخ!' : 'Copied!') : t(language, 'copyMessage')}
              </button>

              {/* Direct <a> tag button to prevent popup blocker */}
              <a
                href={whatsappApiUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => {
                  handleMarkSent();
                  setTimeout(() => onClose(), 500);
                }}
                className="flex items-center gap-2 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl shadow-lg shadow-emerald-600/20 transition-all transform hover:-translate-y-0.5 text-center cursor-pointer"
              >
                <Send className="w-4 h-4" />
                <span>{t(language, 'sendViaWhatsApp')}</span>
                <ExternalLink className="w-3.5 h-3.5 opacity-80" />
              </a>
            </div>

            {/* Direct Web Links Fallback */}
            <div className="bg-slate-50 rounded-xl p-3 text-center border border-slate-200/80 space-y-1">
              <div className="text-[11px] font-semibold text-slate-600">
                {language === 'ar' ? 'روابط فتح الواتساب المباشرة:' : 'Direct WhatsApp Links:'}
              </div>
              <div className="flex items-center justify-center gap-4 text-xs font-bold">
                <a
                  href={whatsappWaMeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={handleMarkSent}
                  className="text-emerald-700 hover:text-emerald-900 underline flex items-center gap-1"
                >
                  <span>{language === 'ar' ? 'رابط wa.me المباشر' : 'wa.me Link'}</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
                <span className="text-slate-300">|</span>
                <a
                  href={whatsappApiUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={handleMarkSent}
                  className="text-emerald-700 hover:text-emerald-900 underline flex items-center gap-1"
                >
                  <span>{language === 'ar' ? 'رابط WhatsApp Web الرسمي' : 'WhatsApp Web Link'}</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};
