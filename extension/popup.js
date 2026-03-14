// popup.js – communicates with the content script via chrome.scripting.executeScript

async function getTab() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  return tab;
}

async function callContent(fnStr) {
  const tab = await getTab();
  const results = await chrome.scripting.executeScript({
    target: { tabId: tab.id },
    func: new Function(`return (${fnStr})()`),
  });
  return results[0]?.result;
}

// ── Render ────────────────────────────────────────────────────────────────────
function renderTriedRows(tried) {
  const container = document.getElementById('tried-rows');
  container.innerHTML = '';

  if (!tried || tried.length === 0) {
    container.innerHTML = '<span style="color:#818384;font-size:12px">No guesses yet</span>';
    return;
  }

  for (const { word, result } of tried) {
    const row = document.createElement('div');
    row.className = 'tried-row';
    for (let i = 0; i < 5; i++) {
      const tile = document.createElement('div');
      tile.className = `tile ${result[i] || ''}`;
      tile.textContent = word[i] || '';
      row.appendChild(tile);
    }
    container.appendChild(row);
  }
}

function renderCandidates(candidates, bestGuess) {
  const list = document.getElementById('candidates-list');
  const count = document.getElementById('count');
  list.innerHTML = '';

  if (!candidates || candidates.length === 0) {
    count.textContent = '0';
    list.innerHTML = '<span style="color:#e63946;font-size:12px">No matches – word may not be in list</span>';
    return;
  }

  count.textContent = candidates.length;
  const shown = candidates.slice(0, 24); // cap display

  for (const word of shown) {
    const btn = document.createElement('button');
    btn.className = 'candidate' + (word === bestGuess ? ' best' : '');
    btn.textContent = word;
    btn.title = word === bestGuess ? 'Best next guess' : 'Click to type this word';
    btn.addEventListener('click', () => typeWord(word));
    list.appendChild(btn);
  }

  if (candidates.length > 24) {
    const more = document.createElement('span');
    more.style.cssText = 'color:#818384;font-size:11px;align-self:center';
    more.textContent = `+${candidates.length - 24} more`;
    list.appendChild(more);
  }
}

function setStatus(msg, type = '') {
  const el = document.getElementById('status');
  el.textContent = msg;
  el.className = type;
  console.log('[Popup] ', msg, type);
}

// ── State ─────────────────────────────────────────────────────────────────────
let currentBest = null;

async function refresh() {
  setStatus('Reading board…', 'info');
  try {
    const tab = await getTab();

    // Inject content script if not loaded (e.g., extension just installed)
    await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      files: ['content.js']
    }).catch(() => {}); // ignore if already injected

    const results = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: () => window.__wordleCheat ? window.__wordleCheat.readState() : null
    });

    const state = results[0]?.result;
    if (!state) {
      setStatus('Could not read board. Make sure you are on the Wordle page.', 'err');
      return;
    }

    const { tried, candidates } = state;

    // Determine best guess
    currentBest = candidates.length > 0
      ? (tried.length === 0 ? 'crane' : candidates[0])
      : null;

    renderTriedRows(tried);
    renderCandidates(candidates, currentBest);

    const btnType = document.getElementById('btn-type');
    btnType.disabled = !currentBest;
    if (currentBest) btnType.title = `Type "${currentBest}"`;

    if (candidates.length === 0) {
      setStatus('No candidates left.', 'err');
    } else if (tried.length > 0 && tried[tried.length - 1].result === 'GGGGG') {
      setStatus('Solved!', 'ok');
    } else {
      setStatus(`${candidates.length} candidate(s). Best: ${currentBest || '—'}`, 'ok');
    }
  } catch (err) {
    setStatus('Error: ' + err.message, 'err');
    console.error(err);
  }
}

async function typeWord(word) {
  if (!word) return;
  setStatus(`Typing "${word}"…`, 'info');
  try {
    const tab = await getTab();
    await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: (w) => window.__wordleCheat?.typeGuess(w),
      args: [word]
    });
    setTimeout(refresh, 2800); // re-read after animation
    setStatus(`Typed "${word}" - waiting for result…`, 'info');
  } catch (err) {
    setStatus('Error typing word: ' + err.message, 'err');
  }
}

async function autoSolve() {
  setStatus('Auto-solving…', 'info');
  document.getElementById('btn-autosolve').style.display = 'none';
  document.getElementById('btn-stop').style.display = 'flex';

  try {
    const tab = await getTab();
    await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: () => window.__wordleCheat?.autoSolve()
    });

    // Poll for completion
    let polls = 0;
    const poll = setInterval(async () => {
      polls++;
      await refresh();
      const statusEl = document.getElementById('status');
      if (statusEl.textContent.includes('Solved') || polls > 20) {
        clearInterval(poll);
        document.getElementById('btn-autosolve').style.display = 'flex';
        document.getElementById('btn-stop').style.display = 'none';
      }
    }, 3000);
  } catch (err) {
    setStatus('Error: ' + err.message, 'err');
    document.getElementById('btn-autosolve').style.display = 'flex';
    document.getElementById('btn-stop').style.display = 'none';
  }
}

async function stopSolve() {
  const tab = await getTab();
  await chrome.scripting.executeScript({
    target: { tabId: tab.id },
    func: () => window.__wordleCheat?.stopSolve()
  }).catch(() => {});
  document.getElementById('btn-autosolve').style.display = 'flex';
  document.getElementById('btn-stop').style.display = 'none';
  setStatus('Stopped.', '');
}

// ── Boot ──────────────────────────────────────────────────────────────────────
document.getElementById('btn-refresh').addEventListener('click', refresh);
document.getElementById('btn-type').addEventListener('click', () => typeWord(currentBest));
// document.getElementById('btn-autosolve').addEventListener('click', autoSolve);
// document.getElementById('btn-stop').addEventListener('click', stopSolve);

// Auto-refresh when popup opens
refresh();
