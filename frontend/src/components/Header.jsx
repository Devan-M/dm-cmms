import React from 'react';
import { Wrench } from 'lucide-react';

/**
 * Componente Header
 * Recebe props: title, subtitle, totalEquipamentos, totalOrdens
 */
function Header({ title, subtitle, totalEquipamentos, totalOrdens }) {
  return (
    <header className="sticky top-0 z-50 flex items-center justify-between bg-slate-900 px-8 py-4 text-white shadow-md">
      <div className="flex items-center gap-3">
        <div className="flex items-center justify-center rounded-lg bg-gradient-to-br from-blue-600 to-blue-500 p-2 text-white">
          <Wrench size={24} />
        </div>
        <div>
          <h1 className="m-0 text-xl font-bold tracking-tight text-white">{title}</h1>
          <p className="m-0 text-xs text-slate-400">{subtitle}</p>
        </div>
      </div>

      <div className="flex gap-4">
        <div className="rounded-full border border-slate-700 bg-slate-800 px-3.5 py-1 text-sm text-slate-300">
          Equipamentos: <strong className="ml-1 text-sky-400">{totalEquipamentos}</strong>
        </div>
        <div className="rounded-full border border-slate-700 bg-slate-800 px-3.5 py-1 text-sm text-slate-300">
          O.S. Ativas: <strong className="ml-1 text-sky-400">{totalOrdens}</strong>
        </div>
      </div>
    </header>
  );
}

export default Header;
