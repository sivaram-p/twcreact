import React from 'react';

export default function Modal({ isOpen, onClose, title, children, onReadDocument }) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md transition-opacity">
      <div className="glass-panel w-full max-w-2xl rounded-lg border border-white/20 shadow-[0_10px_40px_rgba(0,0,0,0.8)] overflow-hidden animate-in fade-in zoom-in duration-200">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/15 bg-black/30">
          <h3 className="font-['Space_Grotesk'] text-lg font-semibold text-[#FBFF00] tracking-wide flex items-center gap-2">
            <span className="material-symbols-outlined text-xl">article</span>
            {title}
          </h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white transition-colors p-1 rounded-full hover:bg-white/10"
          >
            <span className="material-symbols-outlined text-xl">close</span>
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-6 max-h-[70vh] overflow-y-auto font-['Geist'] text-gray-200 leading-relaxed">
          {children}
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-3 border-t border-white/15 bg-black/20 flex justify-between items-center">
          <button
            onClick={onClose}
            className="btn-glass px-5 py-2 text-xs uppercase tracking-wider"
          >
            Close
          </button>
          {onReadDocument && (
            <button
              onClick={onReadDocument}
              className="btn-primary px-5 py-2 text-xs uppercase tracking-wider flex items-center gap-2"
            >
              <span className="material-symbols-outlined text-sm">menu_book</span>
              Read Document
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
