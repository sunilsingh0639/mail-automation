import React, { useState } from 'react';
import { Trash2, Edit2, Check, X, Search, CheckSquare, Square } from 'lucide-react';
import { Button } from '../common/Button';
import { StatusBadge } from '../common/Badge';
import type { Recipient } from '../../types';

interface RecipientTableProps {
  recipients: Recipient[];
  onChange: (recipients: Recipient[]) => void;
}

export function RecipientTable({ recipients, onChange }: RecipientTableProps) {
  const [search, setSearch] = useState('');
  const [editId, setEditId] = useState<string | null>(null);
  const [editEmail, setEditEmail] = useState('');

  const EMAIL_REGEX = /^[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}$/;

  const filtered = recipients.filter(r =>
    r.email.toLowerCase().includes(search.toLowerCase()) ||
    (r.companyName || '').toLowerCase().includes(search.toLowerCase())
  );

  const toggle = (id: string) => onChange(recipients.map(r => r.id === id ? { ...r, isSelected: !r.isSelected } : r));
  const toggleAll = () => {
    const allSelected = filtered.every(r => r.isSelected);
    const ids = new Set(filtered.map(r => r.id));
    onChange(recipients.map(r => ids.has(r.id) ? { ...r, isSelected: !allSelected } : r));
  };
  const remove = (id: string) => onChange(recipients.filter(r => r.id !== id));
  const removeDuplicates = () => {
    const seen = new Set<string>();
    onChange(recipients.filter(r => { if (seen.has(r.email.toLowerCase())) return false; seen.add(r.email.toLowerCase()); return true; }));
  };
  const removeInvalid = () => onChange(recipients.filter(r => r.isValid));

  const startEdit = (r: Recipient) => { setEditId(r.id); setEditEmail(r.email); };
  const saveEdit = (id: string) => {
    const isValid = EMAIL_REGEX.test(editEmail.trim());
    onChange(recipients.map(r => r.id === id ? { ...r, email: editEmail.trim(), isValid, validationError: isValid ? undefined : 'Invalid email' } : r));
    setEditId(null);
  };

  const selected = recipients.filter(r => r.isSelected && r.isValid).length;
  const allFilteredSelected = filtered.length > 0 && filtered.every(r => r.isSelected);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative flex-1 min-w-[200px]">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#A5B3CC]" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search recipients..."
            className="w-full bg-[#0B1529] border border-[rgba(148,163,184,0.18)] rounded-xl pl-9 pr-4 py-2 text-sm text-[#F1F5FF] placeholder-[#A5B3CC]/50 focus:outline-none focus:border-[#2878ED]"
          />
        </div>
        <Button variant="secondary" size="sm" onClick={removeDuplicates}>Remove Duplicates</Button>
        <Button variant="secondary" size="sm" onClick={removeInvalid}>Remove Invalid</Button>
        <Button variant="danger" size="sm" onClick={() => onChange([])}>Clear All</Button>
      </div>

      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-[#A5B3CC]">
        <span>Total: <strong className="text-[#F1F5FF]">{recipients.length}</strong></span>
        <span>Valid: <strong className="text-[#22C55E]">{recipients.filter(r => r.isValid).length}</strong></span>
        <span>Invalid: <strong className="text-[#EF4444]">{recipients.filter(r => !r.isValid).length}</strong></span>
        <span>Selected: <strong className="text-[#2878ED]">{selected}</strong></span>
      </div>

      <div className="overflow-x-auto rounded-xl border border-[rgba(148,163,184,0.18)]">
        <table className="w-full text-sm">
          <thead className="bg-[#0B1529]">
            <tr>
              <th className="py-2.5 px-3 text-left">
                <button onClick={toggleAll} className="text-[#A5B3CC] hover:text-[#F1F5FF]">
                  {allFilteredSelected ? <CheckSquare size={16} className="text-[#2878ED]" /> : <Square size={16} />}
                </button>
              </th>
              {['#', 'Email', 'Company', 'Source', 'Status', 'Actions'].map(h => (
                <th key={h} className="py-2.5 px-3 text-left text-xs font-medium text-[#A5B3CC]">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map((r, i) => (
              <tr key={r.id} className={`border-t border-[rgba(148,163,184,0.05)] ${!r.isValid ? 'opacity-60' : ''} hover:bg-[#0B1529]/50`}>
                <td className="py-2.5 px-3">
                  <button onClick={() => toggle(r.id)} className="text-[#A5B3CC] hover:text-[#2878ED]">
                    {r.isSelected ? <CheckSquare size={16} className="text-[#2878ED]" /> : <Square size={16} />}
                  </button>
                </td>
                <td className="py-2.5 px-3 text-[#A5B3CC] text-xs">{i + 1}</td>
                <td className="py-2.5 px-3">
                  {editId === r.id ? (
                    <div className="flex items-center gap-1">
                      <input
                        value={editEmail}
                        onChange={e => setEditEmail(e.target.value)}
                        className="w-40 max-w-[50vw] bg-[#0B1529] border border-[#2878ED] rounded-lg px-2 py-1 text-sm text-[#F1F5FF] focus:outline-none"
                        autoFocus
                      />
                      <button onClick={() => saveEdit(r.id)} className="text-[#22C55E]"><Check size={14} /></button>
                      <button onClick={() => setEditId(null)} className="text-[#EF4444]"><X size={14} /></button>
                    </div>
                  ) : (
                    <span className={`break-all ${r.isValid ? 'text-[#F1F5FF]' : 'text-[#EF4444]'}`}>{r.email}</span>
                  )}
                  {r.validationError && <p className="text-xs text-[#EF4444]">{r.validationError}</p>}
                </td>
                <td className="py-2.5 px-3 text-[#A5B3CC]">{r.companyName || '—'}</td>
                <td className="py-2.5 px-3">
                  <span className={`text-xs px-2 py-0.5 rounded-full ${
                    r.source === 'manual' ? 'bg-[#2878ED]/10 text-[#2878ED]' :
                    r.source === 'ocr' ? 'bg-[#10B9D4]/10 text-[#10B9D4]' :
                    'bg-[#22C55E]/10 text-[#22C55E]'
                  }`}>{r.source}</span>
                </td>
                <td className="py-2.5 px-3">
                  <StatusBadge status={r.isValid ? (r.previouslySent ? 'sent' : 'pending') : 'failed'} />
                </td>
                <td className="py-2.5 px-3">
                  <div className="flex gap-1">
                    <button aria-label={`Edit ${r.email}`} onClick={() => startEdit(r)} className="flex h-11 w-11 items-center justify-center text-[#A5B3CC] hover:text-[#2878ED]"><Edit2 size={14} /></button>
                    <button aria-label={`Remove ${r.email}`} onClick={() => remove(r.id)} className="flex h-11 w-11 items-center justify-center text-[#A5B3CC] hover:text-[#EF4444]"><Trash2 size={14} /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <div className="text-center py-8 text-[#A5B3CC] text-sm">No recipients found</div>
        )}
      </div>
    </div>
  );
}
