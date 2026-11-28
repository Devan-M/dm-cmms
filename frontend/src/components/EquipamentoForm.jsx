import React, { useState } from 'react';
import { PlusCircle } from 'lucide-react';

/**
 * Componente EquipamentoForm em Tailwind CSS
 */
function EquipamentoForm({ onAddEquipamento }) {
  const [nome, setNome] = useState('');
  const [codigo, setCodigo] = useState('');
  const [setor, setSetor] = useState('Usinagem');
  const [criticidade, setCriticidade] = useState('Média');

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!nome.trim() || !codigo.trim()) {
      alert('Por favor, preencha o nome e o código do equipamento!');
      return;
    }

    const novoEquipamento = {
      id: Date.now(),
      nome,
      codigo: codigo.toUpperCase(),
      setor,
      criticidade,
      status: 'Operacional',
      dataCadastro: new Date().toLocaleDateString('pt-BR')
    };

    onAddEquipamento(novoEquipamento);

    setNome('');
    setCodigo('');
    setSetor('Usinagem');
    setCriticidade('Média');
  };

  return (
    <form className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 shadow-xs" onSubmit={handleSubmit}>
      <div className="space-y-1.5">
        <label htmlFor="nome" className="block text-xs font-semibold uppercase tracking-wider text-slate-700">
          Nome do Ativo / Equipamento
        </label>
        <input
          id="nome"
          type="text"
          className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder-slate-400 focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600"
          placeholder="Ex: Torno CNC Mazak"
          value={nome}
          onChange={(e) => setNome(e.target.value)}
        />
      </div>

      <div className="space-y-1.5">
        <label htmlFor="codigo" className="block text-xs font-semibold uppercase tracking-wider text-slate-700">
          Código / Tag
        </label>
        <input
          id="codigo"
          type="text"
          className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder-slate-400 focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600"
          placeholder="Ex: TNC-001"
          value={codigo}
          onChange={(e) => setCodigo(e.target.value)}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label htmlFor="setor" className="block text-xs font-semibold uppercase tracking-wider text-slate-700">
            Setor
          </label>
          <select
            id="setor"
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600"
            value={setor}
            onChange={(e) => setSetor(e.target.value)}
          >
            <option value="Usinagem">Usinagem</option>
            <option value="Soldagem">Soldagem</option>
            <option value="Pintura">Pintura</option>
            <option value="Montagem">Montagem</option>
            <option value="Utilidades">Utilidades</option>
          </select>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="criticidade" className="block text-xs font-semibold uppercase tracking-wider text-slate-700">
            Criticidade
          </label>
          <select
            id="criticidade"
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600"
            value={criticidade}
            onChange={(e) => setCriticidade(e.target.value)}
          >
            <option value="Baixa">Baixa</option>
            <option value="Média">Média</option>
            <option value="Alta">Alta</option>
            <option value="Crítica">Crítica</option>
          </select>
        </div>
      </div>

      <button
        type="submit"
        className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 transition"
      >
        <PlusCircle size={16} />
        Cadastrar Equipamento
      </button>
    </form>
  );
}

export default EquipamentoForm;
