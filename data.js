/* ============================================================
   data.js — データモデル・定数・DataStore・初期会員データ
   仙台長町倫理法人会 拡大リスト管理アプリ
   ============================================================ */

// ── 定数 ──────────────────────────────────────────
const RANKS = {
  A: { label: 'A', description: '入会意思あり', color: '#10B981', bg: '#ECFDF5', border: '#A7F3D0' },
  B: { label: 'B', description: '前向き・検討中', color: '#3B82F6', bg: '#EFF6FF', border: '#BFDBFE' },
  C: { label: 'C', description: '興味あり', color: '#F59E0B', bg: '#FFFBEB', border: '#FDE68A' },
  D: { label: 'D', description: '様子見', color: '#9CA3AF', bg: '#F9FAFB', border: '#E5E7EB' },
};

const STATUSES = {
  guest:  { label: 'ゲスト', color: '#8B5CF6', bg: '#F5F3FF' },
  member: { label: '会員',   color: '#10B981', bg: '#ECFDF5' },
};

const EVENT_TYPES = [
  { value: 'morning',   label: 'モーニングセミナー' },
  { value: 'night',     label: 'ナイトセミナー' },
  { value: 'gathering', label: '経営者の集い' },
  { value: 'lecture',   label: '経営講演会' },
  { value: 'other',     label: 'その他' },
];

const STATUS_TRANSITIONS = {
  guest:  ['member'],
  member: ['guest'],
};

// ── ユーティリティ ───────────────────────────────────
function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

function formatDate(dateStr) {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  return `${d.getFullYear()}/${String(d.getMonth() + 1).padStart(2, '0')}/${String(d.getDate()).padStart(2, '0')}`;
}

function formatDateTime(dateStr) {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  return `${formatDate(dateStr)} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

function getMonthKey(dateStr) {
  const d = new Date(dateStr);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

function getMonthLabel(monthKey) {
  const [y, m] = monthKey.split('-');
  return `${y}年${parseInt(m)}月`;
}

function timeAgo(dateStr) {
  const now = Date.now();
  const then = new Date(dateStr).getTime();
  const diff = now - then;
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'たった今';
  if (mins < 60) return `${mins}分前`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}時間前`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}日前`;
  const months = Math.floor(days / 30);
  return `${months}ヶ月前`;
}

// ── DataStore ──────────────────────────────────────
class DataStore {
  constructor() {
    this.KEYS = {
      persons:       'kakudai_persons',
      events:        'kakudai_events',
      attendances:   'kakudai_attendances',
      statusHistory: 'kakudai_status_history',
      seeded:        'kakudai_seeded',
    };
  }

  _get(key) {
    try { return JSON.parse(localStorage.getItem(key)) || []; }
    catch { return []; }
  }
  _set(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
  }

  // --- Seed ---
  seedIfNeeded() {
    if (localStorage.getItem(this.KEYS.seeded)) return;
    const now = new Date().toISOString();
    const persons = SEED_MEMBERS.map((m, i) => ({
      id: 'member_' + m.memberNumber,
      name: m.name,
      nameKana: m.nameKana,
      company: m.company,
      position: m.position,
      phone: '',
      email: '',
      status: 'member',
      rank: null,
      referredById: '',
      businessCardImage: '',
      notes: '',
      memberNumber: m.memberNumber,
      seeded: true,
      createdAt: now,
      updatedAt: now,
    }));
    this._set(this.KEYS.persons, persons);
    // イベントシード
    const events = SEED_EVENTS.map(e => ({
      ...e,
      seeded: true,
      createdAt: now,
    }));
    this._set(this.KEYS.events, events);
    localStorage.setItem(this.KEYS.seeded, '1');
  }

  // --- Person ---
  getPersons() { return this._get(this.KEYS.persons); }

  getPerson(id) {
    return this.getPersons().find(p => p.id === id) || null;
  }

  savePerson(person) {
    const persons = this.getPersons();
    const now = new Date().toISOString();
    const idx = persons.findIndex(p => p.id === person.id);
    if (idx >= 0) {
      persons[idx] = { ...persons[idx], ...person, updatedAt: now };
    } else {
      person.id = person.id || generateId();
      person.createdAt = now;
      person.updatedAt = now;
      person.status = person.status || 'guest';
      if (person.status === 'guest') person.rank = person.rank || 'D';
      persons.push(person);
    }
    this._set(this.KEYS.persons, persons);
    return person;
  }

  deletePerson(id) {
    this._set(this.KEYS.persons, this.getPersons().filter(p => p.id !== id));
    this._set(this.KEYS.attendances, this.getAttendances().filter(a => a.personId !== id));
    this._set(this.KEYS.statusHistory, this.getStatusHistory().filter(h => h.personId !== id));
  }

  changePersonStatus(personId, newStatus, reason) {
    const person = this.getPerson(personId);
    if (!person) return;
    const oldStatus = person.status;
    person.status = newStatus;
    if (newStatus === 'member') {
      person.rank = null;
    } else if (newStatus === 'guest' && !person.rank) {
      person.rank = 'D';
    }
    this.savePerson(person);
    this.addStatusHistory({ personId, from: oldStatus, to: newStatus, reason: reason || '' });
    return person;
  }

  changePersonRank(personId, newRank) {
    const person = this.getPerson(personId);
    if (!person || person.status !== 'guest') return;
    person.rank = newRank;
    this.savePerson(person);
    return person;
  }

  getGuests()  { return this.getPersons().filter(p => p.status === 'guest'); }
  getMembers() { return this.getPersons().filter(p => p.status === 'member'); }

  getReferrals(personId) {
    return this.getPersons().filter(p => p.referredById === personId);
  }

  searchPersons(query) {
    if (!query) return this.getPersons();
    const q = query.toLowerCase();
    return this.getPersons().filter(p =>
      (p.name && p.name.toLowerCase().includes(q)) ||
      (p.nameKana && p.nameKana.toLowerCase().includes(q)) ||
      (p.company && p.company.toLowerCase().includes(q))
    );
  }

  // --- Event ---
  getEvents() {
    return this._get(this.KEYS.events).sort((a, b) => new Date(b.date) - new Date(a.date));
  }
  getEvent(id) { return this._get(this.KEYS.events).find(e => e.id === id) || null; }

  saveEvent(event) {
    const events = this._get(this.KEYS.events);
    const now = new Date().toISOString();
    const idx = events.findIndex(e => e.id === event.id);
    if (idx >= 0) {
      events[idx] = { ...events[idx], ...event, updatedAt: now };
    } else {
      event.id = event.id || generateId();
      event.createdAt = now;
      events.push(event);
    }
    this._set(this.KEYS.events, events);
    return event;
  }

  deleteEvent(id) {
    this._set(this.KEYS.events, this._get(this.KEYS.events).filter(e => e.id !== id));
    this._set(this.KEYS.attendances, this.getAttendances().filter(a => a.eventId !== id));
  }

  getEventsByMonth() {
    const grouped = {};
    this.getEvents().forEach(e => {
      const key = getMonthKey(e.date);
      if (!grouped[key]) grouped[key] = [];
      grouped[key].push(e);
    });
    return grouped;
  }

  // --- Attendance ---
  getAttendances() { return this._get(this.KEYS.attendances); }
  getAttendancesByEvent(eventId) { return this.getAttendances().filter(a => a.eventId === eventId); }
  getAttendancesByPerson(personId) { return this.getAttendances().filter(a => a.personId === personId); }
  getAttendanceCount(personId) { return this.getAttendancesByPerson(personId).length; }

  toggleAttendance(personId, eventId) {
    const attendances = this.getAttendances();
    const idx = attendances.findIndex(a => a.personId === personId && a.eventId === eventId);
    if (idx >= 0) { attendances.splice(idx, 1); }
    else { attendances.push({ id: generateId(), personId, eventId, createdAt: new Date().toISOString() }); }
    this._set(this.KEYS.attendances, attendances);
  }

  isAttending(personId, eventId) {
    return this.getAttendances().some(a => a.personId === personId && a.eventId === eventId);
  }

  // --- StatusHistory ---
  getStatusHistory() { return this._get(this.KEYS.statusHistory); }

  getStatusHistoryByPerson(personId) {
    return this.getStatusHistory().filter(h => h.personId === personId)
      .sort((a, b) => new Date(b.changedAt) - new Date(a.changedAt));
  }

  addStatusHistory(entry) {
    const history = this.getStatusHistory();
    history.push({ id: generateId(), ...entry, changedAt: new Date().toISOString() });
    this._set(this.KEYS.statusHistory, history);
  }

  // --- Export/Import ---
  exportAll() {
    return JSON.stringify({
      version: 1,
      exportedAt: new Date().toISOString(),
      persons:       this.getPersons(),
      events:        this._get(this.KEYS.events),
      attendances:   this.getAttendances(),
      statusHistory: this.getStatusHistory(),
    }, null, 2);
  }

  importAll(jsonStr) {
    const data = JSON.parse(jsonStr);
    if (!data.version) throw new Error('無効なデータ形式です');
    if (data.persons)       this._set(this.KEYS.persons, data.persons);
    if (data.events)        this._set(this.KEYS.events, data.events);
    if (data.attendances)   this._set(this.KEYS.attendances, data.attendances);
    if (data.statusHistory) this._set(this.KEYS.statusHistory, data.statusHistory);
  }

  resetAll() {
    Object.values(this.KEYS).forEach(key => localStorage.removeItem(key));
  }

  // --- Stats ---
  getStats() {
    const persons = this.getPersons();
    const guests = persons.filter(p => p.status === 'guest');
    const events = this._get(this.KEYS.events);
    const now = new Date();
    const thisMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    return {
      total: persons.length,
      guests: guests.length,
      members: persons.filter(p => p.status === 'member').length,
      rankA: guests.filter(p => p.rank === 'A').length,
      rankB: guests.filter(p => p.rank === 'B').length,
      rankC: guests.filter(p => p.rank === 'C').length,
      rankD: guests.filter(p => p.rank === 'D').length,
      totalEvents: events.length,
      monthEvents: events.filter(e => getMonthKey(e.date) === thisMonth).length,
      monthNewPersons: persons.filter(p => getMonthKey(p.createdAt) === thisMonth).length,
    };
  }

  getRecentActivities(limit = 10) {
    const activities = [];
    // ゲストの登録のみ表示（会員の初期データは除外）
    this.getPersons().filter(p => p.status === 'guest').forEach(p => {
      activities.push({ type: 'person_added', personId: p.id, personName: p.name, date: p.createdAt, text: `${p.name} を登録` });
    });
    this.getAttendances().forEach(a => {
      const person = this.getPerson(a.personId);
      const event = this.getEvent(a.eventId);
      if (person && event) {
        const typeInfo = EVENT_TYPES.find(t => t.value === event.type);
        activities.push({ type: 'attendance', personId: a.personId, personName: person.name, date: a.createdAt, text: `${person.name} が ${typeInfo ? typeInfo.label : event.customName || 'イベント'} に参加` });
      }
    });
    this.getStatusHistory().forEach(h => {
      const person = this.getPerson(h.personId);
      if (person) {
        activities.push({ type: 'status_change', personId: h.personId, personName: person.name, date: h.changedAt, text: `${person.name} ${STATUSES[h.from]?.label || h.from} → ${STATUSES[h.to]?.label || h.to}` });
      }
    });
    return activities.sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, limit);
  }
}

// ── 在籍会員 初期データ（公開しないため空。バックアップから取り込む）─────────────────────
const SEED_MEMBERS = [];

// ── イベント 初期データ（PDF: ★3月度役員会資料より）───
const SEED_EVENTS = [
  // ── 2026年3月 モーニングセミナー ──
  {id:'ev_ms374', type:'morning', customName:'MS #374 黒田晋平「経理経営・実践報告」', date:'2026-03-04T06:00', description:'講話者: 黒田晋平（仙台長町倫理法人会 MSサブリーダー / (株)まるしんシステム 代表取締役）'},
  {id:'ev_ms375', type:'other',   customName:'経営倫理基礎講座 第26講「人生の主役として生きる」', date:'2026-03-10T06:00', description:'講話者: 鈴木隆一（(一社)倫理研究所 法人局顧問 / (株)でん六 代表取締役社長）'},
  {id:'ev_ms376', type:'morning', customName:'MS #376 鈴木隆一「マメに生きる。」', date:'2026-03-11T06:00', description:'講話者: 鈴木隆一（(一社)倫理研究所 法人局顧問 / (株)でん六 代表取締役社長）'},
  {id:'ev_ms377', type:'morning', customName:'MS #377 佐々木道洋「恩寵と希望」', date:'2026-03-18T06:00', description:'講話者: 佐々木道洋（仙台青葉倫理法人会 会員 / 茂庭まるみ 店主）\n会場: 仮当台イーストビル2F'},
  {id:'ev_ms378', type:'morning', customName:'MS #378 曳地憲「軸を据えて、自省を払う」', date:'2026-03-25T06:00', description:'講話者: 曳地憲（宮城県倫理法人会 朝礼委員長 / (株)ワン・アイド 代表取締役）'},
  // ── 2026年3月 その他 ──
  {id:'ev_yakuin0318', type:'other', customName:'定例役員会', date:'2026-03-18T18:00', description:'会場: 長町コミュニティセンター'},
  // ── 2026年4月 モーニングセミナー ──
  {id:'ev_ms379', type:'morning', customName:'MS #379 名古屋祐子「東北初のこどもホスピスを宮城に！」', date:'2026-04-01T06:00', description:'講話者: 名古屋祐子（認定NPO法人 宮城こどもホスピスプロジェクト 代表理事・小児看護専門看護師）'},
  {id:'ev_ms380', type:'morning', customName:'MS #380 阿部孝一「未完を喜ぶ」', date:'2026-04-08T06:00', description:'講話者: 阿部孝一（(株)WXY 代表取締役）\n人生基幹'},
  {id:'ev_ms381', type:'morning', customName:'MS #381 齋藤あけみ「二つの居場所が教えてくれた『宝物』の書き方」', date:'2026-04-15T06:00', description:'講話者: 齋藤あけみ（仙台太白倫理法人会 専任幹事 / オフィスK チェリーブラッサム 代表）'},
  {id:'ev_lecture0421', type:'lecture', customName:'倫理経営講演会 福井龍介「企業は人なり」', date:'2026-04-21T06:00', description:'講話者: 福井龍介（(一社)倫理研究所 法人局 法人スーパーバイザー / (株)フィデア 代表取締役会長）\n企業は人なり〜経営者が変われば会社は変わる〜'},
  {id:'ev_ms382', type:'morning', customName:'MS #382 方波見晃・福井龍介', date:'2026-04-22T06:00', description:'講話者: 方波見晃（(一社)倫理研究所 法人レクチャラー / 宮城県栗原市倫理法人会会長 / (株)遊配サービス 代表取締役）「倫理の縁は生物」\n福井龍介「家を継ぐ〜たゆたえども沈まず〜」'},
  // ── 2026年5月 モーニングセミナー ──
  {id:'ev_ms383', type:'morning', customName:'MS #383', date:'2026-05-13T06:00', description:'運命自招'},
  {id:'ev_ms384', type:'morning', customName:'MS #384', date:'2026-05-20T06:00', description:'万象具徳'},
  {id:'ev_ms385', type:'morning', customName:'MS #385 山下卓史「後悔と罪悪感の底に見つけた感謝の道」', date:'2026-05-27T06:00', description:'講話者: 山下卓史（仙台倫理法人会 専任幹事 / (株)ライカマーケティング 代表取締役）'},
  // ── 宮城県行事（主要なもの） ──
  {id:'ev_ken_0306', type:'other', customName:'女性委員会 第1回ハートフルパワーカフェ', date:'2026-03-06T11:00', description:'11:00〜14:00 会場: ロイヤルアルバートコート'},
  {id:'ev_ken_0312', type:'other', customName:'第382回 定例役員会・地区会', date:'2026-03-12T14:15', description:'執行部会 12:45〜13:45 / 地区会 14:15〜15:15 / 定例役員会 15:30〜17:00\n会場: 勾当台イーストビル2F'},
  {id:'ev_ken_0313', type:'other', customName:'純粋倫理勉強会', date:'2026-03-13T18:00', description:'18:00〜19:30 会場: 勾当台イーストビル2F'},
  {id:'ev_ken_0314', type:'other', customName:'経営塾 第2講', date:'2026-03-14T08:30', description:'3/14〜15 8:30〜翌17:00 会場: 勾当台イーストビル2F'},
  {id:'ev_ken_0319', type:'other', customName:'しきなみ短歌会', date:'2026-03-19T14:00', description:'14:00〜16:00 会場: 太白区アトリエトモ'},
  {id:'ev_ken_0409', type:'other', customName:'第383回 定例役員会・地区会', date:'2026-04-09T14:15', description:'執行部会 12:45〜13:45 / 地区会 14:15〜15:15 / 定例役員会 15:30〜17:00\n会場: 勾当台イーストビル2F'},
  {id:'ev_ken_0416', type:'other', customName:'しきなみ短歌会', date:'2026-04-16T14:00', description:'14:00〜16:00 会場: 太白区アトリエトモ'},
  {id:'ev_ken_0418', type:'other', customName:'経営塾 第3講', date:'2026-04-18T08:30', description:'4/18〜19 8:30〜翌17:00 会場: 秋保木の家ロッジ村'},
  {id:'ev_ken_0422', type:'other', customName:'ゴルフ大会', date:'2026-04-22T08:30', description:'8:30〜 会場: 松島国際カントリークラブ'},
  {id:'ev_ken_0512', type:'other', customName:'第384回 定例役員会・地区会', date:'2026-05-12T12:45', description:'執行部会 11:00〜12:00 / 地区会 12:45〜13:45 / 定例役員会 13:55〜15:25\n会場: 東北福祉大学 東口キャンパス'},
  {id:'ev_ken_0513', type:'morning', customName:'特別MS', date:'2026-05-13T05:00', description:'5:00〜8:00 会場: 勾当台イーストビル2F'},
  {id:'ev_ken_0523', type:'other', customName:'経営塾 第4講', date:'2026-05-23T08:30', description:'5/23〜24 8:30〜翌17:00 会場: 勾当台イーストビル2F'},
];

// グローバルインスタンス
const store = new DataStore();
