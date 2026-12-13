import React, { useRef } from 'react';
import { QRCodeCanvas } from 'qrcode.react';
import { QrCode, Download, Printer } from 'lucide-react';
import { TABLES, getTableQrUrl } from '../../utils/tables';

export default function TableQRs() {
  const qrRefs = useRef({});

  const handleDownloadPng = (table) => {
    const container = qrRefs.current[table.id];
    const canvas = container?.querySelector('canvas');
    if (!canvas) return;

    const pngUrl = canvas.toDataURL('image/png');
    const link = document.createElement('a');
    link.href = pngUrl;
    link.download = `nanban-${table.slug}-qr.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 print:hidden">
        <div>
          <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <QrCode className="w-6 h-6 text-orange-500" />
            Table QR Codes
          </h2>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Download or print QR codes for the 4 restaurant tables.
          </p>
        </div>

        <button
          type="button"
          onClick={handlePrint}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gray-900 dark:bg-gray-800 text-white text-sm font-semibold hover:bg-black dark:hover:bg-gray-700 transition shadow-sm"
        >
          <Printer className="w-4 h-4" />
          Print All QRs
        </button>
      </div>

      {/* QR Code Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 print:grid-cols-2 print:gap-6">
        {TABLES.map((table) => {
          const tableUrl = getTableQrUrl(table);
          return (
            <div
              key={table.id}
              className="card p-5 bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-2xl shadow-sm flex flex-col items-center text-center print:shadow-none print:border-gray-300 print:break-inside-avoid"
            >
              <div className="text-xs font-bold uppercase tracking-wider text-orange-600 dark:text-orange-400 mb-1">
                Nanban Restaurant
              </div>
              <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
                {table.name}
              </h3>

              <div
                ref={(el) => {
                  qrRefs.current[table.id] = el;
                }}
                className="p-3 bg-white rounded-xl border border-gray-100 shadow-inner mb-3"
              >
                <QRCodeCanvas
                  value={tableUrl}
                  size={170}
                  level="M"
                  includeMargin={true}
                />
              </div>

              <p className="text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">
                Scan to Order
              </p>
              <p className="text-[11px] text-gray-400 break-all mb-4 print:hidden">
                {tableUrl}
              </p>

              <button
                type="button"
                onClick={() => handleDownloadPng(table)}
                className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-orange-50 dark:bg-orange-950/30 text-orange-600 dark:text-orange-400 hover:bg-orange-100 dark:hover:bg-orange-900/40 text-xs font-bold transition print:hidden"
              >
                <Download className="w-4 h-4" />
                Download PNG
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
