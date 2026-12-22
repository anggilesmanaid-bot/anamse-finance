import React, { useState } from 'react';
import { IOS27Pencil, IOS27Plus, IOS27Trash } from '../ui/IOS27Icon';
import { useFinance } from '../../context/FinanceContext';
import {
  ACCOUNT_COLORS,
  FIELD_LIMITS,
  type CategoryItem,
  type TransactionType,
} from '../../types/finance';
import { CATEGORY_ICON_NAMES, CategoryIcon, OneUICategoryBadge } from '../ui/CategoryIcon';

export function KategoriPanel() {
  const { categories, saveCategory, deleteCategory } = useFinance();
  const [filterType, setFilterType] = useState<TransactionType>('pengeluaran');
  const [editing, setEditing] = useState<CategoryItem | null>(null);
  const [name, setName] = useState('');
  const [icon, setIcon] = useState('Tag');
  const [color, setColor] = useState(ACCOUNT_COLORS[0]);
  const [saving, setSaving] = useState(false);

  const visible = categories.filter((c) => c.type === filterType);

  const resetForm = () => {
    setEditing(null);
    setName('');
    setIcon('Tag');
    setColor(ACCOUNT_COLORS[0]);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    try {
      await saveCategory(
        {
          name: name.trim(),
          type: editing ? editing.type : filterType,
          icon,
          color,
        },
        editing?.id
      );
      resetForm();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-black/50 border border-white/[0.06]">
        {(['pengeluaran', 'pemasukan'] as TransactionType[]).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => {
              setFilterType(t);
              resetForm();
            }}
            className={`py-2 rounded-lg text-xs font-medium capitalize transition-colors cursor-pointer ${
              filterType === t
                ? 'bg-[#2C2C2E] text-[#F5F5F7]'
                : 'text-[#8E8E93] hover:text-[#F5F5F7]'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {/* Add/Edit Form */}
      <form
        onSubmit={(e) => void handleSubmit(e)}
        className="rounded-2xl bg-[#242426] border border-white/[0.08] p-4 space-y-3.5"
      >
        <div className="flex items-center justify-between">
          <p className="text-xs font-semibold text-[#F5F5F7]">
            {editing ? `Edit Kategori (${editing.name})` : `Tambah Kategori ${filterType}`}
          </p>
          {editing && (
            <button
              type="button"
              onClick={resetForm}
              className="text-xs text-[#8E8E93] hover:text-[#F5F5F7] cursor-pointer"
            >
              Batal
            </button>
          )}
        </div>

        <input
          type="text"
          required
          maxLength={FIELD_LIMITS.categoryName}
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Nama kategori"
          className="apple-input w-full rounded-xl px-3.5 py-2.5 text-sm"
        />

        <div className="flex items-center gap-1.5 flex-wrap">
          {CATEGORY_ICON_NAMES.map((ic) => (
            <button
              key={ic}
              type="button"
              onClick={() => setIcon(ic)}
              aria-label={`Ikon ${ic}`}
              className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors cursor-pointer ${
                icon === ic
                  ? 'border border-white/25 text-white'
                  : 'bg-[#1C1C1E] text-[#A1A1A6] hover:text-[#F5F5F7]'
              }`}
              style={
                icon === ic
                  ? {
                      background: `linear-gradient(155deg, ${color} 0%, ${color}C4 100%)`,
                      boxShadow: `0 4px 10px ${color}40`,
                    }
                  : undefined
              }
            >
              <CategoryIcon name={ic} className="w-3.5 h-3.5" />
            </button>
          ))}
        </div>

        <div className="flex items-center justify-between gap-3 pt-1">
          <div className="flex items-center gap-2 flex-wrap">
            {ACCOUNT_COLORS.map((hex) => (
              <button
                key={hex}
                type="button"
                onClick={() => setColor(hex)}
                aria-label={`Warna ${hex}`}
                className={`w-5 h-5 rounded-full cursor-pointer ${
                  color === hex ? 'ring-2 ring-white ring-offset-2 ring-offset-[#242426]' : ''
                }`}
                style={{ backgroundColor: hex }}
              />
            ))}
          </div>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl accent-bg text-white text-xs font-medium cursor-pointer disabled:opacity-50 whitespace-nowrap"
          >
            <IOS27Plus className="w-3.5 h-3.5" />
            {editing ? 'Simpan' : 'Tambah'}
          </button>
        </div>
      </form>

      {/* Category List */}
      <div className="divide-y divide-white/[0.06]">
        {visible.length === 0 ? (
          <p className="text-xs text-[#8E8E93] text-center py-6">
            Belum ada kategori {filterType}.
          </p>
        ) : (
          visible.map((cat) => (
            <div key={cat.id} className="flex items-center justify-between gap-3 py-3">
              <div className="flex items-center gap-3 min-w-0">
                <OneUICategoryBadge
                  iconName={cat.icon}
                  color={cat.color}
                  sizeClass="w-9 h-9"
                  iconClass="w-4 h-4"
                />
                <span className="text-sm font-medium text-[#F5F5F7] truncate">{cat.name}</span>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setEditing(cat);
                    setName(cat.name);
                    setIcon(cat.icon);
                    setColor(cat.color);
                  }}
                  aria-label={`Edit ${cat.name}`}
                  className="w-8 h-8 rounded-lg hover:bg-[#0088FF]/15 text-[#0088FF]/85 hover:text-[#0088FF] flex items-center justify-center cursor-pointer"
                >
                  <IOS27Pencil className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => void deleteCategory(cat.id)}
                  aria-label={`Hapus ${cat.name}`}
                  className="w-8 h-8 rounded-lg hover:bg-[#FF453A]/15 text-[#FF453A]/80 hover:text-[#FF453A] flex items-center justify-center cursor-pointer"
                >
                  <IOS27Trash className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
