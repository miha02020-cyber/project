const $ = (id) => document.getElementById(id);
const STORAGE = { bookmarks: 'yalynka.bookmarks', history: 'yalynka.history', engine: 'yalynka.engine', wallpaper: 'yalynka.wallpaper', gaming: 'yalynka.gaming', reduced: 'yalynka.reducedMotion' };
const engines = {
  google: q => 'https://www.google.com/search?q=' + encodeURIComponent(q),
  duck: q => 'https://duckduckgo.com/?q=' + encodeURIComponent(q),
  bing: q => 'https://www.bing.com/search?q=' + encodeURIComponent(q),
  yandex: q => 'https://yandex.com/search/?text=' + encodeURIComponent(q),
  brave: q => 'https://search.brave.com/search?q=' + encodeURIComponent(q),
  yahoo: q => 'https://search.yahoo.com/search?p=' + encodeURIComponent(q)
};
const wallpapers = ['forest-dawn','emerald-night','mountain-glow','pixel-forest','aurora-pines','mossy-path','neon-canopy','moonlit-lake','deep-woods','green-grid'];
let tabs = [], activeId = null, nextId = 1;
const read = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } };
const write = (key, value) => localStorage.setItem(key, JSON.stringify(value));
function normalize(input) {
  const value = input.trim();
  if (!value) return 'about:blank';
  if (/^(https?:\/\/|file:\/\/|about:)/i.test(value)) return value;
  if (/^(localhost|[\w-]+\.[a-z]{2,})(:\d+)?(\/.*)?$/i.test(value) && !value.includes(' ')) return 'https://' + value;
  return engines[$('engine').value](value);
}
function current() { return tabs.find(t => t.id === activeId); }
function createTab(url = 'about:blank') {
  const id = nextId++;
  const el = document.createElement('webview');
  el.setAttribute('partition', 'persist:yalynka');
  el.setAttribute('allowpopups', '');
  el.className = 'tab-view';
  el.style.cssText = 'width:100%;height:100%;display:none';
  el.src = url;
  $('browserPage').appendChild(el);
  const tab = { id, title: 'Нова вкладка', url, el };
  tabs.push(tab); activeId = id; bindTab(tab); renderTabs(); showBrowser();
  if (url === 'about:blank') showHome();
  return tab;
}
function bindTab(tab) {
  tab.el.addEventListener('page-title-updated', e => { tab.title = e.title || 'Сторінка'; renderTabs(); });
  tab.el.addEventListener('did-navigate', e => { tab.url = e.url; if (current()?.id === tab.id) $('address').value = e.url; addHistory(e.url, tab.title); });
  tab.el.addEventListener('did-navigate-in-page', e => { tab.url = e.url; if (current()?.id === tab.id) $('address').value = e.url; });
  tab.el.addEventListener('did-start-loading', () => { if (current()?.id === tab.id) $('statusText').textContent = 'Завантаження…'; });
  tab.el.addEventListener('did-stop-loading', () => { if (current()?.id === tab.id) $('statusText').textContent = 'Готово'; });
  tab.el.addEventListener('did-fail-load', e => { if (!e.isMainFrame || e.errorCode === -3) return; $('webviewError').classList.remove('hidden'); });
  tab.el.addEventListener('did-start-navigation', () => $('webviewError').classList.add('hidden'));
  tab.el.addEventListener('new-window', e => createTab(e.url));
}
function renderTabs() {
  $('tabs').innerHTML = '';
  tabs.forEach(t => {
    const b = document.createElement('button'); b.className = 'tab' + (t.id === activeId ? ' active' : '');
    const title = document.createElement('span'); title.textContent = t.title;
    const close = document.createElement('b'); close.className = 'x'; close.textContent = '×';
    close.onclick = ev => { ev.stopPropagation(); closeTab(t.id); };
    b.append(title, close); b.onclick = () => activateTab(t.id); $('tabs').appendChild(b);
  });
}
function activateTab(id) {
  activeId = id; tabs.forEach(t => t.el.style.display = t.id === id ? 'flex' : 'none');
  const t = current(); $('address').value = t.url === 'about:blank' ? '' : t.url;
  renderTabs(); showBrowser();
  if (t.url === 'about:blank') showHome();
}
function closeTab(id) {
  const idx = tabs.findIndex(t => t.id === id); if (idx < 0) return;
  tabs[idx].el.remove(); tabs.splice(idx,1);
  if (!tabs.length) createTab('about:blank');
  else if (activeId === id) activateTab(tabs[Math.max(0,idx-1)].id);
  renderTabs();
}
function showHome() { $('homePage').classList.remove('hidden'); $('browserPage').classList.add('hidden'); $('utilityPage').classList.add('hidden'); }
function showBrowser() { $('homePage').classList.add('hidden'); $('browserPage').classList.remove('hidden'); $('utilityPage').classList.add('hidden'); tabs.forEach(t => t.el.style.display = t.id === activeId ? 'flex' : 'none'); }
function navigate(value) {
  const url = normalize(value); const t = current() || createTab();
  t.url = url; t.title = url; $('address').value = url; t.el.src = url; showBrowser(); renderTabs();
}
function addHistory(url, title) {
  if (!/^https?:/i.test(url)) return;
  const list = read(STORAGE.history, []); if (list[0]?.url === url) return;
  list.unshift({url, title: title || url, time: Date.now()}); write(STORAGE.history, list.slice(0,300));
}
function showUtility(type) {
  const config = {
    bookmarks: ['Закладки','Твої збережені сторінки', read(STORAGE.bookmarks, [])],
    history: ['Історія','Нещодавно відкриті сторінки', read(STORAGE.history, [])],
    downloads: ['Завантаження','Завантаження цієї сесії', []]
  }[type];
  $('utilityTitle').textContent = config[0]; $('utilitySub').textContent = config[1];
  $('utilityList').innerHTML = '';
  config[2].forEach((item, index) => {
    const row = document.createElement('div'); row.className = 'utility-item';
    const open = document.createElement('button'); open.className = 'open-item'; open.textContent = item.title || item.url; open.onclick = () => navigate(item.url);
    const del = document.createElement('button'); del.textContent = type === 'bookmarks' ? 'Видалити' : '×'; del.onclick = () => { const arr = read(type === 'bookmarks' ? STORAGE.bookmarks : STORAGE.history, []); arr.splice(index,1); write(type === 'bookmarks' ? STORAGE.bookmarks : STORAGE.history, arr); showUtility(type); };
    row.append(open, del); $('utilityList').appendChild(row);
  });
  if (!config[2].length) $('utilityList').innerHTML = '<p class="muted">Поки що тут порожньо.</p>';
  $('homePage').classList.add('hidden'); $('browserPage').classList.add('hidden'); $('utilityPage').classList.remove('hidden');
}
function setEngine(value) { $('engine').value = value; $('engineSettings').value = value; localStorage.setItem(STORAGE.engine, value); }
function setGaming(on) { document.body.classList.toggle('gaming', on); $('gamingSwitch').checked = on; $('gamingToggle').classList.toggle('active', on); $('gamingState').textContent = on ? 'УВІМКНЕНО' : 'ВИМКНЕНО'; localStorage.setItem(STORAGE.gaming, on ? '1' : '0'); }
function selectWallpaper(name) { document.documentElement.style.setProperty('--wallpaper', `url("../assets/wallpapers/${name}.svg")`); localStorage.setItem(STORAGE.wallpaper, name); document.querySelectorAll('.wallpaper').forEach(b => b.classList.toggle('selected', b.dataset.wallpaper === name)); }
function initWallpapers() {
  wallpapers.forEach(name => { const b = document.createElement('button'); b.className = 'wallpaper'; b.dataset.wallpaper = name; b.style.backgroundImage = `url("../assets/wallpapers/${name}.svg")`; b.title = name.replaceAll('-',' '); b.onclick = () => selectWallpaper(name); $('wallpapers').appendChild(b); });
  selectWallpaper(localStorage.getItem(STORAGE.wallpaper) || wallpapers[0]);
}
$('addressForm').addEventListener('submit', e => { e.preventDefault(); navigate($('address').value); });
$('heroSearch').addEventListener('submit', e => { e.preventDefault(); navigate($('heroInput').value); });
$('newTab').onclick = () => createTab('about:blank');
$('back').onclick = () => { try { if (current()?.el.canGoBack()) current().el.goBack(); } catch {} };
$('forward').onclick = () => { try { if (current()?.el.canGoForward()) current().el.goForward(); } catch {} };
$('reload').onclick = () => { try { current()?.el.reload(); } catch {} };
$('home').onclick = () => { if (!current()) createTab(); else { current().el.src = 'about:blank'; current().url = 'about:blank'; showHome(); renderTabs(); } };
$('bookmarkCurrent').onclick = () => { const t = current(); if (!t || !/^https?:/.test(t.url)) return; const list = read(STORAGE.bookmarks, []); if (!list.some(x => x.url === t.url)) list.unshift({url:t.url,title:t.title}); write(STORAGE.bookmarks,list); $('statusText').textContent = 'Закладку збережено'; };
$('engine').onchange = e => setEngine(e.target.value);
$('engineSettings').onchange = e => setEngine(e.target.value);
$('gamingSwitch').onchange = e => setGaming(e.target.checked);
$('gamingToggle').onclick = () => setGaming(!document.body.classList.contains('gaming'));
$('settingsBtn').onclick = () => $('settingsModal').classList.remove('hidden');
$('closeSettings').onclick = () => $('settingsModal').classList.add('hidden');
$('clearHistory').onclick = () => { write(STORAGE.history, []); $('statusText').textContent = 'Історію очищено'; };
document.querySelectorAll('.side[data-page]').forEach(b => b.onclick = () => b.dataset.page === 'home' ? showHome() : b.dataset.page === 'settings' ? $('settingsModal').classList.remove('hidden') : showUtility(b.dataset.page));
document.querySelectorAll('.quick-links button').forEach(b => b.onclick = () => navigate(b.dataset.url));
$('reducedMotion').checked = localStorage.getItem(STORAGE.reduced) !== '0';
$('reducedMotion').onchange = e => localStorage.setItem(STORAGE.reduced, e.target.checked ? '1' : '0');
function tick() { const d = new Date(); $('clock').textContent = d.toLocaleTimeString('uk-UA',{hour:'2-digit',minute:'2-digit'}); $('dateLine').textContent = d.toLocaleDateString('uk-UA',{weekday:'long',day:'numeric',month:'long'}); }
tick(); setInterval(tick,1000);
setEngine(localStorage.getItem(STORAGE.engine) || 'google');
setGaming(localStorage.getItem(STORAGE.gaming) === '1');
initWallpapers();
window.yalynka?.getVersion().then(v => $('versionText').textContent = 'v' + v).catch(()=>{});
createTab('about:blank');
