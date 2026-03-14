// ── Wordle Cheat – Content Script ──────────────────────────────────────────
// Works by reading tile background colors (universal across Wordle clones).
// Green  ≈ correct position   → G
// Yellow ≈ present, wrong pos → Y
// Gray / Dark ≈ absent        → B

const WORDS = [
  "about","above","abuse","actor","acute","admit","adopt","adult","after","again",
  "agent","agree","ahead","alarm","album","alert","alike","alive","alley","allow",
  "alone","along","alter","angel","anger","angle","angry","anime","annoy","antic",
  "anvil","apart","apple","apply","arena","argue","arise","armor","array","arrow",
  "aside","asset","atlas","attic","audio","audit","avoid","awake","award","aware",
  "awful","basic","basis","beach","beard","beast","began","begin","being","below",
  "bench","berry","birth","black","blade","blame","bland","blank","blast","blaze",
  "bleed","blend","bless","blind","block","blood","bloom","blown","board","bonus",
  "boost","bound","boxer","brain","brand","brave","bread","break","breed","brick",
  "bride","brief","bring","broad","broke","brook","brown","brunt","build","built",
  "bunch","burst","buyer","cabin","cable","cache","camel","candy","carry","catch",
  "cause","chain","chair","chaos","chase","check","cheek","cheer","chess","chest",
  "chief","child","china","chunk","civil","claim","clamp","class","clean","clear",
  "clerk","click","cliff","climb","cling","clock","clone","close","cloth","cloud",
  "clown","coach","coast","cobra","color","coral","count","court","cover","craft",
  "crane","crash","crazy","cream","creek","crime","cross","crowd","crown","cruel",
  "crush","curve","cycle","daily","dance","datum","death","delay","delta","dense",
  "depot","depth","derby","digit","dirty","disco","ditch","dodge","doing","doubt",
  "dough","draft","drain","drama","drank","drawn","dream","dress","drift","drink",
  "drive","drone","drove","drown","drunk","dryer","dwarf","dying","eager","early",
  "earth","eight","elect","elite","empty","enemy","enjoy","enter","equal","error",
  "essay","event","every","exact","exist","extra","fable","faced","fairy","faith",
  "false","fancy","fault","feast","fence","ferry","fever","field","fiery","fifth",
  "fifty","fight","final","first","fixed","flame","flank","flask","fleet","flesh",
  "float","floor","flour","fluid","focus","force","forge","forum","found","frame",
  "frank","fraud","fresh","front","frost","froze","fruit","fully","funny","ghost",
  "giant","given","gland","glass","gloom","glove","going","grace","grade","grain",
  "grand","grant","grape","grasp","grass","grave","great","green","greet","grief",
  "grill","grind","groan","groin","grove","grown","guard","guess","guest","guide",
  "guild","guile","guilt","guise","gulch","gully","gusto","happy","harsh","haste",
  "haunt","heart","heavy","hence","herbs","hinge","honor","horse","hotel","house",
  "human","humor","hyena","ideal","image","imply","index","indie","infer","input",
  "inter","intro","issue","ivory","jewel","joint","joker","judge","juice","juicy",
  "jumbo","kameo","karma","kebab","knack","kneel","knife","knock","known","label",
  "lance","large","laser","later","laugh","layer","learn","least","leave","legal",
  "lemon","level","light","limit","lingo","liver","local","lodge","logic","loose",
  "lower","lucky","lunar","lunch","lying","magic","major","maker","manor","maple",
  "march","marsh","match","maven","mayor","media","mercy","merit","messy","metal",
  "might","model","money","month","moral","motor","mount","mouse","mouth","moved",
  "movie","music","nacho","naive","nerve","never","night","noise","north","noted",
  "novel","nurse","nymph","occur","ocean","offer","often","onset","oaken","opera",
  "order","other","outer","oxide","ozone","paint","panic","paper","party","pasta",
  "patch","pause","peace","pearl","pedal","penny","phase","phone","photo","piano",
  "piece","pilot","pixel","pizza","place","plain","plane","plant","plate","plaza",
  "plead","plumb","plume","plump","plunk","point","polar","posed","pound","power",
  "press","price","pride","prime","print","prior","prize","probe","prone","proof",
  "prose","proud","prove","proxy","pulse","punch","pupil","queen","query","quest",
  "queue","quick","quiet","quota","quote","radar","radio","rainy","raise","rally",
  "ranch","range","rapid","ratio","reach","react","ready","realm","rebel","refer",
  "reign","relax","repay","reply","resin","rider","ridge","rifle","right","risky",
  "rival","river","robot","rocky","rouge","rough","round","route","rover","ruler",
  "rural","safer","saint","salad","sauce","scale","scene","scope","score","scout",
  "seize","sense","serve","setup","seven","shade","shake","shall","shame","shape",
  "share","sharp","shelf","shell","shift","shine","shirt","shock","shoot","shore",
  "short","shout","shown","sight","silly","since","sixth","sixty","skill","skull",
  "skunk","slash","slave","sleet","slice","slide","slope","smart","smell","smile",
  "smoke","snack","snake","snare","sneak","snowy","solar","solid","solve","sorry",
  "south","space","spare","spark","speak","speed","spend","spice","spike","spill",
  "spine","spoke","spook","spoon","spray","squad","stack","staff","stage","stain",
  "stair","stake","stall","stamp","stand","stank","stare","stark","start","state",
  "stays","steam","steel","steep","steer","stern","stick","still","sting","stock",
  "stone","stood","storm","story","stove","strap","straw","stray","strip","stuck",
  "study","stuff","style","sugar","suite","sunny","super","surge","swamp","swear",
  "sweep","sweet","swept","swift","swipe","swirl","sword","swore","sworn","table",
  "taint","taken","taste","teach","teeth","tempo","tense","thank","theme","there",
  "these","thick","thing","think","third","thorn","those","three","threw","throw",
  "tight","timer","tired","title","today","token","total","touch","tough","tower",
  "toxic","track","trade","trail","train","trait","tramp","trash","trawl","tread",
  "treat","trend","trial","tribe","trick","tried","troop","trove","truck","truly",
  "trump","trunk","trust","truth","tumor","tuner","twice","twist","typed","ultra",
  "under","unify","union","unity","until","upper","upset","urban","usage","using",
  "usual","utter","vague","valid","valor","value","valve","vault","venom","verse",
  "video","vigor","vinyl","viral","virus","visit","visor","vital","vivid","vocal",
  "voice","vomit","voter","vowel","vying","waged","waste","watch","water","weary",
  "weave","wedge","weird","whale","wheat","wheel","where","which","while","white",
  "whole","whose","wider","witch","woman","women","world","worry","worse","worst",
  "worth","wound","wrath","write","wrong","yacht","yield","young","youth","zebra",
  "zesty","zilch","zippy"
];

// ── Solver ──────────────────────────────────────────────────────────────────
function wordle(triedWords = []) {
  const patternArr = ['*','*','*','*','*'];
  const mustInclude = new Set();
  const mustExclude  = new Set();
  const positionExclusions = Array.from({ length: 5 }, () => new Set());

  for (const { word, result } of triedWords) {
    const gyLetters = new Set();
    for (let i = 0; i < 5; i++) {
      const r = result[i].toUpperCase();
      if (r === 'G' || r === 'Y') gyLetters.add(word[i]);
    }
    for (let i = 0; i < 5; i++) {
      const letter = word[i];
      const r = result[i].toUpperCase();
      if (r === 'G') {
        patternArr[i] = letter;
      } else if (r === 'Y') {
        mustInclude.add(letter);
        positionExclusions[i].add(letter);
      } else {
        if (!gyLetters.has(letter)) mustExclude.add(letter);
      }
    }
  }

  const finalPattern = patternArr.join('');

  return WORDS.filter(word => {
    for (let i = 0; i < 5; i++) {
      if (finalPattern[i] !== '*' && finalPattern[i] !== word[i]) return false;
    }
    for (const l of mustInclude) {
      if (!word.includes(l)) return false;
    }
    for (const l of mustExclude) {
      if (mustInclude.has(l)) continue;
      if (word.includes(l)) return false;
    }
    for (let i = 0; i < 5; i++) {
      for (const l of positionExclusions[i]) {
        if (word[i] === l) return false;
      }
    }
    return true;
  });
}

// ── Color detection ──────────────────────────────────────────────────────────
/**
 * Given a computed background color string (rgb/rgba), classify it.
 * Returns 'G' (green), 'Y' (yellow), 'B' (black/absent), or null (unfilled).
 */
function classifyColor(color) {
  if (!color || color === 'transparent' || color === 'rgba(0, 0, 0, 0)') return null;

  // Parse rgb(r,g,b) or rgba(r,g,b,a)
  const m = color.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
  if (!m) return null;
  const [r, g, b] = [+m[1], +m[2], +m[3]];

  // Green check: g dominant
  if (g > 120 && g > r * 1.3 && g > b * 1.5) return 'G';
  // Yellow check: r+g high, b low
  if (r > 150 && g > 120 && b < 100) return 'Y';
  // Dark / gray / black → absent
  if (r < 130 && g < 130 && b < 130) return 'B';
  // Medium gray backgrounds → unfilled
  return null;
}

// ── Board reading ────────────────────────────────────────────────────────────
/**
 * Reads the Wordle board via ARIA attributes (role="row" / role="gridcell").
 * Each gridcell has aria-label="<LETTER>, <state>" where state is one of:
 *   correct → G  |  present → Y  |  absent → B  |  empty → null
 *
 * Returns an array of up to 6 rows, each being an array of { letter, state }.
 */
function readBoard() {
  const stateMap = { correct: 'G', present: 'Y', absent: 'B' };

  const rowEls = document.querySelectorAll('[role="row"]');
  if (!rowEls.length) {
    console.warn('[Wordle Cheat] No role="row" elements found.');
    return [];
  }

  const rows = [];
  for (const rowEl of rowEls) {
    const cells = rowEl.querySelectorAll('[role="gridcell"]');
    if (cells.length !== 5) continue;

    const row = Array.from(cells).map(cell => {
      // aria-label format: "C, correct"  |  "blank, empty"
      const label = (cell.getAttribute('aria-label') || '').toLowerCase();
      const [rawLetter, rawState] = label.split(',').map(s => s.trim());

      const letter = rawLetter.length === 1 ? rawLetter : '';   // "blank" → ''
      const state  = stateMap[rawState] ?? null;                // "empty" → null

      return { letter, state };
    });

    rows.push(row);
  }

  console.log('[Wordle Cheat] Board read:', rows.map(r =>
    r.map(c => `${c.letter || '_'}(${c.state || '?'})`).join(' ')
  ).join(' | '));

  return rows;
}

// ── Parse completed rows ─────────────────────────────────────────────────────
function getTriedWords(board) {
  const tried = [];
  for (const row of board) {
    // A row is "complete" if all 5 cells have a non-null state
    if (row.length === 5 && row.every(c => c.state !== null && c.letter)) {
      tried.push({
        word: row.map(c => c.letter).join(''),
        result: row.map(c => c.state).join('')
      });
    }
  }
  return tried;
}

// ── Typing ───────────────────────────────────────────────────────────────────
function pressKey(key) {
  // Try dispatching on document / body / the focused element
  const targets = [document.activeElement, document.body, document];
  // const eventTypes = ['keydown', 'keypress', 'keyup'];
  const eventTypes = ['keypress'];

  for (const target of targets) {
    if (!target) continue;
    for (const type of eventTypes) {
      console.log(`[Typing] Dispatching ${type} for key "${key}" on`, target);
      target.dispatchEvent(new KeyboardEvent(type, {
        key: key === 'ENTER' ? 'Enter' : key === 'BACKSPACE' ? 'Backspace' : key,
        code: key === 'ENTER' ? 'Enter' : key === 'BACKSPACE' ? 'Backspace' : `Key${key.toUpperCase()}`,
        keyCode: key === 'ENTER' ? 13 : key === 'BACKSPACE' ? 8 : key.charCodeAt(0),
        which:   key === 'ENTER' ? 13 : key === 'BACKSPACE' ? 8 : key.charCodeAt(0),
        bubbles: true,
        cancelable: true
      }));
    }
  }

  // Also try clicking the on-screen keyboard button
  const kbKey = findKeyboardButton(key);
  if (kbKey) kbKey.click();
}

function findKeyboardButton(key) {
  const normalizedKey = key.toLowerCase();
  const allButtons = document.querySelectorAll('button, [class*="key"], [data-key]');
  for (const btn of allButtons) {
    const txt = (btn.textContent || '').trim().toLowerCase();
    const dataKey = (btn.getAttribute('data-key') || '').toLowerCase();
    if (txt === normalizedKey || dataKey === normalizedKey) return btn;
    if (key === 'ENTER' && (txt === 'enter' || dataKey === 'enter' || txt === '↵')) return btn;
    if (key === 'BACKSPACE' && (txt === '⌫' || txt === 'del' || txt === 'delete' || dataKey === 'backspace')) return btn;
  }
  return null;
}

async function typeWord(word, delayMs = 120) {
  for (const letter of word.toUpperCase()) {
    pressKey(letter);
    await sleep(delayMs);
  }
  await sleep(300);
  pressKey('ENTER');
}

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// ── Main solver loop ─────────────────────────────────────────────────────────
const FIRST_GUESS = 'crane'; // strong opener (common letters)

let solving = false;
let currentCandidates = [...WORDS];

async function solveStep() {
  const board = readBoard();
  const tried = getTriedWords(board);

  const candidates = wordle(tried);
  currentCandidates = candidates;

  console.log('[Wordle Cheat] Tried:', tried);
  console.log('[Wordle Cheat] Candidates:', candidates);

  if (candidates.length === 0) {
    console.warn('[Wordle Cheat] No candidates found - game may be using a word outside the list.');
    return null;
  }

  // Pick next guess
  let guess;
  if (tried.length === 0) {
    guess = FIRST_GUESS;
  } else {
    guess = candidates[0];
  }

  return guess;
}

// ── Exposed API (called from popup) ─────────────────────────────────────────
window.__wordleCheat = {
  async readState() {
    const board = readBoard();
    const tried = getTriedWords(board);
    const candidates = wordle(tried);
    return { board, tried, candidates };
  },

  async suggest() {
    return await solveStep();
  },

  async typeGuess(word) {
    await typeWord(word);
  },

  async autoSolve() {
    if (solving) return;
    solving = true;
    try {
      for (let attempt = 0; attempt < 6; attempt++) {
        const guess = await solveStep();
        if (!guess) break;

        console.log(`[Wordle Cheat] Attempt ${attempt + 1}: typing "${guess}"`);
        await typeWord(guess);

        // Wait for tiles to animate / update colors
        await sleep(2500);

        // Check if game is won
        const board = readBoard();
        const lastTried = getTriedWords(board);
        if (lastTried.length > 0) {
          const last = lastTried[lastTried.length - 1];
          if (last.result === 'GGGGG') {
            console.log('[Wordle Cheat] Solved! Word:', last.word);
            break;
          }
        }
      }
    } finally {
      solving = false;
    }
  },

  stopSolve() {
    solving = false;
  }
};

console.log('[Wordle Cheat] Content script loaded. Use popup or window.__wordleCheat API.');
