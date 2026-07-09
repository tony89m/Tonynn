import React, { useState, useRef, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X, Settings, Eye, EyeOff, Plus, Trash2,
  ChevronDown, ChevronRight, Save, Wine, Image as ImageIcon, Pipette,
} from 'lucide-react';
import { useStore, WineItem, WineListState, defaultWineList } from '../../lib/store';
import { useLanguage } from '../../lib/languageContext';

const EASING: [number, number, number, number] = [0.22, 1, 0.36, 1];

type WineView  = 'cover' | 'list';
type SaveState = 'idle' | 'saving' | 'success' | 'error';

// ─── uid ──────────────────────────────────────────────────────────────────
function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

// ─── ImageColorPicker ─────────────────────────────────────────────────────
function ImageColorPicker({
  onPick, onClose,
}: { onPick: (hex: string) => void; onClose: () => void }) {
  const canvasRef  = useRef<HTMLCanvasElement>(null);
  const fileRef    = useRef<HTMLInputElement>(null);
  const [imgSrc, setImgSrc]   = useState<string | null>(null);
  const [hover, setHover]     = useState('#888888');

  const loadFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => setImgSrc(ev.target?.result as string);
    reader.readAsDataURL(file);
  };

  useEffect(() => {
    if (!imgSrc || !canvasRef.current) return;
    const ctx = canvasRef.current.getContext('2d');
    if (!ctx) return;
    const img = new window.Image();
    img.onload = () => {
      canvasRef.current!.width  = img.width;
      canvasRef.current!.height = img.height;
      ctx.drawImage(img, 0, 0);
    };
    img.src = imgSrc;
  }, [imgSrc]);

  const colorAt = (e: React.MouseEvent<HTMLCanvasElement>): string => {
    const c = canvasRef.current;
    if (!c) return '#000000';
    const r    = c.getBoundingClientRect();
    const sx   = c.width  / r.width;
    const sy   = c.height / r.height;
    const x    = Math.floor((e.clientX - r.left) * sx);
    const y    = Math.floor((e.clientY - r.top)  * sy);
    const [rv, gv, bv] = c.getContext('2d')!.getImageData(x, y, 1, 1).data;
    return `#${rv.toString(16).padStart(2,'0')}${gv.toString(16).padStart(2,'0')}${bv.toString(16).padStart(2,'0')}`;
  };

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 200,
      background: 'rgba(0,0,0,0.88)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
    }}>
      <div style={{
        background: '#1c1c1c', borderRadius: 14, padding: 20,
        maxWidth: '92vw', maxHeight: '92vh',
        display: 'flex', flexDirection: 'column', gap: 14,
        boxShadow: '0 24px 80px rgba(0,0,0,0.6)',
      }}>
        {/* header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span style={{ color: '#fff', fontSize: '0.85rem', fontWeight: 600 }}>
            Seleziona colore dall'immagine
          </span>
          <button onClick={onClose}
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(255,255,255,0.5)', display: 'flex' }}>
            <X size={18} />
          </button>
        </div>

        {!imgSrc ? (
          <label style={{
            display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12,
            padding: '40px 60px',
            border: '2px dashed rgba(255,255,255,0.14)', borderRadius: 10,
            cursor: 'pointer', color: 'rgba(255,255,255,0.45)',
          }}>
            <ImageIcon size={36} strokeWidth={1.2} />
            <span style={{ fontSize: '0.8rem' }}>Tocca per scegliere un'immagine</span>
            <input ref={fileRef} type="file" accept="image/*" onChange={loadFile} style={{ display: 'none' }} />
          </label>
        ) : (
          <>
            <div style={{ overflow: 'auto', borderRadius: 8 }}>
              <canvas
                ref={canvasRef}
                onMouseMove={e => setHover(colorAt(e))}
                onClick={e => { onPick(colorAt(e)); onClose(); }}
                style={{
                  maxWidth: '80vw', maxHeight: '60vh', display: 'block',
                  cursor: 'crosshair', borderRadius: 6,
                }}
              />
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div style={{ width: 34, height: 34, borderRadius: 8, background: hover, border: '2px solid rgba(255,255,255,0.2)', flexShrink: 0 }} />
              <span style={{ color: '#fff', fontFamily: 'monospace', fontSize: '0.85rem' }}>{hover}</span>
              <span style={{ color: 'rgba(255,255,255,0.38)', fontSize: '0.72rem' }}>— clicca per selezionare</span>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

// ─── Wine illustration SVG ────────────────────────────────────────────────
function WineIllustration({ color = '#f5ede0' }: { color?: string }) {
  return (
    <svg viewBox="0 0 280 290" xmlns="http://www.w3.org/2000/svg"
      style={{ width: '100%', maxWidth: 220, filter: 'drop-shadow(0 8px 32px rgba(0,0,0,0.4))' }}>
      <path d="M 16,36 L 84,36 C 84,36 80,118 50,136 C 20,118 16,36 16,36 Z" fill={color} opacity={0.9} />
      <path d="M 20,80 L 80,80 C 78,106 64,128 50,136 C 36,128 22,106 20,80 Z" fill={color} opacity={0.35} />
      <rect x="46" y="136" width="8" height="32" rx="3" fill={color} opacity={0.9} />
      <rect x="26" y="166" width="48" height="7" rx="3.5" fill={color} opacity={0.9} />
      <rect x="126" y="4" width="28" height="12" rx="4" fill={color} opacity={0.7} />
      <rect x="129" y="14" width="22" height="36" rx="3" fill={color} opacity={0.9} />
      <path d="M 129,46 Q 112,60 110,74 L 170,74 Q 168,60 151,46 Z" fill={color} opacity={0.9} />
      <path d="M 110,72 L 170,72 L 170,248 Q 170,262 140,262 Q 110,262 110,248 Z" fill={color} opacity={0.9} />
      <rect x="117" y="120" width="46" height="72" rx="4" fill={color} opacity={0.15} />
      <path d="M 196,36 L 264,36 C 264,36 260,118 230,136 C 200,118 196,36 196,36 Z" fill={color} opacity={0.9} />
      <path d="M 200,80 L 260,80 C 258,106 244,128 230,136 C 216,128 202,106 200,80 Z" fill={color} opacity={0.35} />
      <rect x="226" y="136" width="8" height="32" rx="3" fill={color} opacity={0.9} />
      <rect x="206" y="166" width="48" height="7" rx="3.5" fill={color} opacity={0.9} />
    </svg>
  );
}

// ─── Decorative divider ───────────────────────────────────────────────────
function Divider({ color, style }: { color: string; style?: React.CSSProperties }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, width: '100%', ...style }}>
      <div style={{ flex: 1, height: 1, background: color, opacity: 0.35 }} />
      <Wine size={10} style={{ color, opacity: 0.6 }} />
      <div style={{ flex: 1, height: 1, background: color, opacity: 0.35 }} />
    </div>
  );
}

// ─── WineCover ────────────────────────────────────────────────────────────
function WineCover({ wl, onOpen, onSettings }: {
  wl: WineListState; onOpen: () => void; onSettings: () => void;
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
        fontFamily: wl.fontFamily, color: wl.coverTitleColor,
        perspective: '1200px',
      }}
      onClick={onOpen}
    >
      {/* Settings gear — top-right */}
      <button
        onClick={e => { e.stopPropagation(); onSettings(); }}
        aria-label="Impostazioni"
        style={{
          position: 'absolute', top: 16, right: 16, zIndex: 10,
          width: 32, height: 32, borderRadius: '50%',
          border: `1px solid rgba(201,168,76,0.25)`,
          background: 'rgba(0,0,0,0.3)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          cursor: 'pointer', color: wl.accentColor,
        }}
      >
        <Settings size={14} strokeWidth={1.5} />
      </button>

      {/* Logo — top-left (below close button) */}
      {wl.coverLogoUrl && (
        <div style={{ position: 'absolute', top: 50, left: 16, zIndex: 10 }}
          onClick={e => e.stopPropagation()}>
          <img
            src={wl.coverLogoUrl}
            alt="Logo"
            style={{ width: wl.coverLogoSize, height: wl.coverLogoSize, objectFit: 'contain', display: 'block' }}
          />
        </div>
      )}

      <Divider color={wl.accentColor} style={{ maxWidth: 220, marginBottom: 28 }} />

      {/* Wine illustration */}
      <div style={{ marginBottom: 24 }}>
        <WineIllustration color={wl.coverTitleColor} />
      </div>

      {/* Title */}
      <div style={{ textAlign: 'center', marginBottom: 6 }}>
        <div style={{
          fontFamily: wl.fontFamily, fontStyle: 'italic',
          fontSize: 'clamp(2rem, 9vw, 3.4rem)',
          fontWeight: 400, lineHeight: 1,
          color: wl.coverTitleColor,
          textShadow: '0 2px 24px rgba(0,0,0,0.5)',
          letterSpacing: '0.02em',
        }}>
          {wl.coverTitle || 'Carta dei Vini'}
        </div>
      </div>

      <Divider color={wl.accentColor} style={{ maxWidth: 220, marginTop: 22, marginBottom: 28 }} />

      {/* CTA */}
      <div style={{
        fontSize: '0.65rem', letterSpacing: '0.28em', textTransform: 'uppercase',
        color: wl.accentColor,
        opacity: pulse ? 0.9 : 0.5,
        transition: 'opacity 1.6s ease',
      }}>
        Sfoglia il menù
      </div>
    </motion.div>
  );
}

// ─── WineListPage ─────────────────────────────────────────────────────────
function WineListPage({ wl, onBack, onSettings }: {
  wl: WineListState; onBack: () => void; onSettings: () => void;
}) {
  const { translatedContent } = useLanguage();
  const visibleCats = wl.categories.filter(cat => cat.items.some(it => it.visible));

  return (
    <motion.div
      key="wine-list"
      initial={{ opacity: 0, rotateY: 8, x: '4%' }}
      animate={{ opacity: 1, rotateY: 0, x: '0%', transition: { duration: 0.52, ease: EASING } }}
      exit={{ opacity: 0, transition: { duration: 0.3 } }}
      style={{
        position: 'absolute', inset: 0,
        background: wl.listBgColor,
        overflowY: 'auto', fontFamily: wl.fontFamily,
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
        <button onClick={onBack} style={{
          display: 'flex', alignItems: 'center', gap: 6,
          background: 'none', border: 'none', cursor: 'pointer',
          color: wl.listHeaderColor, opacity: 0.55, fontSize: '0.7rem',
          letterSpacing: '0.18em', textTransform: 'uppercase', fontFamily: wl.fontFamily,
        }}>
          <ChevronRight size={12} style={{ transform: 'rotate(180deg)' }} />
          Copertina
        </button>

        <div style={{
          fontStyle: 'italic', fontSize: '1.05rem', fontWeight: 400,
          color: wl.listHeaderColor, letterSpacing: '0.04em',
          position: 'absolute', left: '50%', transform: 'translateX(-50%)',
          pointerEvents: 'none',
        }}>
          {wl.coverTitle || 'Carta dei Vini'}
        </div>

        <button onClick={onSettings} style={{
          display: 'flex', alignItems: 'center',
          background: 'none', border: 'none', cursor: 'pointer',
          color: wl.listHeaderColor, opacity: 0.45,
        }}>
          <Settings size={15} strokeWidth={1.5} />
        </button>
      </div>


      {/* Categories */}
      <div style={{ position: 'relative', zIndex: 2, padding: '20px 24px 48px' }}>
        {visibleCats.length === 0 && (
          <div style={{ textAlign: 'center', opacity: 0.4, paddingTop: 60, fontStyle: 'italic', color: wl.wineNameColor }}>
            Nessun vino disponibile
          </div>
        )}
        {visibleCats.map((cat, ci) => {
          const catDisplayName = translatedContent?.wineCategories[cat.id] ?? cat.name;
          return (
          <div key={cat.id} style={{ marginBottom: ci < visibleCats.length - 1 ? 40 : 0 }}>
            {/* Category heading */}
            <div style={{ textAlign: 'center', marginBottom: 14 }}>
              <div style={{
                letterSpacing: '0.25em', fontSize: `${wl.categorySize ?? 0.72}rem`,
                textTransform: 'uppercase', color: wl.categoryColor,
                fontWeight: 600, fontFamily: "'Cinzel', serif",
              }}>
                {catDisplayName}
              </div>
              <Divider color={wl.accentColor} style={{ marginTop: 8 }} />
            </div>

            {/* Wine items */}
            {cat.items.filter(it => it.visible).map(item => {
              const tItem = translatedContent?.wineItems[item.id];
              const wineName = tItem?.name || item.name;
              const wineDesc = tItem !== undefined ? tItem.description : item.description;
              return (
              <div key={item.id} style={{ marginBottom: 16 }}>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: 4 }}>
                  <span style={{
                    fontStyle: 'italic', fontSize: `${wl.wineNameSize ?? 0.96}rem`, fontWeight: 400,
                    color: wl.wineNameColor, whiteSpace: 'nowrap', flexShrink: 0,
                  }}>
                    {wineName}
                  </span>
                  {item.year && (
                    <span style={{ fontSize: `${(wl.wineNameSize ?? 0.96) * 0.7}rem`, color: wl.wineNameColor, opacity: 0.5, flexShrink: 0, marginLeft: 4 }}>
                      {item.year}
                    </span>
                  )}
                  <span style={{
                    flex: 1, borderBottom: `1px dotted ${wl.accentColor}60`,
                    marginBottom: 3, minWidth: 12,
                  }} />
                  <span style={{
                    fontSize: `${wl.priceSize ?? 0.88}rem`, fontWeight: 600,
                    color: wl.priceColor, whiteSpace: 'nowrap', flexShrink: 0,
                  }}>
                    {item.price}
                  </span>
                </div>
                {wineDesc && (
                  <div style={{
                    fontSize: `${wl.descSize ?? 0.72}rem`, fontStyle: 'italic',
                    color: wl.descColor, marginTop: 2, paddingLeft: 2,
                    fontFamily: "'Lato', sans-serif",
                  }}>
                    {wineDesc}
                  </div>
                )}
              </div>
            );})}

          </div>
        );})}

      </div>
    </motion.div>
  );
}

// ─── Panel helpers ────────────────────────────────────────────────────────

const panelBg   = '#111111';
const accent    = '#c9a84c';
const panelText = '#ffffff';
const border    = 'rgba(255,255,255,0.08)';
const inputSt: React.CSSProperties = {
  background: 'rgba(255,255,255,0.06)', border: `1px solid ${border}`,
  borderRadius: 6, color: panelText, padding: '5px 9px',
  fontSize: '0.78rem', fontFamily: 'Inter, sans-serif', width: '100%', outline: 'none',
};

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div style={{ marginBottom: 20 }}>
      <div style={{ fontSize: '0.65rem', letterSpacing: '0.2em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.4)', marginBottom: 10 }}>
        {title}
      </div>
      <div style={{ border: `1px solid ${border}`, borderRadius: 8, padding: '10px 12px', display: 'flex', flexDirection: 'column', gap: 10 }}>
        {children}
      </div>
    </div>
  );
}

function ColorRow({ label, value, onChange, onImagePick }: {
  label: string; value: string;
  onChange: (v: string) => void;
  onImagePick?: () => void;
}) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
      <span style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.7)', flex: 1 }}>{label}</span>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
        {onImagePick && (
          <button
            onClick={onImagePick}
            title="Scegli dall'immagine"
            style={{
              background: 'rgba(255,255,255,0.07)', border: `1px solid ${border}`,
              borderRadius: 5, cursor: 'pointer', color: 'rgba(255,255,255,0.55)',
              display: 'flex', alignItems: 'center', padding: '3px 5px',
            }}
          >
            <Pipette size={12} />
          </button>
        )}
        <input
          type="color" value={value}
          onChange={e => onChange(e.target.value)}
          style={{ width: 28, height: 28, borderRadius: 5, border: 'none', cursor: 'pointer', padding: 2 }}
        />
        <span style={{ fontSize: '0.65rem', color: 'rgba(255,255,255,0.3)', fontFamily: 'monospace', minWidth: 52 }}>
          {value}
        </span>
      </div>
    </div>
  );
}

// ─── WineSettings ─────────────────────────────────────────────────────────
function WineSettings({ wl, onClose, onSave }: {
  wl: WineListState; onClose: () => void;
  onSave: (updated: WineListState) => Promise<void>;
}) {
  const { setAdminPassword } = useStore();

  const [authed,    setAuthed]    = useState(false);
  const [pw,        setPw]        = useState('');
  const [authErr,   setAuthErr]   = useState('');
  const [local,     setLocal]     = useState<WineListState>(() => JSON.parse(JSON.stringify(wl)));
  const [saveState, setSaveState] = useState<SaveState>('idle');
  const [openCat,   setOpenCat]   = useState<string | null>(null);

  // image color picker state: which field is being picked
  const [pickerTarget, setPickerTarget] = useState<keyof WineListState | null>(null);

  const isSavingRef  = useRef(false);
  // Track the latest wl seen while saving so we can replay it afterwards
  const pendingWlRef = useRef<WineListState | null>(null);

  useEffect(() => {
    if (isSavingRef.current) {
      // Store the latest upstream state; we'll apply it once save finishes
      pendingWlRef.current = wl;
    } else {
      pendingWlRef.current = null;
      setLocal(JSON.parse(JSON.stringify(wl)));
    }
  }, [wl]);

  const handleAuth = async () => {
    setAuthErr('');
    try {
      const r = await fetch('/api/menu/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Admin-Password': pw },
      });
      if (r.ok) {
        setAdminPassword(pw);   // registra la password nello store per saveWineListToServer
        setAuthed(true);
      } else setAuthErr('Password errata');
    } catch { setAuthErr('Errore di connessione'); }
  };

  const handleSave = async () => {
    setSaveState('saving');
    isSavingRef.current = true;
    try {
      await onSave(local);
      setSaveState('success');
      setTimeout(() => {
        isSavingRef.current = false;
        // Replay any upstream wl update that arrived while we were saving
        if (pendingWlRef.current) {
          setLocal(JSON.parse(JSON.stringify(pendingWlRef.current)));
          pendingWlRef.current = null;
        }
        setSaveState('idle');
      }, 2500);
    } catch {
      isSavingRef.current = false;
      if (pendingWlRef.current) {
        setLocal(JSON.parse(JSON.stringify(pendingWlRef.current)));
        pendingWlRef.current = null;
      }
      setSaveState('error');
      setTimeout(() => setSaveState('idle'), 3000);
    }
  };

  const set = (fn: (prev: WineListState) => WineListState) => setLocal(fn);
  const setStr = (k: keyof WineListState) => (v: string) =>
    set(l => ({ ...l, [k]: v }));
  const imgPick = (k: keyof WineListState) => () => setPickerTarget(k);

  // Logo upload — use id/htmlFor to avoid ref.click() which breaks on iOS
  const logoInputId = 'wine-logo-input';
  const handleLogoFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => {
      set(l => ({ ...l, coverLogoUrl: ev.target?.result as string }));
    };
    reader.readAsDataURL(file);
    e.target.value = '';   // allow re-selecting same file
  };

  // Categories & wines helpers
  const addCategory = () => {
    const id = 'wcat_' + uid();
    set(l => ({ ...l, categories: [...l.categories, { id, name: 'Nuova categoria', items: [] }] }));
    setOpenCat(id);
  };
  const delCategory = (cid: string) =>
    set(l => ({ ...l, categories: l.categories.filter(c => c.id !== cid) }));
  const renameCat = (cid: string, name: string) =>
    set(l => ({ ...l, categories: l.categories.map(c => c.id === cid ? { ...c, name } : c) }));
  const addWine = (cid: string) =>
    set(l => ({ ...l, categories: l.categories.map(c => c.id !== cid ? c : { ...c, items: [...c.items, { id: 'w_' + uid(), name: 'Nuovo vino', description: '', price: '', year: '', visible: true }] }) }));
  const updWine = (cid: string, wid: string, field: keyof WineItem, val: string | boolean) =>
    set(l => ({ ...l, categories: l.categories.map(c => c.id !== cid ? c : { ...c, items: c.items.map(it => it.id !== wid ? it : { ...it, [field]: val }) }) }));
  const delWine = (cid: string, wid: string) =>
    set(l => ({ ...l, categories: l.categories.map(c => c.id !== cid ? c : { ...c, items: c.items.filter(it => it.id !== wid) }) }));

  return (
    <>
      {/* Image color picker modal */}
      {pickerTarget && (
        <ImageColorPicker
          onPick={hex => set(l => ({ ...l, [pickerTarget]: hex }))}
          onClose={() => setPickerTarget(null)}
        />
      )}

      <motion.div
        key="wine-settings"
        initial={{ x: '100%' }}
        animate={{ x: 0, transition: { duration: 0.38, ease: EASING } }}
        style={{
          position: 'absolute', top: 0, right: 0, bottom: 0,
          width: 'min(100%, 380px)',
          background: panelBg, color: panelText,
          display: 'flex', flexDirection: 'column',
          fontFamily: 'Inter, sans-serif', zIndex: 20,
          boxShadow: '-8px 0 40px rgba(0,0,0,0.5)',
        }}
      >
        {/* Header */}
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '18px 20px', borderBottom: `1px solid ${border}`, flexShrink: 0,
        }}>
          <span style={{ fontSize: '0.88rem', fontWeight: 600, letterSpacing: '0.05em' }}>
            Impostazioni Carta dei Vini
          </span>
          <button onClick={onClose}
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(255,255,255,0.5)', display: 'flex' }}>
            <X size={18} />
          </button>
        </div>

        {!authed ? (
          <div style={{ padding: 24 }}>
            <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.5)', marginBottom: 16 }}>
              Inserisci la password chef per modificare la carta dei vini.
            </div>
            <input
              type="password" value={pw}
              onChange={e => setPw(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleAuth()}
              placeholder="Password chef"
              style={{ ...inputSt, marginBottom: 10 }}
            />
            {authErr && <div style={{ color: '#f87171', fontSize: '0.72rem', marginBottom: 8 }}>{authErr}</div>}
            <button onClick={handleAuth}
              style={{ width: '100%', padding: '9px 0', borderRadius: 8, background: accent, border: 'none', cursor: 'pointer', fontSize: '0.8rem', fontWeight: 600, color: '#000' }}>
              Accedi
            </button>
          </div>
        ) : (
          <>
            <div style={{ flex: 1, overflowY: 'auto', padding: '16px 20px' }}>

              {/* ── Copertina ──────────────────────────── */}
              <Section title="Copertina — testi">
                <div>
                  <div style={{ fontSize: '0.72rem', color: 'rgba(255,255,255,0.45)', marginBottom: 4 }}>Titolo principale</div>
                  <input
                    value={local.coverTitle}
                    onChange={e => setStr('coverTitle')(e.target.value)}
                    placeholder="Carta dei Vini"
                    style={inputSt}
                  />
                </div>
              </Section>

              {/* ── Logo copertina ─────────────────────── */}
              <Section title="Copertina — logo">
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {local.coverLogoUrl ? (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <img src={local.coverLogoUrl} alt="Logo"
                        style={{ width: 56, height: 56, objectFit: 'contain', borderRadius: 6, background: 'rgba(255,255,255,0.07)' }} />
                      <div style={{ flex: 1 }}>
                        <label htmlFor={logoInputId}
                          style={{ display: 'block', width: '100%', padding: '5px 0', marginBottom: 4, borderRadius: 6, background: 'rgba(255,255,255,0.08)', border: `1px solid ${border}`, color: panelText, cursor: 'pointer', fontSize: '0.72rem', textAlign: 'center' }}>
                          Cambia logo
                        </label>
                        <button
                          onClick={() => set(l => ({ ...l, coverLogoUrl: '' }))}
                          style={{ display: 'block', width: '100%', padding: '5px 0', borderRadius: 6, background: 'rgba(248,113,113,0.08)', border: `1px solid rgba(248,113,113,0.25)`, color: '#f87171', cursor: 'pointer', fontSize: '0.72rem' }}>
                          Rimuovi logo
                        </button>
                      </div>
                    </div>
                  ) : (
                    <label htmlFor={logoInputId}
                      style={{
                        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                        width: '100%', padding: '12px 0',
                        border: `1px dashed ${border}`, borderRadius: 8,
                        background: 'rgba(255,255,255,0.04)',
                        color: 'rgba(255,255,255,0.45)', cursor: 'pointer', fontSize: '0.75rem',
                      }}>
                      <ImageIcon size={14} /> Aggiungi logo
                    </label>
                  )}
                  <input id={logoInputId} type="file" accept="image/*" onChange={handleLogoFile} style={{ display: 'none' }} />

                  {local.coverLogoUrl && (
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem', color: 'rgba(255,255,255,0.45)', marginBottom: 4 }}>
                        <span>Dimensione logo</span>
                        <span>{local.coverLogoSize}px</span>
                      </div>
                      <input
                        type="range" min={30} max={200} value={local.coverLogoSize}
                        onChange={e => set(l => ({ ...l, coverLogoSize: Number(e.target.value) }))}
                        style={{ width: '100%', accentColor: accent }}
                      />
                    </div>
                  )}
                </div>
              </Section>

              {/* ── Colori copertina ───────────────────── */}
              <Section title="Copertina — colori">
                <ColorRow label="Sfondo"         value={local.coverBgColor}    onChange={setStr('coverBgColor')}    onImagePick={imgPick('coverBgColor')} />
                <ColorRow label="Titolo"          value={local.coverTitleColor} onChange={setStr('coverTitleColor')} onImagePick={imgPick('coverTitleColor')} />
                <ColorRow label="Decorazioni"     value={local.accentColor}     onChange={setStr('accentColor')}     onImagePick={imgPick('accentColor')} />
              </Section>

              {/* ── Colori lista ───────────────────────── */}
              <Section title="Lista vini — colori">
                <ColorRow label="Sfondo pagina"   value={local.listBgColor}     onChange={setStr('listBgColor')}     onImagePick={imgPick('listBgColor')} />
                <ColorRow label="Intestazione"    value={local.listHeaderColor} onChange={setStr('listHeaderColor')} onImagePick={imgPick('listHeaderColor')} />
                <ColorRow label="Categoria"       value={local.categoryColor}   onChange={setStr('categoryColor')}   onImagePick={imgPick('categoryColor')} />
                <ColorRow label="Nome vino"       value={local.wineNameColor}   onChange={setStr('wineNameColor')}   onImagePick={imgPick('wineNameColor')} />
                <ColorRow label="Prezzo"          value={local.priceColor}      onChange={setStr('priceColor')}      onImagePick={imgPick('priceColor')} />
                <ColorRow label="Descrizione"     value={local.descColor}       onChange={setStr('descColor')}       onImagePick={imgPick('descColor')} />
                <div style={{ marginTop: 10 }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={local.doubleBg}
                      onChange={() => set(l => ({ ...l, doubleBg: !l.doubleBg }))}
                      style={{ width: 15, height: 15, accentColor: accent, cursor: 'pointer' }}
                    />
                    <span style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.6)' }}>Doppio sfondo (effetto vignette)</span>
                  </label>
                </div>
              </Section>

              {/* ── Dimensioni testo ──────────────────── */}
              <Section title="Lista vini — dimensioni testo">
                {([
                  ['Categoria',  'categorySize', 0.5, 1.6] as const,
                  ['Nome vino',  'wineNameSize',  0.6, 2.0] as const,
                  ['Prezzo',     'priceSize',     0.6, 2.0] as const,
                  ['Descrizione','descSize',      0.5, 1.4] as const,
                ] as const).map(([label, key, min, max]) => (
                  <div key={key}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem', color: 'rgba(255,255,255,0.5)', marginBottom: 4 }}>
                      <span>{label}</span>
                      <span>{(local[key] ?? min).toFixed(2)} rem</span>
                    </div>
                    <input
                      type="range" min={min} max={max} step={0.02}
                      value={local[key] ?? min}
                      onChange={e => set(l => ({ ...l, [key]: Number(e.target.value) }))}
                      style={{ width: '100%', accentColor: accent }}
                    />
                  </div>
                ))}
              </Section>

              {/* ── Margini lista vini ────────────────── */}
              <Section title="Lista vini — margini pagina">
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem', color: 'rgba(255,255,255,0.5)', marginBottom: 4 }}>
                    <span>Margine orizzontale</span><span>{(local.listPaddingH ?? 2).toFixed(2)} rem</span>
                  </div>
                  <input type="range" min={0.5} max={5} step={0.25} value={local.listPaddingH ?? 2}
                    onChange={e => set(l => ({ ...l, listPaddingH: Number(e.target.value) }))}
                    style={{ width: '100%', accentColor: accent }} />
                </div>
                <div style={{ marginTop: 8 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem', color: 'rgba(255,255,255,0.5)', marginBottom: 4 }}>
                    <span>Margine verticale</span><span>{(local.listPaddingV ?? 1).toFixed(2)} rem</span>
                  </div>
                  <input type="range" min={0.5} max={4} step={0.25} value={local.listPaddingV ?? 1}
                    onChange={e => set(l => ({ ...l, listPaddingV: Number(e.target.value) }))}
                    style={{ width: '100%', accentColor: accent }} />
                </div>
              </Section>

              {/* ── Font ──────────────────────────────── */}
              <Section title="Font">
                <select value={local.fontFamily}
                  onChange={e => set(l => ({ ...l, fontFamily: e.target.value }))}
                  style={inputSt}>
                  {[
                    ["'Playfair Display', serif", 'Playfair Display'],
                    ["'Cinzel', serif",            'Cinzel'],
                    ["'Cormorant Garamond', serif",'Cormorant Garamond'],
                    ["'EB Garamond', serif",       'EB Garamond'],
                    ["'Lato', sans-serif",          'Lato'],
                    ["'Inter', sans-serif",         'Inter'],
                  ].map(([val, lbl]) => (
                    <option key={val} value={val}>{lbl}</option>
                  ))}
                </select>
              </Section>

              {/* ── Categorie e vini ──────────────────── */}
              <Section title="Categorie e vini">
                {local.categories.map(cat => (
                  <div key={cat.id} style={{ marginBottom: 10, border: `1px solid ${border}`, borderRadius: 8 }}>
                    {/* Category header row */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 10px' }}>
                      <button
                        onClick={() => setOpenCat(openCat === cat.id ? null : cat.id)}
                        style={{ background: 'none', border: 'none', cursor: 'pointer', color: accent, display: 'flex' }}>
                        {openCat === cat.id ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                      </button>
                      <input value={cat.name} onChange={e => renameCat(cat.id, e.target.value)}
                        style={{ ...inputSt, flex: 1 }} />
                      <button onClick={() => delCategory(cat.id)}
                        style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#f87171', display: 'flex', flexShrink: 0 }}>
                        <Trash2 size={13} />
                      </button>
                    </div>

                    {/* Wine items */}
                    {openCat === cat.id && (
                      <div style={{ padding: '0 10px 10px', borderTop: `1px solid ${border}` }}>
                        {cat.items.map(item => (
                          <div key={item.id} style={{ marginTop: 8, padding: '8px 10px', background: 'rgba(255,255,255,0.04)', borderRadius: 6 }}>
                            <div style={{ display: 'flex', gap: 6, marginBottom: 4 }}>
                              <input value={item.name} onChange={e => updWine(cat.id, item.id, 'name', e.target.value)}
                                placeholder="Nome vino" style={{ ...inputSt, flex: 2 }} />
                              <input value={item.year ?? ''} onChange={e => updWine(cat.id, item.id, 'year', e.target.value)}
                                placeholder="Anno" style={{ ...inputSt, width: 64, flex: 'none' }} />
                            </div>
                            <div style={{ display: 'flex', gap: 6, marginBottom: 4 }}>
                              <input value={item.description} onChange={e => updWine(cat.id, item.id, 'description', e.target.value)}
                                placeholder="Descrizione / provenienza" style={{ ...inputSt, flex: 1 }} />
                              <input value={item.price} onChange={e => updWine(cat.id, item.id, 'price', e.target.value)}
                                placeholder="Prezzo" style={{ ...inputSt, width: 72, flex: 'none' }} />
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                              <button onClick={() => updWine(cat.id, item.id, 'visible', !item.visible)}
                                style={{
                                  display: 'flex', alignItems: 'center', gap: 5,
                                  background: 'none', border: `1px solid ${border}`,
                                  borderRadius: 5, cursor: 'pointer', padding: '3px 8px',
                                  color: item.visible ? '#4ade80' : 'rgba(255,255,255,0.3)',
                                  fontSize: '0.68rem',
                                }}>
                                {item.visible ? <Eye size={11} /> : <EyeOff size={11} />}
                                {item.visible ? 'Visibile' : 'Nascosto'}
                              </button>
                              <button onClick={() => delWine(cat.id, item.id)}
                                style={{
                                  display: 'flex', alignItems: 'center', gap: 4,
                                  background: 'none', border: `1px solid rgba(248,113,113,0.25)`,
                                  borderRadius: 5, cursor: 'pointer', padding: '3px 8px',
                                  color: '#f87171', fontSize: '0.68rem', marginLeft: 'auto',
                                }}>
                                <Trash2 size={11} /> Elimina
                              </button>
                            </div>
                          </div>
                        ))}
                        <button onClick={() => addWine(cat.id)}
                          style={{
                            display: 'flex', alignItems: 'center', gap: 6,
                            marginTop: 8, width: '100%',
                            background: 'rgba(255,255,255,0.04)',
                            border: `1px dashed ${border}`, borderRadius: 6,
                            color: 'rgba(255,255,255,0.45)', cursor: 'pointer',
                            padding: '7px 10px', fontSize: '0.72rem',
                          }}>
                          <Plus size={12} /> Aggiungi vino
                        </button>
                      </div>
                    )}
                  </div>
                ))}

                <button onClick={addCategory}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 8,
                    width: '100%', marginTop: 4,
                    background: 'rgba(255,255,255,0.04)',
                    border: `1px dashed ${border}`, borderRadius: 8,
                    color: 'rgba(255,255,255,0.45)', cursor: 'pointer',
                    padding: '9px 12px', fontSize: '0.75rem',
                  }}>
                  <Plus size={13} /> Aggiungi categoria
                </button>
              </Section>
            </div>

            {/* Save footer */}
            <div style={{ flexShrink: 0, padding: '14px 20px', borderTop: `1px solid ${border}`, background: '#0f0f0f' }}>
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
                }}>
                {saveState === 'saving'  ? 'Salvataggio…'
               : saveState === 'success' ? '✓ Salvato'
               : saveState === 'error'   ? '✗ Errore, riprova'
               : <><Save size={14} /> Salva modifiche</>}
              </button>
            </div>
          </>
        )}
      </motion.div>
    </>
  );
}

// ─── Main WineOverlay ─────────────────────────────────────────────────────
export function WineOverlay({ onClose }: { onClose: () => void }) {
  const { state, saveWineListToServer } = useStore();
  const wl = state.wineList;

  const [view,         setView]         = useState<WineView>('cover');
  const [showSettings, setShowSettings] = useState(false);

  const handleSaveWines = useCallback(async (updated: WineListState) => {
    await saveWineListToServer(updated);
  }, [saveWineListToServer]);

  return (
    <div style={{ position: 'absolute', inset: 0, zIndex: 60, overflow: 'hidden' }}>
      {/* Close */}
      <button
        onClick={onClose}
        aria-label="Chiudi carta dei vini"
        style={{
          position: 'absolute', top: 8, left: 10, zIndex: 30,
          display: 'flex', alignItems: 'center', gap: 6,
          padding: '4px 10px 4px 6px', borderRadius: 99,
          border: '1px solid rgba(201,168,76,0.22)',
          background: 'rgba(0,0,0,0.32)', backdropFilter: 'blur(8px)',
          cursor: 'pointer', color: wl.accentColor,
          fontSize: '0.7rem', letterSpacing: '0.12em',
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
          <WineCover key="cover" wl={wl} onOpen={() => setView('list')} onSettings={() => setShowSettings(true)} />
        ) : (
          <WineListPage key="list" wl={wl} onBack={() => setView('cover')} onSettings={() => setShowSettings(true)} />
        )}
      </AnimatePresence>

      {/* Double background vignette — fixed overlay on list page only.
          Placed here (outside the scrollable WineListPage div) so it covers
          the full overlay area regardless of scroll position. */}
      {wl.doubleBg && view === 'list' && (
        <div
          aria-hidden="true"
          style={{
            position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 15,
            background:
              'radial-gradient(ellipse at center, transparent 30%, rgba(0,0,0,0.55) 100%),' +
              'linear-gradient(to bottom, rgba(255,255,255,0.04) 0%, transparent 40%, rgba(0,0,0,0.25) 100%)',
          }}
        />
      )}

      {/* Settings panel */}
      {showSettings && (
        <WineSettings wl={wl} onClose={() => setShowSettings(false)} onSave={handleSaveWines} />
      )}
    </div>
  );
}
