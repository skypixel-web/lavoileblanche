/* =========================================================
   LIVE LAYER: sunset clock + evening mode, WhatsApp booking.
   Loaded after script.js.
   ========================================================= */
(() => {
  const WA_NUMBER = '94763883497';   // From the current menu. Confirm it takes WhatsApp.
  const LAT = 6.8390, LON = 79.8630; // Mount Lavinia beach
  const TZ = 'Asia/Colombo';
  const params = new URLSearchParams(location.search);
  const rad = Math.PI / 180;

  // ---------- Sunset clock (sunrise equation) ----------
  function sunTimes(ms) {
    const jd = ms / 86400000 + 2440587.5;
    const n = Math.round(jd - 2451545.0 + 0.0008);
    const Js = n - LON / 360;
    const M = (357.5291 + 0.98560028 * Js) % 360;
    const C = 1.9148 * Math.sin(M * rad) + 0.02 * Math.sin(2 * M * rad) + 0.0003 * Math.sin(3 * M * rad);
    const L = (M + C + 180 + 102.9372) % 360;
    const Jt = 2451545.0 + Js + 0.0053 * Math.sin(M * rad) - 0.0069 * Math.sin(2 * L * rad);
    const dec = Math.asin(Math.sin(L * rad) * Math.sin(23.4397 * rad));
    const w = Math.acos((Math.sin(-0.833 * rad) - Math.sin(LAT * rad) * Math.sin(dec)) /
                        (Math.cos(LAT * rad) * Math.cos(dec))) / rad;
    const toMs = j => (j - 2440587.5) * 86400000;
    return { rise: toMs(Jt - w / 360), set: toMs(Jt + w / 360) };
  }
  const fmtTime = ms => new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit', hour12: true, timeZone: TZ })
    .format(ms).replace(/\s?(AM|PM)/, (_, p) => ' ' + p.toLowerCase());

  const sunLine = document.getElementById('sunLine');
  const sunFoot = document.getElementById('sunFoot');
  function updateSun() {
    const now = Date.now();
    const { rise, set } = sunTimes(now);
    let evening = now >= set || now < rise;
    if (params.get('mode') === 'evening') evening = true;
    if (params.get('mode') === 'day') evening = false;
    document.body.classList.toggle('evening', evening);

    const setTxt = fmtTime(set);
    const mins = Math.round((set - now) / 60000);
    let msg;
    if (evening) msg = `The sun set at ${setTxt} · the lanterns are on`;
    else if (mins > 0 && mins <= 60) msg = `Sunset in ${mins} min · ${setTxt} · come down to the beach`;
    else msg = `Sunset on the beach today · ${setTxt}`;
    if (sunLine) sunLine.innerHTML = `<span class="sun-dot"></span>${msg}`;
    if (sunFoot) sunFoot.textContent = `${setTxt}, straight out over the sea`;
  }
  updateSun();
  setInterval(updateSun, 60000);

  // ---------- WhatsApp booking form ----------
  const form = document.getElementById('bookForm');
  if (form) {
    const timeSel = document.getElementById('bookTime');
    for (let m = 12 * 60; m <= 22 * 60; m += 30) {
      const h = Math.floor(m / 60), mm = m % 60;
      const label = `${((h + 11) % 12) + 1}:${String(mm).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`;
      timeSel.add(new Option(label, label, false, m === 19 * 60));
    }
    const guestSel = document.getElementById('bookGuests');
    for (let g = 1; g <= 12; g++) guestSel.add(new Option(g === 1 ? '1 guest' : `${g} guests`, String(g), false, g === 2));
    guestSel.add(new Option('More than 12', 'More than 12'));

    const today = new Intl.DateTimeFormat('en-CA', { timeZone: TZ }).format(new Date()); // YYYY-MM-DD
    form.elements.date.min = today;
    form.elements.date.value = today;

    const msg = document.getElementById('formMsg');
    form.addEventListener('submit', e => {
      e.preventDefault();
      const f = form.elements;
      msg.textContent = '';
      if (!f.date.value || f.date.value < today) { msg.textContent = 'Please pick a date from today onwards.'; f.date.focus(); return; }
      if (!f.name.value.trim()) { msg.textContent = 'Please add your name so we know who to expect.'; f.name.focus(); return; }
      const d = new Date(f.date.value + 'T12:00:00');
      const dateTxt = d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
      const lines = [
        "Hello La Voile Blanche! I'd like to book a table.",
        `Date: ${dateTxt}`,
        `Time: ${f.time.value}`,
        `Guests: ${f.guests.value}`,
        `Name: ${f.name.value.trim()}`
      ];
      if (f.note.value.trim()) lines.push(`Note: ${f.note.value.trim()}`);
      window.open(`https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(lines.join('\n'))}`, '_blank', 'noopener');
    });
  }
})();
