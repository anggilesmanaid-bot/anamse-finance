import React, { useState } from 'react';
import { IOS27Pencil, IOS27Plus, IOS27Trash } from '../ui/IOS27Icon';
import { useFinance } from '../../context/FinanceContext';
import { formatCurrency } from '../../lib/format';
import { FIELD_LIMITS, type MemberItem } from '../../types/finance';

const RELATIONS = ['Diri Sendiri', 'Pasangan', 'Anak', 'Orang Tua', 'Saudara', 'Rekan'];

export function AnggotaPanel() {
  const { members, profile, saveMember, deleteMember } = useFinance();
  const [editing, setEditing] = useState<MemberItem | null>(null);
  const [name, setName] = useState('');
  const [relation, setRelation] = useState('Pasangan');
  const [allowance, setAllowance] = useState('');
  const [saving, setSaving] = useState(false);

  const fmt = (val: number) =>
    formatCurrency(val, profile.currency, {
      hidden: profile.hideBalances,
      compact: profile.compactNumbers,
    });

  const reset = () => {
    setEditing(null);
    setName('');
    setRelation('Pasangan');
    setAllowance('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    try {
      await saveMember(
        {
          name: name.trim(),
          relation,
          monthlyAllowance: Math.max(0, Number(allowance) || 0),
        },
        editing?.id
      );
      reset();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      <form
        onSubmit={(e) => void handleSubmit(e)}
        className="rounded-2xl bg-[#242426] border border-white/[0.08] p-4 space-y-3"
      >
        <div className="flex items-center justify-between">
          <p className="text-xs font-semibold text-[#F5F5F7]">
            {editing ? `Edit Anggota (${editing.name})` : 'Tambah Anggota Dompet'}
          </p>
          {editing && (
            <button
              type="button"
              onClick={reset}
              className="text-xs text-[#8E8E93] hover:text-[#F5F5F7] cursor-pointer"
            >
              Batal
            </button>
          )}
        </div>

        <input
          type="text"
          required
          maxLength={FIELD_LIMITS.memberName}
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Nama anggota"
          className="apple-input w-full rounded-xl px-3.5 py-2.5 text-sm"
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <select
            value={relation}
            onChange={(e) => setRelation(e.target.value)}
            className="apple-input w-full rounded-xl px-3.5 py-2.5 text-sm"
          >
            {RELATIONS.map((r) => (
              <option key={r} value={r} className="bg-[#1C1C1E]">
                {r}
              </option>
            ))}
          </select>
          <input
            type="number"
            min="0"
            step="any"
            value={allowance}
            onChange={(e) => setAllowance(e.target.value)}
            placeholder="Alokasi bulanan (IDR)"
            className="apple-input w-full rounded-xl px-3.5 py-2.5 text-sm tabular-nums"
          />
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl accent-bg text-white text-xs font-medium cursor-pointer disabled:opacity-50"
          >
            <IOS27Plus className="w-3.5 h-3.5" />
            {editing ? 'Simpan' : 'Tambah Anggota'}
          </button>
        </div>
      </form>

      <div className="divide-y divide-white/[0.06]">
        {members.length === 0 ? (
          <p className="text-xs text-[#8E8E93] text-center py-6">
            Belum ada anggota ditambahkan.
          </p>
        ) : (
          members.map((m) => {
            const initials = m.name
              .split(' ')
              .slice(0, 2)
              .map((w) => w[0]?.toUpperCase() || '')
              .join('');
            return (
              <div key={m.id} className="flex items-center justify-between gap-3 py-3.5">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-10 h-10 rounded-full accent-soft-bg accent-text flex items-center justify-center text-xs font-semibold shrink-0">
                    {initials || 'A'}
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[#F5F5F7] truncate">{m.name}</p>
                    <p className="text-xs text-[#8E8E93] truncate">
                      {m.relation}
                      {m.monthlyAllowance > 0 ? ` · Alokasi ${fmt(m.monthlyAllowance)}/bln` : ''}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setEditing(m);
                      setName(m.name);
                      setRelation(m.relation);
                      setAllowance(String(m.monthlyAllowance || ''));
                    }}
                    aria-label={`Edit ${m.name}`}
                    className="w-8 h-8 rounded-lg hover:bg-[#0088FF]/15 text-[#0088FF]/85 hover:text-[#0088FF] flex items-center justify-center cursor-pointer"
                  >
                    <IOS27Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => void deleteMember(m.id)}
                    aria-label={`Hapus ${m.name}`}
                    className="w-8 h-8 rounded-lg hover:bg-[#FF453A]/15 text-[#FF453A]/80 hover:text-[#FF453A] flex items-center justify-center cursor-pointer"
                  >
                    <IOS27Trash className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
