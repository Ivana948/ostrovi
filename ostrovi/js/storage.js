/* storage.js — споделена логика за "Острови"
   Чува дневни внесови во localStorage и пресметува состојба на островот. */

const STORAGE_KEY = 'ostrovi_dnevnik_v1';

const Storage = {
  getAll() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      console.error('Грешка при читање:', e);
      return [];
    }
  },

  saveEntry(entry) {
    const all = Storage.getAll();
    const todayKey = entry.date;
    const filtered = all.filter(e => e.date !== todayKey); // еден внес по ден
    filtered.push(entry);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
  },

  getLastNDays(n) {
    const all = Storage.getAll().sort((a, b) => a.date.localeCompare(b.date));
    return all.slice(-n);
  },

  todayKey() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`; // локален датум, не UTC (важно близу полноќ)
  },

  getToday() {
    return Storage.getAll().find(e => e.date === Storage.todayKey()) || null;
  }
};

/* Пресметка на "здравјето" на островот врз последните 7 дена */
function computeIslandState() {
  const week = Storage.getLastNDays(7);
  if (week.length === 0) {
    return { mood: 0.5, sleep: 0.5, social: 0.5, hasData: false };
  }
  const avg = key => week.reduce((sum, e) => sum + (e[key] ?? 0.5), 0) / week.length;
  return {
    mood: avg('mood'),     // 0..1
    sleep: avg('sleep'),   // 0..1 (нормализирано од часови)
    social: avg('social'), // 0..1
    hasData: true,
    days: week.length
  };
}
