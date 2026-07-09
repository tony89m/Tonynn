/**
 * PDF export utilities — opens a print-ready page in a new tab.
 * The user can save as PDF via the browser's print dialog.
 * No extra npm packages required.
 */

import type { MenuData, WineListState, SettingsData, MenuLabels } from './store';

/** Optional override for PDF language — labels + UI strings. */
export interface PdfOverride {
  labels?: Partial<MenuLabels>;
  noSpecialItems?: string;
  popupBlocked?: string;
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const FONTS = `<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,700;1,400&family=Lato:wght@300;400;700&display=swap" rel="stylesheet">`;

function esc(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function logoTag(url: string, size: number, style = ''): string {
  if (!url) return '';
  return `<img src="${esc(url)}" alt="logo" style="width:${size}px;height:${size}px;object-fit:contain;${style}" />`;
}

function openPrint(html: string, title: string, popupBlockedMsg?: string): void {
  const win = window.open('', '_blank');
  if (!win) {
    alert(popupBlockedMsg || 'Il browser ha bloccato la nuova finestra. Consenti i popup per questo sito e riprova.');
    return;
  }
  win.document.write(`<!DOCTYPE html><html lang="it"><head>
<meta charset="utf-8">
<title>${esc(title)}</title>
${FONTS}
<style>
  *, *::before, *::after { box-sizing: border-box; }
  @page { size: A4 portrait; margin: 1.8cm 1.8cm 1.8cm 1.8cm; }
  html, body { margin: 0; padding: 0; }
</style>
</head><body>
${html}
<script>
  // Wait for fonts then print
  document.fonts.ready.then(function() {
    window.setTimeout(function() { window.print(); }, 400);
  });
<\/script>
</body></html>`);
  win.document.close();
}

// ---------------------------------------------------------------------------
// Shared micro-components (HTML strings)
// ---------------------------------------------------------------------------

function accentLine(color: string, margin = '1rem 0'): string {
  return `<div style="width:100%;height:1px;background:${esc(color)};margin:${margin};opacity:0.4;"></div>`;
}

// ---------------------------------------------------------------------------
// Menù PDF
// ---------------------------------------------------------------------------

export function exportMenuPdf(menu: MenuData, settings: SettingsData, override?: PdfOverride): void {
  const accent  = settings.accentColor || '#d4a843';
  const logo    = settings.logo || '';
  const title   = settings.title || 'Ristorante';
  const L       = { ...menu.labels, ...override?.labels };

  const sections: Array<{ heading: string; items: MenuData['antipasti'] }> = [
    { heading: L.sectionAntipasti, items: menu.antipasti },
    { heading: L.sectionPrimi,     items: menu.primi     },
    { heading: L.sectionSecondi,   items: menu.secondi   },
    { heading: L.sectionContorni,  items: menu.contorni  },
    { heading: L.sectionDessert,   items: menu.dessert   },
    { heading: L.sectionMenuBaby,  items: menu.menuBaby  },
  ].filter(s => s.items.some(i => i.visible));

  const coverHtml = `
<div style="
  page-break-after: always;
  min-height: calc(100vh - 4cm);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 2rem;
  text-align: center;
  font-family: 'Lato', sans-serif;
">
  ${logo ? `<div style="margin-bottom:1.5rem;">${logoTag(logo, 90)}</div>` : ''}
  <h1 style="
    font-family: 'Playfair Display', serif;
    color: ${esc(accent)};
    font-size: 2.8rem;
    letter-spacing: 0.12em;
    margin: 0 0 0.3rem;
    font-weight: 400;
  ">${esc(title)}</h1>
  ${accentLine(accent, '1.5rem auto')}
  <h2 style="
    font-family: 'Playfair Display', serif;
    font-size: 1.1rem;
    letter-spacing: 0.22em;
    color: #333;
    font-weight: 400;
    margin: 0 0 1.5rem;
    text-transform: uppercase;
  ">${esc(L.coverHeading)}</h2>
  <ul style="
    list-style: none;
    padding: 0;
    margin: 0 0 1.5rem;
    max-width: 480px;
    text-align: left;
  ">
    ${menu.rules.map(r => `
    <li style="
      display: flex;
      align-items: flex-start;
      gap: 0.6rem;
      margin-bottom: 0.55rem;
      font-size: 0.88rem;
      color: #444;
      line-height: 1.5;
    ">
      <span style="color:${esc(accent)};font-weight:700;font-size:1rem;line-height:1.35;">·</span>
      <span>${esc(r)}</span>
    </li>`).join('')}
  </ul>
  ${accentLine(accent, '0 auto 1.5rem')}
  <p style="
    font-size: 0.82rem;
    color: #666;
    line-height: 1.7;
    max-width: 480px;
    margin: 0;
    white-space: pre-line;
  ">${esc(menu.rulesExplanation)}</p>
</div>`;

  const menuHtml = sections.map(({ heading, items }) => {
    const visible = items.filter(i => i.visible);
    if (!visible.length) return '';
    return `
<div style="margin-bottom: 2.5rem; font-family: 'Lato', sans-serif;">
  <h3 style="
    font-family: 'Playfair Display', serif;
    color: ${esc(accent)};
    font-size: 0.72rem;
    letter-spacing: 0.28em;
    text-transform: uppercase;
    margin: 0 0 0.6rem;
    font-weight: 700;
  ">${esc(heading)}</h3>
  <div style="height:1px;background:${esc(accent)};opacity:0.25;margin-bottom:0.9rem;"></div>
  ${visible.map(item => `
  <div style="
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: 1rem;
    margin-bottom: 0.7rem;
    page-break-inside: avoid;
  ">
    <div style="flex:1;">
      <div style="font-size: 0.93rem; font-weight: 600; color: #111; margin-bottom: 0.15rem;">${esc(item.name)}</div>
      ${item.description ? `<div style="font-size: 0.75rem; color: #666; line-height: 1.45;">${esc(item.description)}</div>` : ''}
    </div>
    ${item.price ? `<div style="font-family:'Playfair Display',serif; font-size: 0.9rem; color: ${esc(accent)}; white-space: nowrap; font-weight:600;">${esc(item.price)}</div>` : ''}
  </div>`).join('')}
</div>`;
  }).join('');

  const html = `
<style>
  body { font-family: 'Lato', sans-serif; color: #111; }
  @media print { .no-print { display:none; } }
</style>
${coverHtml}
<div style="columns: 2; column-gap: 2.5rem; font-family: 'Lato', sans-serif; orphans:3; widows:3;">
  ${menuHtml}
</div>`;

  openPrint(html, `Menù — ${title}`, override?.popupBlocked);
}

// ---------------------------------------------------------------------------
// Special PDF
// ---------------------------------------------------------------------------

export function exportSpecialPdf(menu: MenuData, settings: SettingsData, override?: PdfOverride): void {
  const accent  = settings.accentColor || '#d4a843';
  const logo    = settings.logo || '';
  const title   = settings.title || 'Ristorante';
  const L       = { ...menu.labels, ...override?.labels };
  const visible = menu.special.filter(i => i.visible);
  const noSpecialMsg = override?.noSpecialItems || 'Nessuna voce speciale.';

  const html = `
<style>
  body { font-family: 'Lato', sans-serif; color: #111; }
  @media print { .no-print { display:none; } }
</style>
<div style="font-family:'Lato',sans-serif; max-width: 560px; margin: 0 auto; padding: 1rem 0;">
  ${logo ? `<div style="text-align:center;margin-bottom:1.5rem;">${logoTag(logo, 70)}</div>` : ''}
  <div style="text-align:center; margin-bottom:2rem;">
    <p style="
      font-family:'Playfair Display',serif;
      font-size: 0.72rem;
      letter-spacing: 0.3em;
      text-transform: uppercase;
      color: ${esc(accent)};
      margin: 0 0 0.3rem;
    ">${esc(L.specialSubtitle)}</p>
    <h1 style="
      font-family:'Playfair Display',serif;
      font-size: 2.8rem;
      color: #111;
      font-weight: 400;
      margin: 0;
      letter-spacing: 0.08em;
    ">${esc(L.specialTitle)}</h1>
    ${accentLine(accent, '1.2rem auto')}
  </div>
  ${visible.length === 0
    ? `<p style="text-align:center;color:#999;font-size:0.9rem;">${esc(noSpecialMsg)}</p>`
    : visible.map(item => `
  <div style="
    display:flex;
    justify-content:space-between;
    align-items:baseline;
    gap:1rem;
    margin-bottom: 1rem;
    padding-bottom: 1rem;
    border-bottom: 1px solid rgba(0,0,0,0.07);
    page-break-inside: avoid;
  ">
    <div style="flex:1;">
      <div style="font-size:1rem;font-weight:600;color:#111;margin-bottom:0.2rem;">${esc(item.name)}</div>
      ${item.description ? `<div style="font-size:0.8rem;color:#666;line-height:1.5;">${esc(item.description)}</div>` : ''}
    </div>
    ${item.price ? `<div style="font-family:'Playfair Display',serif;font-size:0.95rem;color:${esc(accent)};white-space:nowrap;font-weight:600;">${esc(item.price)}</div>` : ''}
  </div>`).join('')}
  ${menu.specialFooter ? `
  <div style="margin-top:1.5rem;padding:1rem;border:1px solid rgba(0,0,0,0.1);border-radius:4px;">
    <p style="font-size:0.8rem;color:#555;line-height:1.6;margin:0;white-space:pre-line;">${esc(menu.specialFooter)}</p>
  </div>` : ''}
</div>`;

  openPrint(html, `Special — ${title}`, override?.popupBlocked);
}

// ---------------------------------------------------------------------------
// Carta dei Vini PDF
// ---------------------------------------------------------------------------

export function exportWinePdf(wineList: WineListState, settings: SettingsData): void {
  const restaurantTitle = settings.title || 'Ristorante';
  const accent = wineList.accentColor || '#c9a84c';
  const coverBg = wineList.coverBgColor || '#0a1628';
  const coverTextColor = wineList.coverTitleColor || '#f5ede0';
  const listBg = wineList.listBgColor || '#f5ede0';
  const catColor = wineList.categoryColor || '#1a2744';
  const nameColor = wineList.wineNameColor || '#1a2744';
  const priceColor = wineList.priceColor || '#1a2744';
  const descColor = wineList.descColor || '#5a4a3a';
  const logo = wineList.coverLogoUrl || settings.logo || '';
  const logoSize = wineList.coverLogoSize || 80;

  const coverHtml = `
<div style="
  page-break-after: always;
  min-height: calc(100vh - 3.6cm);
  background: ${esc(coverBg)};
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 3rem 2rem;
  text-align: center;
  position: relative;
">
  ${logo ? `<div style="margin-bottom:1.8rem;">${logoTag(logo, logoSize, 'filter:drop-shadow(0 2px 8px rgba(0,0,0,0.3));')}</div>` : ''}

  <!-- decorative top line -->
  <div style="width:60px;height:1px;background:${esc(accent)};margin:0 auto 1.6rem;opacity:0.7;"></div>

  <h1 style="
    font-family: 'Playfair Display', serif;
    color: ${esc(coverTextColor)};
    font-size: 2.6rem;
    font-weight: 400;
    letter-spacing: 0.12em;
    margin: 0 0 0.4rem;
    text-transform: uppercase;
  ">${esc(wineList.coverTitle || 'Carta dei Vini')}</h1>

  <div style="width:120px;height:1px;background:${esc(accent)};margin:1.4rem auto;opacity:0.6;"></div>

  <p style="
    font-family:'Playfair Display',serif;
    font-size:0.72rem;
    letter-spacing:0.3em;
    text-transform:uppercase;
    color:${esc(accent)};
    margin:0;
    opacity:0.85;
  ">${esc(restaurantTitle)}</p>
</div>`;

  const categories = wineList.categories.filter(cat =>
    cat.items.some(i => i.visible)
  );

  const listPadH = (wineList.listPaddingH ?? 2).toFixed(2);
  const listPadV = (wineList.listPaddingV ?? 1).toFixed(2);

  const listHtml = `
<div style="
  background: ${esc(listBg)};
  min-height: calc(100vh - 3.6cm);
  padding: ${listPadV}rem ${listPadH}rem;
  font-family: 'Lato', sans-serif;
  box-sizing: border-box;
">
  <div style="
    display:flex;
    align-items:center;
    justify-content:center;
    gap:1rem;
    margin-bottom: 2rem;
  ">
    <div style="height:1px;flex:1;background:${esc(accent)};opacity:0.35;"></div>
    <h2 style="
      font-family:'Playfair Display',serif;
      font-size:0.72rem;
      letter-spacing:0.28em;
      text-transform:uppercase;
      color:${esc(catColor)};
      margin:0;
      white-space:nowrap;
    ">${esc(wineList.coverTitle || 'Carta dei Vini')}</h2>
    <div style="height:1px;flex:1;background:${esc(accent)};opacity:0.35;"></div>
  </div>

  ${categories.map(cat => {
    const visible = cat.items.filter(i => i.visible);
    return `
  <div style="margin-bottom:2rem; page-break-inside:avoid;">
    <div style="
      display:flex;
      align-items:center;
      gap:0.8rem;
      margin-bottom:0.6rem;
    ">
      <div style="width:20px;height:1px;background:${esc(accent)};opacity:0.5;"></div>
      <h3 style="
        font-family:'Playfair Display',serif;
        font-size:${wineList.categorySize || 0.72}rem;
        letter-spacing:0.22em;
        text-transform:uppercase;
        color:${esc(catColor)};
        margin:0;
        font-weight:700;
      ">${esc(cat.name)}</h3>
      <div style="flex:1;height:1px;background:${esc(accent)};opacity:0.3;"></div>
    </div>
    ${visible.map(wine => `
    <div style="
      display:flex;
      justify-content:space-between;
      align-items:baseline;
      gap:0.8rem;
      padding: 0.55rem 0;
      border-bottom:1px solid rgba(0,0,0,0.07);
      page-break-inside:avoid;
    ">
      <div style="flex:1;">
        <span style="
          font-size:${wineList.wineNameSize || 0.96}rem;
          color:${esc(nameColor)};
          font-weight:500;
        ">${esc(wine.name)}</span>
        ${wine.year ? `<span style="font-size:0.72rem;color:${esc(descColor)};margin-left:0.5rem;opacity:0.7;">${esc(wine.year)}</span>` : ''}
        ${wine.description ? `<div style="font-size:${wineList.descSize || 0.75}rem;color:${esc(descColor)};margin-top:0.1rem;line-height:1.4;">${esc(wine.description)}</div>` : ''}
      </div>
      ${wine.price ? `<div style="
        font-family:'Playfair Display',serif;
        font-size:${wineList.priceSize || 0.9}rem;
        color:${esc(priceColor)};
        white-space:nowrap;
        font-weight:600;
      ">${esc(wine.price)}</div>` : ''}
    </div>`).join('')}
  </div>`;
  }).join('')}
</div>`;

  openPrint(`
<style>
  body { margin: 0; padding: 0; }
  @page { size: A4 portrait; margin: 0; }
  @media print { html, body { margin: 0; padding: 0; } }
</style>
${coverHtml}
${listHtml}
`, `Carta dei Vini — ${restaurantTitle}`);
}
