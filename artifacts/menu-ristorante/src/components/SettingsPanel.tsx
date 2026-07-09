import React, { useState, useRef, useCallback, useEffect, useSyncExternalStore } from 'react';
import { getRecentColors, addRecentColor, onRecentColorsUpdated } from '../lib/recentColors';
import {
  Settings as SettingsIcon,
  X,
  Eye,
  EyeOff,
  Trash2,
  Plus,
  Image as ImageIcon,
  Link as LinkIcon,
  ChevronDown,
  ChevronUp,
  AlertTriangle,
  Pipette,
  Upload,
  Scissors,
  Loader2,
  FileDown,
} from 'lucide-react';
import { useStore, MenuItem, MenuItemBox, MenuData, FooterImage, LayoutSettings, MenuLabels, PageTextSettings, HomePageSettings, HomePageButton } from '../lib/store';
import { exportMenuPdf, exportSpecialPdf, exportWinePdf, PdfOverride } from '../lib/pdfExport';
import { useLanguage } from '../lib/languageContext';
import { LANGUAGE_FLAGS, LANGUAGE_NAMES } from '../lib/translations';
import { ALLERGENS, autoDetectAllergens } from '../lib/allergens';
import { ALLERGEN_ICON_MAP } from '../lib/allergen-icons';
import * as Tabs from '@radix-ui/react-tabs';

// ---------------------------------------------------------------------------
// SettingsPanel — gear button + slide-in panel
// ---------------------------------------------------------------------------
export function SettingsPanel() {
  const { setAdminPassword, setAdminPanelOpen, saveToServer } = useStore();
  const [isOpen, setIsOpen] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [saveState, setSaveState] = useState<'idle' | 'saving' | 'success' | 'error'>('idle');

  // Defensive cleanup: ensure polling is never permanently blocked if the
  // component unmounts without going through handleClose (e.g. future refactors).
  useEffect(() => () => { setAdminPanelOpen(false); }, [setAdminPanelOpen]);

  const handleOpen = () => setIsOpen(true);
  const handleClose = () => {
    setAdminPanelOpen(false); // resume background polling
    setAdminPassword(null);
    setIsOpen(false);
    setIsAuthenticated(false);
    setPassword('');
    setAuthError('');
    setSaveState('idle');
  };

  const handleSave = async () => {
    setSaveState('saving');
    try {
      await saveToServer();
      setSaveState('success');
      setTimeout(() => setSaveState('idle'), 2500);
    } catch {
      setSaveState('error');
      setTimeout(() => setSaveState('idle'), 3000);
    }
  };

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthLoading(true);
    setAuthError('');
    try {
      const r = await fetch('/api/menu/verify', {
        method:  'POST',
        headers: { 'X-Admin-Password': password },
      });
      if (r.ok) {
        setAdminPanelOpen(true); // block background polling while editing
        setAdminPassword(password);
        setIsAuthenticated(true);
      } else {
        setAuthError('Password errata. Riprova.');
      }
    } catch {
      setAuthError('Errore di connessione al server.');
    } finally {
      setAuthLoading(false);
    }
  };

  return (
    <>
      {/* Gear trigger */}
      <button
        onClick={handleOpen}
        className="absolute top-2 right-2 z-50 p-1.5 rounded-full transition-all duration-300"
        style={{ background: 'rgba(0,0,0,0.32)', backdropFilter: 'blur(8px)', color: 'rgba(255,255,255,0.40)' }}
        onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.color = 'rgba(255,255,255,0.9)'; }}
        onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.color = 'rgba(255,255,255,0.40)'; }}
        aria-label="Impostazioni"
      >
        <SettingsIcon className="w-4 h-4" />
      </button>

      {/* Backdrop + panel */}
      {isOpen && (
        <div className="fixed inset-0 z-[200] flex justify-end" onClick={e => { if (e.target === e.currentTarget) handleClose(); }}>
          <div
            className="absolute inset-0"
            style={{ background: 'rgba(0,0,0,0.65)', backdropFilter: 'blur(4px)' }}
            onClick={handleClose}
          />

          <div
            className="relative w-full max-w-[520px] h-full flex flex-col shadow-2xl"
            style={{ background: '#0f0f0f', borderLeft: '1px solid rgba(255,255,255,0.08)' }}
            onClick={e => e.stopPropagation()}
          >
            {/* Header */}
            <div
              className="flex items-center justify-between px-6 py-5 shrink-0"
              style={{ borderBottom: '1px solid rgba(255,255,255,0.08)' }}
            >
              <h2 className="text-lg font-semibold text-white tracking-wide" style={{ fontFamily: 'Inter, sans-serif' }}>
                Impostazioni Menù
              </h2>
              <button
                onClick={handleClose}
                className="p-2 rounded-full text-zinc-400 hover:text-white hover:bg-white/10 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-grow overflow-y-auto settings-scroll" style={{ fontFamily: 'Inter, sans-serif' }}>
              {!isAuthenticated ? (
                <AuthForm
                  password={password}
                  setPassword={setPassword}
                  error={authError}
                  onSubmit={handleAuth}
                  loading={authLoading}
                />
              ) : (
                <SettingsContent />
              )}
            </div>

            {/* Save footer — visible only when authenticated */}
            {isAuthenticated && (
              <div
                className="shrink-0 px-6 py-4"
                style={{ borderTop: '1px solid rgba(255,255,255,0.08)', background: '#0f0f0f' }}
              >
                <button
                  onClick={handleSave}
                  disabled={saveState === 'saving'}
                  className="w-full py-3 rounded-lg font-semibold text-sm tracking-wide transition-all disabled:opacity-60 disabled:cursor-not-allowed"
                  style={{
                    background:
                      saveState === 'success' ? 'rgba(74,222,128,0.15)' :
                      saveState === 'error'   ? 'rgba(248,113,113,0.15)' :
                      'var(--color-accent)',
                    color:
                      saveState === 'success' ? '#4ade80' :
                      saveState === 'error'   ? '#f87171' :
                      '#000',
                    border:
                      saveState === 'success' ? '1px solid rgba(74,222,128,0.4)' :
                      saveState === 'error'   ? '1px solid rgba(248,113,113,0.4)' :
                      '1px solid transparent',
                  }}
                >
                  {saveState === 'saving'  ? 'Salvataggio…' :
                   saveState === 'success' ? '✓ Salvato' :
                   saveState === 'error'   ? '✗ Errore, riprova' :
                   'Salva modifiche'}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}

// ---------------------------------------------------------------------------
// Auth form
// ---------------------------------------------------------------------------
function AuthForm({
  password,
  setPassword,
  error,
  onSubmit,
  loading,
}: {
  password: string;
  setPassword: (v: string) => void;
  error: string;
  onSubmit: (e: React.FormEvent) => void;
  loading?: boolean;
}) {
  return (
    <div className="flex flex-col items-center justify-center h-full p-10">
      <div className="mb-8 p-4 rounded-full" style={{ background: 'rgba(255,255,255,0.05)' }}>
        <SettingsIcon className="w-10 h-10 text-zinc-500" />
      </div>
      <h3 className="text-2xl font-medium text-white mb-2 tracking-wide">Area Riservata</h3>
      <p className="text-zinc-500 mb-8 text-center text-sm">Inserisci la password per accedere alle impostazioni</p>

      <form onSubmit={onSubmit} className="w-full max-w-sm flex flex-col gap-3">
        <input
          type="password"
          value={password}
          onChange={e => setPassword(e.target.value)}
          placeholder="Password"
          className="w-full rounded-lg px-4 py-3 text-white text-sm focus:outline-none transition-colors"
          style={{ background: '#1a1a1a', border: `1px solid ${error ? '#ef4444' : 'rgba(255,255,255,0.1)'}` }}
          autoFocus
        />
        {error && (
          <p className="text-red-400 text-xs flex items-center gap-1.5">
            <AlertTriangle className="w-3.5 h-3.5" />
            {error}
          </p>
        )}
        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 rounded-lg font-medium text-sm transition-opacity hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
          style={{ background: 'var(--color-accent)', color: '#000' }}
        >
          {loading ? 'Verifica…' : 'Accedi'}
        </button>
      </form>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Tabs container
// ---------------------------------------------------------------------------
function SettingsContent() {
  return (
    <Tabs.Root defaultValue="generale" className="flex flex-col w-full h-full">
      <Tabs.List
        className="flex shrink-0 overflow-x-auto no-scrollbar"
        style={{ borderBottom: '1px solid rgba(255,255,255,0.08)' }}
      >
        {[
          { value: 'ingresso',  label: 'Ingresso' },
          { value: 'generale',  label: 'Generale' },
          { value: 'testi',     label: 'Stile' },
          { value: 'portate',   label: 'Portate' },
          { value: 'contenuti', label: 'Testi' },
          { value: 'footer',    label: 'Footer' },
          { value: 'layout',    label: 'Layout' },
          { value: 'esporta',   label: 'Esporta' },
        ].map(tab => (
          <Tabs.Trigger
            key={tab.value}
            value={tab.value}
            className="px-5 py-4 text-sm font-medium whitespace-nowrap transition-colors"
            style={{
              color: 'rgba(255,255,255,0.4)',
            }}
            data-active-color="var(--color-accent)"
          >
            {tab.label}
          </Tabs.Trigger>
        ))}
      </Tabs.List>

      <style>{`
        [data-radix-collection-item][data-state="active"] {
          color: var(--color-accent) !important;
          border-bottom: 2px solid var(--color-accent);
        }
      `}</style>

      <div className="flex-grow overflow-y-auto settings-scroll p-6">
        <Tabs.Content value="ingresso"><TabIngresso /></Tabs.Content>
        <Tabs.Content value="generale"><TabGenerale /></Tabs.Content>
        <Tabs.Content value="testi"><TabTesti /></Tabs.Content>
        <Tabs.Content value="portate"><TabPortate /></Tabs.Content>
        <Tabs.Content value="contenuti"><TabContenuti /></Tabs.Content>
        <Tabs.Content value="footer"><TabFooter /></Tabs.Content>
        <Tabs.Content value="layout"><TabLayout /></Tabs.Content>
        <Tabs.Content value="esporta"><TabExport /></Tabs.Content>
      </div>
    </Tabs.Root>
  );
}

// ---------------------------------------------------------------------------
// Shared field wrapper
// ---------------------------------------------------------------------------
function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-2">
      <label className="block text-xs font-medium uppercase tracking-widest text-zinc-400">{label}</label>
      {children}
    </div>
  );
}

function TextInput({
  value,
  onChange,
  placeholder,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}) {
  return (
    <input
      type="text"
      value={value}
      onChange={e => onChange(e.target.value)}
      placeholder={placeholder}
      className="w-full rounded-lg px-4 py-2.5 text-sm text-white focus:outline-none transition-colors"
      style={{ background: '#1a1a1a', border: '1px solid rgba(255,255,255,0.1)' }}
    />
  );
}

// ---------------------------------------------------------------------------
// Image Color Picker modal
// ---------------------------------------------------------------------------
function ImageColorPicker({
  onColorPicked,
  onClose,
}: {
  onColorPicked: (hex: string) => void;
  onClose: () => void;
}) {
  const [imageDataUrl, setImageDataUrl] = useState<string | null>(null);
  const [hoveredColor, setHoveredColor] = useState<string>('#888888');
  // null = pointer not yet moved over image → loupe hidden
  const [cursorPos, setCursorPos] = useState<{ x: number; y: number } | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  // Cached ImageData so we never redraw on every mousemove
  const imageDataCache = useRef<ImageData | null>(null);

  // Keyboard: Escape closes the modal
  React.useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose]);

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    // Reset cache when a new image is loaded
    imageDataCache.current = null;
    setCursorPos(null);
    const reader = new FileReader();
    reader.onloadend = () => setImageDataUrl(reader.result as string);
    reader.readAsDataURL(file);
  };

  // Draw image to canvas once after it loads, cache all pixel data
  const handleImageLoad = useCallback(() => {
    const img = imgRef.current;
    const canvas = canvasRef.current;
    if (!img || !canvas) return;
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(img, 0, 0);
    imageDataCache.current = ctx.getImageData(0, 0, canvas.width, canvas.height);
  }, []);

  // Sample from cached ImageData — O(1), no redraw
  const sampleAt = useCallback((e: React.MouseEvent<HTMLImageElement>): string => {
    const img = imgRef.current;
    const canvas = canvasRef.current;
    const cached = imageDataCache.current;
    if (!img || !canvas || !cached) return '#888888';
    const rect = img.getBoundingClientRect();
    const x = Math.round(((e.clientX - rect.left) / rect.width) * (canvas.width - 1));
    const y = Math.round(((e.clientY - rect.top) / rect.height) * (canvas.height - 1));
    const i = (y * canvas.width + x) * 4;
    const d = cached.data;
    return `#${d[i].toString(16).padStart(2, '0')}${d[i + 1].toString(16).padStart(2, '0')}${d[i + 2].toString(16).padStart(2, '0')}`;
  }, []);

  const handleMouseMove = (e: React.MouseEvent<HTMLImageElement>) => {
    setHoveredColor(sampleAt(e));
    setCursorPos({ x: e.clientX, y: e.clientY });
  };

  const handleClick = (e: React.MouseEvent<HTMLImageElement>) => {
    onColorPicked(sampleAt(e));
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Seleziona colore da immagine"
      className="fixed inset-0 z-[300] flex items-center justify-center"
      style={{ background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(6px)' }}
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-lg max-h-[80vh] flex flex-col rounded-2xl overflow-hidden shadow-2xl"
        style={{ background: '#111', border: '1px solid rgba(255,255,255,0.1)' }}
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4" style={{ borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
          <div className="flex items-center gap-2.5">
            <Pipette className="w-4 h-4 text-zinc-400" />
            <span className="text-sm font-medium text-white">Cattura colore da immagine</span>
          </div>
          <button
            onClick={onClose}
            aria-label="Chiudi"
            className="p-1.5 rounded-full text-zinc-500 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-grow overflow-auto p-5 flex flex-col gap-4">
          {!imageDataUrl ? (
            <div
              role="button"
              tabIndex={0}
              aria-label="Scegli immagine dal dispositivo"
              className="flex flex-col items-center justify-center py-16 rounded-xl cursor-pointer transition-colors hover:bg-white/5"
              style={{ border: '2px dashed rgba(255,255,255,0.12)' }}
              onClick={() => fileRef.current?.click()}
              onKeyDown={e => e.key === 'Enter' && fileRef.current?.click()}
            >
              <Upload className="w-10 h-10 text-zinc-600 mb-3" />
              <p className="text-sm text-zinc-400 font-medium">Tocca per scegliere un'immagine</p>
              <p className="text-xs text-zinc-600 mt-1">dal tuo dispositivo</p>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              <p className="text-xs text-zinc-500 text-center">
                Passa il cursore sull'immagine e clicca per catturare il colore
              </p>
              <div className="relative rounded-xl overflow-hidden" style={{ border: '1px solid rgba(255,255,255,0.1)' }}>
                {/* Hidden canvas — drawn once on load, used for pixel reads */}
                <canvas ref={canvasRef} className="hidden" />
                {/* Visible image */}
                <img
                  ref={imgRef}
                  src={imageDataUrl}
                  alt="Immagine per selezione colore"
                  className="w-full object-contain rounded-xl select-none"
                  style={{ cursor: 'crosshair', maxHeight: '45vh', display: 'block' }}
                  onLoad={handleImageLoad}
                  onMouseMove={handleMouseMove}
                  onMouseLeave={() => setCursorPos(null)}
                  onClick={handleClick}
                />
              </div>
              {/* Color preview bar */}
              <div className="flex items-center gap-3 px-2">
                <div
                  className="w-8 h-8 rounded-lg shrink-0 ring-1 ring-white/20 transition-colors"
                  style={{ background: hoveredColor }}
                />
                <div>
                  <p className="text-xs text-zinc-500">Colore sotto il cursore</p>
                  <p className="text-sm font-mono text-white uppercase">{hoveredColor}</p>
                </div>
                <button
                  onClick={() => { imageDataCache.current = null; setImageDataUrl(null); fileRef.current?.click(); }}
                  className="ml-auto text-xs text-zinc-500 hover:text-white transition-colors underline underline-offset-2"
                >
                  Cambia immagine
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Floating loupe — only shown after first pointer-enter on image */}
        {cursorPos && (
          <div
            aria-hidden="true"
            className="pointer-events-none fixed z-[400] flex flex-col items-center gap-1"
            style={{ left: cursorPos.x + 18, top: cursorPos.y - 52, transform: 'translateY(-50%)' }}
          >
            <div
              className="w-9 h-9 rounded-full ring-2 ring-white shadow-xl"
              style={{ background: hoveredColor }}
            />
            <span className="text-[10px] font-mono text-white bg-black/80 px-1.5 py-0.5 rounded">
              {hoveredColor.toUpperCase()}
            </span>
          </div>
        )}

        <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleFile} />
      </div>
    </div>
  );
}

const recentColorsSnapshot = () => getRecentColors();
const recentColorsSubscribe = (cb: () => void) => onRecentColorsUpdated(cb);

function ColorPicker({
  value,
  onChange,
  label,
}: {
  value: string;
  onChange: (v: string) => void;
  label: string;
}) {
  const [showImagePicker, setShowImagePicker] = useState(false);
  const [draft, setDraft] = useState(value);
  const recentColors = useSyncExternalStore(recentColorsSubscribe, recentColorsSnapshot);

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
    <>
      <div className="flex items-center gap-2">
        <input
          type="color"
          value={value}
          onChange={e => pick(e.target.value)}
          className="w-10 h-10 rounded-lg cursor-pointer border-0 p-0.5 shrink-0"
          style={{ background: '#1a1a1a' }}
        />
        <div className="flex flex-col gap-0.5 flex-grow min-w-0">
          <p className="text-xs text-zinc-500 truncate">{label}</p>
          <input
            type="text"
            value={draft}
            onChange={e => setDraft(e.target.value)}
            onBlur={e => commitDraft(e.target.value)}
            onKeyDown={e => {
              if (e.key === 'Enter') {
                commitDraft((e.target as HTMLInputElement).value);
                (e.target as HTMLInputElement).blur();
              }
            }}
            spellCheck={false}
            className="text-sm font-mono uppercase bg-white/5 border border-white/10 rounded px-2 py-0.5 text-white w-full focus:outline-none focus:border-white/30"
          />
        </div>
        <button
          onClick={() => setShowImagePicker(true)}
          title="Cattura colore da immagine"
          className="p-2 rounded-lg text-zinc-500 hover:text-white hover:bg-white/10 transition-colors shrink-0"
        >
          <Pipette className="w-4 h-4" />
        </button>
      </div>
      {recentColors.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mt-2">
          {recentColors.map(c => (
            <button
              key={c}
              title={c}
              onClick={() => pick(c)}
              className="rounded"
              style={{
                width: 20, height: 20,
                background: c,
                border: c.toLowerCase() === value.toLowerCase()
                  ? '2px solid #fff'
                  : '2px solid rgba(255,255,255,0.18)',
                cursor: 'pointer',
                flexShrink: 0,
              }}
            />
          ))}
        </div>
      )}
      {showImagePicker && (
        <ImageColorPicker
          onColorPicked={hex => { pick(hex); setShowImagePicker(false); }}
          onClose={() => setShowImagePicker(false)}
        />
      )}
    </>
  );
}

// ---------------------------------------------------------------------------
// Tab 1 — Generale
// ---------------------------------------------------------------------------
function TabGenerale() {
  const { state, updateSettings } = useStore();
  const { settings, wineList } = state;
  const [syncDone, setSyncDone] = useState(false);
  const syncTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Clear timer on unmount to avoid state update after unmount
  useEffect(() => () => { if (syncTimerRef.current) clearTimeout(syncTimerRef.current); }, []);

  const syncWithWine = () => {
    const f = wineList.fontFamily;
    updateSettings(s => ({
      ...s,
      // ── Font ──
      fontHeading:  f,
      fontTitle:    f,
      fontItemName: f,
      fontPrices:   f,
      fontItemDesc: f,
      fontBody:     f,
      fontButtons:  f,
      // ── Colori base ──
      accentColor:  wineList.accentColor,
      primaryColor: wineList.coverBgColor,
      textColor:    wineList.coverTitleColor,
      // Azzera sovrascritture per-elemento così ereditano i nuovi colori base
      itemNameColor: '',
      descColor:     '',
      priceColor:    '',
      categoryColor: '',
    }));
    if (syncTimerRef.current) clearTimeout(syncTimerRef.current);
    setSyncDone(true);
    syncTimerRef.current = setTimeout(() => setSyncDone(false), 2200);
  };

  const wineFontLabel = (() => {
    const match = wineList.fontFamily.match(/'([^']+)'/);
    return match ? match[1] : wineList.fontFamily;
  })();
  const fileRef = useRef<HTMLInputElement>(null);
  const [isRemovingBg, setIsRemovingBg] = useState(false);
  const [bgError, setBgError] = useState('');

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      updateSettings(s => ({ ...s, logo: reader.result as string }));
      setBgError('');
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveBg = async () => {
    if (!settings.logo || isRemovingBg) return;
    setIsRemovingBg(true);
    setBgError('');
    try {
      // Dynamic import — the library (~40 MB WASM models) is loaded on first use
      // and cached by the browser. Subsequent calls are instant.
      const { removeBackground } = await import('@imgly/background-removal');
      const resultBlob = await removeBackground(settings.logo);
      const reader = new FileReader();
      reader.onloadend = () => {
        updateSettings(s => ({ ...s, logo: reader.result as string }));
        setIsRemovingBg(false);
      };
      reader.readAsDataURL(resultBlob);
    } catch (err) {
      console.error('Background removal failed:', err);
      setBgError('Rimozione sfondo fallita. Riprova.');
      setIsRemovingBg(false);
    }
  };

  return (
    <div className="space-y-7 pb-10">
      <Field label="Titolo Ristorante">
        <TextInput
          value={settings.title}
          onChange={v => updateSettings(s => ({ ...s, title: v }))}
          placeholder="Nome del ristorante"
        />
      </Field>

      <Field label="Logo">
        {/* Preview */}
        <div className="flex items-start gap-4">
          {settings.logo ? (
            <div
              className="relative w-20 h-20 rounded-lg flex items-center justify-center p-2 shrink-0"
              style={{
                background: 'repeating-conic-gradient(#2a2a2a 0% 25%, #1a1a1a 0% 50%) 0 0 / 12px 12px',
              }}
            >
              <img src={settings.logo} alt="Logo" className="max-w-full max-h-full object-contain" />
              <button
                onClick={() => { updateSettings(s => ({ ...s, logo: '' })); setBgError(''); }}
                className="absolute -top-2 -right-2 bg-red-500 hover:bg-red-600 rounded-full p-1 transition-colors"
                title="Rimuovi logo"
              >
                <X className="w-3 h-3 text-white" />
              </button>
            </div>
          ) : (
            <div
              className="w-20 h-20 rounded-lg flex items-center justify-center border-dashed shrink-0"
              style={{ background: '#1a1a1a', border: '1px dashed rgba(255,255,255,0.15)' }}
            >
              <ImageIcon className="w-6 h-6 text-zinc-600" />
            </div>
          )}

          {/* Action buttons */}
          <div className="flex flex-col gap-2 flex-grow">
            <button
              onClick={() => fileRef.current?.click()}
              className="w-full flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors"
              style={{ background: '#2a2a2a', color: 'rgba(255,255,255,0.8)' }}
            >
              <Upload className="w-3.5 h-3.5" />
              Carica immagine
            </button>

            {/* Remove background — only when logo is loaded */}
            {settings.logo && (
              <button
                onClick={handleRemoveBg}
                disabled={isRemovingBg}
                className="w-full flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all disabled:opacity-60"
                style={{
                  background: isRemovingBg ? '#2a2a2a' : 'rgba(212,168,67,0.12)',
                  border: '1px solid rgba(212,168,67,0.35)',
                  color: isRemovingBg ? 'rgba(255,255,255,0.5)' : 'var(--color-accent)',
                }}
                title="Rimuove automaticamente lo sfondo del logo (IA, solo browser)"
              >
                {isRemovingBg ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    Elaborazione…
                  </>
                ) : (
                  <>
                    <Scissors className="w-3.5 h-3.5" />
                    Rimuovi sfondo
                  </>
                )}
              </button>
            )}

            {bgError && (
              <p className="text-xs text-red-400 flex items-center gap-1.5">
                <AlertTriangle className="w-3 h-3 shrink-0" />
                {bgError}
              </p>
            )}

            {settings.logo && !isRemovingBg && (
              <p className="text-xs text-zinc-600 leading-snug">
                La prima elaborazione scarica i modelli IA (~40 MB) e può richiedere qualche secondo.
              </p>
            )}
          </div>
        </div>
        <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleLogoUpload} />
      </Field>

      <Field label="Direzione Scorrimento Pagine">
        <div className="flex gap-4">
          {(['horizontal', 'vertical'] as const).map(dir => (
            <label key={dir} className="flex items-center gap-2.5 cursor-pointer">
              <input
                type="radio"
                name="scrollDir"
                checked={settings.scrollDirection === dir}
                onChange={() => updateSettings(s => ({ ...s, scrollDirection: dir }))}
                className="accent-yellow-500"
              />
              <span className="text-sm text-zinc-300">{dir === 'horizontal' ? 'Orizzontale (→)' : 'Verticale (↓)'}</span>
            </label>
          ))}
        </div>
      </Field>

      <Field label="Effetti Visivi">
        <label className="flex items-center gap-3 cursor-pointer">
          <input
            type="checkbox"
            checked={settings.doubleBackground}
            onChange={e => updateSettings(s => ({ ...s, doubleBackground: e.target.checked }))}
            className="w-4 h-4 accent-yellow-500"
          />
          <span className="text-sm text-zinc-300">Doppio sfondo (effetto profondità vignette)</span>
        </label>
      </Field>

      <div className="grid grid-cols-2 gap-5">
        <Field label="Colore Sfondo">
          <ColorPicker
            value={settings.primaryColor}
            onChange={v => updateSettings(s => ({ ...s, primaryColor: v }))}
            label="Sfondo principale"
          />
        </Field>
        <Field label="Colore Accento">
          <ColorPicker
            value={settings.accentColor}
            onChange={v => updateSettings(s => ({ ...s, accentColor: v }))}
            label="Oro / accenti"
          />
        </Field>
      </div>

      {/* ── Colori testo menù ── */}
      <div className="space-y-1">
        <p className="text-xs font-semibold text-zinc-400 uppercase tracking-widest mb-3">Colori testo menù</p>
        <div className="grid grid-cols-2 gap-5">
          <Field label="Nomi portate">
            <ColorPicker
              value={settings.itemNameColor || settings.textColor}
              onChange={v => updateSettings(s => ({ ...s, itemNameColor: v }))}
              label="Nomi delle portate"
            />
            {settings.itemNameColor && (
              <button
                onClick={() => updateSettings(s => ({ ...s, itemNameColor: '' }))}
                className="mt-1.5 text-xs text-zinc-500 hover:text-zinc-300 transition-colors"
              >
                ↩ Reimposta
              </button>
            )}
          </Field>
          <Field label="Descrizioni">
            <ColorPicker
              value={settings.descColor || settings.itemNameColor || settings.textColor}
              onChange={v => updateSettings(s => ({ ...s, descColor: v }))}
              label="Descrizioni delle portate"
            />
            {settings.descColor && (
              <button
                onClick={() => updateSettings(s => ({ ...s, descColor: '' }))}
                className="mt-1.5 text-xs text-zinc-500 hover:text-zinc-300 transition-colors"
              >
                ↩ Reimposta
              </button>
            )}
          </Field>
        </div>
        <div className="grid grid-cols-2 gap-5 pt-2">
          <Field label="Prezzi">
            <ColorPicker
              value={settings.priceColor || settings.accentColor}
              onChange={v => updateSettings(s => ({ ...s, priceColor: v }))}
              label="Prezzi"
            />
            {settings.priceColor && (
              <button
                onClick={() => updateSettings(s => ({ ...s, priceColor: '' }))}
                className="mt-1.5 text-xs text-zinc-500 hover:text-zinc-300 transition-colors"
              >
                ↩ Reimposta
              </button>
            )}
          </Field>
          <Field label="Intestazioni sezioni">
            <ColorPicker
              value={settings.categoryColor || settings.accentColor}
              onChange={v => updateSettings(s => ({ ...s, categoryColor: v }))}
              label="ANTIPASTI, PRIMI…"
            />
            {settings.categoryColor && (
              <button
                onClick={() => updateSettings(s => ({ ...s, categoryColor: '' }))}
                className="mt-1.5 text-xs text-zinc-500 hover:text-zinc-300 transition-colors"
              >
                ↩ Reimposta
              </button>
            )}
          </Field>
        </div>
      </div>

      {/* ── Sincronizza con la Carta dei Vini ── */}
      <div
        className="rounded-xl p-4 flex flex-col gap-3"
        style={{ background: '#111', border: '1px solid rgba(255,255,255,0.08)' }}
      >
        <div>
          <p className="text-xs font-semibold text-zinc-300 mb-0.5">Adegua stile alla Carta dei Vini</p>
          <p className="text-xs text-zinc-500 leading-relaxed">
            Applica font, colore sfondo, accento e testo della Carta dei Vini all'intero menù. I colori per-elemento vengono reimpostati ai valori base.
          </p>
        </div>

        {/* Preview row: font name + color swatches */}
        <div className="flex items-center gap-2 flex-wrap">
          <div
            className="flex-1 min-w-0 rounded-lg px-3 py-1.5 text-xs truncate"
            style={{
              background: '#1a1a1a',
              border:     '1px solid rgba(255,255,255,0.06)',
              fontFamily: wineList.fontFamily,
              color:      wineList.accentColor,
            }}
          >
            {wineFontLabel}
          </div>
          {([
            { color: wineList.coverBgColor,    title: 'Sfondo' },
            { color: wineList.accentColor,      title: 'Accento' },
            { color: wineList.coverTitleColor,  title: 'Testo' },
          ] as { color: string; title: string }[]).map(({ color, title }) => (
            <div
              key={title}
              title={`${title}: ${color}`}
              className="shrink-0 rounded"
              style={{ width: 22, height: 22, background: color, border: '1px solid rgba(255,255,255,0.15)' }}
            />
          ))}
        </div>

        <button
          onClick={syncWithWine}
          className="w-full rounded-lg py-2 text-xs font-semibold transition-all duration-300"
          style={{
            background: syncDone ? '#22c55e' : 'rgba(255,255,255,0.08)',
            border:     `1px solid ${syncDone ? '#22c55e' : 'rgba(255,255,255,0.15)'}`,
            color:      syncDone ? '#fff' : 'rgba(255,255,255,0.85)',
            letterSpacing: '0.08em',
          }}
        >
          {syncDone ? '✓ Stile applicato' : 'Applica stile al menù'}
        </button>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Tab 2 — Testi & Stile
// ---------------------------------------------------------------------------

const FONT_OPTIONS = [
  // ── Serif elegante ──────────────────────────────────────────────────
  { value: "'Playfair Display', serif",   label: 'Playfair Display',   hint: 'Serif · Elegante' },
  { value: "'Cormorant Garamond', serif", label: 'Cormorant Garamond', hint: 'Serif · Raffinato' },
  { value: "'EB Garamond', serif",        label: 'EB Garamond',        hint: 'Serif · Tradizionale' },
  { value: "'Bodoni Moda', serif",        label: 'Bodoni Moda',        hint: 'Serif · Alta moda' },
  { value: "'DM Serif Display', serif",   label: 'DM Serif Display',   hint: 'Serif · Editoriale' },
  { value: "'Libre Baskerville', serif",  label: 'Libre Baskerville',  hint: 'Serif · Classico' },
  { value: "'Merriweather', serif",       label: 'Merriweather',       hint: 'Serif · Leggibile' },
  { value: "'Spectral', serif",           label: 'Spectral',           hint: 'Serif · Letterario' },
  { value: "'Prata', serif",              label: 'Prata',              hint: 'Serif · Didone' },
  // ── Serif display (Caps) ────────────────────────────────────────────
  { value: "'Cinzel', serif",             label: 'Cinzel',             hint: 'Caps · Classico' },
  { value: "'Cinzel Decorative', serif",  label: 'Cinzel Decorative',  hint: 'Caps · Decorativo' },
  { value: "'Italiana', serif",           label: 'Italiana',           hint: 'Display · Chic' },
  // ── Sans-serif ──────────────────────────────────────────────────────
  { value: "'Montserrat', sans-serif",    label: 'Montserrat',         hint: 'Sans · Geometrico' },
  { value: "'Raleway', sans-serif",       label: 'Raleway',            hint: 'Sans · Elegante' },
  { value: "'Josefin Sans', sans-serif",  label: 'Josefin Sans',       hint: 'Sans · Moderno' },
  { value: "'Lato', sans-serif",          label: 'Lato',               hint: 'Sans · Neutro' },
  { value: "'Inter', sans-serif",         label: 'Inter',              hint: 'Sans · Pulito' },
  // ── Script / Corsivo ────────────────────────────────────────────────
  { value: "'Dancing Script', cursive",   label: 'Dancing Script',     hint: 'Script · Vivace' },
  { value: "'Great Vibes', cursive",      label: 'Great Vibes',        hint: 'Script · Lussuoso' },
  { value: "'Parisienne', cursive",       label: 'Parisienne',         hint: 'Script · Parigino' },
];

type SettingsKeys = ReturnType<typeof useStore>['state']['settings'];
const FONT_GROUPS: {
  label: string;
  key: keyof Pick<SettingsKeys,
    'fontHeading' | 'fontTitle' | 'fontItemName' | 'fontPrices' | 'fontItemDesc' | 'fontBody' | 'fontButtons'>;
  italicKey: keyof Pick<SettingsKeys,
    'fontHeadingItalic' | 'fontTitleItalic' | 'fontItemNameItalic' | 'fontPricesItalic' | 'fontItemDescItalic' | 'fontBodyItalic' | 'fontButtonsItalic'>;
  preview: string;
  previewClass?: string;
}[] = [
  { label: 'Intestazioni sezioni',  key: 'fontHeading',  italicKey: 'fontHeadingItalic',   preview: 'Antipasti · Primi · Secondi',              previewClass: 'uppercase tracking-widest font-semibold' },
  { label: 'Titoli pagina',         key: 'fontTitle',    italicKey: 'fontTitleItalic',     preview: 'Componi tu il Menù',                       previewClass: 'uppercase tracking-wider' },
  { label: 'Nomi piatti',           key: 'fontItemName', italicKey: 'fontItemNameItalic',  preview: 'Salmone gravlax al lime',                  previewClass: 'font-semibold tracking-wide' },
  { label: 'Prezzi',                key: 'fontPrices',   italicKey: 'fontPricesItalic',    preview: '12€ · 18€ · 24€',                         previewClass: 'font-bold tracking-wide' },
  { label: 'Testo corpo / regole',  key: 'fontBody',     italicKey: 'fontBodyItalic',      preview: '45€ con 3 portate — bevande escluse',      previewClass: '' },
  { label: 'Pulsanti navigazione',  key: 'fontButtons',  italicKey: 'fontButtonsItalic',   preview: 'Menù · Sfoglia · Carta dei Vini',          previewClass: 'uppercase tracking-widest' },
];

function TabTesti() {
  const { state, updateSettings } = useStore();
  const { settings } = state;

  const selectStyle = {
    background: '#1a1a1a',
    border: '1px solid rgba(255,255,255,0.1)',
    color: '#fff',
  };

  return (
    <div className="space-y-5 pb-10">

      {/* ── Font per ogni elemento ── */}
      <div className="rounded-xl overflow-hidden" style={{ border: '1px solid rgba(255,255,255,0.08)' }}>
        <div className="px-5 py-3 text-xs font-semibold uppercase tracking-widest text-zinc-500"
             style={{ background: '#1a1a1a', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
          Caratteri
        </div>
        <div className="divide-y divide-white/5">
          {FONT_GROUPS.map(({ label, key, italicKey, preview, previewClass }) => {
            const current  = settings[key]      as string  ?? FONT_OPTIONS[0].value;
            const isItalic = settings[italicKey] as boolean ?? false;
            return (
              <div key={key} className="p-4 space-y-2" style={{ background: '#111' }}>
                <label className="text-xs text-zinc-400 font-medium">{label}</label>
                <div className="flex items-center gap-2">
                  <select
                    value={current}
                    onChange={e => updateSettings(s => ({ ...s, [key]: e.target.value }))}
                    className="flex-1 rounded-lg px-3 py-2 text-sm focus:outline-none"
                    style={selectStyle}
                  >
                    {FONT_OPTIONS.map(f => (
                      <option key={f.value} value={f.value}>
                        {f.label} — {f.hint}
                      </option>
                    ))}
                  </select>
                  {/* Italic toggle */}
                  <button
                    title="Corsivo"
                    onClick={() => updateSettings(s => ({ ...s, [italicKey]: !s[italicKey] }))}
                    className="shrink-0 rounded-lg px-2.5 py-2 text-sm font-bold transition-colors"
                    style={{
                      fontStyle:  'italic',
                      fontFamily: 'Georgia, serif',
                      background: isItalic ? 'var(--color-accent)' : 'rgba(255,255,255,0.08)',
                      color:      isItalic ? '#000' : 'rgba(255,255,255,0.6)',
                      border:     isItalic ? 'none' : '1px solid rgba(255,255,255,0.12)',
                    }}
                  >
                    I
                  </button>
                </div>
                {/* Live preview */}
                <div
                  className={`px-3 py-2 rounded-md text-sm truncate ${previewClass ?? ''}`}
                  style={{
                    fontFamily: current,
                    fontStyle:  isItalic ? 'italic' : 'normal',
                    background: '#1a1a1a',
                    color: 'var(--color-accent)',
                    opacity: 0.9,
                  }}
                >
                  {preview}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ── Dimensione e opacità ── */}
      <Field label={`Grandezza Testo: ${settings.fontSizeMultiplier.toFixed(2)}×`}>
        <input
          type="range" min="0.7" max="1.5" step="0.05"
          value={settings.fontSizeMultiplier}
          onChange={e => updateSettings(s => ({ ...s, fontSizeMultiplier: parseFloat(e.target.value) }))}
          className="w-full h-1.5 rounded-full appearance-none cursor-pointer"
          style={{ accentColor: 'var(--color-accent)' }}
        />
        <div className="flex justify-between text-xs text-zinc-600 mt-1">
          <span>Piccolo</span><span>Normale</span><span>Grande</span>
        </div>
      </Field>

      <Field label={`Opacità Testi Secondari: ${settings.textOpacity}%`}>
        <input
          type="range" min="40" max="100" step="5"
          value={settings.textOpacity}
          onChange={e => updateSettings(s => ({ ...s, textOpacity: parseInt(e.target.value) }))}
          className="w-full h-1.5 rounded-full appearance-none cursor-pointer"
          style={{ accentColor: 'var(--color-accent)' }}
        />
        <div className="flex justify-between text-xs text-zinc-600 mt-1">
          <span>Trasparente</span><span>Opaco</span>
        </div>
      </Field>

      <Field label="Colore Testo">
        <ColorPicker
          value={settings.textColor}
          onChange={v => updateSettings(s => ({ ...s, textColor: v }))}
          label="Colore globale testo"
        />
      </Field>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Tab 3 — Portate
// ---------------------------------------------------------------------------
type MenuSectionKey = 'antipasti' | 'primi' | 'secondi' | 'contorni' | 'dessert' | 'menuBaby' | 'special';

const SECTIONS: { key: MenuSectionKey; label: string }[] = [
  { key: 'antipasti', label: 'Antipasti' },
  { key: 'primi', label: 'Primi' },
  { key: 'secondi', label: 'Secondi' },
  { key: 'contorni', label: 'Contorni' },
  { key: 'dessert', label: 'Dessert' },
  { key: 'menuBaby', label: 'Menu Baby' },
  { key: 'special', label: 'Special' },
];

function TabPortate() {
  const { state, updateMenu } = useStore();
  const { menu } = state;

  return (
    <div className="space-y-4 pb-10">
      {SECTIONS.map(section => (
        <SectionEditor
          key={section.key}
          sectionKey={section.key}
          title={section.label}
          items={menu[section.key] as MenuItem[]}
          updateMenu={updateMenu}
        />
      ))}
    </div>
  );
}

function SectionEditor({
  sectionKey,
  title,
  items,
  updateMenu,
}: {
  sectionKey: MenuSectionKey;
  title: string;
  items: MenuItem[];
  updateMenu: (updater: (prev: MenuData) => MenuData) => void;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const deleteTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  React.useEffect(() => () => { if (deleteTimerRef.current) clearTimeout(deleteTimerRef.current); }, []);

  const addItem = () => {
    const newItem: MenuItem = {
      id: `${sectionKey}_${Date.now()}`,
      name: 'Nuovo Piatto',
      description: '',
      price: '',
      visible: true,
    };
    updateMenu(prev => ({ ...prev, [sectionKey]: [...(prev[sectionKey] as MenuItem[]), newItem] }));
  };

  const updateItem = (id: string, field: keyof MenuItem, value: string | boolean) => {
    updateMenu(prev => ({
      ...prev,
      [sectionKey]: (prev[sectionKey] as MenuItem[]).map(item =>
        item.id === id ? { ...item, [field]: value } : item,
      ),
    }));
  };

  const setItemAllergens = (id: string, allergens: string[]) => {
    updateMenu(prev => ({
      ...prev,
      [sectionKey]: (prev[sectionKey] as MenuItem[]).map(item =>
        item.id === id ? { ...item, allergens } : item,
      ),
    }));
  };

  const toggleAllergen = (item: MenuItem, aid: string) => {
    const current = item.allergens ?? [];
    const next = current.includes(aid)
      ? current.filter(x => x !== aid)
      : [...current, aid];
    setItemAllergens(item.id, next);
  };

  const runAutoDetect = (item: MenuItem) => {
    setItemAllergens(item.id, autoDetectAllergens(item.name + ' ' + item.description));
  };

  const updateItemBox = (id: string, box: MenuItemBox | undefined) => {
    updateMenu(prev => ({
      ...prev,
      [sectionKey]: (prev[sectionKey] as MenuItem[]).map(item =>
        item.id === id ? { ...item, box } : item,
      ),
    }));
  };

  const deleteItem = (id: string) => {
    if (confirmDeleteId === id) {
      updateMenu(prev => ({
        ...prev,
        [sectionKey]: (prev[sectionKey] as MenuItem[]).filter(item => item.id !== id),
      }));
      setConfirmDeleteId(null);
    } else {
      setConfirmDeleteId(id);
      if (deleteTimerRef.current) clearTimeout(deleteTimerRef.current);
      deleteTimerRef.current = setTimeout(() => {
        setConfirmDeleteId(prev => (prev === id ? null : prev));
        deleteTimerRef.current = null;
      }, 3500);
    }
  };

  const moveItem = (idx: number, delta: -1 | 1) => {
    updateMenu(prev => {
      const arr = [...(prev[sectionKey] as MenuItem[])];
      const target = idx + delta;
      if (target < 0 || target >= arr.length) return prev;
      [arr[idx], arr[target]] = [arr[target], arr[idx]];
      return { ...prev, [sectionKey]: arr };
    });
  };

  const hiddenCount = items.filter(i => !i.visible).length;
  const visibleCount = items.filter(i => i.visible).length;

  /* shared input style */
  const inp: React.CSSProperties = {
    background: '#202020',
    border: '1px solid rgba(255,255,255,0.09)',
    borderRadius: 10,
    color: '#fff',
    width: '100%',
    padding: '12px 14px',
    fontSize: 15,
    lineHeight: 1.4,
    outline: 'none',
    WebkitAppearance: 'none',
  };

  return (
    <div className="rounded-2xl overflow-hidden" style={{ border: '1px solid rgba(255,255,255,0.09)' }}>
      {/* ── Section header ── */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between px-5 transition-colors text-left"
        style={{ background: isOpen ? '#1e1e1e' : '#181818', minHeight: 56 }}
      >
        <div className="flex items-center gap-3 min-w-0">
          <span className="font-semibold text-white" style={{ fontSize: 15 }}>{title}</span>
          <div className="flex items-center gap-1.5 shrink-0">
            <span className="text-xs text-zinc-400 bg-white/6 px-2 py-0.5 rounded-full">
              {visibleCount}
            </span>
            {hiddenCount > 0 && (
              <span className="text-xs text-zinc-600 bg-zinc-800/50 px-2 py-0.5 rounded-full">
                +{hiddenCount} nascosti
              </span>
            )}
          </div>
        </div>
        {isOpen
          ? <ChevronUp className="w-5 h-5 text-zinc-500 shrink-0" />
          : <ChevronDown className="w-5 h-5 text-zinc-500 shrink-0" />}
      </button>

      {isOpen && (
        <div className="p-3 space-y-3" style={{ background: '#101010' }}>
          {items.map((item, idx) => (
            <div
              key={item.id}
              className="rounded-xl overflow-hidden transition-all"
              style={{
                background: '#181818',
                border: `1.5px solid ${
                  confirmDeleteId === item.id
                    ? 'rgba(239,68,68,0.4)'
                    : 'rgba(255,255,255,0.07)'
                }`,
                opacity: item.visible ? 1 : 0.5,
              }}
            >
              {/* ── Fields ── */}
              <div className="p-3 space-y-2">
                {/* Nome — full width, prominent */}
                <input
                  type="text"
                  value={item.name}
                  onChange={e => updateItem(item.id, 'name', e.target.value)}
                  placeholder="Nome piatto"
                  style={{ ...inp, fontWeight: 500 }}
                />
                {/* Descrizione */}
                <input
                  type="text"
                  value={item.description}
                  onChange={e => updateItem(item.id, 'description', e.target.value)}
                  placeholder="Descrizione (opzionale)"
                  style={{ ...inp, fontSize: 13, color: 'rgba(255,255,255,0.6)', padding: '10px 14px' }}
                />

                {/* Allergeni */}
                <div style={{ background: '#181818', borderRadius: 8, padding: '8px 10px', border: '1px solid rgba(255,255,255,0.07)' }}>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs text-zinc-500 uppercase tracking-wider" style={{ fontSize: 10 }}>Allergeni</span>
                    <button
                      onClick={() => runAutoDetect(item)}
                      className="text-xs transition-colors"
                      style={{ fontSize: 10, color: 'rgba(var(--color-accent-rgb,212,168,67),0.65)', letterSpacing: '0.06em' }}
                      onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.color = 'var(--color-accent)'; }}
                      onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.color = 'rgba(var(--color-accent-rgb,212,168,67),0.65)'; }}
                    >
                      Auto-rileva
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {ALLERGENS.map(a => {
                      const active = (item.allergens ?? []).includes(a.id);
                      const entry  = ALLERGEN_ICON_MAP[a.id];
                      const Icon   = entry?.Icon;
                      return (
                        <button
                          key={a.id}
                          onClick={() => toggleAllergen(item, a.id)}
                          title={a.label}
                          style={{
                            width:          28,
                            height:         28,
                            borderRadius:   '50%',
                            background:     active
                              ? (entry?.bgColor ?? 'rgba(212,168,67,0.7)')
                              : 'rgba(255,255,255,0.08)',
                            border:         active
                              ? '2px solid rgba(255,255,255,0.45)'
                              : '2px solid rgba(255,255,255,0.12)',
                            display:        'flex',
                            alignItems:     'center',
                            justifyContent: 'center',
                            cursor:         'pointer',
                            transition:     'all 0.15s',
                            opacity:        active ? 1 : 0.4,
                            padding:        0,
                            flexShrink:     0,
                          }}
                        >
                          {Icon ? <Icon size={15} /> : (
                            <span style={{ fontFamily: 'monospace', fontSize: '0.42rem', fontWeight: 800, color: 'white', letterSpacing: '0.02em' }}>
                              {a.code}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Prezzo — full width so thumb is easy to tap */}
                <input
                  type="text"
                  inputMode="decimal"
                  value={item.price}
                  onChange={e => updateItem(item.id, 'price', e.target.value)}
                  placeholder="Prezzo (es. 12€)"
                  style={{ ...inp, fontSize: 13, color: 'rgba(255,255,255,0.75)', padding: '10px 14px' }}
                />

                {/* Riquadro sfondo */}
                <div style={{ background: '#181818', borderRadius: 8, padding: '8px 10px', border: '1px solid rgba(255,255,255,0.07)' }}>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-zinc-500 uppercase tracking-wider" style={{ fontSize: 10 }}>Riquadro sfondo</span>
                    <button
                      onClick={() => {
                        const current = item.box;
                        if (current) {
                          updateItemBox(item.id, { ...current, enabled: !current.enabled });
                        } else {
                          updateItemBox(item.id, { enabled: true, color: '#ffffff', opacity: 15 });
                        }
                      }}
                      style={{
                        fontSize: 10,
                        fontWeight: 700,
                        letterSpacing: '0.06em',
                        padding: '2px 8px',
                        borderRadius: 4,
                        border: item.box?.enabled
                          ? '1px solid rgba(var(--color-accent-rgb,212,168,67),0.5)'
                          : '1px solid rgba(255,255,255,0.12)',
                        background: item.box?.enabled
                          ? 'rgba(var(--color-accent-rgb,212,168,67),0.12)'
                          : 'rgba(255,255,255,0.05)',
                        color: item.box?.enabled ? 'var(--color-accent)' : 'rgba(255,255,255,0.35)',
                        cursor: 'pointer',
                      }}
                    >
                      {item.box?.enabled ? 'ON' : 'OFF'}
                    </button>
                  </div>

                  {item.box?.enabled && (
                    <div className="mt-2 space-y-2">
                      {/* Colore */}
                      <div className="flex items-center gap-2">
                        <span style={{ fontSize: 10, color: 'rgba(255,255,255,0.4)', minWidth: 48 }}>Colore</span>
                        <div style={{ position: 'relative', width: 28, height: 28, flexShrink: 0 }}>
                          <div
                            style={{
                              width: 28, height: 28, borderRadius: 6,
                              background: item.box.color,
                              border: '1.5px solid rgba(255,255,255,0.15)',
                              cursor: 'pointer',
                            }}
                          />
                          <input
                            type="color"
                            value={item.box.color}
                            onChange={e => updateItemBox(item.id, { ...item.box!, color: e.target.value })}
                            style={{
                              position: 'absolute', inset: 0, opacity: 0,
                              width: '100%', height: '100%', cursor: 'pointer',
                            }}
                          />
                        </div>
                        <span style={{ fontSize: 10, color: 'rgba(255,255,255,0.3)', fontFamily: 'monospace' }}>
                          {item.box.color}
                        </span>
                      </div>

                      {/* Opacità */}
                      <div className="flex items-center gap-2">
                        <span style={{ fontSize: 10, color: 'rgba(255,255,255,0.4)', minWidth: 48 }}>Opacità</span>
                        <input
                          type="range"
                          min={0}
                          max={100}
                          step={1}
                          value={item.box.opacity}
                          onChange={e => updateItemBox(item.id, { ...item.box!, opacity: Number(e.target.value) })}
                          style={{ flex: 1, accentColor: 'var(--color-accent)' }}
                        />
                        <span style={{ fontSize: 10, color: 'rgba(255,255,255,0.4)', minWidth: 28, textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>
                          {item.box.opacity}%
                        </span>
                      </div>

                      {/* Anteprima */}
                      <div
                        style={{
                          borderRadius: 6,
                          height: 14,
                          background: (() => {
                            try {
                              const h = item.box.color.replace('#','');
                              const r = parseInt(h.slice(0,2),16);
                              const g = parseInt(h.slice(2,4),16);
                              const b = parseInt(h.slice(4,6),16);
                              return `rgba(${r},${g},${b},${item.box.opacity/100})`;
                            } catch { return 'rgba(255,255,255,0.15)'; }
                          })(),
                          border: '1px solid rgba(255,255,255,0.08)',
                        }}
                      />
                    </div>
                  )}
                </div>
              </div>

              {/* ── Action bar ── */}
              <div
                className="flex items-center justify-between px-3"
                style={{
                  borderTop: '1px solid rgba(255,255,255,0.06)',
                  background: '#141414',
                  minHeight: 48,
                }}
              >
                {/* Riordino */}
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => moveItem(idx, -1)}
                    disabled={idx === 0}
                    style={{ minWidth: 44, minHeight: 44 }}
                    className="flex items-center justify-center rounded-xl text-zinc-500 hover:text-white disabled:opacity-20 transition-colors"
                  >
                    <ChevronUp className="w-4 h-4" />
                  </button>
                  <span className="text-xs text-zinc-700 w-5 text-center select-none tabular-nums">{idx + 1}</span>
                  <button
                    onClick={() => moveItem(idx, 1)}
                    disabled={idx === items.length - 1}
                    style={{ minWidth: 44, minHeight: 44 }}
                    className="flex items-center justify-center rounded-xl text-zinc-500 hover:text-white disabled:opacity-20 transition-colors"
                  >
                    <ChevronDown className="w-4 h-4" />
                  </button>
                </div>

                {/* Visibilità + elimina */}
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => updateItem(item.id, 'visible', !item.visible)}
                    style={{ minHeight: 44, minWidth: 44, padding: '0 12px' }}
                    className={`flex items-center justify-center gap-1.5 rounded-xl text-xs font-medium transition-colors ${
                      item.visible
                        ? 'text-emerald-400 bg-emerald-500/12 hover:bg-emerald-500/22'
                        : 'text-zinc-500 bg-white/5 hover:text-zinc-300 hover:bg-white/10'
                    }`}
                  >
                    {item.visible
                      ? <><Eye className="w-4 h-4" /><span>Visibile</span></>
                      : <><EyeOff className="w-4 h-4" /><span>Nascosto</span></>}
                  </button>

                  {confirmDeleteId === item.id ? (
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => deleteItem(item.id)}
                        style={{ minHeight: 44, padding: '0 12px' }}
                        className="flex items-center gap-1.5 rounded-xl text-sm font-semibold text-red-400 bg-red-500/18 hover:bg-red-500/28 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                        Elimina
                      </button>
                      <button
                        onClick={() => setConfirmDeleteId(null)}
                        style={{ minWidth: 44, minHeight: 44 }}
                        className="flex items-center justify-center rounded-xl text-zinc-500 hover:text-white hover:bg-white/10 transition-colors"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => deleteItem(item.id)}
                      style={{ minWidth: 44, minHeight: 44 }}
                      className="flex items-center justify-center rounded-xl text-zinc-600 hover:text-red-400 hover:bg-red-500/10 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}

          {/* ── Aggiungi piatto ── */}
          <button
            onClick={addItem}
            className="w-full flex items-center justify-center gap-2 rounded-xl text-sm font-medium text-zinc-400 hover:text-white transition-colors"
            style={{
              border: '1.5px dashed rgba(255,255,255,0.12)',
              minHeight: 52,
            }}
          >
            <Plus className="w-4 h-4" />
            Aggiungi piatto
          </button>
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Tab 3b — Contenuti / Testi
// ---------------------------------------------------------------------------
function TabContenuti() {
  const { state, updateMenu } = useStore();
  const { menu } = state;

  const updLabel = <K extends keyof MenuLabels>(key: K, val: string) =>
    updateMenu(prev => ({ ...prev, labels: { ...prev.labels, [key]: val } }));

  const inp = "w-full px-3 py-2 rounded-lg text-sm bg-zinc-900 border border-white/10 text-white focus:outline-none focus:border-white/30 transition-colors";
  const ta  = `${inp} resize-none`;

  const sectionLabels: [keyof MenuLabels, string][] = [
    ['coverHeading',     'Titolo riquadro regole (cover e menù)'],
    ['additionsTitle',   'Titolo pagina Aggiunte'],
    ['sectionAntipasti', 'Etichetta Antipasti'],
    ['sectionPrimi',     'Etichetta Primi'],
    ['sectionSecondi',   'Etichetta Secondi'],
    ['sectionContorni',  'Etichetta Contorni'],
    ['sectionMenuBaby',  'Etichetta Menu Baby'],
    ['sectionDessert',   'Etichetta Dessert'],
    ['specialTitle',     'Titolo pagina Special (riga 1)'],
    ['specialSubtitle',  'Titolo pagina Special (riga 2)'],
  ];

  return (
    <div className="space-y-3 pb-10">

      {/* ── Regole & listino ── */}
      <LayoutSection title="Regole e listino prezzi" defaultOpen>
        <div className="space-y-2">
          <p className="text-xs text-zinc-500 leading-snug">
            Ogni voce appare nella cover e nel riquadro riassuntivo del menù.
          </p>
          {menu.rules.map((rule, idx) => (
            <div key={idx} className="flex items-center gap-2">
              <span className="text-accent text-xs shrink-0 w-4 text-right opacity-60">{idx + 1}</span>
              <input
                className={inp}
                value={rule}
                onChange={e => updateMenu(prev => ({
                  ...prev,
                  rules: prev.rules.map((r, i) => i === idx ? e.target.value : r),
                }))}
              />
              <button
                onClick={() => updateMenu(prev => ({
                  ...prev,
                  rules: prev.rules.filter((_, i) => i !== idx),
                }))}
                className="shrink-0 text-zinc-600 hover:text-red-400 transition-colors"
                aria-label="Elimina voce"
              >
                <X size={15} />
              </button>
            </div>
          ))}
          <button
            onClick={() => updateMenu(prev => ({ ...prev, rules: [...prev.rules, ''] }))}
            className="w-full py-2 text-xs rounded-lg border border-dashed border-white/15 text-zinc-500 hover:text-white/70 hover:border-white/30 transition-colors"
          >
            + Aggiungi voce
          </button>
        </div>

        <Field label="Testo di spiegazione (sotto le regole)">
          <textarea
            rows={6}
            className={ta}
            value={menu.rulesExplanation}
            onChange={e => updateMenu(prev => ({ ...prev, rulesExplanation: e.target.value }))}
          />
        </Field>
      </LayoutSection>

      {/* ── Etichette sezioni ── */}
      <LayoutSection title="Intestazioni e titoli pagine">
        {sectionLabels.map(([key, label]) => (
          <Field key={key} label={label}>
            <input
              className={inp}
              value={menu.labels[key]}
              onChange={e => updLabel(key, e.target.value)}
            />
          </Field>
        ))}
      </LayoutSection>

      {/* ── Pagina Special — disclaimer ── */}
      <LayoutSection title="Pagina Special — nota in fondo">
        <textarea
          rows={6}
          className={ta}
          value={menu.specialFooter}
          onChange={e => updateMenu(prev => ({ ...prev, specialFooter: e.target.value }))}
        />
      </LayoutSection>

    </div>
  );
}

// ---------------------------------------------------------------------------
// Tab 0 — Pagina di ingresso
// ---------------------------------------------------------------------------

const KNOWN_PAGES_FOR_TARGET = [
  { id: 'cover',     label: 'Menù' },
  { id: 'main',      label: 'Menù principale' },
  { id: 'additions', label: 'Aggiunte' },
  { id: 'allergens', label: 'Allergeni' },
  { id: 'special',   label: 'Special (overlay)' },
] as const;

function TabIngresso() {
  const { state, updateHomePage, updateSettings } = useStore();
  const { homePage } = state;

  const upd = <K extends keyof HomePageSettings>(key: K, val: HomePageSettings[K]) =>
    updateHomePage(prev => ({ ...prev, [key]: val }));

  // Hidden file input for bg image upload
  const bgFileRef = useRef<HTMLInputElement>(null);
  const handleBgFile = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      updateHomePage(prev => ({ ...prev, bgImage: { ...prev.bgImage, url: reader.result as string } }));
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  }, [updateHomePage]);

  const updateBtn = <K extends keyof HomePageButton>(id: string, field: K, value: HomePageButton[K]) =>
    updateHomePage(prev => ({
      ...prev,
      buttons: prev.buttons.map(b => b.id === id ? { ...b, [field]: value } : b),
    }));

  // Shared hidden file input for button image uploads (tracks which btn by ref)
  const btnImgFileRef   = useRef<HTMLInputElement>(null);
  const btnImgTargetRef = useRef<string>('');

  const handleBtnImgFile = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    const id   = btnImgTargetRef.current;
    if (!file || !id) return;
    const reader = new FileReader();
    reader.onload = () => {
      updateHomePage(prev => ({
        ...prev,
        buttons: prev.buttons.map(b => b.id === id ? { ...b, imageUrl: reader.result as string } : b),
      }));
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  }, [updateHomePage]);

  // Shared hidden file input for section background image uploads
  const btnSecImgFileRef   = useRef<HTMLInputElement>(null);
  const btnSecImgTargetRef = useRef<string>('');

  const handleBtnSecImgFile = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    const id   = btnSecImgTargetRef.current;
    if (!file || !id) return;
    const reader = new FileReader();
    reader.onload = () => {
      updateHomePage(prev => ({
        ...prev,
        buttons: prev.buttons.map(b => b.id === id
          ? { ...b, sectionBgImage: { ...(b.sectionBgImage ?? { url: '', opacity: 25 }), url: reader.result as string } }
          : b),
      }));
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  }, [updateHomePage]);

  const addButton = () => {
    const newBtn: HomePageButton = {
      id:             `btn_${Date.now()}`,
      mode:           'text',
      label:          'Nuovo pulsante',
      imageUrl:       '',
      imageHeight:    48,
      targetPageId:   'cover',
      visible:        true,
      showFrom:       '',
      showTo:         '',
      sectionBgImage: { url: '', opacity: 25 },
      sectionDoubleBg: false,
    };
    updateHomePage(prev => ({ ...prev, buttons: [...prev.buttons, newBtn] }));
  };

  const deleteButton = (id: string) =>
    updateHomePage(prev => ({ ...prev, buttons: prev.buttons.filter(b => b.id !== id) }));

  const moveButton = (idx: number, delta: -1 | 1) =>
    updateHomePage(prev => {
      const arr = [...prev.buttons];
      const target = idx + delta;
      if (target < 0 || target >= arr.length) return prev;
      [arr[idx], arr[target]] = [arr[target], arr[idx]];
      return { ...prev, buttons: arr };
    });

  const isDataUrl = homePage.bgImage.url.startsWith('data:');

  return (
    <div className="space-y-4 pb-10">
      {/* Enable / disable */}
      <div className="rounded-xl p-4 space-y-3" style={{ background: '#1a1a1a', border: '1px solid rgba(255,255,255,0.07)' }}>
        <Toggle
          checked={homePage.enabled}
          onChange={v => upd('enabled', v)}
          label="Attiva pagina di ingresso"
        />
        <p className="text-xs text-zinc-500 leading-relaxed">
          Quando attiva, compare come prima pagina con i pulsanti per guidare i clienti alla sezione desiderata.
        </p>
      </div>

      {homePage.enabled && (
        <>
          {/* ── Logo ── */}
          <LayoutSection title="Logo" defaultOpen>
            <Toggle
              checked={homePage.showLogo}
              onChange={v => upd('showLogo', v)}
              label="Mostra logo"
            />
            {homePage.showLogo && (
              <>
                <SliderRow
                  label="Dimensione logo"
                  value={homePage.logoSize}
                  min={48}
                  max={300}
                  step={8}
                  display={`${homePage.logoSize}px`}
                  onChange={v => upd('logoSize', v)}
                />
                <SliderRow
                  label="Distanza dai pulsanti"
                  value={homePage.logoGap ?? 40}
                  min={0}
                  max={160}
                  step={4}
                  display={`${homePage.logoGap ?? 40}px`}
                  onChange={v => upd('logoGap', v)}
                />
              </>
            )}
          </LayoutSection>

          {/* ── Immagine di sfondo ── */}
          <LayoutSection title="Immagine di sfondo">
            <div className="flex items-center gap-2">
              <button
                onClick={() => bgFileRef.current?.click()}
                className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs bg-zinc-800 border border-white/10 text-zinc-300 hover:border-white/30 hover:text-white transition-colors shrink-0"
              >
                <Upload className="w-3.5 h-3.5" />
                Dispositivo
              </button>
              <input
                type={isDataUrl ? 'text' : 'url'}
                placeholder="oppure incolla un URL…"
                readOnly={isDataUrl}
                className="flex-1 min-w-0 px-3 py-2 rounded-lg text-sm bg-zinc-900 border border-white/10 text-white focus:outline-none focus:border-white/30 transition-colors"
                value={isDataUrl ? '📷 Immagine dal dispositivo' : homePage.bgImage.url}
                onChange={e => !isDataUrl && updateHomePage(prev => ({ ...prev, bgImage: { ...prev.bgImage, url: e.target.value } }))}
              />
              {homePage.bgImage.url && (
                <button
                  onClick={() => updateHomePage(prev => ({ ...prev, bgImage: { ...prev.bgImage, url: '' } }))}
                  className="shrink-0 text-zinc-600 hover:text-red-400 transition-colors"
                >
                  <X size={15} />
                </button>
              )}
            </div>
            {homePage.bgImage.url && (
              <SliderRow
                label="Opacità immagine"
                value={homePage.bgImage.opacity}
                min={5}
                max={80}
                step={5}
                display={`${homePage.bgImage.opacity}%`}
                onChange={v => updateHomePage(prev => ({ ...prev, bgImage: { ...prev.bgImage, opacity: v } }))}
              />
            )}
            <input ref={bgFileRef} type="file" accept="image/*" className="hidden" onChange={handleBgFile} />
          </LayoutSection>

          {/* ── Aspetto pulsanti ── */}
          <LayoutSection title="Aspetto pulsanti" defaultOpen>
            {/* ── Forma ── */}
            <SliderRow
              label="Dimensione riquadri"
              value={homePage.buttonSize ?? 1}
              min={0.7}
              max={2.0}
              step={0.05}
              display={`${((homePage.buttonSize ?? 1) * 100).toFixed(0)}%`}
              onChange={v => upd('buttonSize', v)}
            />
            <SliderRow
              label="Dimensione testo"
              value={homePage.buttonLabelSize ?? 1}
              min={0.5}
              max={2.0}
              step={0.05}
              display={`${((homePage.buttonLabelSize ?? 1) * 100).toFixed(0)}%`}
              onChange={v => upd('buttonLabelSize', v)}
            />
            <SliderRow
              label="Larghezza massima"
              value={homePage.buttonMaxWidth ?? 22}
              min={8}
              max={40}
              step={1}
              display={`${homePage.buttonMaxWidth ?? 22}rem`}
              onChange={v => upd('buttonMaxWidth', v)}
            />
            <SliderRow
              label="Altezza minima"
              value={homePage.buttonMinHeight ?? 0}
              min={0}
              max={120}
              step={4}
              display={(homePage.buttonMinHeight ?? 0) > 0 ? `${homePage.buttonMinHeight}px` : 'Auto'}
              onChange={v => upd('buttonMinHeight', v)}
            />
            <SliderRow
              label="Opacità sfondo"
              value={homePage.buttonBgOpacity ?? 0}
              min={0}
              max={100}
              step={5}
              display={`${homePage.buttonBgOpacity ?? 0}%`}
              onChange={v => upd('buttonBgOpacity', v)}
            />
            <SliderRow
              label="Arrotondamento angoli"
              value={homePage.buttonBorderRadius ?? 0}
              min={0}
              max={40}
              step={2}
              display={`${homePage.buttonBorderRadius ?? 0}px`}
              onChange={v => upd('buttonBorderRadius', v)}
            />
            <SliderRow
              label="Spessore bordo"
              value={homePage.buttonBorderWidth ?? 1}
              min={1}
              max={6}
              step={0.5}
              display={`${(homePage.buttonBorderWidth ?? 1).toFixed(1)}px`}
              onChange={v => upd('buttonBorderWidth', v)}
            />
            {/* ── Colori ── */}
            {([
              { label: 'Colore base',    key: 'buttonColor',       fallbackLabel: '(usa accent)' },
              { label: 'Colore testo',   key: 'buttonTextColor',   fallbackLabel: '(come colore base)' },
              { label: 'Colore bordo',   key: 'buttonBorderColor', fallbackLabel: '(come colore base)' },
              { label: 'Colore interno', key: 'buttonBgColor',     fallbackLabel: '(trasparente)' },
            ] as const).map(({ label, key, fallbackLabel }) => (
              <div key={key} className="flex items-center gap-2">
                <span className="text-xs text-zinc-400 w-28 shrink-0">{label}</span>
                <div className="flex items-center gap-2 flex-1">
                  <input
                    type="color"
                    value={(homePage[key] as string) || '#d4a843'}
                    onChange={e => upd(key, e.target.value)}
                    className="rounded cursor-pointer border-none"
                    style={{ width: 32, height: 32, padding: 2 }}
                  />
                  <span className="text-xs text-zinc-500 font-mono truncate">
                    {(homePage[key] as string) || fallbackLabel}
                  </span>
                  {(homePage[key] as string) && (
                    <button
                      onClick={() => upd(key, '')}
                      className="text-xs text-zinc-600 hover:text-zinc-300 transition-colors ml-auto shrink-0"
                    >
                      {key === 'buttonBgColor' ? 'Trasparente' : 'Reimposta'}
                    </button>
                  )}
                </div>
              </div>
            ))}
            <div className="space-y-2">
              <span className="text-xs text-zinc-400">Posizione orizzontale</span>
              <div className="flex gap-1.5">
                {([['flex-start','Sinistra'],['center','Centro'],['flex-end','Destra']] as const).map(([v, lbl]) => (
                  <button key={v} onClick={() => upd('buttonsHAlign', v)}
                    className="flex-1 py-1.5 rounded-md text-xs font-medium transition-all"
                    style={(homePage.buttonsHAlign ?? 'center') === v
                      ? { background: 'var(--color-accent)', color: '#000' }
                      : { background: '#252525', color: 'rgba(255,255,255,0.5)', border: '1px solid rgba(255,255,255,0.1)' }}>
                    {lbl}
                  </button>
                ))}
              </div>
            </div>
            <div className="space-y-2">
              <span className="text-xs text-zinc-400">Posizione verticale</span>
              <div className="flex gap-1.5">
                {([['flex-start','In alto'],['center','Centro'],['flex-end','In basso']] as const).map(([v, lbl]) => (
                  <button key={v} onClick={() => upd('buttonsVAlign', v)}
                    className="flex-1 py-1.5 rounded-md text-xs font-medium transition-all"
                    style={(homePage.buttonsVAlign ?? 'center') === v
                      ? { background: 'var(--color-accent)', color: '#000' }
                      : { background: '#252525', color: 'rgba(255,255,255,0.5)', border: '1px solid rgba(255,255,255,0.1)' }}>
                    {lbl}
                  </button>
                ))}
              </div>
            </div>
          </LayoutSection>

          {/* ── Impostazioni sezione Aggiunte ── */}
          <LayoutSection title="Pagina Aggiunte al Menù">
            <p className="text-xs text-zinc-500 leading-relaxed">
              Impostazioni visive specifiche per la pagina Aggiunte. Per immagine e vignette personalizzate, crea un pulsante nella Home che punta a «Aggiunte» e configura le impostazioni della sezione lì.
            </p>
            <Toggle
              checked={state.settings.additionsDoubleBg ?? false}
              onChange={v => updateSettings(prev => ({ ...prev, additionsDoubleBg: v }))}
              label="Effetto vignette (doppio sfondo)"
            />
          </LayoutSection>

          {/* ── Pulsanti ── */}
          <LayoutSection title="Pulsanti di navigazione" defaultOpen>
            <p className="text-xs text-zinc-500 leading-relaxed">
              I pulsanti visibili compaiono sulla pagina di ingresso. Ogni pulsante porta a una sezione del menù.
            </p>

            {homePage.buttons.map((btn, idx) => (
              <div
                key={btn.id}
                className="rounded-xl p-3 space-y-2.5"
                style={{ background: '#1f1f1f', border: '1px solid rgba(255,255,255,0.06)' }}
              >
                {/* Row header */}
                <div className="flex items-center justify-between">
                  <span className="text-xs text-zinc-500 uppercase tracking-widest">Pulsante {idx + 1}</span>
                  <div className="flex items-center gap-1">
                    <button onClick={() => moveButton(idx, -1)} disabled={idx === 0}
                      className="p-1 text-zinc-500 hover:text-white disabled:opacity-20 rounded">
                      <ChevronUp className="w-3.5 h-3.5" />
                    </button>
                    <button onClick={() => moveButton(idx, 1)} disabled={idx === homePage.buttons.length - 1}
                      className="p-1 text-zinc-500 hover:text-white disabled:opacity-20 rounded">
                      <ChevronDown className="w-3.5 h-3.5" />
                    </button>
                    <button onClick={() => deleteButton(btn.id)}
                      className="p-1 text-zinc-500 hover:text-red-400 rounded transition-colors ml-1">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Mode switcher: Testo / Immagine */}
                <div className="flex gap-1.5">
                  {(['text', 'image'] as const).map(m => (
                    <button
                      key={m}
                      onClick={() => updateBtn(btn.id, 'mode', m)}
                      className="flex-1 py-1.5 rounded-md text-xs font-medium transition-all"
                      style={btn.mode === m
                        ? { background: 'var(--color-accent)', color: '#000' }
                        : { background: '#252525', color: 'rgba(255,255,255,0.5)', border: '1px solid rgba(255,255,255,0.1)' }}
                    >
                      {m === 'text' ? 'Testo' : 'Immagine'}
                    </button>
                  ))}
                </div>

                {/* Text label (shown in text mode) */}
                {btn.mode === 'text' && (
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-zinc-400 shrink-0 w-16">Testo</span>
                    <input
                      type="text"
                      value={btn.label}
                      onChange={e => updateBtn(btn.id, 'label', e.target.value)}
                      placeholder="es. Menù"
                      className="flex-1 rounded-md px-3 py-1.5 text-xs text-white focus:outline-none"
                      style={{ background: '#252525', border: '1px solid rgba(255,255,255,0.08)' }}
                    />
                  </div>
                )}

                {/* Image upload (shown in image mode) */}
                {btn.mode === 'image' && (() => {
                  const isBtnDataUrl = btn.imageUrl.startsWith('data:');
                  return (
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => { btnImgTargetRef.current = btn.id; btnImgFileRef.current?.click(); }}
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs bg-zinc-800 border border-white/10 text-zinc-300 hover:border-white/30 hover:text-white transition-colors shrink-0"
                        >
                          <Upload className="w-3 h-3" />
                          Dispositivo
                        </button>
                        <input
                          type={isBtnDataUrl ? 'text' : 'url'}
                          placeholder="oppure URL immagine…"
                          readOnly={isBtnDataUrl}
                          className="flex-1 min-w-0 rounded-md px-3 py-1.5 text-xs text-white focus:outline-none"
                          style={{ background: '#252525', border: '1px solid rgba(255,255,255,0.08)' }}
                          value={isBtnDataUrl ? '📷 Immagine dal dispositivo' : btn.imageUrl}
                          onChange={e => !isBtnDataUrl && updateBtn(btn.id, 'imageUrl', e.target.value)}
                        />
                        {btn.imageUrl && (
                          <button
                            onClick={() => updateBtn(btn.id, 'imageUrl', '')}
                            className="shrink-0 text-zinc-600 hover:text-red-400 transition-colors"
                          >
                            <X size={13} />
                          </button>
                        )}
                      </div>
                      {/* Preview + height slider */}
                      {btn.imageUrl && (
                        <>
                          <div className="flex justify-center py-2 rounded-lg" style={{ background: '#111' }}>
                            <img
                              src={btn.imageUrl}
                              alt=""
                              style={{ height: `${btn.imageHeight ?? 48}px` }}
                              className="object-contain"
                            />
                          </div>
                          <SliderRow
                            label="Altezza immagine"
                            value={btn.imageHeight ?? 48}
                            min={16}
                            max={200}
                            step={4}
                            display={`${btn.imageHeight ?? 48}px`}
                            onChange={v => updateBtn(btn.id, 'imageHeight', v)}
                          />
                        </>
                      )}
                      {/* Alt text for accessibility / fallback */}
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-zinc-500 shrink-0 w-16">Alt/titolo</span>
                        <input
                          type="text"
                          value={btn.label}
                          onChange={e => updateBtn(btn.id, 'label', e.target.value)}
                          placeholder="testo alternativo"
                          className="flex-1 rounded-md px-3 py-1.5 text-xs text-white focus:outline-none"
                          style={{ background: '#252525', border: '1px solid rgba(255,255,255,0.08)' }}
                        />
                      </div>
                    </div>
                  );
                })()}

                {/* Target section */}
                <div className="flex items-center gap-2">
                  <span className="text-xs text-zinc-400 shrink-0 w-16">Sezione</span>
                  <select
                    value={KNOWN_PAGES_FOR_TARGET.some(p => p.id === btn.targetPageId) ? btn.targetPageId : '__custom__'}
                    onChange={e => { if (e.target.value !== '__custom__') updateBtn(btn.id, 'targetPageId', e.target.value); }}
                    className="flex-1 rounded-md px-3 py-1.5 text-xs text-white focus:outline-none"
                    style={{ background: '#252525', border: '1px solid rgba(255,255,255,0.08)' }}
                  >
                    {KNOWN_PAGES_FOR_TARGET.map(p => (
                      <option key={p.id} value={p.id}>{p.label}</option>
                    ))}
                    {!KNOWN_PAGES_FOR_TARGET.some(p => p.id === btn.targetPageId) && (
                      <option value="__custom__">{btn.targetPageId} (futura)</option>
                    )}
                  </select>
                </div>

                {/* ── Orario di visibilità ── */}
                <div className="space-y-1.5">
                  <span className="text-xs text-zinc-400">Mostra solo dalle … alle … (vuoto = sempre)</span>
                  <div className="flex items-center gap-2">
                    <input
                      type="time"
                      value={btn.showFrom ?? ''}
                      onChange={e => updateBtn(btn.id, 'showFrom', e.target.value)}
                      className="flex-1 rounded-md px-3 py-1.5 text-xs text-white focus:outline-none"
                      style={{ background: '#252525', border: '1px solid rgba(255,255,255,0.08)' }}
                    />
                    <span className="text-xs text-zinc-500">—</span>
                    <input
                      type="time"
                      value={btn.showTo ?? ''}
                      onChange={e => updateBtn(btn.id, 'showTo', e.target.value)}
                      className="flex-1 rounded-md px-3 py-1.5 text-xs text-white focus:outline-none"
                      style={{ background: '#252525', border: '1px solid rgba(255,255,255,0.08)' }}
                    />
                    {(btn.showFrom || btn.showTo) && (
                      <button
                        onClick={() => updateHomePage(prev => ({
                          ...prev,
                          buttons: prev.buttons.map(b => b.id === btn.id ? { ...b, showFrom: '', showTo: '' } : b),
                        }))}
                        className="shrink-0 text-zinc-600 hover:text-red-400 transition-colors"
                      >
                        <X size={13} />
                      </button>
                    )}
                  </div>
                  {(btn.showFrom || btn.showTo) && (
                    <p className="text-xs text-zinc-600 leading-snug">
                      {btn.showFrom && btn.showTo
                        ? `Visibile dalle ${btn.showFrom} alle ${btn.showTo}`
                        : btn.showFrom
                          ? `Visibile dalle ${btn.showFrom} in poi`
                          : `Visibile fino alle ${btn.showTo}`}
                    </p>
                  )}
                </div>

                {/* ── Immagine di sfondo sezione ── */}
                <div className="space-y-1.5">
                  <span className="text-xs text-zinc-400">Immagine di sfondo sezione</span>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => { btnSecImgTargetRef.current = btn.id; btnSecImgFileRef.current?.click(); }}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs bg-zinc-800 border border-white/10 text-zinc-300 hover:border-white/30 hover:text-white transition-colors shrink-0"
                    >
                      <Upload className="w-3 h-3" />
                      Carica
                    </button>
                    <input
                      type={(btn.sectionBgImage?.url ?? '').startsWith('data:') ? 'text' : 'url'}
                      placeholder="oppure URL immagine…"
                      readOnly={(btn.sectionBgImage?.url ?? '').startsWith('data:')}
                      className="flex-1 min-w-0 rounded-md px-3 py-1.5 text-xs text-white focus:outline-none"
                      style={{ background: '#252525', border: '1px solid rgba(255,255,255,0.08)' }}
                      value={(btn.sectionBgImage?.url ?? '').startsWith('data:')
                        ? '📷 Immagine dal dispositivo'
                        : (btn.sectionBgImage?.url ?? '')}
                      onChange={e => {
                        if (!(btn.sectionBgImage?.url ?? '').startsWith('data:'))
                          updateBtn(btn.id, 'sectionBgImage', { ...(btn.sectionBgImage ?? { url: '', opacity: 25 }), url: e.target.value });
                      }}
                    />
                    {btn.sectionBgImage?.url && (
                      <button
                        onClick={() => updateBtn(btn.id, 'sectionBgImage', { url: '', opacity: 25 })}
                        className="shrink-0 text-zinc-600 hover:text-red-400 transition-colors"
                      >
                        <X size={13} />
                      </button>
                    )}
                  </div>
                  {btn.sectionBgImage?.url && (
                    <SliderRow
                      label="Opacità sfondo"
                      value={btn.sectionBgImage.opacity ?? 25}
                      min={5}
                      max={80}
                      step={5}
                      display={`${btn.sectionBgImage.opacity ?? 25}%`}
                      onChange={v => updateBtn(btn.id, 'sectionBgImage', { ...(btn.sectionBgImage ?? { url: '', opacity: 25 }), opacity: v })}
                    />
                  )}
                </div>

                {/* ── Doppio sfondo sezione ── */}
                <Toggle
                  checked={btn.sectionDoubleBg ?? false}
                  onChange={v => updateBtn(btn.id, 'sectionDoubleBg', v)}
                  label="Effetto vignette sulla sezione"
                />

                {/* Visibility */}
                <Toggle
                  checked={btn.visible}
                  onChange={v => updateBtn(btn.id, 'visible', v)}
                  label="Visibile sulla pagina di ingresso"
                />
              </div>
            ))}

            <button
              onClick={addButton}
              className="w-full flex items-center justify-center gap-2 py-3 rounded-xl text-sm text-zinc-400 hover:text-white transition-colors"
              style={{ border: '1px dashed rgba(255,255,255,0.12)' }}
            >
              <Plus className="w-4 h-4" />
              Aggiungi pulsante
            </button>

            {/* Shared hidden input for button image uploads */}
            <input
              ref={btnImgFileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleBtnImgFile}
            />
            {/* Shared hidden input for section background image uploads */}
            <input
              ref={btnSecImgFileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleBtnSecImgFile}
            />
          </LayoutSection>
        </>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Tab 4 — Footer / Immagini
// ---------------------------------------------------------------------------

const FOOTER_PAGE_LABELS = ['Cover', 'Menù', 'Aggiunte', 'Allergeni'] as const;

function TabFooter() {
  const { state, updateFooterImages } = useStore();
  const { footerImages } = state;

  // Shared hidden file input for device uploads
  const footerFileRef  = useRef<HTMLInputElement>(null);
  const footerFileIdRef = useRef<string>('');

  // Per-image bg-removal state
  const [removingBgId, setRemovingBgId] = useState<string | null>(null);
  const [bgErrors, setBgErrors]         = useState<Record<string, string>>({});

  const addImage = () => {
    const newImg: FooterImage = {
      id:       `footer_${Date.now()}`,
      imageUrl: '',
      linkUrl:  '',
      altText:  '',
      pages:    [0, 1, 2, 3],
      posX:     'center',
      posY:     'bottom',
      height:   64,
    };
    updateFooterImages(prev => [...prev, newImg]);
  };

  const updateImg = <K extends keyof FooterImage>(id: string, field: K, value: FooterImage[K]) => {
    updateFooterImages(prev => prev.map(img => (img.id === id ? { ...img, [field]: value } : img)));
  };

  const deleteImage = (id: string) => {
    updateFooterImages(prev => prev.filter(img => img.id !== id));
  };

  const moveImage = (idx: number, delta: -1 | 1) => {
    updateFooterImages(prev => {
      const arr = [...prev];
      const target = idx + delta;
      if (target < 0 || target >= arr.length) return prev;
      [arr[idx], arr[target]] = [arr[target], arr[idx]];
      return arr;
    });
  };

  const handleFooterFile = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result as string;
      const id = footerFileIdRef.current;
      updateFooterImages(prev => prev.map(img => img.id === id ? { ...img, imageUrl: dataUrl } : img));
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  }, [updateFooterImages]);

  const handleRemoveBg = async (id: string, imageUrl: string) => {
    if (removingBgId) return;
    setRemovingBgId(id);
    setBgErrors(prev => ({ ...prev, [id]: '' }));
    try {
      const { removeBackground } = await import('@imgly/background-removal');
      const resultBlob = await removeBackground(imageUrl);
      const reader = new FileReader();
      reader.onloadend = () => {
        updateFooterImages(prev => prev.map(img => img.id === id ? { ...img, imageUrl: reader.result as string } : img));
        setRemovingBgId(null);
      };
      reader.readAsDataURL(resultBlob);
    } catch (err) {
      console.error('Footer bg removal failed:', err);
      setBgErrors(prev => ({ ...prev, [id]: 'Rimozione sfondo fallita. Riprova.' }));
      setRemovingBgId(null);
    }
  };

  return (
    <div className="space-y-5 pb-10">
      <p className="text-xs text-zinc-500 leading-relaxed">
        Aggiungi immagini posizionabili liberamente su ogni pagina del menù. Puoi caricarle dal dispositivo, incollarle come URL, rimuovere lo sfondo e scegliere su quali pagine visualizzarle.
      </p>

      {footerImages.length === 0 && (
        <div
          className="flex flex-col items-center justify-center py-10 rounded-xl text-center"
          style={{ border: '1px dashed rgba(255,255,255,0.1)' }}
        >
          <ImageIcon className="w-10 h-10 text-zinc-700 mb-3" />
          <p className="text-sm text-zinc-500">Nessuna immagine footer</p>
        </div>
      )}

      {footerImages.map((img, idx) => {
        const pages  = img.pages  ?? [0, 1, 2, 3];
        const posX   = img.posX   ?? 'center';
        const posY   = img.posY   ?? 'bottom';
        const height = img.height ?? 64;
        const isDataUrl = img.imageUrl.startsWith('data:');
        const isRemoving = removingBgId === img.id;

        return (
          <div
            key={img.id}
            className="rounded-xl p-4 space-y-3"
            style={{ background: '#1a1a1a', border: '1px solid rgba(255,255,255,0.07)' }}
          >
            {/* ── Header row ── */}
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs text-zinc-500 font-medium uppercase tracking-widest">Immagine {idx + 1}</span>
              <div className="flex items-center gap-1">
                <button onClick={() => moveImage(idx, -1)} disabled={idx === 0}
                  className="p-1 text-zinc-500 hover:text-white disabled:opacity-20 rounded">
                  <ChevronUp className="w-3.5 h-3.5" />
                </button>
                <button onClick={() => moveImage(idx, 1)} disabled={idx === footerImages.length - 1}
                  className="p-1 text-zinc-500 hover:text-white disabled:opacity-20 rounded">
                  <ChevronDown className="w-3.5 h-3.5" />
                </button>
                <button onClick={() => deleteImage(img.id)}
                  className="p-1 text-zinc-500 hover:text-red-400 rounded transition-colors ml-1">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* ── Preview ── */}
            {img.imageUrl && (
              <div
                className="flex justify-center py-2 rounded-lg"
                style={{ background: 'repeating-conic-gradient(#2a2a2a 0% 25%, #1a1a1a 0% 50%) 0 0 / 12px 12px' }}
              >
                <img
                  src={img.imageUrl}
                  alt={img.altText || 'preview'}
                  style={{ height: `${Math.min(height, 80)}px` }}
                  className="object-contain rounded opacity-90"
                  onError={e => { (e.target as HTMLImageElement).style.display = 'none'; }}
                />
              </div>
            )}

            {/* ── Upload row ── */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => { footerFileIdRef.current = img.id; footerFileRef.current?.click(); }}
                className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs bg-zinc-800 border border-white/10 text-zinc-300 hover:border-white/30 hover:text-white transition-colors shrink-0"
                title="Carica dal dispositivo"
              >
                <Upload className="w-3.5 h-3.5" />
                Dispositivo
              </button>
              <input
                type={isDataUrl ? 'text' : 'url'}
                placeholder="oppure incolla un URL…"
                readOnly={isDataUrl}
                className="flex-1 min-w-0 rounded-md px-3 py-1.5 text-xs text-white focus:outline-none"
                style={{ background: '#252525', border: '1px solid rgba(255,255,255,0.08)' }}
                value={isDataUrl ? '📷 Immagine dal dispositivo' : img.imageUrl}
                onChange={e => !isDataUrl && updateImg(img.id, 'imageUrl', e.target.value)}
              />
              {img.imageUrl && (
                <button
                  onClick={() => updateImg(img.id, 'imageUrl', '')}
                  className="shrink-0 text-zinc-600 hover:text-red-400 transition-colors"
                  title="Rimuovi immagine"
                >
                  <X size={15} />
                </button>
              )}
            </div>

            {/* ── Remove background ── */}
            {img.imageUrl && (
              <div className="space-y-1">
                <button
                  onClick={() => handleRemoveBg(img.id, img.imageUrl)}
                  disabled={isRemoving || !!removingBgId}
                  className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs transition-colors w-full justify-center disabled:opacity-50"
                  style={{ background: '#252525', border: '1px solid rgba(255,255,255,0.08)', color: '#d4a843' }}
                >
                  {isRemoving
                    ? <><Loader2 className="w-3.5 h-3.5 animate-spin" /> Elaborazione…</>
                    : <><Scissors className="w-3.5 h-3.5" /> Rimuovi sfondo</>}
                </button>
                {bgErrors[img.id] && (
                  <p className="text-xs text-red-400 text-center">{bgErrors[img.id]}</p>
                )}
              </div>
            )}

            {/* ── Page visibility ── */}
            <div className="space-y-1.5">
              <p className="text-xs text-zinc-500 uppercase tracking-widest">Mostra su</p>
              <div className="flex gap-2 flex-wrap">
                {FOOTER_PAGE_LABELS.map((label, pageIdx) => {
                  const active = pages.includes(pageIdx);
                  return (
                    <button
                      key={pageIdx}
                      onClick={() => {
                        const newPages = active
                          ? pages.filter(p => p !== pageIdx)
                          : [...pages, pageIdx].sort((a, b) => a - b);
                        updateImg(img.id, 'pages', newPages);
                      }}
                      className="px-3 py-1 rounded-full text-xs font-medium transition-all"
                      style={{
                        background: active ? 'rgba(212,168,67,0.18)' : '#252525',
                        border:     active ? '1px solid rgba(212,168,67,0.5)' : '1px solid rgba(255,255,255,0.08)',
                        color:      active ? '#d4a843' : '#888',
                      }}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* ── Position ── */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <p className="text-xs text-zinc-500 uppercase tracking-widest">Posizione X</p>
                <div className="flex gap-1.5">
                  {(['left', 'center', 'right'] as const).map(v => (
                    <button key={v} onClick={() => updateImg(img.id, 'posX', v)}
                      className="flex-1 py-1.5 rounded-lg text-xs font-medium transition-all"
                      style={{
                        background: posX === v ? 'rgba(212,168,67,0.18)' : '#252525',
                        border:     posX === v ? '1px solid rgba(212,168,67,0.5)' : '1px solid rgba(255,255,255,0.08)',
                        color:      posX === v ? '#d4a843' : '#888',
                      }}>
                      {v === 'left' ? '←' : v === 'right' ? '→' : '↔'}
                    </button>
                  ))}
                </div>
              </div>
              <div className="space-y-1.5">
                <p className="text-xs text-zinc-500 uppercase tracking-widest">Posizione Y</p>
                <div className="flex gap-1.5">
                  {(['top', 'middle', 'bottom'] as const).map(v => (
                    <button key={v} onClick={() => updateImg(img.id, 'posY', v)}
                      className="flex-1 py-1.5 rounded-lg text-xs font-medium transition-all"
                      style={{
                        background: posY === v ? 'rgba(212,168,67,0.18)' : '#252525',
                        border:     posY === v ? '1px solid rgba(212,168,67,0.5)' : '1px solid rgba(255,255,255,0.08)',
                        color:      posY === v ? '#d4a843' : '#888',
                      }}>
                      {v === 'top' ? '↑' : v === 'bottom' ? '↓' : '↕'}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* ── Height ── */}
            <SliderRow
              label="Altezza immagine"
              value={height}
              min={24}
              max={200}
              step={4}
              display={`${height}px`}
              onChange={v => updateImg(img.id, 'height', v)}
            />

            {/* ── Link + Alt ── */}
            <div className="space-y-2 pt-1">
              <div className="flex items-center gap-2">
                <LinkIcon className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
                <input
                  type="url"
                  value={img.linkUrl}
                  onChange={e => updateImg(img.id, 'linkUrl', e.target.value)}
                  placeholder="Link al click (opzionale)"
                  className="flex-grow rounded-md px-3 py-1.5 text-xs text-white focus:outline-none"
                  style={{ background: '#252525', border: '1px solid rgba(255,255,255,0.08)' }}
                />
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3.5 h-3.5 text-zinc-500 shrink-0 text-center text-xs">A</span>
                <input
                  type="text"
                  value={img.altText}
                  onChange={e => updateImg(img.id, 'altText', e.target.value)}
                  placeholder="Testo alternativo (accessibilità)"
                  className="flex-grow rounded-md px-3 py-1.5 text-xs text-white focus:outline-none"
                  style={{ background: '#252525', border: '1px solid rgba(255,255,255,0.08)' }}
                />
              </div>
            </div>
          </div>
        );
      })}

      {/* Shared hidden file input */}
      <input ref={footerFileRef} type="file" accept="image/*" className="hidden" onChange={handleFooterFile} />

      <button
        onClick={addImage}
        className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl text-sm text-zinc-400 hover:text-white transition-colors"
        style={{ border: '1px dashed rgba(255,255,255,0.12)' }}
      >
        <Plus className="w-4 h-4" />
        Aggiungi immagine footer
      </button>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Tab 5 — Layout
// ---------------------------------------------------------------------------

/** Collapsible group inside the Layout tab */
function LayoutSection({
  title,
  children,
  defaultOpen = false,
}: {
  title: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="rounded-xl overflow-hidden" style={{ border: '1px solid rgba(255,255,255,0.08)' }}>
      <button
        onClick={() => setOpen(o => !o)}
        className="w-full flex items-center justify-between px-5 py-3.5 text-left transition-colors"
        style={{ background: open ? '#1f1f1f' : '#1a1a1a' }}
      >
        <span className="text-sm font-semibold text-white tracking-wide">{title}</span>
        {open ? <ChevronUp className="w-4 h-4 text-zinc-500" /> : <ChevronDown className="w-4 h-4 text-zinc-500" />}
      </button>
      {open && (
        <div className="p-5 space-y-5" style={{ background: '#111' }}>
          {children}
        </div>
      )}
    </div>
  );
}

/** Slider with live value label */
function SliderRow({
  label,
  value,
  min,
  max,
  step,
  display,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  display?: string;
  onChange: (v: number) => void;
}) {
  return (
    <Field label={`${label}: ${display ?? value}`}>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={e => onChange(parseFloat(e.target.value))}
        className="w-full h-1.5 rounded-full appearance-none cursor-pointer"
        style={{ accentColor: 'var(--color-accent)' }}
      />
    </Field>
  );
}

/** Horizontal radio pill group */
function RadioPills<T extends string>({
  options,
  value,
  onChange,
}: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map(o => (
        <button
          key={o.value}
          onClick={() => onChange(o.value)}
          className="px-3 py-1.5 rounded-lg text-xs font-medium transition-all"
          style={
            value === o.value
              ? { background: 'var(--color-accent)', color: '#000' }
              : { background: '#1a1a1a', color: 'rgba(255,255,255,0.55)', border: '1px solid rgba(255,255,255,0.1)' }
          }
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

/** Toggle switch */
function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <label className="flex items-center gap-3 cursor-pointer select-none">
      <div
        className="relative w-10 h-5 rounded-full transition-colors"
        style={{ background: checked ? 'var(--color-accent)' : '#333' }}
        onClick={() => onChange(!checked)}
      >
        <div
          className="absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform"
          style={{ transform: checked ? 'translateX(1.25rem)' : 'translateX(0.125rem)' }}
        />
      </div>
      <span className="text-sm text-zinc-300">{label}</span>
    </label>
  );
}

// ---------------------------------------------------------------------------
// Per-page text size editor (used inside TabLayout)
// ---------------------------------------------------------------------------
const PAGE_NAMES = ['Cover', 'Menù principale', 'Aggiunte', 'Allergeni', 'Special'] as const;

function PageTextEditor() {
  const { state, updateLayout } = useStore();
  const [selectedPage, setSelectedPage] = useState(0);
  const L = state.layout;
  const pt = L.pageText[selectedPage] ?? L.pageText[0];

  const updPt = (field: keyof PageTextSettings, val: number) =>
    updateLayout(prev => ({
      ...prev,
      pageText: prev.pageText.map((p, i) => i === selectedPage ? { ...p, [field]: val } : p),
    }));

  return (
    <div className="space-y-5">
      {/* Page selector pills */}
      <div className="flex flex-wrap gap-2">
        {PAGE_NAMES.map((name, idx) => (
          <button
            key={idx}
            onClick={() => setSelectedPage(idx)}
            className="px-3 py-1.5 rounded-lg text-xs font-medium transition-all"
            style={
              selectedPage === idx
                ? { background: 'var(--color-accent)', color: '#000' }
                : { background: '#1a1a1a', color: 'rgba(255,255,255,0.55)', border: '1px solid rgba(255,255,255,0.1)' }
            }
          >
            {name}
          </button>
        ))}
      </div>

      <p className="text-xs text-zinc-500 leading-snug">
        Le dimensioni sotto si applicano solo alla pagina selezionata.
      </p>

      {/* Size sliders for selected page */}
      <SliderRow
        label="Intestazioni sezioni"
        value={pt.headingSize}
        min={0.8}
        max={2.4}
        step={0.05}
        display={`${pt.headingSize.toFixed(2)}em`}
        onChange={v => updPt('headingSize', v)}
      />
      <SliderRow
        label="Nome piatto"
        value={pt.itemNameSize}
        min={0.7}
        max={1.8}
        step={0.05}
        display={`${pt.itemNameSize.toFixed(2)}em`}
        onChange={v => updPt('itemNameSize', v)}
      />
      <SliderRow
        label="Descrizione piatto"
        value={pt.itemDescSize}
        min={0.6}
        max={1.2}
        step={0.05}
        display={`${pt.itemDescSize.toFixed(2)}em`}
        onChange={v => updPt('itemDescSize', v)}
      />

      {/* Quick-copy from another page */}
      <div className="pt-1">
        <p className="text-xs text-zinc-500 mb-2">Copia dimensioni da un'altra pagina:</p>
        <div className="flex flex-wrap gap-2">
          {PAGE_NAMES.map((name, idx) => {
            if (idx === selectedPage) return null;
            return (
              <button
                key={idx}
                onClick={() => {
                  const src = L.pageText[idx];
                  updateLayout(prev => ({
                    ...prev,
                    pageText: prev.pageText.map((p, i) =>
                      i === selectedPage ? { ...src } : p
                    ),
                  }));
                }}
                className="px-2.5 py-1 rounded-md text-xs transition-colors"
                style={{ background: '#1a1a1a', color: 'rgba(255,255,255,0.45)', border: '1px solid rgba(255,255,255,0.08)' }}
                onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.color = 'rgba(255,255,255,0.8)'; }}
                onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.color = 'rgba(255,255,255,0.45)'; }}
              >
                ← da {name}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function TabLayout() {
  const { state, updateLayout } = useStore();
  const L = state.layout;
  const upd = <K extends keyof LayoutSettings>(key: K, val: LayoutSettings[K]) =>
    updateLayout(prev => ({ ...prev, [key]: val }));

  // Background-image file upload (shared hidden input; bgFileIdxRef tracks which slot)
  const bgFileRef    = useRef<HTMLInputElement>(null);
  const bgFileIdxRef = useRef<number>(0);
  const handleBgFile = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result as string;
      const idx = bgFileIdxRef.current;
      updateLayout(prev => ({
        ...prev,
        bgImages: prev.bgImages.map((bg, i) => i === idx ? { ...bg, url: dataUrl } : bg),
      }));
    };
    reader.readAsDataURL(file);
    e.target.value = ''; // allow re-selecting the same file
  }, [updateLayout]);

  return (
    <div className="space-y-3 pb-10">
      {/* ── Cover — Logo ── */}
      <LayoutSection title="Cover — Logo" defaultOpen>
        <Field label="Posizione logo">
          <RadioPills
            options={[
              { value: 'top-left', label: '↖ Sinistra' },
              { value: 'top-center', label: '↑ Centro' },
              { value: 'top-right', label: '↗ Destra' },
              { value: 'hidden', label: 'Nascosto' },
            ]}
            value={L.logoPosition}
            onChange={v => upd('logoPosition', v)}
          />
        </Field>
        <SliderRow
          label="Dimensione logo"
          value={L.logoSize}
          min={32}
          max={400}
          step={8}
          display={`${L.logoSize}px`}
          onChange={v => upd('logoSize', v)}
        />
        <SliderRow
          label="Distanza logo → locandina"
          value={L.coverLogoGap ?? 0}
          min={0}
          max={300}
          step={8}
          display={`${L.coverLogoGap ?? 0}px`}
          onChange={v => upd('coverLogoGap', v)}
        />
      </LayoutSection>

      {/* ── Cover — Titolo ── */}
      <LayoutSection title="Cover — Titolo">
        <SliderRow
          label="Grandezza titolo"
          value={L.coverTitleSize}
          min={1.5}
          max={6}
          step={0.25}
          display={`${L.coverTitleSize}rem`}
          onChange={v => upd('coverTitleSize', v)}
        />
      </LayoutSection>

      {/* ── Cover — Riquadro regole ── */}
      <LayoutSection title="Cover — Riquadro regole">
        <SliderRow
          label="Larghezza massima"
          value={L.coverCardMaxWidth}
          min={16}
          max={60}
          step={1}
          display={`${L.coverCardMaxWidth}rem`}
          onChange={v => upd('coverCardMaxWidth', v)}
        />
        <div className="grid grid-cols-2 gap-4">
          <SliderRow
            label="Padding orizzontale"
            value={L.coverCardPaddingH}
            min={1}
            max={5}
            step={0.25}
            display={`${L.coverCardPaddingH}rem`}
            onChange={v => upd('coverCardPaddingH', v)}
          />
          <SliderRow
            label="Padding verticale"
            value={L.coverCardPaddingV}
            min={1}
            max={4}
            step={0.25}
            display={`${L.coverCardPaddingV}rem`}
            onChange={v => upd('coverCardPaddingV', v)}
          />
        </div>
        <SliderRow
          label="Opacità sfondo riquadro"
          value={L.coverCardBgOpacity}
          min={0}
          max={70}
          step={5}
          display={`${L.coverCardBgOpacity}%`}
          onChange={v => upd('coverCardBgOpacity', v)}
        />
        <Field label="Stile bordo">
          <RadioPills
            options={[
              { value: 'solid', label: 'Continuo' },
              { value: 'dashed', label: 'Tratteggiato' },
              { value: 'double', label: 'Doppio' },
              { value: 'none', label: 'Nessuno' },
            ]}
            value={L.coverCardBorderStyle}
            onChange={v => upd('coverCardBorderStyle', v)}
          />
        </Field>
        {L.coverCardBorderStyle !== 'none' && (
          <SliderRow
            label="Spessore bordo"
            value={L.coverCardBorderWidth}
            min={1}
            max={4}
            step={1}
            display={`${L.coverCardBorderWidth}px`}
            onChange={v => upd('coverCardBorderWidth', v)}
          />
        )}
        <SliderRow
          label="Arrotondamento angoli"
          value={L.coverCardRadius}
          min={0}
          max={24}
          step={2}
          display={`${L.coverCardRadius}px`}
          onChange={v => upd('coverCardRadius', v)}
        />
        <SliderRow
          label="Grandezza testo istruzioni"
          value={L.rulesTextSize}
          min={0.6}
          max={1.8}
          step={0.05}
          display={`${Math.round(L.rulesTextSize * 100)}%`}
          onChange={v => upd('rulesTextSize', v)}
        />
      </LayoutSection>

      {/* ── Pulsanti navigazione menù (Aggiungi al Menù / Special) ── */}
      <LayoutSection title="Pulsanti navigazione menù">
        <SliderRow
          label="Padding orizzontale"
          value={L.coverNavBtnPaddingH ?? 0.9}
          min={0.4}
          max={3}
          step={0.1}
          display={`${(L.coverNavBtnPaddingH ?? 0.9).toFixed(1)}rem`}
          onChange={v => upd('coverNavBtnPaddingH', v)}
        />
        <SliderRow
          label="Altezza"
          value={L.coverNavBtnHeight ?? 40}
          min={28}
          max={60}
          step={2}
          display={`${L.coverNavBtnHeight ?? 40}px`}
          onChange={v => upd('coverNavBtnHeight', v)}
        />
        <SliderRow
          label="Opacità sfondo"
          value={L.coverNavBtnBgOpacity ?? 38}
          min={0}
          max={90}
          step={5}
          display={`${L.coverNavBtnBgOpacity ?? 38}%`}
          onChange={v => upd('coverNavBtnBgOpacity', v)}
        />
      </LayoutSection>

      {/* ── Margini pagine ── */}
      <LayoutSection title="Margini di tutte le pagine">
        <div className="grid grid-cols-2 gap-4">
          <SliderRow
            label="Margine laterale"
            value={L.pagePaddingH}
            min={1}
            max={8}
            step={0.25}
            display={`${L.pagePaddingH}rem`}
            onChange={v => upd('pagePaddingH', v)}
          />
          <SliderRow
            label="Margine verticale"
            value={L.pagePaddingV}
            min={1}
            max={6}
            step={0.25}
            display={`${L.pagePaddingV}rem`}
            onChange={v => upd('pagePaddingV', v)}
          />
        </div>
      </LayoutSection>

      {/* ── Dimensioni testo per pagina ── */}
      <LayoutSection title="Dimensioni testo per pagina" defaultOpen>
        <PageTextEditor />
      </LayoutSection>

      {/* ── Voci di menù — impostazioni globali ── */}
      <LayoutSection title="Voci di menù — impostazioni globali">
        <SliderRow
          label="Spaziatura lettere intestazioni"
          value={L.headingLetterSpacing}
          min={0.05}
          max={0.5}
          step={0.025}
          display={`${L.headingLetterSpacing.toFixed(3)}em`}
          onChange={v => upd('headingLetterSpacing', v)}
        />
        <SliderRow
          label="Spaziatura tra i piatti"
          value={L.itemGapPx}
          min={8}
          max={48}
          step={2}
          display={`${L.itemGapPx}px`}
          onChange={v => upd('itemGapPx', v)}
        />
        <Toggle
          checked={L.showPrices}
          onChange={v => upd('showPrices', v)}
          label="Mostra prezzi nel menù"
        />
      </LayoutSection>

      {/* ── Cornici e grafica — tutte le pagine ── */}
      <LayoutSection title="Cornici e grafica (tutte le pagine)">
        <Field label="Stile cornice">
          <RadioPills
            options={[
              { value: 'solid',  label: 'Continua' },
              { value: 'dashed', label: 'Tratteggiata' },
              { value: 'none',   label: 'Nessuna' },
            ]}
            value={L.frameBorderStyle}
            onChange={v => upd('frameBorderStyle', v)}
          />
        </Field>
        <SliderRow
          label="Arrotondamento angoli"
          value={L.frameBorderRadius}
          min={0}
          max={20}
          step={2}
          display={`${L.frameBorderRadius}px`}
          onChange={v => upd('frameBorderRadius', v)}
        />
        <SliderRow
          label="Opacità bordo cornici"
          value={L.frameBorderOpacity}
          min={5}
          max={70}
          step={5}
          display={`${L.frameBorderOpacity}%`}
          onChange={v => upd('frameBorderOpacity', v)}
        />
        <SliderRow
          label="Sfondo cornici"
          value={L.frameBgOpacity}
          min={0}
          max={40}
          step={5}
          display={`${L.frameBgOpacity}%`}
          onChange={v => upd('frameBgOpacity', v)}
        />
        <SliderRow
          label="Opacità linee decorative"
          value={L.accentLineOpacity}
          min={5}
          max={60}
          step={5}
          display={`${L.accentLineOpacity}%`}
          onChange={v => upd('accentLineOpacity', v)}
        />
      </LayoutSection>

      {/* ── Immagini di sfondo ── */}
      <LayoutSection title="Immagini di sfondo (per pagina)">
        <p className="text-xs text-zinc-500 leading-snug mb-1">
          Carica dal dispositivo o incolla un URL. L'opacità controlla quanto l'immagine traspare sullo sfondo.
        </p>
        {(['Cover', 'Menù principale', 'Aggiunte', 'Allergeni'] as const).map((name, idx) => {
          const bg = L.bgImages[idx] ?? { url: '', opacity: 25 };
          const isDataUrl = bg.url.startsWith('data:');
          return (
            <div key={idx} className="space-y-1.5">
              <p className="text-xs text-zinc-400 font-medium uppercase tracking-wider pt-1">{name}</p>

              {/* Upload row */}
              <div className="flex items-center gap-2">
                {/* Upload from device */}
                <button
                  onClick={() => { bgFileIdxRef.current = idx; bgFileRef.current?.click(); }}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs bg-zinc-800 border border-white/10 text-zinc-300 hover:border-white/30 hover:text-white transition-colors shrink-0"
                  title="Carica dal dispositivo"
                >
                  <Upload className="w-3.5 h-3.5" />
                  Dispositivo
                </button>

                {/* URL text input (show shortened path if data URL) */}
                <input
                  type={isDataUrl ? 'text' : 'url'}
                  placeholder="oppure incolla un URL…"
                  readOnly={isDataUrl}
                  className="flex-1 min-w-0 px-3 py-2 rounded-lg text-sm bg-zinc-900 border border-white/10 text-white focus:outline-none focus:border-white/30 transition-colors"
                  value={isDataUrl ? '📷 Immagine dal dispositivo' : bg.url}
                  onChange={e => !isDataUrl && updateLayout(prev => ({
                    ...prev,
                    bgImages: prev.bgImages.map((b, i) => i === idx ? { ...b, url: e.target.value } : b),
                  }))}
                />

                {/* Clear button — only when an image is set */}
                {bg.url && (
                  <button
                    onClick={() => updateLayout(prev => ({
                      ...prev,
                      bgImages: prev.bgImages.map((b, i) => i === idx ? { ...b, url: '' } : b),
                    }))}
                    className="shrink-0 text-zinc-600 hover:text-red-400 transition-colors"
                    aria-label="Rimuovi immagine"
                    title="Rimuovi immagine"
                  >
                    <X size={15} />
                  </button>
                )}
              </div>

              {/* Opacity slider — only when image is set */}
              {bg.url && (
                <SliderRow
                  label="Opacità immagine"
                  value={bg.opacity}
                  min={5}
                  max={80}
                  step={5}
                  display={`${bg.opacity}%`}
                  onChange={v => updateLayout(prev => ({
                    ...prev,
                    bgImages: prev.bgImages.map((b, i) => i === idx ? { ...b, opacity: v } : b),
                  }))}
                />
              )}
            </div>
          );
        })}

        {/* Shared hidden file input */}
        <input
          ref={bgFileRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleBgFile}
        />
      </LayoutSection>

      {/* ── Navigazione ── */}
      <LayoutSection title="Navigazione">
        <Toggle
          checked={L.showArrows}
          onChange={v => upd('showArrows', v)}
          label="Mostra frecce di navigazione"
        />
        <Toggle
          checked={L.showDots}
          onChange={v => upd('showDots', v)}
          label="Mostra indicatori pagina (pallini)"
        />
        {L.showArrows && (
          <Field label="Dimensione frecce">
            <RadioPills
              options={[
                { value: 'sm', label: 'Piccole' },
                { value: 'md', label: 'Medie' },
                { value: 'lg', label: 'Grandi' },
              ]}
              value={L.arrowSize}
              onChange={v => upd('arrowSize', v)}
            />
          </Field>
        )}
      </LayoutSection>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Tab Esporta — PDF download
// ---------------------------------------------------------------------------
function TabExport() {
  const { state } = useStore();
  const { menu, settings, wineList } = state;
  const { language, setLanguage, translatedStrings } = useLanguage();
  const override: PdfOverride = translatedStrings ? {
    labels:         translatedStrings,
    noSpecialItems: translatedStrings.noSpecialItems,
    popupBlocked:   translatedStrings.popupBlocked,
  } : {};

  const exports: Array<{
    id: string;
    label: string;
    sublabel: string;
    color: string;
    fn: () => void;
  }> = [
    {
      id: 'menu',
      label: 'Menù',
      sublabel: 'Copertina con regole + tutte le portate visibili',
      color: settings.accentColor || '#d4a843',
      fn: () => exportMenuPdf(menu, settings, override),
    },
    {
      id: 'special',
      label: 'Special',
      sublabel: 'Lista delle voci speciali del giorno',
      color: settings.accentColor || '#d4a843',
      fn: () => exportSpecialPdf(menu, settings, override),
    },
    {
      id: 'vini',
      label: 'Carta dei Vini',
      sublabel: 'Copertina + lista vini per categoria',
      color: wineList.accentColor || '#c9a84c',
      fn: () => exportWinePdf(wineList, settings),
    },
  ];

  return (
    <div className="space-y-5 pb-10">
      {/* Selettore lingua */}
      <div className="rounded-xl p-4 space-y-3" style={{ background: '#1a1a1a', border: '1px solid rgba(255,255,255,0.07)' }}>
        <p className="text-sm text-zinc-300 font-medium">Lingua</p>
        <p className="text-xs text-zinc-500 leading-relaxed -mt-1">
          Seleziona la lingua per la visualizzazione del menù e l'esportazione PDF.
        </p>
        <div className="grid grid-cols-2 gap-2">
          {(['it', 'fr', 'es', 'de'] as const).map(lang => (
            <button
              key={lang}
              onClick={() => setLanguage(lang)}
              className="flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-left transition-all"
              style={{
                background: language === lang
                  ? 'rgba(var(--color-accent-rgb,212,168,67),0.15)'
                  : 'rgba(255,255,255,0.04)',
                border: language === lang
                  ? '1px solid rgba(var(--color-accent-rgb,212,168,67),0.4)'
                  : '1px solid rgba(255,255,255,0.08)',
                color: language === lang ? 'var(--color-accent)' : 'rgba(255,255,255,0.65)',
              }}
            >
              <span style={{ fontSize: '1.2rem', lineHeight: 1 }}>{LANGUAGE_FLAGS[lang]}</span>
              <span style={{ fontSize: '0.8rem', letterSpacing: '0.03em' }}>{LANGUAGE_NAMES[lang]}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Intro */}
      <div className="rounded-xl p-4" style={{ background: '#1a1a1a', border: '1px solid rgba(255,255,255,0.07)' }}>
        <p className="text-sm text-zinc-300 font-medium mb-1">Scarica PDF</p>
        <p className="text-xs text-zinc-500 leading-relaxed">
          Ogni pulsante apre una pagina di stampa ottimizzata. Nel dialogo di stampa del browser scegli
          <strong className="text-zinc-400"> "Salva come PDF"</strong> come stampante per scaricare il file.
        </p>
      </div>

      {/* Export buttons */}
      <div className="space-y-3">
        {exports.map(exp => (
          <button
            key={exp.id}
            onClick={exp.fn}
            className="w-full flex items-center gap-4 rounded-xl p-4 text-left transition-all hover:brightness-110 active:scale-[0.98]"
            style={{
              background: '#1a1a1a',
              border: `1px solid rgba(255,255,255,0.08)`,
            }}
          >
            <div
              className="flex items-center justify-center rounded-lg shrink-0"
              style={{ width: 40, height: 40, background: `${exp.color}18`, border: `1px solid ${exp.color}40` }}
            >
              <FileDown size={18} style={{ color: exp.color }} />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-white">{exp.label}</p>
              <p className="text-xs text-zinc-500 mt-0.5 leading-snug">{exp.sublabel}</p>
            </div>
            <span className="text-xs text-zinc-600 shrink-0 uppercase tracking-widest">PDF</span>
          </button>
        ))}
      </div>

      {/* Tip */}
      <div className="rounded-xl p-4" style={{ background: 'rgba(255,255,255,0.03)', border: '1px dashed rgba(255,255,255,0.08)' }}>
        <p className="text-xs text-zinc-600 leading-relaxed">
          <span className="text-zinc-500 font-medium">Suggerimento:</span> per una qualità ottimale disattiva le
          intestazioni/piè di pagina del browser nelle opzioni di stampa e scegli il formato A4.
        </p>
      </div>
    </div>
  );
}
