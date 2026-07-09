/**
 * BeveragesOverlay — Cocktail & Bevande section
 * Single-page scrollable view with inline settings (auth-gated, same pattern as WineOverlay).
 */
import React, { useState, useRef, useEffect, useCallback, useSyncExternalStore } from 'react';
import { getRecentColors, addRecentColor, onRecentColorsUpdated } from '../../lib/recentColors';
import {
  X, Settings, Plus, Trash2, Eye, EyeOff,
  ChevronUp, ChevronDown, Loader2, Check, Image as ImageIcon,
} from 'lucide-react';
import { useStore, BeveragesState, DrinkCategory, DrinkItem } from '../../lib/store';
import { useLanguage } from '../../lib/languageContext';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
const genId = () => 'bev_' + Math.random().toString(36).slice(2, 10);
const ADMIN_PW_VERIFY_URL = '/api/menu/verify';

// ---------------------------------------------------------------------------
// Shared mini-components (local)
// ---------------------------------------------------------------------------
function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
      <span style={{ fontSize: '0.72rem', color: 'rgba(255,255,255,0.45)', width: 100, flexShrink: 0 }}>{label}</span>
      <div style={{ flex: 1 }}>{children}</div>
    </div>
  );
}

function Slider({ label, value, min, max, step, display, onChange }: {
  label: string; value: number; min: number; max: number;
  step: number; display: string; onChange: (v: number) => void;
}) {
  return (
    <div style={{ marginBottom: 10 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem', color: 'rgba(255,255,255,0.45)', marginBottom: 4 }}>
        <span>{label}</span><span>{display}</span>
      </div>
      <input type="range" min={min} max={max} step={step} value={value}
        onChange={e => onChange(Number(e.target.value))}
        style={{ width: '100%', accentColor: '#d4a843' }} />
    </div>
  );
}

function SectionBox({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div style={{ marginBottom: 16, padding: '12px 14px', borderRadius: 10, background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
      <p style={{ fontSize: '0.7rem', letterSpacing: '0.2em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.35)', marginBottom: 10 }}>{title}</p>
      {children}
    </div>
  );
}

const recentColorsSnapshot = () => getRecentColors();
const recentColorsSubscribe = (cb: () => void) => onRecentColorsUpdated(cb);

function ColorRow({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  const recentColors = useSyncExternalStore(recentColorsSubscribe, recentColorsSnapshot);
  const [draft, setDraft] = useState(value);

  // Keep draft in sync when value changes from outside
  useEffect(() => { setDraft(value); }, [value]);

  const pick = (hex: string) => {
    addRecentColor(hex);
    onChange(hex);
  };

  const commitDraft = (raw: string) => {
    const trimmed = raw.trim();
    const hex = trimmed.startsWith('#') ? trimmed : `#${trimmed}`;
    if (/^#[0-9a-fA-F]{6}$/.test(hex)) {
      pick(hex);
      setDraft(hex);
    } else {
      setDraft(value); // revert if invalid
    }
  };

  return (
    <Row label={label}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        <input type="color" value={value} onChange={e => pick(e.target.value)}
          style={{ width: 30, height: 30, padding: 2, borderRadius: 6, border: 'none', cursor: 'pointer', background: 'transparent' }} />
        <input
          type="text"
          value={draft}
          onChange={e => setDraft(e.target.value)}
          onBlur={e => commitDraft(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter') { commitDraft((e.target as HTMLInputElement).value); (e.target as HTMLInputElement).blur(); } }}
          spellCheck={false}
          style={{
            width: 88, fontSize: '0.72rem', fontFamily: 'monospace',
            background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.15)',
            borderRadius: 5, padding: '3px 6px', color: 'rgba(255,255,255,0.8)',
            outline: 'none', letterSpacing: '0.04em',
          }}
        />
      </div>
      {recentColors.length > 0 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, marginTop: 6 }}>
          {recentColors.map(c => (
            <button
              key={c}
              title={c}
              onClick={() => pick(c)}
              style={{
                width: 18, height: 18,
                background: c,
                border: c.toLowerCase() === value.toLowerCase()
                  ? '2px solid #fff'
                  : '2px solid rgba(255,255,255,0.2)',
                borderRadius: 4,
                cursor: 'pointer',
                padding: 0,
                flexShrink: 0,
              }}
            />
          ))}
        </div>
      )}
    </Row>
  );
}

// ── Font selector ──────────────────────────────────────────────────────────
const FONT_OPTIONS: { value: string; label: string }[] = [
  { value: 'inherit',                              label: 'Eredita dal menù' },
  { value: 'var(--app-font-title, serif)',        label: 'Titolo menù' },
  { value: 'var(--app-font-heading, serif)',       label: 'Intestazione menù' },
  { value: 'var(--app-font-body, sans-serif)',     label: 'Corpo menù' },
  { value: 'var(--app-font-prices, serif)',        label: 'Prezzi menù' },
  { value: 'var(--app-font-buttons, sans-serif)',  label: 'Pulsanti menù' },
  { value: 'serif',                                label: 'Serif generico' },
  { value: 'sans-serif',                           label: 'Sans-serif generico' },
  { value: 'monospace',                            label: 'Monospace' },
];

function FontRow({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  const selectStyle: React.CSSProperties = {
    width: '100%', background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.12)',
    borderRadius: 6, padding: '5px 8px', color: '#fff', fontSize: '0.75rem', outline: 'none', cursor: 'pointer',
  };
  return (
    <Row label={label}>
      <select value={value} onChange={e => onChange(e.target.value)} style={selectStyle}>
        {FONT_OPTIONS.map(o => (
          <option key={o.value} value={o.value} style={{ background: '#1f2937', color: '#fff' }}>{o.label}</option>
        ))}
      </select>
    </Row>
  );
}

// ── Canvas-based image color extractor ────────────────────────────────────
function extractColorsFromDataUrl(dataUrl: string): Promise<string[]> {
  return new Promise(resolve => {
    const img = new Image();
    img.onload = () => {
      const size = 80;
      const canvas = document.createElement('canvas');
      canvas.width = size; canvas.height = size;
      const ctx = canvas.getContext('2d');
      if (!ctx) { resolve([]); return; }
      ctx.drawImage(img, 0, 0, size, size);
      const { data } = ctx.getImageData(0, 0, size, size);
      const buckets: Record<string, number> = {};
      for (let i = 0; i < data.length; i += 4) {
        const a = data[i + 3];
        if (a < 80) continue; // skip near-transparent
        // Quantise to 24-steps so similar colours merge
        const r = Math.round(data[i]     / 24) * 24;
        const g = Math.round(data[i + 1] / 24) * 24;
        const b = Math.round(data[i + 2] / 24) * 24;
        const key = `${r},${g},${b}`;
        buckets[key] = (buckets[key] || 0) + 1;
      }
      const top = Object.entries(buckets)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 8)
        .map(([k]) => {
          const [r, g, b] = k.split(',').map(Number);
          return '#' + [r, g, b].map(n => Math.min(255, n).toString(16).padStart(2, '0')).join('');
        });
      resolve(top);
    };
    img.onerror = () => resolve([]);
    img.src = dataUrl;
  });
}

// Narrowed union so assignColor only accepts actual color string fields
type BevColorField = 'bgColor' | 'accentColor' | 'titleColor' | 'categoryColor' | 'itemNameColor' | 'priceColor' | 'descColor';

const COLOR_TARGETS: { key: BevColorField; label: string }[] = [
  { key: 'bgColor',       label: 'Sfondo' },
  { key: 'accentColor',   label: 'Accento' },
  { key: 'titleColor',    label: 'Titolo' },
  { key: 'categoryColor', label: 'Categoria' },
  { key: 'itemNameColor', label: 'Nome' },
  { key: 'priceColor',    label: 'Prezzo' },
  { key: 'descColor',     label: 'Desc.' },
];

function ImageColorExtractor({
  logoUrl, onAssign,
}: { logoUrl: string; onAssign: (color: string, field: BevColorField) => void }) {
  const [colors,   setColors]   = useState<string[]>([]);
  const [loading,  setLoading]  = useState(false);
  const [selected, setSelected] = useState<string | null>(null);

  const extract = async () => {
    setLoading(true); setSelected(null);
    const c = await extractColorsFromDataUrl(logoUrl);
    setColors(c);
    setLoading(false);
  };

  const btnBase: React.CSSProperties = {
    padding: '4px 8px', borderRadius: 5, border: '1px solid rgba(255,255,255,0.14)',
    background: 'rgba(255,255,255,0.06)', color: 'rgba(255,255,255,0.75)',
    cursor: 'pointer', fontSize: '0.68rem',
  };

  return (
    <div style={{ marginTop: 10 }}>
      <button
        onClick={extract} disabled={loading}
        style={{ ...btnBase, width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 5, padding: '6px 0', opacity: loading ? 0.6 : 1 }}
      >
        <ImageIcon size={12} />
        {loading ? 'Estrazione in corso…' : 'Cattura colori dall\'immagine'}
      </button>

      {colors.length > 0 && (
        <div style={{ marginTop: 8 }}>
          {/* Swatches */}
          <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
            {colors.map(c => (
              <button key={c} onClick={() => setSelected(selected === c ? null : c)} title={c}
                style={{
                  width: 28, height: 28, borderRadius: 5, background: c, cursor: 'pointer', flexShrink: 0,
                  border: selected === c ? '2px solid #fff' : '2px solid rgba(255,255,255,0.15)',
                  boxShadow: selected === c ? `0 0 0 1px ${c}` : 'none',
                  transition: 'border 0.12s',
                }}
              />
            ))}
          </div>

          {/* Field assignment */}
          {selected && (
            <div style={{ marginTop: 8, padding: '8px 10px', borderRadius: 7, background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.09)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
                <div style={{ width: 16, height: 16, borderRadius: 3, background: selected, flexShrink: 0 }} />
                <span style={{ fontSize: '0.68rem', color: 'rgba(255,255,255,0.5)' }}>Assegna a…</span>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                {COLOR_TARGETS.map(t => (
                  <button key={t.key} onClick={() => { onAssign(selected, t.key); setSelected(null); }}
                    style={{ ...btnBase, fontSize: '0.67rem' }}>
                    {t.label}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function TextInput({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder?: string }) {
  return (
    <input type="text" value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder}
      style={{
        width: '100%', background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.12)',
        borderRadius: 7, padding: '7px 10px', color: '#fff', fontSize: '0.82rem', outline: 'none',
      }}
    />
  );
}

// ---------------------------------------------------------------------------
// Main overlay
// ---------------------------------------------------------------------------
export function BeveragesOverlay({ onClose }: { onClose: () => void }) {
  const { state, saveBeveragesToServer } = useStore();

  const [local, setLocal]               = useState<BeveragesState>(state.beverages);
  const [showSettings, setShowSettings] = useState(false);

  // Race-condition guard (same pattern as WineOverlay)
  const isSavingRef = useRef(false);
  const pendingRef  = useRef<BeveragesState | null>(null);
  // Dirty flag: prevents server-poll updates from overwriting in-progress local edits
  const isDirtyRef  = useRef(false);

  useEffect(() => {
    if (isSavingRef.current) { pendingRef.current = state.beverages; return; }
    if (isDirtyRef.current) return;   // user has unsaved edits — keep them
    setLocal(state.beverages);
  }, [state.beverages]);

  // Wrap setLocal so any user-driven change marks the form as dirty
  const handleLocalChange = useCallback((updated: BeveragesState) => {
    isDirtyRef.current = true;
    setLocal(updated);
  }, []);

  const handleSave = useCallback(async (updated: BeveragesState) => {
    isSavingRef.current = true;
    try {
      await saveBeveragesToServer(updated);
      isDirtyRef.current = false;   // clean after successful save
    } finally {
      isSavingRef.current = false;
      if (pendingRef.current) { setLocal(pendingRef.current); pendingRef.current = null; }
    }
  }, [saveBeveragesToServer]);

  const accent = local.accentColor;

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%', background: local.bgColor, overflow: 'hidden' }}>

      {/* ── Double background vignette ── */}
      {local.doubleBg && (
        <div style={{
          position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 1,
          background: 'radial-gradient(ellipse at center, transparent 30%, rgba(0,0,0,0.55) 100%), linear-gradient(to bottom, rgba(255,255,255,0.04) 0%, transparent 40%, rgba(0,0,0,0.25) 100%)',
        }} />
      )}

      {/* ── Close button ── */}
      <button
        onClick={onClose}
        style={{
          position: 'absolute', top: 8, left: 10, zIndex: 50,
          display: 'flex', alignItems: 'center', gap: 5,
          padding: '4px 10px 4px 6px', borderRadius: 99,
          border: `1px solid ${accent}38`, background: 'rgba(0,0,0,0.32)',
          backdropFilter: 'blur(8px)', cursor: 'pointer',
          color: accent, fontSize: '0.7rem', letterSpacing: '0.12em',
        }}
        onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.background = `${accent}28`; }}
        onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background = 'rgba(0,0,0,0.32)'; }}
      >
        <X size={11} strokeWidth={2} />
        <span style={{ textTransform: 'uppercase', letterSpacing: '0.1em', fontFamily: 'var(--app-font-buttons, serif)' }}>Chiudi</span>
      </button>

      {/* ── Settings gear ── */}
      <button
        onClick={() => setShowSettings(true)}
        style={{
          position: 'absolute', top: 8, right: 10, zIndex: 50,
          width: 30, height: 30, borderRadius: '50%',
          border: `1px solid ${accent}38`, background: 'rgba(0,0,0,0.32)',
          backdropFilter: 'blur(8px)', cursor: 'pointer',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          color: 'rgba(255,255,255,0.4)',
        }}
        onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.color = '#fff'; }}
        onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.color = 'rgba(255,255,255,0.4)'; }}
        aria-label="Impostazioni bevande"
      >
        <Settings size={13} />
      </button>

      {/* ── Scrollable content ── */}
      <div style={{ position: 'relative', zIndex: 2, width: '100%', height: '100%', overflowY: 'auto', paddingTop: '3rem', paddingBottom: '3rem' }}>
        <BeveragesView bev={local} />
      </div>

      {/* ── Settings panel (slides over) ── */}
      {showSettings && (
        <BeveragesSettings
          bev={local}
          onChange={handleLocalChange}
          onSave={handleSave}
          onClose={() => setShowSettings(false)}
        />
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Public view
// ---------------------------------------------------------------------------
function BeveragesView({ bev }: { bev: BeveragesState }) {
  const accent = bev.accentColor;
  const { translatedContent } = useLanguage();

  return (
    <div style={{ maxWidth: 560, margin: '0 auto', padding: '0 1.5rem' }}>
      {/* Header */}
      <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
        {bev.logoUrl && (
          <div style={{ marginBottom: '0.4rem' }}>
            <img src={bev.logoUrl} alt="logo"
              style={{ width: bev.logoSize, height: bev.logoSize, objectFit: 'contain', margin: '0 auto', display: 'block' }} />
          </div>
        )}
        <h1 style={{
          fontFamily: bev.titleFont || 'var(--app-font-title, serif)',
          fontSize: `${bev.titleSize}rem`,
          color: bev.titleColor,
          fontWeight: 400,
          letterSpacing: '0.08em',
          margin: '0 0 1rem',
          textTransform: 'uppercase',
        }}>{bev.title}</h1>
      </div>

      {/* Categories */}
      {bev.categories.map(cat => {
        const visible = cat.items.filter(i => i.visible);
        if (!visible.length) return null;
        const catDisplayName = translatedContent?.bevCategories[cat.id] ?? cat.name;
        return (
          <div key={cat.id} style={{ marginBottom: '2rem' }}>
            {/* Category heading */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: '0.8rem' }}>
              <div style={{ width: 18, height: 1, background: accent, opacity: 0.5 }} />
              <h3 style={{
                fontFamily: bev.categoryFont || 'var(--app-font-heading, serif)',
                fontSize: `${bev.categorySize}rem`,
                color: bev.categoryColor,
                letterSpacing: '0.25em',
                textTransform: 'uppercase',
                margin: 0,
                fontWeight: 700,
              }}>{catDisplayName}</h3>
              <div style={{ flex: 1, height: 1, background: accent, opacity: 0.2 }} />
            </div>

            {/* Items */}
            {visible.map(item => {
              const tItem = translatedContent?.bevItems[item.id];
              const itemName = tItem?.name || item.name;
              const itemDesc = tItem !== undefined ? tItem.description : item.description;
              return (
              <div key={item.id} style={{ padding: '0.45rem 0' }}>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: 4 }}>
                  <span style={{
                    fontFamily: bev.itemNameFont || 'inherit',
                    fontSize: `${bev.itemNameSize}rem`,
                    color: bev.itemNameColor,
                    fontWeight: 500,
                    fontStyle: 'var(--app-font-item-name-style, normal)' as React.CSSProperties['fontStyle'],
                    flexShrink: 0,
                  }}>{itemName}</span>
                  <span style={{
                    flex: 1,
                    borderBottom: `1px dotted ${accent}60`,
                    marginBottom: 3,
                    minWidth: 12,
                  }} />
                  {item.price && (
                    <span style={{
                      fontFamily: bev.priceFont || 'var(--app-font-prices, serif)',
                      fontSize: `${bev.priceSize}rem`,
                      color: bev.priceColor,
                      whiteSpace: 'nowrap',
                      fontWeight: 600,
                      flexShrink: 0,
                    }}>{item.price}</span>
                  )}
                </div>
                {itemDesc && (
                  <div style={{
                    fontFamily: bev.itemNameFont || 'inherit',
                    fontSize: `${bev.descSize}rem`,
                    color: bev.descColor || bev.itemNameColor,
                    marginTop: 2,
                    lineHeight: 1.45,
                    fontStyle: 'var(--app-font-item-name-style, normal)' as React.CSSProperties['fontStyle'],
                  }}>{itemDesc}</div>
                )}
              </div>
            );})}

          </div>
        );
      })}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Settings panel
// ---------------------------------------------------------------------------
function BeveragesSettings({
  bev, onChange, onSave, onClose,
}: {
  bev: BeveragesState;
  onChange: (b: BeveragesState) => void;
  onSave: (b: BeveragesState) => Promise<void>;
  onClose: () => void;
}) {
  const { setAdminPassword } = useStore();
  const [authed,    setAuthed]    = useState(false);
  const [pw,        setPw]        = useState('');
  const [authErr,   setAuthErr]   = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [saveState, setSaveState] = useState<'idle' | 'saving' | 'success' | 'error'>('idle');
  const [openCat,   setOpenCat]   = useState<string | null>(null);
  const [logoZoom,  setLogoZoom]  = useState(false);

  // Logo upload
  const logoInputId = 'bev-logo-input';
  const handleLogoFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => onChange({ ...bev, logoUrl: ev.target?.result as string });
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthLoading(true); setAuthErr('');
    try {
      const r = await fetch(ADMIN_PW_VERIFY_URL, { method: 'POST', headers: { 'X-Admin-Password': pw } });
      if (r.ok) { setAdminPassword(pw); setAuthed(true); }
      else setAuthErr('Password errata. Riprova.');
    } catch { setAuthErr('Errore di connessione.'); }
    finally { setAuthLoading(false); }
  };

  const handleSave = async () => {
    setSaveState('saving');
    try { await onSave(bev); setSaveState('success'); setTimeout(() => setSaveState('idle'), 2500); }
    catch { setSaveState('error'); setTimeout(() => setSaveState('idle'), 3000); }
  };

  const set = <K extends keyof BeveragesState>(k: K, v: BeveragesState[K]) => onChange({ ...bev, [k]: v });
  const assignColor = (color: string, field: BevColorField) => set(field, color);

  // Category CRUD
  const addCat = () => {
    const id = 'bcat_' + genId();
    onChange({ ...bev, categories: [...bev.categories, { id, name: 'Nuova categoria', items: [] }] });
    setOpenCat(id);
  };
  const delCat = (id: string) => onChange({ ...bev, categories: bev.categories.filter(c => c.id !== id) });
  const renameCat = (id: string, name: string) =>
    onChange({ ...bev, categories: bev.categories.map(c => c.id === id ? { ...c, name } : c) });
  const moveCat = (idx: number, delta: -1 | 1) => {
    const arr = [...bev.categories];
    const t = idx + delta;
    if (t < 0 || t >= arr.length) return;
    [arr[idx], arr[t]] = [arr[t], arr[idx]];
    onChange({ ...bev, categories: arr });
  };

  // Item CRUD
  const addItem = (catId: string) => {
    const newItem: DrinkItem = { id: genId(), name: 'Nuovo elemento', description: '', price: '', visible: true };
    onChange({ ...bev, categories: bev.categories.map(c => c.id === catId ? { ...c, items: [...c.items, newItem] } : c) });
  };
  const delItem = (catId: string, itemId: string) =>
    onChange({ ...bev, categories: bev.categories.map(c => c.id === catId ? { ...c, items: c.items.filter(i => i.id !== itemId) } : c) });
  const editItem = (catId: string, item: DrinkItem) =>
    onChange({ ...bev, categories: bev.categories.map(c => c.id === catId ? { ...c, items: c.items.map(i => i.id === item.id ? item : i) } : c) });
  const moveItem = (catId: string, idx: number, delta: -1 | 1) => {
    const cat = bev.categories.find(c => c.id === catId);
    if (!cat) return;
    const arr = [...cat.items];
    const t = idx + delta;
    if (t < 0 || t >= arr.length) return;
    [arr[idx], arr[t]] = [arr[t], arr[idx]];
    onChange({ ...bev, categories: bev.categories.map(c => c.id === catId ? { ...c, items: arr } : c) });
  };

  const panelBg    = '#111827';
  const border     = 'rgba(255,255,255,0.09)';
  const accent     = bev.accentColor;
  const inputStyle: React.CSSProperties = {
    width: '100%', background: 'rgba(255,255,255,0.07)', border: `1px solid ${border}`,
    borderRadius: 6, padding: '6px 9px', color: '#fff', fontSize: '0.8rem', outline: 'none',
  };

  return (
    <div
      style={{
        position: 'absolute', inset: 0, zIndex: 100,
        display: 'flex', justifyContent: 'flex-end',
        background: 'rgba(0,0,0,0.55)', backdropFilter: 'blur(4px)',
      }}
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div style={{
        width: '100%', maxWidth: 440, height: '100%', background: panelBg,
        borderLeft: `1px solid ${border}`, display: 'flex', flexDirection: 'column',
        fontFamily: 'Inter, sans-serif',
      }}>
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '18px 20px', borderBottom: `1px solid ${border}`, flexShrink: 0 }}>
          <span style={{ fontWeight: 600, color: '#fff', fontSize: '0.95rem' }}>Impostazioni Bevande</span>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(255,255,255,0.4)', padding: 4 }}>
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '20px 20px 0' }}>
          {!authed ? (
            /* ── Auth form ── */
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', padding: '2rem 1rem' }}>
              <div style={{ marginBottom: 24, padding: 16, borderRadius: '50%', background: 'rgba(255,255,255,0.05)' }}>
                <Settings size={36} color="rgba(255,255,255,0.3)" />
              </div>
              <p style={{ color: '#fff', fontSize: '1.2rem', fontWeight: 500, marginBottom: 6 }}>Area Riservata</p>
              <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.82rem', textAlign: 'center', marginBottom: 28 }}>Inserisci la password per modificare la carta bevande</p>
              <form onSubmit={handleAuth} style={{ width: '100%', maxWidth: 300, display: 'flex', flexDirection: 'column', gap: 10 }}>
                <input type="password" value={pw} onChange={e => setPw(e.target.value)} placeholder="Password"
                  style={{ ...inputStyle, padding: '10px 14px', fontSize: '0.9rem', borderColor: authErr ? '#ef4444' : border }}
                  autoFocus />
                {authErr && <p style={{ color: '#f87171', fontSize: '0.75rem', margin: 0 }}>{authErr}</p>}
                <button type="submit" disabled={authLoading}
                  style={{ padding: '10px', borderRadius: 8, background: accent, color: '#000', border: 'none', cursor: 'pointer', fontWeight: 600, fontSize: '0.88rem', opacity: authLoading ? 0.6 : 1 }}>
                  {authLoading ? 'Verifica…' : 'Accedi'}
                </button>
              </form>
            </div>
          ) : (
            /* ── Settings content ── */
            <div style={{ paddingBottom: 24 }}>

              {/* Titolo */}
              <SectionBox title="Titolo">
                <Row label="Testo titolo">
                  <TextInput value={bev.title} onChange={v => set('title', v)} placeholder="es. Cocktail & Bevande" />
                </Row>
              </SectionBox>

              {/* Logo */}
              <SectionBox title="Logo">
                {bev.logoUrl ? (
                  <>
                    {/* Anteprima ingrandita (toggle) */}
                    {logoZoom ? (
                      <div style={{ marginBottom: 10 }}>
                        <div style={{ position: 'relative', width: '100%', borderRadius: 8, overflow: 'hidden', background: 'rgba(255,255,255,0.04)', border: `1px solid ${border}`, padding: '12px 0', display: 'flex', justifyContent: 'center' }}>
                          <img src={bev.logoUrl} alt="logo"
                            style={{ maxWidth: '100%', maxHeight: 220, objectFit: 'contain', display: 'block' }} />
                          <button onClick={() => setLogoZoom(false)}
                            style={{ position: 'absolute', top: 5, right: 5, background: 'rgba(0,0,0,0.55)', border: 'none', borderRadius: '50%', width: 22, height: 22, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'rgba(255,255,255,0.7)' }}>
                            <X size={11} />
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                        {/* Thumbnail — click to zoom */}
                        <button onClick={() => setLogoZoom(true)} title="Ingrandisci anteprima"
                          style={{ padding: 0, background: 'rgba(255,255,255,0.06)', border: `1px solid ${border}`, borderRadius: 6, cursor: 'zoom-in', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', width: 56, height: 56, overflow: 'hidden' }}>
                          <img src={bev.logoUrl} alt="logo" style={{ maxWidth: 52, maxHeight: 52, objectFit: 'contain' }} />
                        </button>
                        <div style={{ flex: 1 }}>
                          <label htmlFor={logoInputId}
                            style={{ display: 'block', textAlign: 'center', padding: '5px 0', marginBottom: 4, borderRadius: 6, background: 'rgba(255,255,255,0.07)', border: `1px solid ${border}`, color: 'rgba(255,255,255,0.7)', cursor: 'pointer', fontSize: '0.72rem' }}>
                            Cambia logo
                          </label>
                          <button onClick={() => set('logoUrl', '')}
                            style={{ display: 'block', width: '100%', padding: '5px 0', borderRadius: 6, background: 'rgba(248,113,113,0.08)', border: '1px solid rgba(248,113,113,0.25)', color: '#f87171', cursor: 'pointer', fontSize: '0.72rem' }}>
                            Rimuovi
                          </button>
                        </div>
                      </div>
                    )}
                    <Slider label="Dimensione logo" value={bev.logoSize} min={30} max={300} step={4}
                      display={`${bev.logoSize}px`} onChange={v => set('logoSize', v)} />
                    <ImageColorExtractor logoUrl={bev.logoUrl} onAssign={assignColor} />
                  </>
                ) : (
                  <label htmlFor={logoInputId}
                    style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, width: '100%', padding: '10px 0', border: `1px dashed ${border}`, borderRadius: 8, color: 'rgba(255,255,255,0.35)', cursor: 'pointer', fontSize: '0.75rem', marginBottom: 10 }}>
                    <ImageIcon size={14} /> Aggiungi logo
                  </label>
                )}
                <input id={logoInputId} type="file" accept="image/*" onChange={handleLogoFile} style={{ display: 'none' }} />
              </SectionBox>

              {/* Sfondo & Accento */}
              <SectionBox title="Sfondo & Accento">
                <ColorRow label="Sfondo"  value={bev.bgColor}     onChange={v => set('bgColor', v)} />
                <ColorRow label="Accento" value={bev.accentColor} onChange={v => set('accentColor', v)} />
                <Row label="Doppio sfondo">
                  <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={bev.doubleBg}
                      onChange={() => set('doubleBg', !bev.doubleBg)}
                      style={{ width: 15, height: 15, accentColor: '#d4a843', cursor: 'pointer' }}
                    />
                    <span style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.6)' }}>Effetto profondità vignette</span>
                  </label>
                </Row>
              </SectionBox>

              {/* Testi — font + dimensione + colore per elemento */}
              <SectionBox title="Testi">
                {/* Titolo */}
                <p style={{ fontSize: '0.68rem', letterSpacing: '0.15em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.3)', marginBottom: 6 }}>Titolo</p>
                <FontRow  label="Font"       value={bev.titleFont    || 'var(--app-font-title, serif)'}   onChange={v => set('titleFont', v)} />
                <Slider   label="Dimensione" value={bev.titleSize}    min={1.0} max={4.0} step={0.1}  display={`${bev.titleSize.toFixed(1)}rem`}   onChange={v => set('titleSize', v)} />
                <ColorRow label="Colore"     value={bev.titleColor}   onChange={v => set('titleColor', v)} />

                <div style={{ height: 1, background: 'rgba(255,255,255,0.07)', margin: '10px 0' }} />

                {/* Categoria */}
                <p style={{ fontSize: '0.68rem', letterSpacing: '0.15em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.3)', marginBottom: 6 }}>Categoria</p>
                <FontRow  label="Font"       value={bev.categoryFont  || 'var(--app-font-heading, serif)'} onChange={v => set('categoryFont', v)} />
                <Slider   label="Dimensione" value={bev.categorySize} min={0.5} max={1.6} step={0.02} display={`${bev.categorySize.toFixed(2)}rem`} onChange={v => set('categorySize', v)} />
                <ColorRow label="Colore"     value={bev.categoryColor} onChange={v => set('categoryColor', v)} />

                <div style={{ height: 1, background: 'rgba(255,255,255,0.07)', margin: '10px 0' }} />

                {/* Nome bevanda */}
                <p style={{ fontSize: '0.68rem', letterSpacing: '0.15em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.3)', marginBottom: 6 }}>Nome bevanda</p>
                <FontRow  label="Font"       value={bev.itemNameFont  || 'inherit'}                       onChange={v => set('itemNameFont', v)} />
                <Slider   label="Dimensione" value={bev.itemNameSize} min={0.6} max={2.0} step={0.02} display={`${bev.itemNameSize.toFixed(2)}rem`} onChange={v => set('itemNameSize', v)} />
                <ColorRow label="Colore"     value={bev.itemNameColor} onChange={v => set('itemNameColor', v)} />

                <div style={{ height: 1, background: 'rgba(255,255,255,0.07)', margin: '10px 0' }} />

                {/* Prezzo */}
                <p style={{ fontSize: '0.68rem', letterSpacing: '0.15em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.3)', marginBottom: 6 }}>Prezzo</p>
                <FontRow  label="Font"       value={bev.priceFont     || 'var(--app-font-prices, serif)'} onChange={v => set('priceFont', v)} />
                <Slider   label="Dimensione" value={bev.priceSize}    min={0.6} max={2.0} step={0.02} display={`${bev.priceSize.toFixed(2)}rem`}    onChange={v => set('priceSize', v)} />
                <ColorRow label="Colore"     value={bev.priceColor}   onChange={v => set('priceColor', v)} />

                <div style={{ height: 1, background: 'rgba(255,255,255,0.07)', margin: '10px 0' }} />

                {/* Descrizione — stessa font del nome, colore indipendente */}
                <p style={{ fontSize: '0.68rem', letterSpacing: '0.15em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.3)', marginBottom: 6 }}>Descrizione</p>
                <Slider   label="Dimensione" value={bev.descSize}     min={0.5} max={1.4} step={0.02} display={`${bev.descSize.toFixed(2)}rem`}     onChange={v => set('descSize', v)} />
                <ColorRow label="Colore"     value={bev.descColor || bev.itemNameColor} onChange={v => set('descColor', v)} />
              </SectionBox>

              {/* ── CATEGORIE E BEVANDE ── */}
              <SectionBox title="Categorie & Bevande">
                {bev.categories.map((cat, catIdx) => (
                  <div key={cat.id} style={{ marginBottom: 10, borderRadius: 8, border: `1px solid ${border}`, background: 'rgba(255,255,255,0.03)', overflow: 'hidden' }}>
                    {/* Category header row */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 10px', background: 'rgba(255,255,255,0.04)', borderBottom: openCat === cat.id ? `1px solid ${border}` : 'none' }}>
                      <button onClick={() => setOpenCat(openCat === cat.id ? null : cat.id)}
                        style={{ flex: 1, textAlign: 'left', background: 'none', border: 'none', cursor: 'pointer', color: '#fff', fontSize: '0.82rem', fontWeight: 500, padding: 0 }}>
                        {cat.name} <span style={{ color: 'rgba(255,255,255,0.3)', fontSize: '0.7rem' }}>({cat.items.length})</span>
                      </button>
                      <button onClick={() => moveCat(catIdx, -1)} disabled={catIdx === 0}
                        style={{ padding: 3, background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(255,255,255,0.35)', opacity: catIdx === 0 ? 0.2 : 1 }}>
                        <ChevronUp size={13} />
                      </button>
                      <button onClick={() => moveCat(catIdx, 1)} disabled={catIdx === bev.categories.length - 1}
                        style={{ padding: 3, background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(255,255,255,0.35)', opacity: catIdx === bev.categories.length - 1 ? 0.2 : 1 }}>
                        <ChevronDown size={13} />
                      </button>
                      <button onClick={() => delCat(cat.id)}
                        style={{ padding: 3, background: 'none', border: 'none', cursor: 'pointer', color: '#f87171' }}>
                        <Trash2 size={13} />
                      </button>
                    </div>

                    {/* Expanded category content */}
                    {openCat === cat.id && (
                      <div style={{ padding: '10px 10px 6px' }}>
                        {/* Rename */}
                        <div style={{ marginBottom: 10 }}>
                          <TextInput value={cat.name} onChange={v => renameCat(cat.id, v)} placeholder="Nome categoria" />
                        </div>

                        {/* Items */}
                        {cat.items.map((item, itemIdx) => (
                          <div key={item.id} style={{ marginBottom: 8, padding: '8px 10px', borderRadius: 7, background: 'rgba(255,255,255,0.04)', border: `1px solid ${border}` }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginBottom: 6 }}>
                              <span style={{ flex: 1, color: 'rgba(255,255,255,0.45)', fontSize: '0.68rem', textTransform: 'uppercase', letterSpacing: '0.15em' }}>
                                {item.visible ? 'Visibile' : <span style={{ color: '#f87171' }}>Nascosto</span>}
                              </span>
                              <button onClick={() => moveItem(cat.id, itemIdx, -1)} disabled={itemIdx === 0}
                                style={{ padding: 2, background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(255,255,255,0.3)', opacity: itemIdx === 0 ? 0.2 : 1 }}>
                                <ChevronUp size={11} />
                              </button>
                              <button onClick={() => moveItem(cat.id, itemIdx, 1)} disabled={itemIdx === cat.items.length - 1}
                                style={{ padding: 2, background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(255,255,255,0.3)', opacity: itemIdx === cat.items.length - 1 ? 0.2 : 1 }}>
                                <ChevronDown size={11} />
                              </button>
                              <button onClick={() => editItem(cat.id, { ...item, visible: !item.visible })}
                                style={{ padding: 2, background: 'none', border: 'none', cursor: 'pointer', color: item.visible ? 'rgba(255,255,255,0.4)' : '#f87171' }}>
                                {item.visible ? <Eye size={13} /> : <EyeOff size={13} />}
                              </button>
                              <button onClick={() => delItem(cat.id, item.id)}
                                style={{ padding: 2, background: 'none', border: 'none', cursor: 'pointer', color: '#f87171' }}>
                                <Trash2 size={13} />
                              </button>
                            </div>

                            <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                              <input type="text" value={item.name} placeholder="Nome"
                                onChange={e => editItem(cat.id, { ...item, name: e.target.value })}
                                style={{ ...inputStyle, fontWeight: 500 }} />
                              <input type="text" value={item.description} placeholder="Descrizione (opzionale)"
                                onChange={e => editItem(cat.id, { ...item, description: e.target.value })}
                                style={{ ...inputStyle, fontSize: '0.75rem', color: 'rgba(255,255,255,0.65)' }} />
                              <input type="text" value={item.price} placeholder="Prezzo es. 8€"
                                onChange={e => editItem(cat.id, { ...item, price: e.target.value })}
                                style={{ ...inputStyle, width: '50%' }} />
                            </div>
                          </div>
                        ))}

                        {/* Add item */}
                        <button onClick={() => addItem(cat.id)}
                          style={{ width: '100%', padding: '7px 0', borderRadius: 7, border: `1px dashed ${border}`, background: 'none', color: 'rgba(255,255,255,0.35)', cursor: 'pointer', fontSize: '0.78rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 5 }}>
                          <Plus size={12} /> Aggiungi bevanda
                        </button>
                      </div>
                    )}
                  </div>
                ))}

                {/* Add category */}
                <button onClick={addCat}
                  style={{ width: '100%', padding: '9px 0', borderRadius: 8, border: `1px dashed ${border}`, background: 'none', color: 'rgba(255,255,255,0.35)', cursor: 'pointer', fontSize: '0.8rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, marginTop: 4 }}>
                  <Plus size={14} /> Aggiungi categoria
                </button>
              </SectionBox>
            </div>
          )}
        </div>

        {/* Save footer */}
        {authed && (
          <div style={{ flexShrink: 0, padding: '12px 20px', borderTop: `1px solid ${border}`, background: panelBg }}>
            <button
              onClick={handleSave}
              disabled={saveState === 'saving'}
              style={{
                width: '100%', padding: '11px', borderRadius: 8,
                fontWeight: 600, fontSize: '0.88rem', letterSpacing: '0.05em',
                cursor: saveState === 'saving' ? 'not-allowed' : 'pointer',
                opacity: saveState === 'saving' ? 0.6 : 1, border: 'none',
                background: saveState === 'success' ? 'rgba(74,222,128,0.15)'
                          : saveState === 'error'   ? 'rgba(248,113,113,0.15)'
                          : accent,
                color:   saveState === 'success' ? '#4ade80'
                       : saveState === 'error'   ? '#f87171'
                       : '#000',
              }}
            >
              {saveState === 'saving'  ? <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}><Loader2 size={14} className="animate-spin" /> Salvataggio…</span>
              : saveState === 'success' ? '✓ Salvato'
              : saveState === 'error'   ? '✗ Errore, riprova'
              : 'Salva modifiche'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
