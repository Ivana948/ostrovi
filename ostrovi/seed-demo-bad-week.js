/* ===== ДЕМО ПОДАТОЦИ — ЛОША НЕДЕЛА =====
   Залепи во Console (F12), Enter, па освежи ja ostrov.html.
   Симулира тежок стресен период: малку сон, ниско расположение, слаба поврзаност. */

(function seedBadWeek() {
  const STORAGE_KEY = 'ostrovi_dnevnik_v1';
  const entries = [];

  // [mood, sleepHours, socialRaw]
  const demoDays = [
    [0.35, 5,   1],
    [0.1,  4,   0],   // многу лош ден
    [0.35, 4.5, 1],
    [0.1,  3.5, 0],   // многу лош ден
    [0.35, 5,   1],
    [0.1,  4,   0],
    [0.35, 5.5, 1],   // денес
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
  console.log('⚠️ Внесена лоша недела —', entries.length, 'дена. Освежи ja страницата.');
})();
