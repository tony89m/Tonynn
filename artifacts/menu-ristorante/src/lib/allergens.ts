/**
 * 14 EU allergens as per Regulation (EU) No 1169/2011.
 * Each entry has:
 *   id       — stable identifier stored in MenuItem.allergens[]
 *   code     — 2-letter badge label shown in the menu
 *   label    — full Italian name
 *   desc     — short Italian description
 *   keywords — lowercase substrings that trigger auto-detection
 */
export interface AllergenDef {
  id: string;
  code: string;
  label: string;
  desc: string;
  keywords: string[];
}

export const ALLERGENS: AllergenDef[] = [
  {
    id: 'gluten', code: 'GL', label: 'Glutine',
    desc: 'Cereali, grano, segale, orzo, avena, farro, kamut e derivati',
    keywords: ['grano', 'farro', 'orzo', 'avena', 'kamut', 'glutine', 'pasta', 'pane', 'farina',
               'semola', 'pangrattato', 'crostini', 'tagliatelle', 'spaghetti', 'pappardelle',
               'rigatoni', 'tagliolini', 'lasagne', 'tortellini', 'ravioli', 'gnocchi'],
  },
  {
    id: 'crustaceans', code: 'CR', label: 'Crostacei',
    desc: 'Gamberi, scampi, aragoste, granchi e simili',
    keywords: ['gamberi', 'gambero', 'scampi', 'scampo', 'aragosta', 'granchio', 'astice',
               'mazzancolla', 'crostacei', 'crostaceo'],
  },
  {
    id: 'eggs', code: 'UO', label: 'Uova e derivati',
    desc: 'Uova e prodotti che le contengono come maionese, pasta all\'uovo',
    keywords: ['uova', 'uovo', 'maionese', 'zabaione', 'frittata', 'meringhe', 'meringa',
               'pasta all\'uovo', "all'uovo"],
  },
  {
    id: 'fish', code: 'PE', label: 'Pesce',
    desc: 'Prodotti alimentari in cui è presente il pesce',
    keywords: ['salmone', 'tonno', 'branzino', 'orata', 'merluzzo', 'baccalà', 'acciughe',
               'alici', 'spigola', 'dentice', 'sgombro', 'sardina', 'trota', 'cernia',
               'rombo', 'anguilla', 'pesce'],
  },
  {
    id: 'peanuts', code: 'AR', label: 'Arachidi e derivati',
    desc: 'Snack confezionati, creme e condimenti',
    keywords: ['arachidi', 'arachide'],
  },
  {
    id: 'soybeans', code: 'SO', label: 'Soia',
    desc: 'Latte di soia, tofu, spaghetti di soia e simili',
    keywords: ['soia', 'tofu', 'edamame', 'tempeh', 'miso'],
  },
  {
    id: 'milk', code: 'LA', label: 'Latte e derivati',
    desc: 'Yogurt, biscotti, gelato, burro, formaggi e creme varie',
    keywords: ['latte', 'burro', 'panna', 'formaggio', 'mozzarella', 'parmigiano', 'grana',
               'pecorino', 'ricotta', 'gorgonzola', 'fontina', 'burrata', 'burratta',
               'mascarpone', 'provolone', 'caciocavallo', 'scamorza', 'taleggio', 'asiago',
               'yogurt', 'besciamella', 'fonduta', 'stracchino', 'robiola', 'brie', 'camembert'],
  },
  {
    id: 'nuts', code: 'FG', label: 'Frutta a guscio',
    desc: 'Mandorle, nocciole, noci, anacardi, pistacchi e simili',
    keywords: ['mandorle', 'mandorla', 'nocciole', 'nocciola', 'noci', 'noce', 'anacardi',
               'anacardio', 'pistacchi', 'pistacchio', 'pinoli', 'pinolo', 'macadamia',
               'pecan', 'acagiù'],
  },
  {
    id: 'celery', code: 'SE', label: 'Sedano',
    desc: 'Sia in pezzi che nei preparati per zuppe e salse',
    keywords: ['sedano'],
  },
  {
    id: 'mustard', code: 'SN', label: 'Senape',
    desc: 'Si può trovare nelle salse e condimenti, specie nella mostarda',
    keywords: ['senape', 'mostarda'],
  },
  {
    id: 'sesame', code: 'SS', label: 'Sesamo',
    desc: 'Semi interi usati per il pane, farine',
    keywords: ['sesamo', 'tahini', 'tahina'],
  },
  {
    id: 'sulphites', code: 'SF', label: 'Anidride solforosa e solfiti',
    desc: 'Cibi sott\'aceto, sott\'olio e in salamoia, marmellate, vino',
    keywords: ['solfiti', 'anidride solforosa'],
  },
  {
    id: 'lupin', code: 'LU', label: 'Lupini',
    desc: 'Presenti in cibi vegan: arrosti, salamini, farine di lupino',
    keywords: ['lupini', 'lupino', 'farina di lupino'],
  },
  {
    id: 'molluscs', code: 'MO', label: 'Molluschi',
    desc: 'Cozze, vongole, ostriche, capesante, seppie, calamari',
    keywords: ['molluschi', 'cozza', 'cozze', 'vongola', 'vongole', 'ostrica', 'ostriche',
               'capasanta', 'capesante', 'seppia', 'seppie', 'calamaro', 'calamari',
               'totano', 'totani', 'polpo', 'polpi', 'cannolicchio', 'canestrello', 'tellina'],
  },
];

/** Returns an array of allergen IDs detected in the given text. */
export function autoDetectAllergens(text: string): string[] {
  const lower = text.toLowerCase();
  return ALLERGENS
    .filter(a => a.keywords.some(kw => lower.includes(kw)))
    .map(a => a.id);
}
