/* ===== ДЕМО ПОДАТОЦИ ЗА ТЕСТИРАЊЕ =====
   Залепи го ова во Console (F12) додека си на index.html или ostrov.html,
   притисни Enter, па оди/освежи ja ostrov.html да го видиш резултатот.
   Ова симулира 7 дена внесови наназад од денес. */

(function seedDemoData() {
  const STORAGE_KEY = 'ostrovi_dnevnik_v1';
  const entries = [];

  // [mood, sleepHours, socialRaw] за секој од последните 7 дена
  const demoDays = [
    [0.9,  8.5, 4],   // пред 6 дена - одличен ден
    [0.85, 7.5, 3],
    [0.6,  6.5, 2],   // еден послаб ден за реализам
    [0.85, 7.5, 3],
    [0.9,  8,   4],
    [0.85, 7,   4],
    [0.9,  8.5, 4],   // денес
  ];

  demoDays.forEach((d, i) => {
    const date = new Date();
    date.setDate(date.getDate() - (demoDays.length - 1 - i));
    const dateKey = `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;
    const [mood, sleepHours, socialRaw] = d;
    const sleepNorm = Math.min(1, Math.max(0, (sleepHours - 4) / 6));

    entries.push({
      date: dateKey,
      mood,
      sleepHours,
      sleep: sleepNorm,
      socialRaw,
      social: socialRaw / 4,
      note: ''
    });
  });

  localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
  console.log('✅ Демо-податоци внесени за', entries.length, 'дена. Освежи ja страницата.');
})();
