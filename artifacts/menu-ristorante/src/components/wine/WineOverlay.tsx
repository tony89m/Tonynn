import React, { useState, useRef, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X, Settings, Eye, EyeOff, Plus, Trash2,
  ChevronDown, ChevronRight, Save, Wine,
} from 'lucide-react';
import { useStore, WineCategory, WineItem, WineListState, defaultWineList } from '../../lib/store';

const EASING: [number, number, number, number] = [0.22, 1, 0.36, 1];
const WINE_ADMIN_PW = 'chef2026';

type WineView = 'cover' | 'list';
type SaveState = 'idle' | 'saving' | 'success' | 'error';

// ─── Tiny uid helper ───────────────────────────────────────────────────────
function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

// ─── Wine illustration SVG ─────────────────────────────────────────────────
function WineIllustration({ color = '#f5ede0' }: { color?: string }) {
  return (
    <svg
      viewBox="0 0 280 290"
      xmlns="http://www.w3.org/2000/svg"
      style={{ width: '100%', maxWidth: 230, filter: 'drop-shadow(0 8px 32px rgba(0,0,0,0.4))' }}
    >
      {/* ── Left glass ─────────────────────────────────────────────── */}
      {/* Bowl */}
      <path
        d="M 16,36 L 84,36 C 84,36 80,118 50,136 C 20,118 16,36 16,36 Z"
        fill={color} opacity={0.9}
      />
      {/* Wine inside glass */}
      <path
        d="M 20,80 L 80,80 C 78,106 64,128 50,136 C 36,128 22,106 20,80 Z"
        fill={color} opacity={0.35}
      />
      {/* Stem */}
      <rect x="46" y="136" width="8" height="32" rx="3" fill={color} opacity={0.9} />
      {/* Base */}
      <rect x="26" y="166" width="48" height="7" rx="3.5" fill={color} opacity={0.9} />

      {/* ── Center bottle ──────────────────────────────────────────── */}
      {/* Cap / foil */}
      <rect x="126" y="4" width="28" height="12" rx="4" fill={color} opacity={0.7} />
      {/* Neck */}
      <rect x="129" y="14" width="22" height="36" rx="3" fill={color} opacity={0.9} />
      {/* Shoulder */}
      <path d="M 129,46 Q 112,60 110,74 L 170,74 Q 168,60 151,46 Z" fill={color} opacity={0.9} />
      {/* Body */}
      <path
        d="M 110,72 L 170,72 L 170,248 Q 170,262 140,262 Q 110,262 110,248 Z"
        rx="6" fill={color} opacity={0.9}
      />
      {/* Label highlight */}
      <rect x="117" y="120" width="46" height="72" rx="4" fill={color} opacity={0.15} />

      {/* ── Right glass ────────────────────────────────────────────── */}
      {/* Bowl */}
      <path
        d="M 196,36 L 264,36 C 264,36 260,118 230,136 C 200,118 196,36 196,36 Z"
        fill={color} opacity={0.9}
      />
      {/* Wine inside glass */}
      <path
        d="M 200,80 L 260,80 C 258,106 244,128 230,136 C 216,128 202,106 200,80 Z"
        fill={color} opacity={0.35}
      />
      {/* Stem */}
      <rect x="226" y="136" width="8" height="32" rx="3" fill={color} opacity={0.9} />
      {/* Base */}
      <rect x="206" y="166" width="48" height="7" rx="3.5" fill={color} opacity={0.9} />
    </svg>
  );
}

// ─── Decorative divider ────────────────────────────────────────────────────
function Divider({ color, style }: { color: string; style?: React.CSSProperties }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, width: '100%', ...style }}>
      <div style={{ flex: 1, height: 1, background: color, opacity: 0.35 }} />
      <Wine size={10} style={{ color, opacity: 0.6 }} />
      <div style={{ flex: 1, height: 1, background: color, opacity: 0.35 }} />
    </div>
  );
}

// ─── WineCover ─────────────────────────────────────────────────────────────
function WineCover({
  wl, onOpen, onSettings,
}: {
  wl: WineListState;
  onOpen: () => void;
  onSettings: () => void;
}) {
  const [pulse, setPulse] = useState(false);
  useEffect(() => {
    const t = setInterval(() => setPulse(p => !p), 1800);
    return () => clearInterval(t);
  }, []);

  return (
    <motion.div
      key="wine-cover"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 0.93, rotateY: -12, transition: { duration: 0.45, ease: EASING } }}
      style={{
        position: 'absolute', inset: 0,
        background: `radial-gradient(ellipse at 50% 30%, #16244a 0%, ${wl.coverBgColor} 70%)`,
        display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center',
        cursor: 'pointer', userSelect: 'none',
        fontFamily: wl.fontFamily,
        color: wl.textLightColor,
        perspective: '1200px',
      }}
      onClick={onOpen}
    >
      {/* Settings gear — top-right */}
      <button
        onClick={e => { e.stopPropagation(); onSettings(); }}
        aria-label="Impostazioni"
        style={{
          position: 'absolute', top: 16, right: 16,
          width: 32, height: 32, borderRadius: '50%',
          border: `1px solid rgba(201,168,76,0.25)`,
          background: 'rgba(0,0,0,0.3)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          cursor: 'pointer', color: wl.accentColor,
        }}
      >
        <Settings size={14} strokeWidth={1.5} />
      </button>

      {/* Top label */}
      <div style={{
        letterSpacing: '0.3em', fontSize: '0.65rem',
        color: wl.accentColor, opacity: 0.85, marginBottom: 10,
        textTransform: 'uppercase',
      }}>
        Ristorante
      </div>

      <Divider color={wl.accentColor} style={{ maxWidth: 220, marginBottom: 28 }} />

      {/* Wine illustration */}
      <div style={{ marginBottom: 28 }}>
        <WineIllustration color={wl.textLightColor} />
      </div>

      {/* "Carta dei Vini" */}
      <div style={{ textAlign: 'center', marginBottom: 6 }}>
        <div style={{
          fontFamily: wl.fontFamily, fontStyle: 'italic',
          fontSize: 'clamp(2rem, 9vw, 3.4rem)',
          fontWeight: 400, lineHeight: 1,
          color: wl.textLightColor,
          textShadow: '0 2px 24px rgba(0,0,0,0.5)',
          letterSpacing: '0.02em',
        }}>
          Carta dei Vini
        </div>
      </div>

      <Divider color={wl.accentColor} style={{ maxWidth: 220, marginTop: 22, marginBottom: 28 }} />

      {/* CTA */}
      <div style={{
        fontSize: '0.65rem', letterSpacing: '0.28em',
        textTransform: 'uppercase',
        color: wl.accentColor,
        opacity: pulse ? 0.9 : 0.5,
        transition: 'opacity 1.6s ease',
      }}>
        Sfoglia il menù
      </div>
    </motion.div>
  );
}

// ─── WineListPage ──────────────────────────────────────────────────────────
function WineListPage({
  wl, onBack, onSettings,
}: {
  wl: WineListState;
  onBack: () => void;
  onSettings: () => void;
}) {
  const visibleCats = wl.categories.filter(
    cat => cat.items.some(it => it.visible),
  );

  return (
    <motion.div
      key="wine-list"
      initial={{ opacity: 0, rotateY: 8, x: '4%' }}
      animate={{ opacity: 1, rotateY: 0, x: '0%', transition: { duration: 0.52, ease: EASING } }}
      exit={{ opacity: 0, transition: { duration: 0.3 } }}
      style={{
        position: 'absolute', inset: 0,
        background: wl.listBgColor,
        overflowY: 'auto',
        fontFamily: wl.fontFamily,
        color: wl.textDarkColor,
        perspective: '1200px',
      }}
    >
      {/* Header */}
      <div style={{
        position: 'sticky', top: 0, zIndex: 10,
        background: wl.listBgColor,
        padding: '14px 20px 10px',
        borderBottom: `1px solid ${wl.accentColor}30`,
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      }}>
        <button
          onClick={onBack}
          style={{
            display: 'flex', alignItems: 'center', gap: 6,
            background: 'none', border: 'none', cursor: 'pointer',
            color: wl.textDarkColor, opacity: 0.55, fontSize: '0.7rem',
            letterSpacing: '0.18em', textTransform: 'uppercase',
            fontFamily: wl.fontFamily,
          }}
        >
          <ChevronRight size={12} style={{ transform: 'rotate(180deg)' }} />
          Copertina
        </button>

        <div style={{
          fontStyle: 'italic', fontSize: '1.05rem', fontWeight: 400,
          color: wl.textDarkColor, letterSpacing: '0.04em',
        }}>
          Carta dei Vini
        </div>

        <button
          onClick={onSettings}
          style={{
            display: 'flex', alignItems: 'center',
            background: 'none', border: 'none', cursor: 'pointer',
            color: wl.textDarkColor, opacity: 0.45,
          }}
        >
          <Settings size={15} strokeWidth={1.5} />
        </button>
      </div>

      {/* Categories */}
      <div style={{ padding: '20px 24px 48px' }}>
        {visibleCats.length === 0 && (
          <div style={{ textAlign: 'center', opacity: 0.4, paddingTop: 60, fontStyle: 'italic' }}>
            Nessun vino disponibile
          </div>
        )}
        {visibleCats.map((cat, ci) => (
          <div key={cat.id} style={{ marginBottom: ci < visibleCats.length - 1 ? 40 : 0 }}>
            {/* Category heading */}
            <div style={{
              textAlign: 'center', marginBottom: 14,
            }}>
              <div style={{
                letterSpacing: '0.25em', fontSize: '0.72rem',
                textTransform: 'uppercase', color: wl.textDarkColor,
                fontWeight: 600, fontStyle: 'normal',
                fontFamily: "'Cinzel', serif",
              }}>
                {cat.name}
              </div>
              <Divider color={wl.accentColor} style={{ marginTop: 8 }} />
            </div>

            {/* Wine items */}
            {cat.items.filter(it => it.visible).map(item => (
              <div key={item.id} style={{ marginBottom: 16 }}>
                <div style={{
                  display: 'flex', alignItems: 'baseline',
                  gap: 4,
                }}>
                  {/* Name */}
                  <span style={{
                    fontStyle: 'italic', fontSize: '0.96rem', fontWeight: 400,
                    color: wl.textDarkColor, whiteSpace: 'nowrap', flexShrink: 0,
                  }}>
                    {item.name}
                  </span>
                  {item.year && (
                    <span style={{ fontSize: '0.68rem', opacity: 0.5, flexShrink: 0, marginLeft: 4 }}>
                      {item.year}
                    </span>
                  )}
                  {/* Dotted leader */}
                  <span style={{
                    flex: 1,
                    borderBottom: `1px dotted ${wl.textDarkColor}40`,
                    marginBottom: 3, minWidth: 12,
                  }} />
                  {/* Price */}
                  <span style={{
                    fontSize: '0.88rem', fontWeight: 600,
                    color: wl.textDarkColor, whiteSpace: 'nowrap', flexShrink: 0,
                  }}>
                    {item.price}
                  </span>
                </div>
                {item.description && (
                  <div style={{
                    fontSize: '0.72rem', fontStyle: 'italic',
                    color: wl.textDarkColor, opacity: 0.55,
                    marginTop: 2, paddingLeft: 2,
                    fontFamily: "'Lato', sans-serif",
                  }}>
                    {item.description}
                  </div>
                )}
              </div>
            ))}
          </div>
        ))}
      </div>
    </motion.div>
  );
}

// ─── WineSettings ──────────────────────────────────────────────────────────
function WineSettings({
  wl, onClose, onSave,
}: {
  wl: WineListState;
  onClose: () => void;
  onSave: (updated: WineListState) => Promise<void>;
}) {
  const [authed, setAuthed] = useState(false);
  const [pw, setPw] = useState('');
  const [authErr, setAuthErr] = useState('');
  const [local, setLocal] = useState<WineListState>(() => JSON.parse(JSON.stringify(wl)));
  const [saveState, setSaveState] = useState<SaveState>('idle');
  const [openCat, setOpenCat] = useState<string | null>(null);

  // keep local in sync when wl prop changes (e.g. after server fetch)
  useEffect(() => { setLocal(JSON.parse(JSON.stringify(wl))); }, [wl]);

  const handleAuth = async () => {
    setAuthErr('');
    try {
      const r = await fetch('/api/menu/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: pw }),
      });
      if (r.ok) { setAuthed(true); setAuthErr(''); }
      else setAuthErr('Password errata');
    } catch {
      setAuthErr('Errore di connessione');
    }
  };

  const handleSave = async () => {
    setSaveState('saving');
    try {
      await onSave(local);
      setSaveState('success');
      setTimeout(() => setSaveState('idle'), 2500);
    } catch {
      setSaveState('error');
      setTimeout(() => setSaveState('idle'), 3000);
    }
  };

  const updateLocal = (fn: (prev: WineListState) => WineListState) =>
    setLocal(fn);

  const addCategory = () => {
    const id = 'wcat_' + uid();
    updateLocal(l => ({ ...l, categories: [...l.categories, { id, name: 'Nuova categoria', items: [] }] }));
    setOpenCat(id);
  };

  const deleteCategory = (catId: string) =>
    updateLocal(l => ({ ...l, categories: l.categories.filter(c => c.id !== catId) }));

  const renameCategory = (catId: string, name: string) =>
    updateLocal(l => ({
      ...l,
      categories: l.categories.map(c => c.id === catId ? { ...c, name } : c),
    }));

  const addWine = (catId: string) =>
    updateLocal(l => ({
      ...l,
      categories: l.categories.map(c =>
        c.id !== catId ? c : {
          ...c,
          items: [...c.items, {
            id: 'w_' + uid(),
            name: 'Nuovo vino', description: '', price: '', year: '', visible: true,
          }],
        }),
    }));

  const updateWine = (catId: string, wineId: string, field: keyof WineItem, value: string | boolean) =>
    updateLocal(l => ({
      ...l,
      categories: l.categories.map(c =>
        c.id !== catId ? c : {
          ...c,
          items: c.items.map(it => it.id !== wineId ? it : { ...it, [field]: value }),
        }),
    }));

  const deleteWine = (catId: string, wineId: string) =>
    updateLocal(l => ({
      ...l,
      categories: l.categories.map(c =>
        c.id !== catId ? c : { ...c, items: c.items.filter(it => it.id !== wineId) }),
    }));

  const panelBg   = '#111111';
  const accent    = '#c9a84c';
  const textColor = '#ffffff';
  const border    = 'rgba(255,255,255,0.08)';
  const inputStyle: React.CSSProperties = {
    background: 'rgba(255,255,255,0.06)', border: `1px solid ${border}`,
    borderRadius: 6, color: textColor, padding: '5px 9px',
    fontSize: '0.78rem', fontFamily: 'Inter, sans-serif', width: '100%',
    outline: 'none',
  };

  return (
    <motion.div
      key="wine-settings"
      initial={{ x: '100%' }}
      animate={{ x: 0, transition: { duration: 0.38, ease: EASING } }}
      exit={{ x: '100%', transition: { duration: 0.3, ease: EASING } }}
      style={{
        position: 'absolute', top: 0, right: 0, bottom: 0,
        width: 'min(100%, 380px)',
        background: panelBg, color: textColor,
        display: 'flex', flexDirection: 'column',
        fontFamily: 'Inter, sans-serif', zIndex: 20,
        boxShadow: '-8px 0 40px rgba(0,0,0,0.5)',
      }}
    >
      {/* Header */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '18px 20px',
        borderBottom: `1px solid ${border}`, flexShrink: 0,
      }}>
        <span style={{ fontSize: '0.88rem', fontWeight: 600, letterSpacing: '0.05em' }}>
          Impostazioni Vini
        </span>
        <button
          onClick={onClose}
          style={{
            background: 'none', border: 'none', cursor: 'pointer',
            color: 'rgba(255,255,255,0.5)', display: 'flex',
          }}
        >
          <X size={18} />
        </button>
      </div>

      {!authed ? (
        /* Auth form */
        <div style={{ padding: 24 }}>
          <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.5)', marginBottom: 16 }}>
            Inserisci la password chef per modificare la carta dei vini.
          </div>
          <input
            type="password"
            value={pw}
            onChange={e => setPw(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleAuth()}
            placeholder="Password chef"
            style={{ ...inputStyle, marginBottom: 10 }}
          />
          {authErr && (
            <div style={{ color: '#f87171', fontSize: '0.72rem', marginBottom: 8 }}>{authErr}</div>
          )}
          <button
            onClick={handleAuth}
            style={{
              width: '100%', padding: '9px 0', borderRadius: 8,
              background: accent, border: 'none', cursor: 'pointer',
              fontSize: '0.8rem', fontWeight: 600, color: '#000',
            }}
          >
            Accedi
          </button>
        </div>
      ) : (
        <>
          {/* Scrollable body */}
          <div style={{ flex: 1, overflowY: 'auto', padding: '16px 20px' }}>

            {/* ── Aspetto ─────────────────────────────── */}
            <Section title="Aspetto">
              <ColorRow label="Sfondo copertina" value={local.coverBgColor}
                onChange={v => updateLocal(l => ({ ...l, coverBgColor: v }))} />
              <ColorRow label="Sfondo lista" value={local.listBgColor}
                onChange={v => updateLocal(l => ({ ...l, listBgColor: v }))} />
              <ColorRow label="Colore decorativo" value={local.accentColor}
                onChange={v => updateLocal(l => ({ ...l, accentColor: v }))} />
              <ColorRow label="Testo scuro" value={local.textDarkColor}
                onChange={v => updateLocal(l => ({ ...l, textDarkColor: v }))} />
              <ColorRow label="Testo chiaro" value={local.textLightColor}
                onChange={v => updateLocal(l => ({ ...l, textLightColor: v }))} />
            </Section>

            {/* ── Font ──────────────────────────────── */}
            <Section title="Font">
              <select
                value={local.fontFamily}
                onChange={e => updateLocal(l => ({ ...l, fontFamily: e.target.value }))}
                style={{ ...inputStyle }}
              >
                {[
                  ["'Playfair Display', serif", 'Playfair Display'],
                  ["'Cinzel', serif", 'Cinzel'],
                  ["'Cormorant Garamond', serif", 'Cormorant Garamond'],
                  ["'EB Garamond', serif", 'EB Garamond'],
                  ["'Lato', sans-serif", 'Lato'],
                  ["'Inter', sans-serif", 'Inter'],
                ].map(([val, label]) => (
                  <option key={val} value={val}>{label}</option>
                ))}
              </select>
            </Section>

            {/* ── Categorie e vini ──────────────────── */}
            <Section title="Categorie e vini">
              {local.categories.map(cat => (
                <div key={cat.id} style={{ marginBottom: 10, border: `1px solid ${border}`, borderRadius: 8 }}>
                  {/* Category header */}
                  <div style={{
                    display: 'flex', alignItems: 'center', gap: 6,
                    padding: '8px 10px',
                  }}>
                    <button
                      onClick={() => setOpenCat(openCat === cat.id ? null : cat.id)}
                      style={{ background: 'none', border: 'none', cursor: 'pointer', color: accent, display: 'flex' }}
                    >
                      {openCat === cat.id
                        ? <ChevronDown size={14} />
                        : <ChevronRight size={14} />}
                    </button>
                    <input
                      value={cat.name}
                      onChange={e => renameCategory(cat.id, e.target.value)}
                      style={{ ...inputStyle, flex: 1 }}
                    />
                    <button
                      onClick={() => deleteCategory(cat.id)}
                      style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#f87171', display: 'flex', flexShrink: 0 }}
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>

                  {/* Wine items */}
                  {openCat === cat.id && (
                    <div style={{ padding: '0 10px 10px', borderTop: `1px solid ${border}` }}>
                      {cat.items.map(item => (
                        <div key={item.id} style={{
                          marginTop: 8, padding: '8px 10px',
                          background: 'rgba(255,255,255,0.04)', borderRadius: 6,
                        }}>
                          <div style={{ display: 'flex', gap: 6, marginBottom: 4 }}>
                            <input
                              value={item.name}
                              onChange={e => updateWine(cat.id, item.id, 'name', e.target.value)}
                              placeholder="Nome vino"
                              style={{ ...inputStyle, flex: 2 }}
                            />
                            <input
                              value={item.year ?? ''}
                              onChange={e => updateWine(cat.id, item.id, 'year', e.target.value)}
                              placeholder="Anno"
                              style={{ ...inputStyle, width: 64, flex: 'none' }}
                            />
                          </div>
                          <div style={{ display: 'flex', gap: 6, marginBottom: 4 }}>
                            <input
                              value={item.description}
                              onChange={e => updateWine(cat.id, item.id, 'description', e.target.value)}
                              placeholder="Descrizione / provenienza"
                              style={{ ...inputStyle, flex: 1 }}
                            />
                            <input
                              value={item.price}
                              onChange={e => updateWine(cat.id, item.id, 'price', e.target.value)}
                              placeholder="Prezzo"
                              style={{ ...inputStyle, width: 72, flex: 'none' }}
                            />
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <button
                              onClick={() => updateWine(cat.id, item.id, 'visible', !item.visible)}
                              style={{
                                display: 'flex', alignItems: 'center', gap: 5,
                                background: 'none', border: `1px solid ${border}`,
                                borderRadius: 5, cursor: 'pointer', padding: '3px 8px',
                                color: item.visible ? '#4ade80' : 'rgba(255,255,255,0.3)',
                                fontSize: '0.68rem',
                              }}
                            >
                              {item.visible ? <Eye size={11} /> : <EyeOff size={11} />}
                              {item.visible ? 'Visibile' : 'Nascosto'}
                            </button>
                            <button
                              onClick={() => deleteWine(cat.id, item.id)}
                              style={{
                                display: 'flex', alignItems: 'center', gap: 4,
                                background: 'none', border: `1px solid rgba(248,113,113,0.25)`,
                                borderRadius: 5, cursor: 'pointer', padding: '3px 8px',
                                color: '#f87171', fontSize: '0.68rem', marginLeft: 'auto',
                              }}
                            >
                              <Trash2 size={11} />
                              Elimina
                            </button>
                          </div>
                        </div>
                      ))}
                      <button
                        onClick={() => addWine(cat.id)}
                        style={{
                          display: 'flex', alignItems: 'center', gap: 6,
                          marginTop: 8, width: '100%',
                          background: 'rgba(255,255,255,0.04)',
                          border: `1px dashed ${border}`, borderRadius: 6,
                          color: 'rgba(255,255,255,0.45)', cursor: 'pointer',
                          padding: '7px 10px', fontSize: '0.72rem',
                        }}
                      >
                        <Plus size={12} /> Aggiungi vino
                      </button>
                    </div>
                  )}
                </div>
              ))}

              <button
                onClick={addCategory}
                style={{
                  display: 'flex', alignItems: 'center', gap: 8,
                  width: '100%', marginTop: 4,
                  background: 'rgba(255,255,255,0.04)',
                  border: `1px dashed ${border}`, borderRadius: 8,
                  color: 'rgba(255,255,255,0.45)', cursor: 'pointer',
                  padding: '9px 12px', fontSize: '0.75rem',
                }}
              >
                <Plus size={13} /> Aggiungi categoria
              </button>
            </Section>
          </div>

          {/* Save footer */}
          <div style={{
            flexShrink: 0, padding: '14px 20px',
            borderTop: `1px solid ${border}`, background: '#0f0f0f',
          }}>
            <button
              onClick={handleSave}
              disabled={saveState === 'saving'}
              style={{
                width: '100%', padding: '11px 0', borderRadius: 8,
                border: saveState === 'success' ? '1px solid rgba(74,222,128,0.4)'
                       : saveState === 'error'   ? '1px solid rgba(248,113,113,0.4)'
                       : '1px solid transparent',
                background: saveState === 'success' ? 'rgba(74,222,128,0.12)'
                           : saveState === 'error'   ? 'rgba(248,113,113,0.12)'
                           : accent,
                color: saveState === 'success' ? '#4ade80'
                      : saveState === 'error'   ? '#f87171'
                      : '#000',
                cursor: saveState === 'saving' ? 'not-allowed' : 'pointer',
                fontSize: '0.82rem', fontWeight: 600,
                opacity: saveState === 'saving' ? 0.6 : 1,
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7,
              }}
            >
              {saveState === 'saving'  ? 'Salvataggio…'
             : saveState === 'success' ? '✓ Salvato'
             : saveState === 'error'   ? '✗ Errore, riprova'
             : <><Save size={14} /> Salva modifiche</>}
            </button>
          </div>
        </>
      )}
    </motion.div>
  );
}

// ─── Small helpers ─────────────────────────────────────────────────────────

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  const border = 'rgba(255,255,255,0.08)';
  return (
    <div style={{ marginBottom: 20 }}>
      <div style={{
        fontSize: '0.65rem', letterSpacing: '0.2em', textTransform: 'uppercase',
        color: 'rgba(255,255,255,0.4)', marginBottom: 10,
      }}>
        {title}
      </div>
      <div style={{
        border: `1px solid ${border}`, borderRadius: 8,
        padding: '10px 12px', display: 'flex', flexDirection: 'column', gap: 10,
      }}>
        {children}
      </div>
    </div>
  );
}

function ColorRow({ label, value, onChange }: {
  label: string; value: string; onChange: (v: string) => void;
}) {
  return (
    <div style={{
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    }}>
      <span style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.7)' }}>{label}</span>
      <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
        <input
          type="color"
          value={value}
          onChange={e => onChange(e.target.value)}
          style={{ width: 28, height: 28, borderRadius: 5, border: 'none', cursor: 'pointer', padding: 2 }}
        />
        <span style={{ fontSize: '0.68rem', color: 'rgba(255,255,255,0.35)', fontFamily: 'monospace' }}>
          {value}
        </span>
      </div>
    </div>
  );
}

// ─── Main WineOverlay ──────────────────────────────────────────────────────

export function WineOverlay({ onClose }: { onClose: () => void }) {
  const { state, saveWineListToServer } = useStore();
  const wl = state.wineList;

  const [view, setView]           = useState<WineView>('cover');
  const [showSettings, setShowSettings] = useState(false);

  // Atomic: builds payload from exact `updated` object — no stateRef timing race
  const handleSaveWines = useCallback(async (updated: WineListState) => {
    await saveWineListToServer(updated);
  }, [saveWineListToServer]);

  return (
    <div style={{
      position: 'absolute', inset: 0, zIndex: 60,
      overflow: 'hidden',
    }}>
      {/* Close button */}
      <button
        onClick={onClose}
        aria-label="Chiudi carta dei vini"
        style={{
          position: 'absolute', top: 8, left: 10, zIndex: 30,
          display: 'flex', alignItems: 'center', gap: 6,
          padding: '4px 10px 4px 6px',
          borderRadius: 99,
          border: '1px solid rgba(201,168,76,0.22)',
          background: 'rgba(0,0,0,0.32)',
          backdropFilter: 'blur(8px)',
          cursor: 'pointer',
          color: wl.accentColor,
          fontSize: '0.7rem',
          letterSpacing: '0.12em',
          fontFamily: "'Playfair Display', serif",
        }}
        onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.background = 'rgba(201,168,76,0.18)'; }}
        onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background = 'rgba(0,0,0,0.32)'; }}
      >
        <X size={11} strokeWidth={2} />
        <span style={{ textTransform: 'uppercase' }}>Chiudi</span>
      </button>

      {/* Cover / List */}
      <AnimatePresence mode="wait">
        {view === 'cover' ? (
          <WineCover
            key="cover"
            wl={wl}
            onOpen={() => setView('list')}
            onSettings={() => setShowSettings(true)}
          />
        ) : (
          <WineListPage
            key="list"
            wl={wl}
            onBack={() => setView('cover')}
            onSettings={() => setShowSettings(true)}
          />
        )}
      </AnimatePresence>

      {/* Settings panel */}
      <AnimatePresence>
        {showSettings && (
          <WineSettings
            key="wine-settings"
            wl={wl}
            onClose={() => setShowSettings(false)}
            onSave={handleSaveWines}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
