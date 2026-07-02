import React, { useState } from 'react';
import { Settings as SettingsIcon, X, Eye, EyeOff, Trash2, Plus, GripVertical, Image as ImageIcon } from 'lucide-react';
import { useStore, MenuItem } from '../lib/store';
import * as Tabs from '@radix-ui/react-tabs';
import * as Dialog from '@radix-ui/react-dialog';

export function SettingsPanel() {
  const [isOpen, setIsOpen] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [password, setPassword] = useState('');

  const handleOpen = () => setIsOpen(true);
  const handleClose = () => {
    setIsOpen(false);
    setIsAuthenticated(false);
    setPassword('');
  };

  const handleAuth = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === 'chef2026') {
      setIsAuthenticated(true);
    } else {
      alert('Password errata');
    }
  };

  return (
    <>
      <button 
        onClick={handleOpen}
        className="absolute bottom-6 left-6 z-50 p-3 rounded-full bg-black/30 backdrop-blur text-white/50 hover:text-white transition-colors"
      >
        <SettingsIcon className="w-5 h-5" />
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-[100] flex justify-end">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={handleClose} />
          
          <div className="relative w-full max-w-xl h-full bg-zinc-950 border-l border-zinc-800 shadow-2xl flex flex-col animate-in slide-in-from-right duration-300 text-zinc-100 font-sans">
            <div className="flex items-center justify-between p-6 border-b border-zinc-800">
              <h2 className="text-xl font-semibold">Impostazioni Menù</h2>
              <button onClick={handleClose} className="p-2 hover:bg-zinc-800 rounded-full transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-grow overflow-y-auto">
              {!isAuthenticated ? (
                <div className="flex flex-col items-center justify-center h-full p-8">
                  <SettingsIcon className="w-16 h-16 text-zinc-700 mb-6" />
                  <h3 className="text-2xl font-medium mb-2">Area Riservata</h3>
                  <p className="text-zinc-500 mb-8 text-center">Inserisci la password per modificare il menù</p>
                  
                  <form onSubmit={handleAuth} className="w-full max-w-sm flex flex-col gap-4">
                    <input
                      type="password"
                      value={password}
                      onChange={e => setPassword(e.target.value)}
                      placeholder="Password"
                      className="w-full bg-zinc-900 border border-zinc-800 rounded-md px-4 py-3 text-zinc-100 focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent"
                      autoFocus
                    />
                    <button type="submit" className="w-full bg-zinc-100 text-zinc-900 font-medium rounded-md px-4 py-3 hover:bg-white transition-colors">
                      Accedi
                    </button>
                  </form>
                </div>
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

function SettingsContent() {
  return (
    <Tabs.Root defaultValue="generale" className="flex flex-col w-full">
      <Tabs.List className="flex border-b border-zinc-800 overflow-x-auto no-scrollbar">
        <Tabs.Trigger value="generale" className="px-6 py-4 font-medium text-sm text-zinc-400 hover:text-zinc-100 data-[state=active]:text-accent data-[state=active]:border-b-2 data-[state=active]:border-accent whitespace-nowrap">
          Generale
        </Tabs.Trigger>
        <Tabs.Trigger value="testi" className="px-6 py-4 font-medium text-sm text-zinc-400 hover:text-zinc-100 data-[state=active]:text-accent data-[state=active]:border-b-2 data-[state=active]:border-accent whitespace-nowrap">
          Testi & Stile
        </Tabs.Trigger>
        <Tabs.Trigger value="portate" className="px-6 py-4 font-medium text-sm text-zinc-400 hover:text-zinc-100 data-[state=active]:text-accent data-[state=active]:border-b-2 data-[state=active]:border-accent whitespace-nowrap">
          Portate
        </Tabs.Trigger>
      </Tabs.List>

      <div className="p-6">
        <Tabs.Content value="generale"><TabGenerale /></Tabs.Content>
        <Tabs.Content value="testi"><TabTesti /></Tabs.Content>
        <Tabs.Content value="portate"><TabPortate /></Tabs.Content>
      </div>
    </Tabs.Root>
  );
}

function TabGenerale() {
  const { state, updateSettings } = useStore();
  const { settings } = state;

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        updateSettings(s => ({ ...s, logo: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="space-y-8">
      <div className="space-y-4">
        <label className="block text-sm font-medium text-zinc-300">Titolo Ristorante</label>
        <input 
          type="text" 
          value={settings.title}
          onChange={e => updateSettings(s => ({ ...s, title: e.target.value }))}
          className="w-full bg-zinc-900 border border-zinc-800 rounded-md px-4 py-2 text-zinc-100 focus:border-accent focus:outline-none"
        />
      </div>

      <div className="space-y-4">
        <label className="block text-sm font-medium text-zinc-300">Logo (Opzionale)</label>
        <div className="flex items-center gap-4">
          {settings.logo ? (
            <div className="relative w-16 h-16 bg-zinc-900 rounded-md border border-zinc-800 flex items-center justify-center p-2">
              <img src={settings.logo} alt="Logo preview" className="max-w-full max-h-full object-contain" />
              <button 
                onClick={() => updateSettings(s => ({ ...s, logo: '' }))}
                className="absolute -top-2 -right-2 bg-red-500 rounded-full p-1 hover:bg-red-600"
              >
                <X className="w-3 h-3 text-white" />
              </button>
            </div>
          ) : (
            <div className="w-16 h-16 bg-zinc-900 rounded-md border border-zinc-800 border-dashed flex items-center justify-center text-zinc-600">
              <ImageIcon className="w-6 h-6" />
            </div>
          )}
          <label className="cursor-pointer bg-zinc-800 hover:bg-zinc-700 text-sm font-medium px-4 py-2 rounded-md transition-colors">
            Carica Immagine
            <input type="file" accept="image/*" className="hidden" onChange={handleLogoUpload} />
          </label>
        </div>
      </div>

      <div className="space-y-4">
        <label className="block text-sm font-medium text-zinc-300">Direzione Scorrimento Pagine</label>
        <div className="flex gap-4">
          <label className="flex items-center gap-2 cursor-pointer">
            <input 
              type="radio" 
              name="scrollDir" 
              checked={settings.scrollDirection === 'horizontal'}
              onChange={() => updateSettings(s => ({ ...s, scrollDirection: 'horizontal' }))}
              className="text-accent focus:ring-accent"
            />
            <span>Orizzontale (→)</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input 
              type="radio" 
              name="scrollDir" 
              checked={settings.scrollDirection === 'vertical'}
              onChange={() => updateSettings(s => ({ ...s, scrollDirection: 'vertical' }))}
              className="text-accent focus:ring-accent"
            />
            <span>Verticale (↓)</span>
          </label>
        </div>
      </div>

      <div className="space-y-4">
        <label className="flex items-center gap-3 cursor-pointer">
          <input 
            type="checkbox" 
            checked={settings.doubleBackground}
            onChange={e => updateSettings(s => ({ ...s, doubleBackground: e.target.checked }))}
            className="w-5 h-5 rounded border-zinc-700 text-accent focus:ring-accent bg-zinc-900"
          />
          <span className="text-sm font-medium text-zinc-300">Effetto Doppio Sfondo (Profondità)</span>
        </label>
      </div>

      <div className="grid grid-cols-2 gap-6">
        <div className="space-y-2">
          <label className="block text-sm font-medium text-zinc-300">Colore Sfondo</label>
          <div className="flex items-center gap-3">
            <input 
              type="color" 
              value={settings.primaryColor}
              onChange={e => updateSettings(s => ({ ...s, primaryColor: e.target.value }))}
              className="w-10 h-10 rounded cursor-pointer bg-zinc-900 border-0 p-0"
            />
            <span className="text-sm text-zinc-500 uppercase">{settings.primaryColor}</span>
          </div>
        </div>
        
        <div className="space-y-2">
          <label className="block text-sm font-medium text-zinc-300">Colore Accento (Oro)</label>
          <div className="flex items-center gap-3">
            <input 
              type="color" 
              value={settings.secondaryColor}
              onChange={e => updateSettings(s => ({ ...s, secondaryColor: e.target.value }))}
              className="w-10 h-10 rounded cursor-pointer bg-zinc-900 border-0 p-0"
            />
            <span className="text-sm text-zinc-500 uppercase">{settings.secondaryColor}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function TabTesti() {
  const { state, updateSettings } = useStore();
  const { settings } = state;

  const fontOptions = [
    { value: "'Playfair Display', serif", label: "Playfair Display (Elegante Serif)" },
    { value: "'Cinzel', serif", label: "Cinzel (Classico Serif Caps)" },
    { value: "'Cormorant Garamond', serif", label: "Cormorant (Raffinato Serif)" },
    { value: "'EB Garamond', serif", label: "EB Garamond (Tradizionale)" },
    { value: "'Lato', sans-serif", label: "Lato (Moderno Sans)" },
    { value: "'Inter', sans-serif", label: "Inter (Pulito Sans)" }
  ];

  return (
    <div className="space-y-8">
      <div className="space-y-4">
        <label className="block text-sm font-medium text-zinc-300">Font Intestazioni</label>
        <select 
          value={settings.fontHeading}
          onChange={e => updateSettings(s => ({ ...s, fontHeading: e.target.value }))}
          className="w-full bg-zinc-900 border border-zinc-800 rounded-md px-4 py-2 text-zinc-100 focus:border-accent focus:outline-none"
        >
          {fontOptions.map(f => <option key={f.value} value={f.value}>{f.label}</option>)}
        </select>
      </div>

      <div className="space-y-4">
        <label className="block text-sm font-medium text-zinc-300">Font Testi</label>
        <select 
          value={settings.fontBody}
          onChange={e => updateSettings(s => ({ ...s, fontBody: e.target.value }))}
          className="w-full bg-zinc-900 border border-zinc-800 rounded-md px-4 py-2 text-zinc-100 focus:border-accent focus:outline-none"
        >
          {fontOptions.map(f => <option key={f.value} value={f.value}>{f.label}</option>)}
        </select>
      </div>

      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <label className="block text-sm font-medium text-zinc-300">Grandezza Testo: {settings.fontSizeMultiplier}x</label>
        </div>
        <input 
          type="range" 
          min="0.8" max="1.5" step="0.05"
          value={settings.fontSizeMultiplier}
          onChange={e => updateSettings(s => ({ ...s, fontSizeMultiplier: parseFloat(e.target.value) }))}
          className="w-full accent-accent"
        />
      </div>

      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <label className="block text-sm font-medium text-zinc-300">Opacità Testi Secondari: {settings.textOpacity}%</label>
        </div>
        <input 
          type="range" 
          min="50" max="100" step="5"
          value={settings.textOpacity}
          onChange={e => updateSettings(s => ({ ...s, textOpacity: parseInt(e.target.value) }))}
          className="w-full accent-accent"
        />
      </div>
      
      <div className="space-y-2">
        <label className="block text-sm font-medium text-zinc-300">Colore Testo Globale</label>
        <div className="flex items-center gap-3">
          <input 
            type="color" 
            value={settings.textColor}
            onChange={e => updateSettings(s => ({ ...s, textColor: e.target.value }))}
            className="w-10 h-10 rounded cursor-pointer bg-zinc-900 border-0 p-0"
          />
          <span className="text-sm text-zinc-500 uppercase">{settings.textColor}</span>
        </div>
      </div>
    </div>
  );
}

function TabPortate() {
  const { state, updateMenu } = useStore();
  const { menu } = state;

  const sections = [
    { key: 'antipasti', label: 'Antipasti' },
    { key: 'primi', label: 'Primi' },
    { key: 'secondi', label: 'Secondi' },
    { key: 'contorni', label: 'Contorni' },
    { key: 'dessert', label: 'Dessert' },
    { key: 'menuBaby', label: 'Menu Baby' },
    { key: 'special', label: 'Special' }
  ] as const;

  return (
    <div className="space-y-8 pb-12">
      {sections.map(section => (
        <SectionEditor 
          key={section.key}
          sectionKey={section.key}
          title={section.label}
          items={menu[section.key]}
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
  updateMenu 
}: { 
  sectionKey: keyof import('../lib/store').MenuData, 
  title: string, 
  items: MenuItem[],
  updateMenu: Function 
}) {
  const [isOpen, setIsOpen] = useState(false);

  const addItem = () => {
    const newItem: MenuItem = {
      id: Date.now().toString(),
      name: 'Nuovo Piatto',
      description: '',
      price: '0€',
      visible: true
    };
    updateMenu((prev: any) => ({
      ...prev,
      [sectionKey]: [...prev[sectionKey], newItem]
    }));
  };

  const updateItem = (id: string, field: keyof MenuItem, value: string | boolean) => {
    updateMenu((prev: any) => ({
      ...prev,
      [sectionKey]: prev[sectionKey].map((item: MenuItem) => 
        item.id === id ? { ...item, [field]: value } : item
      )
    }));
  };

  const deleteItem = (id: string) => {
    if (confirm('Sei sicuro di voler eliminare questo piatto?')) {
      updateMenu((prev: any) => ({
        ...prev,
        [sectionKey]: prev[sectionKey].filter((item: MenuItem) => item.id !== id)
      }));
    }
  };

  const moveUp = (idx: number) => {
    if (idx === 0) return;
    updateMenu((prev: any) => {
      const arr = [...prev[sectionKey]];
      [arr[idx - 1], arr[idx]] = [arr[idx], arr[idx - 1]];
      return { ...prev, [sectionKey]: arr };
    });
  };

  const moveDown = (idx: number) => {
    if (idx === items.length - 1) return;
    updateMenu((prev: any) => {
      const arr = [...prev[sectionKey]];
      [arr[idx], arr[idx + 1]] = [arr[idx + 1], arr[idx]];
      return { ...prev, [sectionKey]: arr };
    });
  };

  return (
    <div className="border border-zinc-800 rounded-md overflow-hidden bg-zinc-900/50">
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between p-4 bg-zinc-900 hover:bg-zinc-800 transition-colors"
      >
        <span className="font-medium text-zinc-100">{title} ({items.length})</span>
        <ChevronIcon isOpen={isOpen} />
      </button>

      {isOpen && (
        <div className="p-4 space-y-4">
          {items.map((item, idx) => (
            <div key={item.id} className={`flex flex-col gap-2 p-4 rounded-md border ${item.visible ? 'border-zinc-800 bg-zinc-950' : 'border-zinc-800/50 bg-zinc-950/50 opacity-60'}`}>
              <div className="flex justify-between gap-4">
                <div className="flex-grow space-y-3">
                  <div className="flex gap-2">
                    <input 
                      type="text" 
                      value={item.name}
                      onChange={e => updateItem(item.id, 'name', e.target.value)}
                      placeholder="Nome Piatto"
                      className="flex-grow bg-zinc-900 border border-zinc-800 rounded px-3 py-1.5 text-sm text-zinc-100 focus:border-accent focus:outline-none"
                    />
                    <input 
                      type="text" 
                      value={item.price}
                      onChange={e => updateItem(item.id, 'price', e.target.value)}
                      placeholder="Prezzo"
                      className="w-24 bg-zinc-900 border border-zinc-800 rounded px-3 py-1.5 text-sm text-zinc-100 focus:border-accent focus:outline-none"
                    />
                  </div>
                  <input 
                    type="text" 
                    value={item.description}
                    onChange={e => updateItem(item.id, 'description', e.target.value)}
                    placeholder="Descrizione (opzionale)"
                    className="w-full bg-zinc-900 border border-zinc-800 rounded px-3 py-1.5 text-sm text-zinc-400 focus:border-accent focus:outline-none"
                  />
                </div>
                
                <div className="flex flex-col items-center justify-between border-l border-zinc-800 pl-4 py-1">
                  <div className="flex gap-2">
                    <button onClick={() => updateItem(item.id, 'visible', !item.visible)} className="p-1.5 text-zinc-400 hover:text-white rounded hover:bg-zinc-800 transition-colors" title={item.visible ? "Nascondi" : "Mostra"}>
                      {item.visible ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                    </button>
                    <button onClick={() => deleteItem(item.id)} className="p-1.5 text-red-500/70 hover:text-red-500 rounded hover:bg-red-500/10 transition-colors" title="Elimina">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="flex gap-1 mt-2 bg-zinc-900 rounded p-0.5 border border-zinc-800">
                    <button onClick={() => moveUp(idx)} disabled={idx === 0} className="p-1 text-zinc-400 hover:text-white disabled:opacity-30 rounded hover:bg-zinc-800">↑</button>
                    <button onClick={() => moveDown(idx)} disabled={idx === items.length - 1} className="p-1 text-zinc-400 hover:text-white disabled:opacity-30 rounded hover:bg-zinc-800">↓</button>
                  </div>
                </div>
              </div>
            </div>
          ))}

          <button 
            onClick={addItem}
            className="w-full flex items-center justify-center gap-2 py-3 border border-dashed border-zinc-700 rounded-md text-zinc-400 hover:text-zinc-100 hover:border-zinc-500 transition-colors hover:bg-zinc-900"
          >
            <Plus className="w-4 h-4" /> Aggiungi Piatto
          </button>
        </div>
      )}
    </div>
  );
}

function ChevronIcon({ isOpen }: { isOpen: boolean }) {
  return (
    <svg 
      className={`w-5 h-5 text-zinc-500 transition-transform ${isOpen ? 'rotate-180' : ''}`} 
      fill="none" viewBox="0 0 24 24" stroke="currentColor"
    >
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
    </svg>
  );
}
