const STORAGE_KEY = 'lu-dashboard-data';

const seedChats = [
  { title: 'Website refresh ideas', mode: 'Chat', time: '8 min ago', activity: '4 messages' },
  { title: 'Fix React hydration issue', mode: 'Code', time: 'Yesterday', activity: '12 messages' },
  { title: 'Cyberpunk city portrait', mode: 'Image', time: '2 days ago', activity: '3 generations' },
  { title: 'Product launch plan', mode: 'Chat', time: '3 days ago', activity: '8 messages' }
];

function loadData() {
  try { return { ...{ chats: seedChats, creations: 12, runtime: 0, theme: 'light' }, ...(JSON.parse(localStorage.getItem(STORAGE_KEY)) || {}) }; }
  catch { return { chats: seedChats, creations: 12, runtime: 0, theme: 'light' }; }
}

let data = loadData();

function saveData() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

function applyTheme() {
  document.body.classList.toggle('dark', data.theme === 'dark');
  document.getElementById('themeLabel').textContent = data.theme === 'dark' ? 'Light mode' : 'Dark mode';
  document.getElementById('themeIcon').textContent = data.theme === 'dark' ? '☀' : '◐';
}

function renderChatCount() {
  document.getElementById('chatCount').textContent = data.chats.length;
  document.getElementById('conversationStat').textContent = data.chats.length;
  document.getElementById('creationStat').textContent = data.creations;
  document.getElementById('runtimeStat').textContent = data.runtime ? `${data.runtime}h` : '0h';
}

function renderConversations(filter = '') {
  const list = document.getElementById('conversationList');
  const needle = filter.trim().toLowerCase();
  const chats = data.chats.filter((chat) => chat.title.toLowerCase().includes(needle));

  if (!chats.length) {
    list.innerHTML = '<div class="empty-row">No conversations found.</div>';
    return;
  }

  list.innerHTML = chats.slice(0, 4).map((chat, index) => `
    <div class="conversation-row" data-chat="${index}">
      <span class="conversation-icon">${chat.mode === 'Code' ? '&lt;/&gt;' : chat.mode === 'Image' ? '✦' : '◫'}</span>
      <span class="conversation-info"><b>${escapeHtml(chat.title)}</b><span>${escapeHtml(chat.activity)}</span></span>
      <time>${escapeHtml(chat.time)}</time>
    </div>
  `).join('');
}

function escapeHtml(value) {
  return String(value).replace(/[&<>'"]/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[char]));
}

function renderChart(days = 7) {
  const chart = document.getElementById('usageChart');
  const values = days === 7
    ? [24, 48, 35, 68, 52, 82, 64]
    : [18,32,28,46,38,55,42,72,58,63,48,76,66,84,60,48,71,65,88,74,68,82,57,71,79,62,91,84,68,76];
  const labels = days === 7 ? ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'] : values.map((_, i) => i % 5 === 0 ? `${i + 1}` : '');
  chart.innerHTML = values.map((value, i) => `
    <div class="chart-bar" title="${value}% activity">
      <i style="height:${value}%"></i>
      ${labels[i] ? `<span>${labels[i]}</span>` : ''}
    </div>
  `).join('');
}

function showToast(message) {
  const toast = document.getElementById('toast');
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove('show'), 2600);
}

function addChat(title, mode = 'Chat') {
  data.chats.unshift({ title, mode, time: 'Just now', activity: 'New conversation' });
  saveData();
  renderChatCount();
  renderConversations(document.getElementById('searchInput').value);
}

function setView(view) {
  document.querySelectorAll('.nav-item[data-view]').forEach((item) => item.classList.toggle('active', item.dataset.view === view));
  const overview = document.getElementById('overviewView');
  const alternate = document.getElementById('otherView');
  const title = document.getElementById('pageTitle');

  if (view === 'overview') {
    overview.hidden = false;
    alternate.hidden = true;
    title.textContent = 'Dashboard';
  } else {
    overview.hidden = true;
    alternate.hidden = false;
    const names = { chats: 'Conversations', create: 'Creations', models: 'Models' };
    const descriptions = {
      chats: 'All of your recent conversations, grouped and stored on this device.',
      create: 'Images, video and other AI creations appear here.',
      models: 'Manage local and hosted models for chat, image and video.'
    };
    const icons = { chats: '◫', create: '✦', models: '▦' };
    title.textContent = names[view];
    document.getElementById('blankIcon').textContent = icons[view];
    document.getElementById('blankTitle').textContent = names[view];
    document.getElementById('blankDescription').textContent = descriptions[view];
  }

  closeSidebar();
}

function openSidebar() {
  document.getElementById('sidebar').classList.add('open');
  document.getElementById('sidebarBackdrop').classList.add('show');
}

function closeSidebar() {
  document.getElementById('sidebar').classList.remove('open');
  document.getElementById('sidebarBackdrop').classList.remove('show');
}

applyTheme();
renderChatCount();
renderConversations();
renderChart();

document.getElementById('todayLabel').textContent = new Intl.DateTimeFormat('en', { weekday: 'long', month: 'short', day: 'numeric' }).format(new Date()).toUpperCase();

document.querySelectorAll('.nav-item[data-view]').forEach((item) => item.addEventListener('click', () => setView(item.dataset.view)));
document.querySelectorAll('[data-view-jump]').forEach((item) => item.addEventListener('click', () => setView(item.dataset.viewJump)));
document.querySelectorAll('[data-action]').forEach((item) => item.addEventListener('click', () => {
  const action = item.dataset.action;
  addChat(action === 'Code' ? 'New coding task' : action === 'Image' ? 'New image creation' : 'New conversation', action);
  showToast(`${action} workspace created`);
}));

document.getElementById('themeButton').addEventListener('click', () => {
  data.theme = data.theme === 'dark' ? 'light' : 'dark';
  saveData();
  applyTheme();
});

document.getElementById('activityRange').addEventListener('change', (event) => renderChart(Number(event.target.value)));
document.getElementById('searchInput').addEventListener('input', (event) => renderConversations(event.target.value));
document.getElementById('menuButton').addEventListener('click', openSidebar);
document.getElementById('sidebarBackdrop').addEventListener('click', closeSidebar);

document.getElementById('newChatButton').addEventListener('click', () => {
  addChat('New conversation');
  showToast('New conversation created');
});
document.getElementById('heroChatButton').addEventListener('click', () => {
  addChat('New conversation');
  showToast('Your new conversation is ready');
});
document.getElementById('blankAction').addEventListener('click', () => {
  addChat('New conversation');
  showToast('New item created');
});
document.getElementById('connectButton').addEventListener('click', () => showToast('LU Cloud sign-in is available in the app'));
document.getElementById('accountButton').addEventListener('click', () => showToast('Local account — no sign-in required'));
