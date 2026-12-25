/* ============================================================
   app.js — コアロジック
   仙台長町倫理法人会 拡大リスト管理アプリ
   ============================================================ */

// ── SVG Icons ───────────────────────────────────
const ICONS = {
  chevron:  '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M9 5l7 7-7 7"/></svg>',
  back:     '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M15 19l-7-7 7-7"/></svg>',
  edit:     '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>',
  plus:     '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 5v14m-7-7h14"/></svg>',
  search:   '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/></svg>',
  check:    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M20 6L9 17l-5-5"/></svg>',
  camera:   '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M23 19a2 2 0 01-2 2H3a2 2 0 01-2-2V8a2 2 0 012-2h4l2-3h6l2 3h4a2 2 0 012 2z"/><circle cx="12" cy="13" r="4"/></svg>',
  image:    '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/></svg>',
  form:     '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><path d="M14 2v6h6"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>',
  users:    '<svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.87"/><path d="M16 3.13a4 4 0 010 7.75"/></svg>',
  calendar: '<svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>',
  clipboard:'<svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"><path d="M16 4h2a2 2 0 012 2v14a2 2 0 01-2 2H6a2 2 0 01-2-2V6a2 2 0 012-2h2"/><rect x="8" y="2" width="8" height="4" rx="1" ry="1"/></svg>',
  download: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><path d="M7 10l5 5 5-5"/><path d="M12 15V3"/></svg>',
  upload:   '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><path d="M17 8l-5-5-5 5"/><path d="M12 3v12"/></svg>',
  trash:    '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 6h18"/><path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2"/></svg>',
  alert:    '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>',
  phone:    '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6A19.79 19.79 0 012.12 4.18 2 2 0 014.11 2h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 16.92z"/></svg>',
  mail:     '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><path d="M22 6l-10 7L2 6"/></svg>',
  userX:    '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M16 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="8.5" cy="7" r="4"/><line x1="18" y1="8" x2="23" y2="13"/><line x1="23" y1="8" x2="18" y2="13"/></svg>',
};

// ── Rank definitions (ビジネス向け言語化) ───────
const RANK_DETAIL = {
  A: { short: '入会直前', full: '入会の意思を表明済み。申込書の準備や手続き段階。あと一押しで確定。', action: '入会手続きを進める' },
  B: { short: '前向き検討中', full: '複数回イベントに参加し、入会を前向きに検討中。具体的な質問や関心を示している。', action: '個別面談・フォロー強化' },
  C: { short: '関心あり', full: '1〜2回参加。興味は持っているが、まだ入会意思は明確でない。情報収集段階。', action: '次回イベントへ再招待' },
  D: { short: '初回接点', full: '初参加または紹介されたばかり。反応はまだ見えない段階。', action: 'まず関係構築から' },
};

// ── State ───────────────────────────────────────
const AppState = {
  currentTab: 'home',
  currentScreen: null,
  screenParams: {},
  memberFilter: { search: '', status: null, rank: null },
};

// ── DOM refs ────────────────────────────────────
const $ = id => document.getElementById(id);
const appMain     = $('appMain');
const headerTitle = $('headerTitle');
const headerLeft  = $('headerLeft');
const headerRight = $('headerRight');
const bottomNav   = $('bottomNav');

// ── Router ──────────────────────────────────────
function navigate(tab, screen, params) {
  if (screen) {
    AppState.currentScreen = screen;
    AppState.screenParams = params || {};
  } else {
    AppState.currentTab = tab;
    AppState.currentScreen = null;
    AppState.screenParams = {};
  }
  render();
}

function goBack() {
  AppState.currentScreen = null;
  AppState.screenParams = {};
  render();
}

function render() {
  if (AppState.currentScreen) { renderSubScreen(); return; }
  bottomNav.classList.remove('hidden');
  updateNavActive();
  switch (AppState.currentTab) {
    case 'home':     renderHome(); break;
    case 'members':  renderMembers(); break;
    case 'add':      renderAdd(); break;
    case 'events':   renderEvents(); break;
    case 'settings': renderSettings(); break;
  }
}

function renderSubScreen() {
  switch (AppState.currentScreen) {
    case 'personDetail':  renderPersonDetail(); break;
    case 'personForm':    renderPersonForm(); break;
    case 'ocrCapture':    renderOCRCapture(); break;
    case 'eventForm':     renderEventForm(); break;
    case 'eventDetail':   renderEventDetail(); break;
    case 'attendance':    renderAttendance(); break;
    case 'inactiveMembers': renderInactiveMembers(); break;
  }
}

function updateNavActive() {
  bottomNav.querySelectorAll('.nav-item').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.tab === AppState.currentTab);
  });
}

// ── UI Helpers ──────────────────────────────────
function setHeader(title, showBack, rightHtml) {
  headerTitle.textContent = title;
  headerLeft.innerHTML = showBack
    ? `<button class="back-btn" onclick="goBack()">${ICONS.back} 戻る</button>` : '';
  headerRight.innerHTML = rightHtml || '';
}

function showToast(msg) {
  const c = $('toastContainer');
  const t = document.createElement('div');
  t.className = 'toast'; t.textContent = msg;
  c.appendChild(t); setTimeout(() => t.remove(), 2600);
}

function showDialog(title, message, actions) {
  $('dialogTitle').textContent = title;
  $('dialogMessage').textContent = message;
  $('dialogActions').innerHTML = actions.map(a =>
    `<button class="btn ${a.class || 'btn-secondary'} btn-sm" onclick="closeDialog(); ${a.onclick || ''}">${a.label}</button>`
  ).join('');
  $('dialogOverlay').classList.add('active');
}
function closeDialog() { $('dialogOverlay').classList.remove('active'); }

function showBottomSheet(html) {
  $('bottomsheetContent').innerHTML = html;
  $('bottomsheetOverlay').classList.add('active');
  $('bottomsheet').classList.add('active');
}
function closeBottomSheet() {
  $('bottomsheetOverlay').classList.remove('active');
  $('bottomsheet').classList.remove('active');
}

function escapeHtml(str) {
  if (!str) return '';
  return str.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

// 最終参加からの日数
function daysSinceLastAttendance(personId) {
  const atts = store.getAttendancesByPerson(personId);
  if (atts.length === 0) return Infinity;
  const dates = atts.map(a => {
    const ev = store.getEvent(a.eventId);
    return ev ? new Date(ev.date).getTime() : 0;
  }).filter(d => d > 0);
  if (dates.length === 0) return Infinity;
  const last = Math.max(...dates);
  return Math.floor((Date.now() - last) / 86400000);
}

// 未参加会員（30〜90日）
function getInactiveMembers() {
  return store.getMembers().filter(m => {
    const days = daysSinceLastAttendance(m.id);
    return days >= 30 && days <= 90;
  }).sort((a, b) => daysSinceLastAttendance(b.id) - daysSinceLastAttendance(a.id));
}

// ════════════════════════════════════════════════
//  HOME
// ════════════════════════════════════════════════
function renderHome() {
  setHeader('拡大リスト', false);
  const stats = store.getStats();
  const activities = store.getRecentActivities(8);
  const inactive = getInactiveMembers();

  const weekdays = ['日','月','火','水','木','金','土'];
  const now = new Date();
  const dateStr = `${now.getFullYear()}年${now.getMonth()+1}月${now.getDate()}日（${weekdays[now.getDay()]}）`;

  appMain.innerHTML = `
    <div class="screen">
      <div class="dash-header">
        <div class="dash-org">仙台長町倫理法人会</div>
        <div class="dash-title">拡大リスト</div>
        <div class="dash-date">${dateStr}</div>
      </div>

      <div class="section-label">ゲスト見込みランク</div>
      <div class="rank-grid">
        ${['A','B','C','D'].map(r => `
          <div class="rank-card rank-card-${r}" onclick="navigate('members'); setTimeout(()=>filterByRank('${r}'),50)">
            <div class="rank-card-letter" style="color:${RANKS[r].color}">${r}</div>
            <div class="rank-card-count" style="color:${RANKS[r].color}">${stats['rank'+r]}</div>
            <div class="rank-card-label">${RANK_DETAIL[r].short}</div>
          </div>
        `).join('')}
      </div>

      ${inactive.length > 0 ? `
        <div class="alert-card" onclick="navigate(null,'inactiveMembers')">
          <div class="alert-icon">${ICONS.alert}</div>
          <div class="alert-text">最近参加のない会員がいます</div>
          <div class="alert-count">${inactive.length}</div>
        </div>
      ` : ''}

      <div class="summary-row">
        <div class="summary-card">
          <div class="summary-card-value">${stats.guests}</div>
          <div class="summary-card-label">ゲスト</div>
        </div>
        <div class="summary-card">
          <div class="summary-card-value">${stats.members}</div>
          <div class="summary-card-label">会員</div>
        </div>
        <div class="summary-card">
          <div class="summary-card-value">${stats.monthEvents}</div>
          <div class="summary-card-label">今月のイベント</div>
        </div>
      </div>

      ${activities.length > 0 ? `
        <div class="section-label">最近のアクティビティ</div>
        <div class="timeline">
          ${activities.map(a => `
            <div class="timeline-item" onclick="${a.personId ? `navigate(null,'personDetail',{id:'${a.personId}'})` : ''}">
              <div class="timeline-dot" style="background:${a.type==='person_added'?'#8B5CF6':a.type==='attendance'?'#3B82F6':'#10B981'}"></div>
              <div class="timeline-text">${escapeHtml(a.text)}</div>
              <div class="timeline-time">${timeAgo(a.date)}</div>
            </div>
          `).join('')}
        </div>
      ` : `
        <div class="empty-state">
          <div class="empty-state-icon">${ICONS.clipboard}</div>
          <div class="empty-state-title">まだ活動データがありません</div>
          <div class="empty-state-desc">「追加」からゲストを登録して<br>拡大活動を始めましょう</div>
          <button class="btn btn-primary" onclick="navigate('add')" style="width:auto">ゲストを追加</button>
        </div>
      `}
    </div>
  `;
}

// ════════════════════════════════════════════════
//  未参加会員一覧
// ════════════════════════════════════════════════
function renderInactiveMembers() {
  setHeader('要フォロー会員', true);
  bottomNav.classList.add('hidden');
  const inactive = getInactiveMembers();

  appMain.innerHTML = `
    <div class="screen">
      <p style="font-size:13px; color:var(--c-text-2); margin-bottom:16px; line-height:1.6;">
        過去30〜90日間イベント参加がない会員です。<br>長期不参加（90日超）の方は表示していません。
      </p>
      <div class="member-list">
        ${inactive.map(p => {
          const days = daysSinceLastAttendance(p.id);
          return `
            <div class="card card-interactive member-card" onclick="navigate(null,'personDetail',{id:'${p.id}'})">
              <div class="member-avatar">${escapeHtml((p.name||'?')[0])}</div>
              <div class="member-info">
                <div class="member-name">${escapeHtml(p.name)}</div>
                ${p.company ? `<div class="member-company">${escapeHtml(p.company)}</div>` : ''}
                <div class="member-meta"><span style="color:#D97706; font-weight:600;">${days}日前</span> が最終参加</div>
              </div>
              <div class="member-right">${ICONS.chevron}</div>
            </div>
          `;
        }).join('')}
      </div>
    </div>
  `;
}

// ════════════════════════════════════════════════
//  MEMBERS
// ════════════════════════════════════════════════
function renderMembers() {
  setHeader('メンバー', false);
  const filter = AppState.memberFilter;
  let persons = store.searchPersons(filter.search);

  if (filter.status) persons = persons.filter(p => p.status === filter.status);
  if (filter.rank)   persons = persons.filter(p => p.rank === filter.rank);

  // Sort: ステータス → ゲストはランク順、会員は五十音順（ふりがな）
  const statusOrder = { guest: 0, member: 1 };
  const rankOrder = { A: 0, B: 1, C: 2, D: 3 };
  const kanaSort = (a, b) => (a.nameKana || a.name || '').localeCompare(b.nameKana || b.name || '', 'ja');
  persons.sort((a, b) => {
    const so = (statusOrder[a.status]||0) - (statusOrder[b.status]||0);
    if (so !== 0) return so;
    if (a.status === 'guest' && b.status === 'guest') {
      const ro = (rankOrder[a.rank]||9) - (rankOrder[b.rank]||9);
      if (ro !== 0) return ro;
    }
    return kanaSort(a, b);
  });

  // Group guests by rank
  const isGuestView = !filter.status || filter.status === 'guest';
  const isMemberView = filter.status === 'member';
  const showRankGroups = isGuestView && !filter.rank && !isMemberView;

  appMain.innerHTML = `
    <div class="screen">
      <div class="search-bar">
        ${ICONS.search}
        <input type="text" placeholder="名前・会社名で検索" value="${escapeHtml(filter.search)}" oninput="onMemberSearch(this.value)">
      </div>
      <div class="filter-chips">
        <button class="filter-chip ${!filter.status && !filter.rank ? 'active' : ''}" onclick="clearMemberFilter()">すべて</button>
        <button class="filter-chip ${filter.status==='guest' ? 'active' : ''}" onclick="filterByStatus('guest')">ゲスト</button>
        <button class="filter-chip ${filter.status==='member' ? 'active' : ''}" onclick="filterByStatus('member')">会員</button>
        ${['A','B','C','D'].map(r => `
          <button class="filter-chip ${filter.rank===r ? 'active' : ''}" onclick="filterByRank('${r}')"
            style="${filter.rank===r ? `background:${RANKS[r].color};border-color:${RANKS[r].color}` : ''}">${r}</button>
        `).join('')}
      </div>

      ${persons.length > 0 ? `
        <div class="member-list">
          ${showRankGroups ? renderGroupedList(persons) : persons.map(p => renderMemberCard(p)).join('')}
        </div>
      ` : `
        <div class="empty-state">
          <div class="empty-state-icon">${ICONS.users}</div>
          <div class="empty-state-title">${filter.search||filter.status||filter.rank ? '該当なし' : 'メンバーなし'}</div>
          <div class="empty-state-desc">${filter.search||filter.status||filter.rank ? 'フィルタ条件を変更してください' : '「追加」から登録しましょう'}</div>
        </div>
      `}
    </div>
  `;
}

function renderGroupedList(persons) {
  let html = '';
  const guests = persons.filter(p => p.status === 'guest');
  const members = persons.filter(p => p.status === 'member');

  if (guests.length > 0) {
    // Group by rank, each group sorted by kana
    ['A','B','C','D'].forEach(r => {
      const group = guests.filter(p => p.rank === r)
        .sort((a, b) => (a.nameKana||a.name||'').localeCompare(b.nameKana||b.name||'', 'ja'));
      if (group.length === 0) return;
      html += `
        <div class="rank-section-header">
          <div class="rank-section-label" style="background:${RANKS[r].bg}; color:${RANKS[r].color}; border:1px solid ${RANKS[r].border}">
            ${r} — ${RANK_DETAIL[r].short}
          </div>
          <div class="rank-section-line"></div>
          <span style="font-size:12px; color:var(--c-text-3); font-weight:600;">${group.length}</span>
        </div>
      `;
      html += group.map(p => renderMemberCard(p)).join('');
    });
  }

  if (members.length > 0) {
    const sortedMembers = members.sort((a, b) => (a.nameKana||a.name||'').localeCompare(b.nameKana||b.name||'', 'ja'));
    html += `
      <div class="rank-section-header">
        <div class="rank-section-label" style="background:var(--c-member-bg); color:var(--c-member); border:1px solid #A7F3D0">会員</div>
        <div class="rank-section-line"></div>
        <span style="font-size:12px; color:var(--c-text-3); font-weight:600;">${sortedMembers.length}</span>
      </div>
    `;
    html += sortedMembers.map(p => renderMemberCard(p)).join('');
  }

  return html;
}

function renderMemberCard(p) {
  const count = store.getAttendanceCount(p.id);
  const initial = (p.name || '?')[0];
  const rankBadge = p.status === 'guest' && p.rank
    ? `<span class="rank-badge rank-badge-${p.rank} rank-badge-sm">${p.rank}</span>` : '';
  const statusBadge = `<span class="status-badge status-badge-${p.status}">${STATUSES[p.status].label}</span>`;

  return `
    <div class="card card-interactive member-card" onclick="navigate(null,'personDetail',{id:'${p.id}'})">
      <div class="member-avatar">${escapeHtml(initial)}</div>
      <div class="member-info">
        <div class="member-name">${escapeHtml(p.name||'名前なし')} ${rankBadge}</div>
        ${p.company ? `<div class="member-company">${escapeHtml(p.company)}</div>` : ''}
        <div class="member-meta">${statusBadge} ${count > 0 ? `<span>参加${count}回</span>` : ''}</div>
      </div>
      <div class="member-right chevron-icon">${ICONS.chevron}</div>
    </div>
  `;
}

function onMemberSearch(v) { AppState.memberFilter.search = v; renderMembers(); }
function filterByStatus(s) { AppState.memberFilter.status = AppState.memberFilter.status===s ? null : s; AppState.memberFilter.rank = null; renderMembers(); }
function filterByRank(r)   { AppState.memberFilter.rank = AppState.memberFilter.rank===r ? null : r; AppState.memberFilter.status = null; renderMembers(); }
function clearMemberFilter() { AppState.memberFilter = { search:'', status:null, rank:null }; renderMembers(); }

// ════════════════════════════════════════════════
//  ADD
// ════════════════════════════════════════════════
function renderAdd() {
  // 直接手入力フォームへ
  navigate(null, 'personForm', {});
}

// ════════════════════════════════════════════════
//  OCR
// ════════════════════════════════════════════════
function renderOCRCapture() {
  setHeader('名刺読み取り', true);
  bottomNav.classList.add('hidden');
  const source = AppState.screenParams.source;
  const captureAttr = source === 'camera' ? 'capture="environment"' : '';

  appMain.innerHTML = `
    <div class="screen">
      <div style="text-align:center; margin-bottom:16px;">
        <p style="font-size:14px; color:var(--c-text-2); margin-bottom:16px;">
          ${source==='camera' ? '名刺を撮影してください' : '名刺の画像を選択してください'}
        </p>
        <label class="btn btn-primary" style="cursor:pointer; width:auto; display:inline-flex;">
          ${source==='camera' ? '撮影する' : '画像を選択'}
          <input type="file" accept="image/*,.heic,.heif" ${captureAttr} class="file-input-hidden" onchange="handleOCRImage(this)">
        </label>
      </div>
      <div id="ocrPreviewArea"></div>
      <div id="ocrResultArea"></div>
    </div>
  `;
}

async function handleOCRImage(input) {
  if (!input.files || !input.files[0]) return;
  const file = input.files[0];
  const dataURL = await OCR.fileToDataURL(file);
  $('ocrPreviewArea').innerHTML = `<img src="${dataURL}" class="ocr-preview" id="ocrPreviewImg">`;
  $('ocrResultArea').innerHTML = `
    <div class="ocr-progress">
      <div class="ocr-progress-text" id="ocrProgressText">OCRエンジンを読み込み中...</div>
      <div class="ocr-progress-bar"><div class="ocr-progress-fill" id="ocrProgressFill"></div></div>
    </div>
  `;
  try {
    const img = await OCR.fileToImage(file);
    $('ocrProgressText').textContent = 'テキストを認識中...';
    const text = await OCR.recognize(img, progress => {
      $('ocrProgressFill').style.width = progress + '%';
      $('ocrProgressText').textContent = `認識中... ${progress}%`;
    });
    const parsed = OCR.parseBusinessCard(text);
    parsed._businessCardDataURL = dataURL;
    // 生テキストをコンソールに出力（デバッグ用）
    console.log('OCR raw text:', parsed._rawText);
    navigate(null, 'personForm', { prefill: parsed, ocrRaw: parsed._rawText });
    showToast('名刺を読み取りました（内容を確認してください）');
  } catch (err) {
    console.error('OCR error:', err);
    $('ocrResultArea').innerHTML = `
      <div style="text-align:center; padding:20px;">
        <p style="color:var(--c-danger); font-weight:600;">読み取りに失敗しました</p>
        <p style="font-size:13px; color:var(--c-text-2); margin-top:8px;">画像を変えて再度お試しください</p>
        <button class="btn btn-secondary" style="margin-top:16px; width:auto" onclick="navigate(null,'personForm',{})">手入力で登録</button>
      </div>
    `;
  }
}

// ════════════════════════════════════════════════
//  PERSON FORM
// ════════════════════════════════════════════════
function renderPersonForm() {
  const params = AppState.screenParams;
  const isEdit = !!params.id;
  const person = isEdit ? store.getPerson(params.id) : null;
  const prefill = params.prefill || {};

  const name      = person?.name     || prefill.name     || '';
  const nameKana  = person?.nameKana || prefill.nameKana || '';
  const company   = person?.company  || prefill.company  || '';
  const position  = person?.position || prefill.position || '';
  const phone     = person?.phone    || prefill.phone    || '';
  const mobile    = person?.mobile   || prefill.mobile   || '';
  const email     = person?.email    || prefill.email    || '';
  const notes     = person?.notes    || '';
  const rank      = person?.rank     || 'D';
  const status    = person?.status   || 'guest';
  const referredById = person?.referredById || '';

  setHeader(isEdit ? '編集' : '新規登録', true);
  bottomNav.classList.add('hidden');

  const allPersons = store.getPersons().filter(p => !isEdit || p.id !== params.id);

  appMain.innerHTML = `
    <div class="screen">
      <form id="personForm" onsubmit="handlePersonFormSubmit(event)">
        <input type="hidden" name="id" value="${isEdit ? params.id : ''}">
        <input type="hidden" name="businessCardImage" value="${person?.businessCardImage || prefill._businessCardDataURL || ''}">

        <div class="form-group">
          <label class="form-label">氏名 <span class="text-danger">*</span></label>
          <input type="text" name="name" class="form-input" value="${escapeHtml(name)}" placeholder="佐藤 太郎" required>
        </div>
        <div class="form-group">
          <label class="form-label">ふりがな</label>
          <input type="text" name="nameKana" class="form-input" value="${escapeHtml(nameKana)}" placeholder="さとう たろう">
        </div>
        <div class="form-row">
          <div class="form-group">
            <label class="form-label">会社名</label>
            <input type="text" name="company" class="form-input" value="${escapeHtml(company)}" placeholder="株式会社○○">
          </div>
          <div class="form-group">
            <label class="form-label">役職</label>
            <input type="text" name="position" class="form-input" value="${escapeHtml(position)}" placeholder="代表取締役">
          </div>
        </div>
        <div class="form-row">
          <div class="form-group">
            <label class="form-label">電話（固定）</label>
            <input type="tel" name="phone" class="form-input" value="${escapeHtml(phone)}" placeholder="022-123-4567">
          </div>
          <div class="form-group">
            <label class="form-label">携帯</label>
            <input type="tel" name="mobile" class="form-input" value="${escapeHtml(mobile)}" placeholder="090-1234-5678">
          </div>
        </div>
        <div class="form-group">
          <label class="form-label">メール</label>
          <input type="email" name="email" class="form-input" value="${escapeHtml(email)}" placeholder="mail@example.com">
        </div>
        <div class="form-group">
          <label class="form-label">紹介者</label>
          <select name="referredById" class="form-input form-select">
            <option value="">なし</option>
            ${allPersons.map(p => `<option value="${p.id}" ${referredById===p.id?'selected':''}>${escapeHtml(p.name)}${p.company?' ('+escapeHtml(p.company)+')':''}</option>`).join('')}
          </select>
        </div>

        ${status === 'guest' || !isEdit ? `
          <div class="form-group">
            <label class="form-label">見込みランク</label>
            <div class="rank-select-grid" id="rankSelectGrid">
              ${['A','B','C','D'].map(r => `
                <div class="rank-select-option ${rank===r?'selected':''}" style="color:${RANKS[r].color}; ${rank===r?`border-color:${RANKS[r].color}; background:${RANKS[r].bg}`:''}" onclick="selectRank('${r}')">
                  <div class="rank-select-letter">${r}</div>
                  <div class="rank-select-desc">${RANK_DETAIL[r].short}</div>
                </div>
              `).join('')}
            </div>
            <input type="hidden" name="rank" value="${rank}" id="rankInput">
          </div>
        ` : ''}

        <div class="form-group">
          <label class="form-label">メモ</label>
          <textarea name="notes" class="form-input form-textarea" placeholder="メモ・備考">${escapeHtml(notes)}</textarea>
        </div>
        <button type="submit" class="btn btn-primary">${isEdit?'更新':'登録'}</button>
        ${isEdit ? `<button type="button" class="btn btn-danger" style="margin-top:8px" onclick="handleDeletePerson('${params.id}')">この人物を削除</button>` : ''}
      </form>
      ${params.ocrRaw ? `
        <details class="ocr-raw-section" style="margin-top:16px">
          <summary style="font-size:12px; color:var(--c-text-3); cursor:pointer; padding:8px 0;">OCR読み取りテキスト（参考）</summary>
          <pre style="font-size:11px; color:var(--c-text-3); background:var(--c-border-light); padding:12px; border-radius:8px; white-space:pre-wrap; word-break:break-all; margin-top:8px;">${escapeHtml(params.ocrRaw)}</pre>
        </details>
      ` : ''}
    </div>
  `;
}

function selectRank(rank) {
  $('rankInput').value = rank;
  document.querySelectorAll('.rank-select-option').forEach(el => {
    const r = el.querySelector('.rank-select-letter').textContent;
    const sel = r === rank;
    el.classList.toggle('selected', sel);
    el.style.borderColor = sel ? RANKS[r].color : '';
    el.style.background = sel ? RANKS[r].bg : '';
  });
}

function handlePersonFormSubmit(e) {
  e.preventDefault();
  const fd = new FormData(e.target);
  const data = Object.fromEntries(fd.entries());
  if (!data.name.trim()) { showToast('氏名を入力してください'); return; }
  const isEdit = !!data.id;
  if (isEdit) {
    store.savePerson({ ...store.getPerson(data.id), ...data });
    showToast('更新しました');
    navigate(null, 'personDetail', { id: data.id });
  } else {
    delete data.id;
    data.status = 'guest';
    const saved = store.savePerson(data);
    showToast('登録しました');
    navigate(null, 'personDetail', { id: saved.id });
  }
}

function handleDeletePerson(id) {
  showDialog('削除の確認', 'この人物と関連データを削除しますか？', [
    { label: 'キャンセル', class: 'btn-secondary' },
    { label: '削除', class: 'btn-danger', onclick: `confirmDeletePerson('${id}')` },
  ]);
}
function confirmDeletePerson(id) { store.deletePerson(id); showToast('削除しました'); navigate('members'); }

// ════════════════════════════════════════════════
//  PERSON DETAIL
// ════════════════════════════════════════════════
function renderPersonDetail() {
  const id = AppState.screenParams.id;
  const person = store.getPerson(id);
  if (!person) { goBack(); return; }

  setHeader('詳細', true,
    `<button class="header-btn" onclick="navigate(null,'personForm',{id:'${id}'})">${ICONS.edit}</button>`
  );
  bottomNav.classList.add('hidden');

  const count = store.getAttendanceCount(id);
  const referrer = person.referredById ? store.getPerson(person.referredById) : null;
  const referrals = store.getReferrals(id);
  const history = store.getStatusHistoryByPerson(id);
  const initial = (person.name||'?')[0];

  const rankBadge = person.status === 'guest' && person.rank
    ? `<span class="rank-badge rank-badge-${person.rank}">${person.rank}</span>` : '';
  const statusBadge = `<span class="status-badge status-badge-${person.status}">${STATUSES[person.status].label}</span>`;

  // Event history
  const eventHistory = store.getAttendancesByPerson(id).map(a => {
    const ev = store.getEvent(a.eventId);
    if (!ev) return null;
    const typeInfo = EVENT_TYPES.find(t => t.value === ev.type);
    return { event: ev, typeInfo };
  }).filter(Boolean).sort((a,b) => new Date(b.event.date) - new Date(a.event.date));

  appMain.innerHTML = `
    <div class="screen">
      <div class="detail-header">
        <div class="detail-avatar">${escapeHtml(initial)}</div>
        <div class="detail-name">${escapeHtml(person.name)}</div>
        ${person.company ? `<div class="detail-company">${escapeHtml(person.company)}${person.position?' / '+escapeHtml(person.position):''}</div>` : ''}
        <div class="detail-badges">${statusBadge} ${rankBadge}</div>
      </div>

      <div class="detail-actions">
        ${person.status === 'guest' ? `
          <button class="btn btn-outline" onclick="showRankSheet('${id}')">ランク変更（現在: ${person.rank||'-'}）</button>
        ` : ''}
        <button class="btn btn-outline" onclick="showStatusSheet('${id}')">ステータス変更</button>
      </div>

      <!-- 連絡先 -->
      <div class="detail-section">
        <div class="detail-section-title">連絡先</div>
        <div class="card" style="padding:4px 16px">
          ${person.phone ? `<div class="detail-row"><span class="detail-row-label">電話</span><span class="detail-row-value"><a href="tel:${person.phone}">${escapeHtml(person.phone)}</a></span></div>` : ''}
          ${person.mobile ? `<div class="detail-row"><span class="detail-row-label">携帯</span><span class="detail-row-value"><a href="tel:${person.mobile}">${escapeHtml(person.mobile)}</a></span></div>` : ''}
          ${person.email ? `<div class="detail-row"><span class="detail-row-label">メール</span><span class="detail-row-value"><a href="mailto:${person.email}">${escapeHtml(person.email)}</a></span></div>` : ''}
          ${person.nameKana ? `<div class="detail-row"><span class="detail-row-label">ふりがな</span><span class="detail-row-value">${escapeHtml(person.nameKana)}</span></div>` : ''}
          ${person.memberNumber ? `<div class="detail-row"><span class="detail-row-label">会員番号</span><span class="detail-row-value">${escapeHtml(person.memberNumber)}</span></div>` : ''}
          ${!person.phone && !person.mobile && !person.email && !person.nameKana && !person.memberNumber ? `<div class="detail-row"><span class="detail-row-label" style="color:var(--c-text-3)">連絡先情報なし</span></div>` : ''}
        </div>
      </div>

      ${referrer ? `
        <div class="detail-section">
          <div class="detail-section-title">紹介者</div>
          <div class="card card-interactive member-card" onclick="navigate(null,'personDetail',{id:'${referrer.id}'})">
            <div class="member-avatar">${escapeHtml((referrer.name||'?')[0])}</div>
            <div class="member-info"><div class="member-name">${escapeHtml(referrer.name)}</div>${referrer.company?`<div class="member-company">${escapeHtml(referrer.company)}</div>`:''}</div>
          </div>
        </div>
      ` : ''}

      ${referrals.length > 0 ? `
        <div class="detail-section">
          <div class="detail-section-title">紹介した人（${referrals.length}名）</div>
          <div class="card" style="padding:4px 16px">
            ${referrals.map(r => `
              <div class="referral-item" onclick="navigate(null,'personDetail',{id:'${r.id}'})">
                ${r.rank ? `<span class="rank-badge rank-badge-${r.rank} rank-badge-sm">${r.rank}</span>` : ''}
                <span>${escapeHtml(r.name)}</span>
              </div>
            `).join('')}
          </div>
        </div>
      ` : ''}

      <div class="detail-section">
        <div class="detail-section-title">イベント参加履歴（${count}回）</div>
        ${eventHistory.length > 0 ? `
          <div class="card" style="padding:4px 16px">
            ${eventHistory.map(h => `
              <div class="detail-row" onclick="navigate(null,'eventDetail',{id:'${h.event.id}'})" style="cursor:pointer">
                <span class="detail-row-label">${formatDate(h.event.date)}</span>
                <span class="detail-row-value">${escapeHtml(h.typeInfo?h.typeInfo.label:h.event.customName||'')}</span>
              </div>
            `).join('')}
          </div>
        ` : `<div style="text-align:center; padding:16px; color:var(--c-text-3); font-size:13px;">参加記録なし</div>`}
      </div>

      ${person.notes ? `
        <div class="detail-section">
          <div class="detail-section-title">メモ</div>
          <div class="card" style="padding:14px 16px"><p style="font-size:14px; white-space:pre-wrap;">${escapeHtml(person.notes)}</p></div>
        </div>
      ` : ''}

      ${person.businessCardImage ? `
        <div class="detail-section">
          <div class="detail-section-title">名刺画像</div>
          <img src="${person.businessCardImage}" class="business-card-preview">
        </div>
      ` : ''}

      ${history.length > 0 ? `
        <div class="detail-section">
          <div class="detail-section-title">ステータス変更履歴</div>
          <div class="card" style="padding:4px 16px">
            ${history.map(h => `
              <div class="detail-history-item">
                <span>${STATUSES[h.from]?.label||h.from}</span>
                <span class="detail-history-arrow">&rarr;</span>
                <span>${STATUSES[h.to]?.label||h.to}</span>
                <span style="margin-left:auto; font-size:11px; color:var(--c-text-3)">${formatDate(h.changedAt)}</span>
              </div>
            `).join('')}
          </div>
        </div>
      ` : ''}

      ${person.status === 'member' ? `
        <div style="margin-top:24px;">
          <button class="btn btn-danger" onclick="handleWithdrawPerson('${id}')">退会・削除</button>
        </div>
      ` : ''}

      <div style="padding:20px 0; text-align:center; font-size:11px; color:var(--c-text-3)">
        登録: ${formatDateTime(person.createdAt)}
      </div>
    </div>
  `;
}

// ── 退会・削除 ────────────────────────────────
function handleWithdrawPerson(id) {
  showDialog('退会・削除', 'この会員を退会として削除しますか？', [
    { label: 'キャンセル', class: 'btn-secondary' },
    { label: '退会・削除', class: 'btn-danger', onclick: `confirmDeletePerson('${id}')` },
  ]);
}

// ── ランク変更ボトムシート ────────────────────
function showRankSheet(personId) {
  const person = store.getPerson(personId);
  if (!person) return;
  showBottomSheet(`
    <div class="bottomsheet-title">見込みランクを変更</div>
    ${['A','B','C','D'].map(r => `
      <div class="bottomsheet-option" onclick="doChangeRank('${personId}','${r}')">
        <div class="bottomsheet-option-icon" style="background:${RANKS[r].bg}; color:${RANKS[r].color}; border:1px solid ${RANKS[r].border};">${r}</div>
        <div class="bottomsheet-option-text">
          <div class="bottomsheet-option-title" ${person.rank===r?'style="font-weight:700"':''}>${RANK_DETAIL[r].short} ${person.rank===r?'（現在）':''}</div>
          <div class="bottomsheet-option-desc">${RANK_DETAIL[r].full}</div>
        </div>
      </div>
    `).join('')}
  `);
}
function doChangeRank(pid, rank) {
  store.changePersonRank(pid, rank);
  closeBottomSheet();
  showToast(`ランクを ${rank}（${RANK_DETAIL[rank].short}）に変更`);
  renderPersonDetail();
}

// ── ステータス変更ボトムシート ────────────────
function showStatusSheet(personId) {
  const person = store.getPerson(personId);
  if (!person) return;
  const transitions = STATUS_TRANSITIONS[person.status] || [];
  showBottomSheet(`
    <div class="bottomsheet-title">ステータスを変更</div>
    <div style="margin-bottom:12px; font-size:13px; color:var(--c-text-2)">
      現在: <span class="status-badge status-badge-${person.status}">${STATUSES[person.status].label}</span>
    </div>
    ${transitions.map(s => `
      <div class="bottomsheet-option" onclick="doChangeStatus('${personId}','${s}')">
        <div class="bottomsheet-option-icon" style="background:${STATUSES[s].bg}; color:${STATUSES[s].color}; font-weight:700; font-size:13px;">${STATUSES[s].label}</div>
        <div class="bottomsheet-option-text">
          <div class="bottomsheet-option-title">${STATUSES[s].label}にする</div>
        </div>
      </div>
    `).join('')}
  `);
}
function doChangeStatus(pid, ns) {
  store.changePersonStatus(pid, ns);
  closeBottomSheet();
  showToast(`${STATUSES[ns].label}に変更しました`);
  renderPersonDetail();
}

// ════════════════════════════════════════════════
//  EVENTS
// ════════════════════════════════════════════════
function renderEvents() {
  setHeader('イベント', false,
    `<button class="header-btn" onclick="navigate(null,'eventForm',{})">${ICONS.plus}</button>`
  );
  const allEvents = store.getEvents();
  const now = new Date();
  const todayStr = now.toISOString().slice(0, 10);
  const weekdays = ['日','月','火','水','木','金','土'];

  // 未来（今日含む）: 日付が近い順、過去: 新しい順
  const upcoming = allEvents.filter(e => e.date.slice(0,10) >= todayStr).sort((a,b) => new Date(a.date) - new Date(b.date));
  const past = allEvents.filter(e => e.date.slice(0,10) < todayStr).sort((a,b) => new Date(b.date) - new Date(a.date));

  function renderEventGroup(events, label) {
    if (!events.length) return '';
    // 月別グループ
    const grouped = {};
    events.forEach(ev => {
      const mk = getMonthKey(ev.date);
      if (!grouped[mk]) grouped[mk] = [];
      grouped[mk].push(ev);
    });
    const monthKeys = Object.keys(grouped).sort(label === '予定' ? undefined : (a,b) => b.localeCompare(a));
    return `
      <div class="event-section-label">${label}</div>
      ${monthKeys.map(mk => `
        <div class="event-month-group">
          <div class="event-month-label">${getMonthLabel(mk)}</div>
          <div class="event-list">
            ${grouped[mk].map(ev => {
              const typeInfo = EVENT_TYPES.find(t => t.value === ev.type);
              const d = new Date(ev.date);
              const ac = store.getAttendancesByEvent(ev.id).length;
              const isPast = ev.date.slice(0,10) < todayStr;
              return `
                <div class="card card-interactive event-card${isPast?' event-past':''}" onclick="navigate(null,'eventDetail',{id:'${ev.id}'})">
                  <div class="event-date-box">
                    <div class="event-date-day">${d.getDate()}</div>
                    <div class="event-date-weekday">${weekdays[d.getDay()]}</div>
                  </div>
                  <div class="event-info">
                    <div class="event-type-label">${typeInfo?typeInfo.label:'その他'}</div>
                    <div class="event-name">${escapeHtml(ev.customName||(typeInfo?typeInfo.label:'イベント'))}</div>
                    <div class="event-attendance-count">出席 ${ac}名</div>
                  </div>
                  <div class="chevron-icon">${ICONS.chevron}</div>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      `).join('')}
    `;
  }

  appMain.innerHTML = `
    <div class="screen">
      ${allEvents.length > 0 ? `
        ${renderEventGroup(upcoming, '予定')}
        ${renderEventGroup(past, '過去の履歴')}
      ` : `
        <div class="empty-state">
          <div class="empty-state-icon">${ICONS.calendar}</div>
          <div class="empty-state-title">イベントがありません</div>
          <div class="empty-state-desc">右上の ＋ からイベントを作成しましょう</div>
        </div>
      `}
    </div>
  `;
}

// ════════════════════════════════════════════════
//  EVENT FORM
// ════════════════════════════════════════════════
function renderEventForm() {
  const params = AppState.screenParams;
  const isEdit = !!params.id;
  const event = isEdit ? store.getEvent(params.id) : null;

  setHeader(isEdit?'イベント編集':'イベント作成', true);
  bottomNav.classList.add('hidden');

  appMain.innerHTML = `
    <div class="screen">
      <form id="eventForm" onsubmit="handleEventFormSubmit(event)">
        <input type="hidden" name="id" value="${isEdit?params.id:''}">
        <div class="form-group">
          <label class="form-label">種類</label>
          <select name="type" class="form-input form-select">
            ${EVENT_TYPES.map(t => `<option value="${t.value}" ${(event?.type||'morning')===t.value?'selected':''}>${t.label}</option>`).join('')}
          </select>
        </div>
        <div class="form-group">
          <label class="form-label">イベント名（任意）</label>
          <input type="text" name="customName" class="form-input" value="${escapeHtml(event?.customName||'')}" placeholder="第100回MS 特別講話">
        </div>
        <div class="form-group">
          <label class="form-label">日付 <span class="text-danger">*</span></label>
          <input type="date" name="date" class="form-input" value="${event?.date||new Date().toISOString().slice(0,10)}" required>
        </div>
        <div class="form-group">
          <label class="form-label">備考</label>
          <textarea name="description" class="form-input form-textarea" placeholder="備考・メモ">${escapeHtml(event?.description||'')}</textarea>
        </div>
        <button type="submit" class="btn btn-primary">${isEdit?'更新':'作成'}</button>
        ${isEdit ? `<button type="button" class="btn btn-danger" style="margin-top:8px" onclick="handleDeleteEvent('${params.id}')">削除</button>` : ''}
      </form>
    </div>
  `;
}

function handleEventFormSubmit(e) {
  e.preventDefault();
  const fd = new FormData(e.target);
  const data = Object.fromEntries(fd.entries());
  const isEdit = !!data.id;
  if (isEdit) {
    store.saveEvent({ ...store.getEvent(data.id), ...data });
    showToast('更新しました');
    navigate(null, 'eventDetail', { id: data.id });
  } else {
    delete data.id;
    const saved = store.saveEvent(data);
    showToast('イベントを作成しました');
    navigate(null, 'eventDetail', { id: saved.id });
  }
}

function handleDeleteEvent(id) {
  showDialog('削除の確認', 'イベントと出席記録を削除しますか？', [
    { label: 'キャンセル', class: 'btn-secondary' },
    { label: '削除', class: 'btn-danger', onclick: `confirmDeleteEvent('${id}')` },
  ]);
}
function confirmDeleteEvent(id) { store.deleteEvent(id); showToast('削除しました'); navigate('events'); }

// ════════════════════════════════════════════════
//  EVENT DETAIL
// ════════════════════════════════════════════════
function renderEventDetail() {
  const id = AppState.screenParams.id;
  const event = store.getEvent(id);
  if (!event) { goBack(); return; }

  const typeInfo = EVENT_TYPES.find(t => t.value === event.type);
  const attendances = store.getAttendancesByEvent(id);

  setHeader('イベント詳細', true,
    `<button class="header-btn" onclick="navigate(null,'eventForm',{id:'${id}'})">${ICONS.edit}</button>`
  );
  bottomNav.classList.add('hidden');

  appMain.innerHTML = `
    <div class="screen">
      <div style="text-align:center; padding:16px 0;">
        <div style="font-size:12px; color:var(--c-text-3); font-weight:600; letter-spacing:.04em; text-transform:uppercase; margin-bottom:4px;">${typeInfo?typeInfo.label:'その他'}</div>
        <div style="font-size:20px; font-weight:700;">${escapeHtml(event.customName||(typeInfo?typeInfo.label:'イベント'))}</div>
        <div style="font-size:14px; color:var(--c-text-2); margin-top:4px;">${formatDate(event.date)}</div>
        ${event.description ? `<div style="font-size:13px; color:var(--c-text-3); margin-top:8px;">${escapeHtml(event.description)}</div>` : ''}
      </div>

      <div class="detail-section">
        <div class="detail-section-title" style="display:flex; justify-content:space-between; align-items:center;">
          <span>出席記録（${attendances.length}名）</span>
          <button class="btn btn-sm btn-outline" style="width:auto" onclick="navigate(null,'attendance',{eventId:'${id}'})">出席を記録</button>
        </div>
        ${attendances.length > 0 ? `
          <div class="card" style="padding:4px 16px">
            ${attendances.map(a => {
              const p = store.getPerson(a.personId);
              if (!p) return '';
              return `
                <div class="detail-row" onclick="navigate(null,'personDetail',{id:'${p.id}'})" style="cursor:pointer">
                  <span style="display:flex; align-items:center; gap:8px;">
                    ${p.rank ? `<span class="rank-badge rank-badge-${p.rank} rank-badge-sm">${p.rank}</span>` : ''}
                    ${escapeHtml(p.name)}
                  </span>
                  <span class="detail-row-value" style="font-size:12px; color:var(--c-text-3)">${p.company?escapeHtml(p.company):''}</span>
                </div>
              `;
            }).join('')}
          </div>
        ` : `<div style="text-align:center; padding:24px; color:var(--c-text-3); font-size:13px;">まだ出席記録なし</div>`}
      </div>
    </div>
  `;
}

// ════════════════════════════════════════════════
//  ATTENDANCE
// ════════════════════════════════════════════════
function renderAttendance() {
  const eventId = AppState.screenParams.eventId;
  const event = store.getEvent(eventId);
  if (!event) { goBack(); return; }
  const typeInfo = EVENT_TYPES.find(t => t.value === event.type);
  setHeader('出席記録', true);
  bottomNav.classList.add('hidden');

  const persons = store.getPersons().filter(p => p.status === 'guest' || p.status === 'member');
  persons.sort((a,b) => {
    const aA = store.isAttending(a.id, eventId) ? 0 : 1;
    const bA = store.isAttending(b.id, eventId) ? 0 : 1;
    if (aA !== bA) return aA - bA;
    return (a.name||'').localeCompare(b.name||'','ja');
  });

  appMain.innerHTML = `
    <div class="screen">
      <div style="margin-bottom:16px;">
        <div style="font-size:15px; font-weight:600;">${escapeHtml(event.customName||(typeInfo?typeInfo.label:'イベント'))}</div>
        <div style="font-size:13px; color:var(--c-text-2);">${formatDate(event.date)}</div>
      </div>
      <div class="search-bar" style="margin-bottom:16px;">
        ${ICONS.search}
        <input type="text" placeholder="名前で検索" oninput="filterAttendanceList(this.value)">
      </div>
      <div class="attendance-list" id="attendanceList">
        ${persons.map(p => renderAttendanceItem(p, eventId)).join('')}
      </div>
      ${persons.length===0 ? `<div class="empty-state"><div class="empty-state-icon">${ICONS.users}</div><div class="empty-state-title">メンバーなし</div></div>` : ''}
    </div>
  `;
}

function renderAttendanceItem(person, eventId) {
  const isAtt = store.isAttending(person.id, eventId);
  const rankBadge = person.rank ? `<span class="rank-badge rank-badge-${person.rank} rank-badge-sm">${person.rank}</span>` : '';
  return `
    <div class="attendance-item" data-person-name="${escapeHtml((person.name||'').toLowerCase())}" onclick="toggleAttendanceItem('${person.id}','${eventId}',this)">
      <div class="attendance-checkbox ${isAtt?'checked':''}">${ICONS.check}</div>
      <div style="flex:1">
        <div class="attendance-person-name" style="display:flex; align-items:center; gap:6px;">${rankBadge} ${escapeHtml(person.name)}</div>
        ${person.company ? `<div class="attendance-person-company">${escapeHtml(person.company)}</div>` : ''}
      </div>
    </div>
  `;
}

function toggleAttendanceItem(pid, eid, el) {
  store.toggleAttendance(pid, eid);
  el.querySelector('.attendance-checkbox').classList.toggle('checked');
}

function filterAttendanceList(q) {
  const ql = q.toLowerCase();
  document.querySelectorAll('.attendance-item').forEach(item => {
    item.style.display = !ql || (item.dataset.personName||'').includes(ql) ? '' : 'none';
  });
}

// ════════════════════════════════════════════════
//  SETTINGS
// ════════════════════════════════════════════════
function renderSettings() {
  setHeader('設定', false);
  const stats = store.getStats();

  appMain.innerHTML = `
    <div class="screen">
      <div class="settings-section">
        <div class="settings-section-title">統計</div>
        <div class="stat-grid">
          <div class="stat-card"><div class="stat-value">${stats.total}</div><div class="stat-label">総登録数</div></div>
          <div class="stat-card"><div class="stat-value">${stats.guests}</div><div class="stat-label">ゲスト</div></div>
          <div class="stat-card"><div class="stat-value">${stats.members}</div><div class="stat-label">会員</div></div>
          <div class="stat-card"><div class="stat-value">${stats.totalEvents}</div><div class="stat-label">イベント</div></div>
        </div>
      </div>

      <div class="settings-section">
        <div class="settings-section-title">バックアップ</div>
        <div class="card settings-card">
          <div class="settings-item" onclick="handleExport()">
            <div class="settings-item-icon" style="background:var(--c-accent-light); color:var(--c-accent)">${ICONS.download}</div>
            <div class="settings-item-text">
              <div class="settings-item-title">エクスポート</div>
              <div class="settings-item-desc">JSONでバックアップ</div>
            </div>
          </div>
          <div class="settings-item" onclick="handleImportClick()">
            <div class="settings-item-icon" style="background:var(--c-guest-bg); color:var(--c-guest)">${ICONS.upload}</div>
            <div class="settings-item-text">
              <div class="settings-item-title">インポート</div>
              <div class="settings-item-desc">バックアップから復元</div>
            </div>
          </div>
          <input type="file" id="importFileInput" accept=".json" class="file-input-hidden" onchange="handleImport(this)">
        </div>
      </div>

      <div class="settings-section">
        <div class="settings-section-title">データ</div>
        <div class="card settings-card">
          <div class="settings-item" onclick="handleReset()">
            <div class="settings-item-icon" style="background:var(--c-danger-bg); color:var(--c-danger)">${ICONS.trash}</div>
            <div class="settings-item-text">
              <div class="settings-item-title text-danger">全データ削除</div>
              <div class="settings-item-desc">すべて削除して初期化</div>
            </div>
          </div>
        </div>
      </div>

      <div style="text-align:center; padding:20px 0; font-size:11px; color:var(--c-text-3);">
        仙台長町倫理法人会 拡大リスト v1.0<br>データはこの端末に保存されています
      </div>
    </div>
  `;
}

function handleExport() {
  const json = store.exportAll();
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const ts = new Date().toISOString().slice(0,10).replace(/-/g,'');
  a.href = url; a.download = `kakudai_backup_${ts}.json`; a.click();
  URL.revokeObjectURL(url);
  showToast('エクスポートしました');
}

function handleImportClick() { $('importFileInput').click(); }

function handleImport(input) {
  if (!input.files||!input.files[0]) return;
  const reader = new FileReader();
  reader.onload = e => {
    try {
      showDialog('インポートの確認', '現在のデータは上書きされます。続けますか？', [
        { label: 'キャンセル', class: 'btn-secondary' },
        { label: 'インポート', class: 'btn-primary', onclick: `doImport(\`${btoa(encodeURIComponent(e.target.result))}\`)` },
      ]);
    } catch { showToast('ファイル読み込み失敗'); }
  };
  reader.readAsText(input.files[0]);
}

function doImport(encoded) {
  try {
    store.importAll(decodeURIComponent(atob(encoded)));
    showToast('インポートしました');
    render();
  } catch (err) { showToast('インポート失敗: ' + err.message); }
}

function handleReset() {
  showDialog('全データ削除', 'すべてのデータを削除します。この操作は取り消せません。', [
    { label: 'キャンセル', class: 'btn-secondary' },
    { label: '削除', class: 'btn-danger', onclick: 'doReset()' },
  ]);
}
function doReset() { store.resetAll(); showToast('削除しました'); navigate('home'); }

// ── Init ────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  store.seedIfNeeded();
  bottomNav.addEventListener('click', e => {
    const item = e.target.closest('.nav-item');
    if (item) navigate(item.dataset.tab);
  });
  $('bottomsheetOverlay').addEventListener('click', closeBottomSheet);
  $('dialogOverlay').addEventListener('click', e => { if (e.target===$('dialogOverlay')) closeDialog(); });
  render();
});
