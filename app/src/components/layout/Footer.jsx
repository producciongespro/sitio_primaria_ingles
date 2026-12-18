import React from 'react';

export default function Footer() {
  return (
    <footer className="fixed bottom-0 left-0 right-0 z-40 py-2.5 sm:py-3.5 bg-[#38AF9B] shadow-[0_-1px_4px_rgba(0,0,0,0.08)]">
      <div className="max-w-[1140px] mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-1 md:gap-4 items-center text-xs sm:text-sm md:text-[15px] leading-snug">
          <p className="m-0 text-center md:text-left">
            <span className="footer-text-animated">
              Ministerio de Educación Pública
            </span>
          </p>
          <p className="m-0 text-center">
            <span className="footer-text-animated" style={{ animationDelay: '0.8s' }}>
              Dirección de Recursos Tecnológicos
            </span>
          </p>
          <p className="m-0 text-center md:text-right">
            <span className="footer-text-animated" style={{ animationDelay: '1.6s' }}>
              Departamento de GESPRO
            </span>
          </p>
        </div>
      </div>
    </footer>
  );
}
