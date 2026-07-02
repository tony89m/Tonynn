import React, { useState, useRef } from 'react';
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
} from 'lucide-react';
import { useStore, MenuItem, MenuData, FooterImage } from '../lib/store';
import * as Tabs from '@radix-ui/react-tabs';

// ---------------------------------------------------------------------------
// SettingsPanel — gear button + slide-in panel
// ---------------------------------------------------------------------------
export function SettingsPanel() {
  const [isOpen, setIsOpen] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');

  const handleOpen = () => setIsOpen(true);
  const handleClose = () => {
    setIsOpen(false);
    setIsAuthenticated(false);
    setPassword('');
    setAuthError('');
  };

  const handleAuth = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === 'chef2026') {
      setIsAuthenticated(true);
      setAuthError('');
    } else {
      setAuthError('Password errata. Riprova.');
    }
  };

  return (
    <>
      {/* Gear trigger */}
      <button
        onClick={handleOpen}
        className="absolute bottom-6 left-6 z-50 p-3 rounded-full transition-all duration-300"
        style={{ background: 'rgba(0,0,0,0.35)', backdropFilter: 'blur(8px)', color: 'rgba(255,255,255,0.45)' }}
        onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.color = 'rgba(255,255,255,0.9)'; }}
        onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.color = 'rgba(255,255,255,0.45)'; }}
        aria-label="Impostazioni"
      >
        <SettingsIcon className="w-5 h-5" />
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
                />
              ) : (
                <SettingsContent />
              )}
            </div>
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
}: {
  password: string;
  setPassword: (v: string) => void;
  error: string;
  onSubmit: (e: React.FormEvent) => void;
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
          className="w-full py-3 rounded-lg font-medium text-sm transition-opacity hover:opacity-90"
          style={{ background: 'var(--color-accent)', color: '#000' }}
        >
          Accedi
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
          { value: 'generale', label: 'Generale' },
          { value: 'testi', label: 'Stile' },
          { value: 'portate', label: 'Portate' },
          { value: 'footer', label: 'Footer' },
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
        <Tabs.Content value="generale"><TabGenerale /></Tabs.Content>
        <Tabs.Content value="testi"><TabTesti /></Tabs.Content>
        <Tabs.Content value="portate"><TabPortate /></Tabs.Content>
        <Tabs.Content value="footer"><TabFooter /></Tabs.Content>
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

function ColorPicker({
  value,
  onChange,
  label,
}: {
  value: string;
  onChange: (v: string) => void;
  label: string;
}) {
  return (
    <div className="flex items-center gap-3">
      <input
        type="color"
        value={value}
        onChange={e => onChange(e.target.value)}
        className="w-10 h-10 rounded-lg cursor-pointer border-0 p-0.5"
        style={{ background: '#1a1a1a' }}
      />
      <div>
        <p className="text-xs text-zinc-500">{label}</p>
        <p className="text-sm text-white font-mono uppercase">{value}</p>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Tab 1 — Generale
// ---------------------------------------------------------------------------
function TabGenerale() {
  const { state, updateSettings } = useStore();
  const { settings } = state;
  const fileRef = useRef<HTMLInputElement>(null);

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      updateSettings(s => ({ ...s, logo: reader.result as string }));
    };
    reader.readAsDataURL(file);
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
        <div className="flex items-center gap-4">
          {settings.logo ? (
            <div className="relative w-16 h-16 rounded-lg flex items-center justify-center p-2" style={{ background: '#1a1a1a' }}>
              <img src={settings.logo} alt="Logo" className="max-w-full max-h-full object-contain" />
              <button
                onClick={() => updateSettings(s => ({ ...s, logo: '' }))}
                className="absolute -top-2 -right-2 bg-red-500 hover:bg-red-600 rounded-full p-1 transition-colors"
              >
                <X className="w-3 h-3 text-white" />
              </button>
            </div>
          ) : (
            <div
              className="w-16 h-16 rounded-lg flex items-center justify-center border-dashed"
              style={{ background: '#1a1a1a', border: '1px dashed rgba(255,255,255,0.15)' }}
            >
              <ImageIcon className="w-6 h-6 text-zinc-600" />
            </div>
          )}
          <button
            onClick={() => fileRef.current?.click()}
            className="px-4 py-2 rounded-lg text-sm font-medium transition-colors"
            style={{ background: '#2a2a2a', color: 'rgba(255,255,255,0.8)' }}
          >
            Carica Immagine
          </button>
          <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleLogoUpload} />
        </div>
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
    </div>
  );
}

// ---------------------------------------------------------------------------
// Tab 2 — Testi & Stile
// ---------------------------------------------------------------------------
function TabTesti() {
  const { state, updateSettings } = useStore();
  const { settings } = state;

  const fontOptions = [
    { value: "'Playfair Display', serif", label: 'Playfair Display — Elegante Serif' },
    { value: "'Cinzel', serif", label: 'Cinzel — Classico Caps' },
    { value: "'Cormorant Garamond', serif", label: 'Cormorant Garamond — Raffinato' },
    { value: "'EB Garamond', serif", label: 'EB Garamond — Tradizionale' },
    { value: "'Lato', sans-serif", label: 'Lato — Moderno Sans' },
    { value: "'Inter', sans-serif", label: 'Inter — Pulito Sans' },
  ];

  const selectStyle = {
    background: '#1a1a1a',
    border: '1px solid rgba(255,255,255,0.1)',
    color: '#fff',
  };

  return (
    <div className="space-y-7 pb-10">
      <Field label="Font Intestazioni">
        <select
          value={settings.fontHeading}
          onChange={e => updateSettings(s => ({ ...s, fontHeading: e.target.value }))}
          className="w-full rounded-lg px-4 py-2.5 text-sm focus:outline-none"
          style={selectStyle}
        >
          {fontOptions.map(f => (
            <option key={f.value} value={f.value} style={{ fontFamily: f.value }}>
              {f.label}
            </option>
          ))}
        </select>
      </Field>

      <Field label="Font Corpo Testo">
        <select
          value={settings.fontBody}
          onChange={e => updateSettings(s => ({ ...s, fontBody: e.target.value }))}
          className="w-full rounded-lg px-4 py-2.5 text-sm focus:outline-none"
          style={selectStyle}
        >
          {fontOptions.map(f => (
            <option key={f.value} value={f.value}>
              {f.label}
            </option>
          ))}
        </select>
      </Field>

      <Field label={`Grandezza Testo: ${settings.fontSizeMultiplier.toFixed(2)}×`}>
        <input
          type="range"
          min="0.7"
          max="1.5"
          step="0.05"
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
          type="range"
          min="40"
          max="100"
          step="5"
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

  const deleteItem = (id: string) => {
    if (confirmDeleteId === id) {
      updateMenu(prev => ({
        ...prev,
        [sectionKey]: (prev[sectionKey] as MenuItem[]).filter(item => item.id !== id),
      }));
      setConfirmDeleteId(null);
    } else {
      setConfirmDeleteId(id);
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

  const visibleCount = items.filter(i => i.visible).length;

  return (
    <div className="rounded-xl overflow-hidden" style={{ border: '1px solid rgba(255,255,255,0.08)' }}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between px-5 py-4 transition-colors text-left"
        style={{ background: '#1a1a1a' }}
      >
        <div className="flex items-center gap-3">
          <span className="font-medium text-white text-sm">{title}</span>
          <span className="text-xs text-zinc-500 font-mono">
            {visibleCount}/{items.length} visibili
          </span>
        </div>
        {isOpen ? (
          <ChevronUp className="w-4 h-4 text-zinc-500" />
        ) : (
          <ChevronDown className="w-4 h-4 text-zinc-500" />
        )}
      </button>

      {isOpen && (
        <div className="p-4 space-y-3" style={{ background: '#111' }}>
          {items.map((item, idx) => (
            <div
              key={item.id}
              className="rounded-lg p-4 transition-opacity"
              style={{
                background: '#1a1a1a',
                border: '1px solid rgba(255,255,255,0.07)',
                opacity: item.visible ? 1 : 0.5,
              }}
            >
              <div className="flex gap-3">
                <div className="flex-grow space-y-2.5">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={item.name}
                      onChange={e => updateItem(item.id, 'name', e.target.value)}
                      placeholder="Nome piatto"
                      className="flex-grow rounded-md px-3 py-1.5 text-sm text-white focus:outline-none"
                      style={{ background: '#252525', border: '1px solid rgba(255,255,255,0.08)' }}
                    />
                    <input
                      type="text"
                      value={item.price}
                      onChange={e => updateItem(item.id, 'price', e.target.value)}
                      placeholder="Prezzo"
                      className="w-20 rounded-md px-3 py-1.5 text-sm text-white focus:outline-none"
                      style={{ background: '#252525', border: '1px solid rgba(255,255,255,0.08)' }}
                    />
                  </div>
                  <input
                    type="text"
                    value={item.description}
                    onChange={e => updateItem(item.id, 'description', e.target.value)}
                    placeholder="Descrizione (opzionale)"
                    className="w-full rounded-md px-3 py-1.5 text-xs text-zinc-400 focus:outline-none"
                    style={{ background: '#252525', border: '1px solid rgba(255,255,255,0.06)' }}
                  />
                </div>

                {/* Controls */}
                <div className="flex flex-col items-center justify-between pl-3" style={{ borderLeft: '1px solid rgba(255,255,255,0.06)' }}>
                  {/* Visibility + delete */}
                  <div className="flex flex-col gap-1.5">
                    <button
                      onClick={() => updateItem(item.id, 'visible', !item.visible)}
                      title={item.visible ? 'Nascondi' : 'Mostra'}
                      className="p-1.5 rounded-md text-zinc-400 hover:text-white hover:bg-white/10 transition-colors"
                    >
                      {item.visible ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                    </button>
                    <button
                      onClick={() => deleteItem(item.id)}
                      title={confirmDeleteId === item.id ? 'Conferma eliminazione' : 'Elimina'}
                      className={`p-1.5 rounded-md transition-colors ${
                        confirmDeleteId === item.id
                          ? 'text-red-400 bg-red-500/20'
                          : 'text-zinc-500 hover:text-red-400 hover:bg-red-500/10'
                      }`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                    {confirmDeleteId === item.id && (
                      <button
                        onClick={() => setConfirmDeleteId(null)}
                        title="Annulla"
                        className="p-1.5 rounded-md text-zinc-400 hover:text-white hover:bg-white/10 transition-colors"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  {/* Order buttons */}
                  <div className="flex flex-col gap-0.5 mt-2">
                    <button
                      onClick={() => moveItem(idx, -1)}
                      disabled={idx === 0}
                      className="p-1 text-zinc-500 hover:text-white disabled:opacity-20 transition-colors rounded"
                    >
                      <ChevronUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => moveItem(idx, 1)}
                      disabled={idx === items.length - 1}
                      className="p-1 text-zinc-500 hover:text-white disabled:opacity-20 transition-colors rounded"
                    >
                      <ChevronDown className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Delete confirmation banner */}
              {confirmDeleteId === item.id && (
                <div className="mt-3 flex items-center gap-2 text-xs text-red-400 px-2">
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                  <span>Clicca di nuovo il cestino per confermare l'eliminazione</span>
                </div>
              )}
            </div>
          ))}

          <button
            onClick={addItem}
            className="w-full flex items-center justify-center gap-2 py-3 rounded-lg text-sm text-zinc-400 hover:text-white transition-colors"
            style={{ border: '1px dashed rgba(255,255,255,0.12)' }}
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
// Tab 4 — Footer / Immagini
// ---------------------------------------------------------------------------
function TabFooter() {
  const { state, updateFooterImages } = useStore();
  const { footerImages } = state;

  const addImage = () => {
    const newImg: FooterImage = {
      id: `footer_${Date.now()}`,
      imageUrl: '',
      linkUrl: '',
      altText: '',
    };
    updateFooterImages(prev => [...prev, newImg]);
  };

  const updateImage = (id: string, field: keyof FooterImage, value: string) => {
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

  return (
    <div className="space-y-5 pb-10">
      <p className="text-xs text-zinc-500 leading-relaxed">
        Aggiungi immagini che appariranno a piè di pagina su tutte le pagine del menù. Incolla l'URL dell'immagine e, opzionalmente, un link da aprire al click.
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

      {footerImages.map((img, idx) => (
        <div
          key={img.id}
          className="rounded-xl p-4 space-y-3"
          style={{ background: '#1a1a1a', border: '1px solid rgba(255,255,255,0.07)' }}
        >
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs text-zinc-500 font-medium uppercase tracking-widest">Immagine {idx + 1}</span>
            <div className="flex items-center gap-1">
              <button onClick={() => moveImage(idx, -1)} disabled={idx === 0} className="p-1 text-zinc-500 hover:text-white disabled:opacity-20 rounded">
                <ChevronUp className="w-3.5 h-3.5" />
              </button>
              <button onClick={() => moveImage(idx, 1)} disabled={idx === footerImages.length - 1} className="p-1 text-zinc-500 hover:text-white disabled:opacity-20 rounded">
                <ChevronDown className="w-3.5 h-3.5" />
              </button>
              <button onClick={() => deleteImage(img.id)} className="p-1 text-zinc-500 hover:text-red-400 rounded transition-colors ml-1">
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Preview */}
          {img.imageUrl && (
            <div className="flex justify-center py-2">
              <img
                src={img.imageUrl}
                alt={img.altText || 'preview'}
                className="h-14 object-contain rounded opacity-80"
                onError={e => { (e.target as HTMLImageElement).style.display = 'none'; }}
              />
            </div>
          )}

          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <ImageIcon className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
              <input
                type="url"
                value={img.imageUrl}
                onChange={e => updateImage(img.id, 'imageUrl', e.target.value)}
                placeholder="URL immagine (https://...)"
                className="flex-grow rounded-md px-3 py-1.5 text-xs text-white focus:outline-none"
                style={{ background: '#252525', border: '1px solid rgba(255,255,255,0.08)' }}
              />
            </div>
            <div className="flex items-center gap-2">
              <LinkIcon className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
              <input
                type="url"
                value={img.linkUrl}
                onChange={e => updateImage(img.id, 'linkUrl', e.target.value)}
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
                onChange={e => updateImage(img.id, 'altText', e.target.value)}
                placeholder="Testo alternativo (accessibilità)"
                className="flex-grow rounded-md px-3 py-1.5 text-xs text-white focus:outline-none"
                style={{ background: '#252525', border: '1px solid rgba(255,255,255,0.08)' }}
              />
            </div>
          </div>
        </div>
      ))}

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
