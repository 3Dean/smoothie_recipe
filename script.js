const ingredients = [
  { id: 'berries', name: 'Berries', qty: '1/2 cup', status: 'enough' },
  { id: 'almondMilk', name: 'Unsweetened Almond Milk', qty: '1 cup', status: 'enough' },
  { id: 'greens', name: 'Baby Spinach or Power Greens', qty: '1 cup', status: 'enough' },
  { id: 'yogurt', name: 'Yogurt', qty: '1/2 cup', status: 'enough' },
  { id: 'hempHearts', name: 'Hemp Hearts', qty: '3 tbsp', status: 'enough' },
  { id: 'flax', name: 'Flax Seed', qty: '2 tbsp', status: 'enough' },
  { id: 'acv', name: 'Apple Cider Vinegar', qty: '1 tbsp', status: 'enough' },
  { id: 'honey', name: 'Honey', qty: '1 tsp', status: 'enough' },
  { id: 'mct', name: 'MCT Oil', qty: '1 tsp', status: 'enough' },
  { id: 'moringa', name: 'Moringa Powder', qty: '1 tsp', status: 'enough' },
  { id: 'cocoa', name: 'Cocoa Powder', qty: '1/2 tsp', status: 'enough' },
  { id: 'cinnamon', name: 'Cinnamon', qty: '1/8 tsp', status: 'enough' },
  { id: 'turmeric', name: 'Turmeric', qty: '1/4 tsp', status: 'enough' },
  { id: 'ginger', name: 'Ginger', qty: '1/4 tsp', status: 'enough' }
];

const berryOptions = ['Blueberry', 'Strawberry', 'Raspberry', 'Blackberry', 'Mixed'];
const moods = {
  'Recovery': 'Keep cocoa, cinnamon, turmeric, and ginger. Blueberry or blackberry work especially well on recovery days.',
  'Bright': 'Strawberry or raspberry with ginger gives a fresher, lighter profile.',
  'Deep': 'Blackberry + cocoa feels richer and more dessert-like while staying nutrient-dense.',
  'Classic': 'Any mixed berry combo with the base spice stack stays balanced and familiar.'
};

const els = {
  ingredientList: document.getElementById('ingredientList'),
  berryChoice: document.getElementById('berryChoice'),
  flavorMood: document.getElementById('flavorMood'),
  flavorNotes: document.getElementById('flavorNotes'),
  lowList: document.getElementById('lowList'),
  reminderDate: document.getElementById('reminderDate'),
  reminderTime: document.getElementById('reminderTime')
};

function loadState() {
  const saved = JSON.parse(localStorage.getItem('smoothieRecipeState') || '{}');
  return {
    ingredients: ingredients.map(item => ({
      ...item,
      used: saved.ingredients?.find(x => x.id === item.id)?.used || false,
      status: saved.ingredients?.find(x => x.id === item.id)?.status || item.status
    })),
    berryChoice: saved.berryChoice || 'Mixed',
    flavorMood: saved.flavorMood || 'Classic'
  };
}

let state = loadState();

function saveState() {
  localStorage.setItem('smoothieRecipeState', JSON.stringify(state));
}

function renderIngredients() {
  els.ingredientList.innerHTML = '';
  state.ingredients.forEach(item => {
    const row = document.createElement('div');
    row.className = 'ingredient';
    row.innerHTML = `
      <label class="use"><input type="checkbox" ${item.used ? 'checked' : ''} data-id="${item.id}" data-kind="used"></label>
      <div>
        <div class="name">${item.name}</div>
        <div class="qty">${item.qty}</div>
      </div>
      <div class="status-wrap">
        <select data-id="${item.id}" data-kind="status">
          <option value="enough" ${item.status === 'enough' ? 'selected' : ''}>Enough</option>
          <option value="low" ${item.status === 'low' ? 'selected' : ''}>Low</option>
          <option value="out" ${item.status === 'out' ? 'selected' : ''}>Out</option>
        </select>
      </div>
      <div class="qty">${item.used ? 'Used today' : 'Not checked today'}</div>
    `;
    els.ingredientList.appendChild(row);
  });
}

function renderFlavorOptions() {
  els.berryChoice.innerHTML = berryOptions.map(opt => `<option ${state.berryChoice === opt ? 'selected' : ''}>${opt}</option>`).join('');
  els.flavorMood.innerHTML = Object.keys(moods).map(opt => `<option ${state.flavorMood === opt ? 'selected' : ''}>${opt}</option>`).join('');
  els.flavorNotes.textContent = `${state.berryChoice} + ${state.flavorMood}: ${moods[state.flavorMood]}`;
}

function renderLowList() {
  const lowItems = state.ingredients.filter(i => i.status === 'low' || i.status === 'out');
  if (!lowItems.length) {
    els.lowList.className = 'shopping-list empty';
    els.lowList.textContent = 'Nothing low right now.';
    return;
  }
  els.lowList.className = 'shopping-list';
  els.lowList.innerHTML = lowItems.map(item => `<span class="tag ${item.status}">${item.name} — ${item.status === 'out' ? 'Out' : 'Low'}</span>`).join('');
}

function syncAndRender() {
  renderIngredients();
  renderFlavorOptions();
  renderLowList();
}

function getLowListText() {
  const lowItems = state.ingredients.filter(i => i.status === 'low' || i.status === 'out');
  if (!lowItems.length) return 'Nothing is low right now.';
  return lowItems.map(i => `- ${i.name} (${i.status})`).join('\n');
}

function makeIcs() {
  const lowItems = state.ingredients.filter(i => i.status === 'low' || i.status === 'out');
  if (!lowItems.length) {
    alert('Nothing is marked low or out yet.');
    return null;
  }
  const date = els.reminderDate.value;
  const time = els.reminderTime.value || '09:00';
  if (!date) {
    alert('Pick a reminder date first.');
    return null;
  }
  const start = new Date(`${date}T${time}:00`);
  const end = new Date(start.getTime() + 30 * 60000);
  const fmt = d => {
    const pad = n => String(n).padStart(2, '0');
    return `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}T${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}${pad(d.getUTCSeconds())}Z`;
  };
  const summary = 'Smoothie ingredients to buy';
  const description = lowItems.map(i => `${i.name} (${i.status})`).join('\\n');
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Smoothie Tracker//EN',
    'BEGIN:VEVENT',
    `UID:${Date.now()}@smoothie-tracker`,
    `DTSTAMP:${fmt(new Date())}`,
    `DTSTART:${fmt(start)}`,
    `DTEND:${fmt(end)}`,
    `SUMMARY:${summary}`,
    `DESCRIPTION:${description}`,
    'END:VEVENT',
    'END:VCALENDAR'
  ].join('\r\n');
}

function downloadFile(filename, content, type) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

document.getElementById('saveBtn').addEventListener('click', () => {
  saveState();
  alert('Saved locally on this device.');
});

document.getElementById('resetBtn').addEventListener('click', () => {
  if (!confirm('Reset all checks and statuses?')) return;
  localStorage.removeItem('smoothieRecipeState');
  state = loadState();
  syncAndRender();
});

document.getElementById('checkAllBtn').addEventListener('click', () => {
  state.ingredients.forEach(i => i.used = true);
  syncAndRender();
});

document.getElementById('clearChecksBtn').addEventListener('click', () => {
  state.ingredients.forEach(i => i.used = false);
  syncAndRender();
});

els.ingredientList.addEventListener('change', e => {
  const id = e.target.dataset.id;
  const kind = e.target.dataset.kind;
  const item = state.ingredients.find(i => i.id === id);
  if (!item) return;
  if (kind === 'used') item.used = e.target.checked;
  if (kind === 'status') item.status = e.target.value;
  syncAndRender();
});

els.berryChoice.addEventListener('change', e => {
  state.berryChoice = e.target.value;
  renderFlavorOptions();
});

els.flavorMood.addEventListener('change', e => {
  state.flavorMood = e.target.value;
  renderFlavorOptions();
});

document.getElementById('copyListBtn').addEventListener('click', async () => {
  const text = `Smoothie shopping list\n\n${getLowListText()}`;
  try {
    await navigator.clipboard.writeText(text);
    alert('Shopping list copied.');
  } catch {
    alert('Copy failed on this browser.');
  }
});

document.getElementById('downloadIcsBtn').addEventListener('click', () => {
  const ics = makeIcs();
  if (!ics) return;
  downloadFile('smoothie-ingredients-reminder.ics', ics, 'text/calendar');
});

syncAndRender();
