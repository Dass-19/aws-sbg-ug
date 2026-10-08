import React, { useState } from 'react';
import { X, Award, Upload, Check, Link2, Sparkles, Terminal } from 'lucide-react';

export default function UploadBadgeModal({ isOpen, onClose, onAddBadge }) {
  const [title, setTitle] = useState('');
  const [issuer, setIssuer] = useState('AWS Community');
  const [category, setCategory] = useState('sbg-leadership');
  const [date, setDate] = useState('2026');
  const [description, setDescription] = useState('');
  const [verifyUrl, setVerifyUrl] = useState('');
  const [badgeIcon, setBadgeIcon] = useState('Award');

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) return;

    const categoryLabels = {
      'sbg-leadership': 'AWS Student Builder Group',
      'cloud-clubs': 'AWS Cloud Club',
    };

    const newBadge = {
      id: `custom-badge-${Date.now()}`,
      title: title.trim(),
      issuer: issuer.trim() || 'AWS Community',
      era: category === 'cloud-clubs' ? 'cloud-clubs' : 'sbg',
      category,
      categoryLabel: categoryLabels[category] || 'AWS Community',
      date: date.trim() || '2026',
      description: description.trim() || 'Insignia oficial registrada por la comunidad.',
      badgeIcon,
      accentColor: category === 'cloud-clubs' ? 'border-amber-400/40 text-amber-300 bg-amber-400/10' : 'border-sky-500/40 text-sky-400 bg-sky-500/10',
      glowColor: 'shadow-[0_0_20px_rgba(66,180,255,0.2)]',
      verifyUrl: verifyUrl.trim() || 'https://www.credly.com/',
      verified: true,
    };

    onAddBadge(newBadge);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-xl p-4 sm:p-6 animate-in fade-in duration-200">
      <div className="absolute inset-0" onClick={onClose} />

      <div className="relative z-10 max-w-lg w-full bg-[#111722] border border-[#253241] rounded-2xl shadow-2xl p-6 overflow-hidden">
        {/* Modal Header */}
        <div className="flex items-center justify-between pb-4 border-b border-[#253241] mb-5">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#6366f1]/20 border border-[#6366f1]/40 flex items-center justify-center">
              <Award className="w-5 h-5 text-[#818cf8]" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white leading-tight">
                Registrar Nueva Badge
              </h3>
              <span className="text-xs text-slate-400">
                Insignias de AWS SBG o AWS Cloud Club
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-[#161d26] border border-[#253241] flex items-center justify-center text-slate-300 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-mono text-slate-300 font-semibold mb-1">
              Nombre de la Badge *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ej. AWS SBG Leader Badge"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#0b0f15] border border-[#253241] focus:border-[#42b4ff] focus:outline-none text-sm text-white placeholder-slate-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-mono text-slate-300 font-semibold mb-1">
                Categoría / Programa
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-[#0b0f15] border border-[#253241] focus:border-[#42b4ff] focus:outline-none text-xs text-white"
              >
                <option value="sbg-leadership">AWS Student Builder Group</option>
                <option value="cloud-clubs">AWS Cloud Club</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-mono text-slate-300 font-semibold mb-1">
                Fecha / Año
              </label>
              <input
                type="text"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                placeholder="2026"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#0b0f15] border border-[#253241] focus:border-[#42b4ff] focus:outline-none text-xs text-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-mono text-slate-300 font-semibold mb-1">
              Entidad Emisora
            </label>
            <input
              type="text"
              value={issuer}
              onChange={(e) => setIssuer(e.target.value)}
              placeholder="Amazon Web Services / Credly"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#0b0f15] border border-[#253241] focus:border-[#42b4ff] focus:outline-none text-xs text-white"
            />
          </div>

          <div>
            <label className="block text-xs font-mono text-slate-300 font-semibold mb-1">
              URL de Verificación (Credly / AWS)
            </label>
            <input
              type="url"
              value={verifyUrl}
              onChange={(e) => setVerifyUrl(e.target.value)}
              placeholder="https://www.credly.com/your-badge-url"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#0b0f15] border border-[#253241] focus:border-[#42b4ff] focus:outline-none text-xs text-white"
            />
          </div>

          <div>
            <label className="block text-xs font-mono text-slate-300 font-semibold mb-1">
              Descripción de la Badge
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Breve descripción del logro o habilidad validada..."
              className="w-full px-3.5 py-2 rounded-xl bg-[#0b0f15] border border-[#253241] focus:border-[#42b4ff] focus:outline-none text-xs text-white resize-none"
            />
          </div>

          {/* Action Buttons */}
          <div className="pt-3 border-t border-[#253241] flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-[#161d26] text-xs font-medium text-slate-300 hover:text-white transition-colors cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-gradient-to-r from-[#42b4ff] to-[#6366f1] text-xs font-extrabold text-[#0b0f15] hover:shadow-[0_0_20px_rgba(66,180,255,0.4)] transition-all cursor-pointer"
            >
              Guardar Badge
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
