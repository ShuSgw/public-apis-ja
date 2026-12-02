const SRC = 'data/apis.ja.json';
const $ = (id) => document.getElementById(id);
let apis = [];
let catJa = {};

function render() {
  const q = $('q').value.toLowerCase();
  const cat = $('category').value, auth = $('auth').value;
  const rows = apis.filter((a) =>
    (!q || (a.name + ' ' + a.desc + ' ' + (a.descJa || '')).toLowerCase().includes(q)) &&
    (!cat || a.cat === cat) &&
    (!auth || a.auth === auth) &&
    (!$('https').checked || a.https === 'Yes') &&
    (!$('cors').checked || a.cors === 'Yes'));
  const tbody = $('list');
  tbody.replaceChildren(...rows.map((a) => {
    const tr = document.createElement('tr');
    const link = document.createElement('a');
    link.href = a.url; link.textContent = a.name; link.target = '_blank'; link.rel = 'noopener';
    const first = document.createElement('td'); first.append(link);
    tr.append(first);
    for (const v of [a.descJa || a.desc, a.auth, a.https, a.cors, catJa[a.cat] || a.cat]) {
      const td = document.createElement('td'); td.textContent = v; tr.append(td);
    }
    return tr;
  }));
  $('count').textContent = `${rows.length} / ${apis.length} 件`;
}

async function init() {
  try {
    const res = await fetch(SRC);
    if (!res.ok) throw new Error(res.status);
    const data = await res.json();
    apis = data.apis;
    catJa = Object.fromEntries(data.categories.map((c) => [c.en, c.ja]));
    $('category').append(...data.categories.map((c) => new Option(c.ja || c.en, c.en)));
    $('status').remove();
    render();
  } catch (e) {
    $('status').textContent = '読み込みに失敗しました: ' + e.message;
  }
}

for (const id of ['q', 'category', 'auth', 'https', 'cors']) $(id).addEventListener('input', render);
init();
