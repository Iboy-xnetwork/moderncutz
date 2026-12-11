/* Shared code: header/footer, data layer (Firebase or demo), availability, emails */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[c]));
const pad = n => String(n).padStart(2, "0");
const ymd = d => `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const toMin = t => { const [h, m] = t.split(":").map(Number); return h * 60 + m; };
const fmtMin = m => `${pad(Math.floor(m / 60))}:${pad(m % 60)}`;
const prettyDate = s => new Date(s + "T00:00").toLocaleDateString("en-ZA", { weekday: "short", day: "numeric", month: "short" });
const digits = s => String(s || "").replace(/\D/g, "");
const svcById = id => CONFIG.services.find(s => s.id === id);
const barberName = id => (CONFIG.barbers.find(b => b.id === id) || {}).name || "Any barber";

/* ---------- icons (one sprite for every page) ---------- */
const ico = (n, c = "") => `<svg class="i ${c}"><use href="#i-${n}"/></svg>`;
const SPRITE = {
  scissors: '<circle cx="6" cy="6" r="3"/><path d="M8.12 8.12 12 12"/><path d="M20 4 8.12 15.88"/><circle cx="6" cy="18" r="3"/><path d="M14.8 14.8 20 20"/>',
  phone: '<rect width="14" height="20" x="5" y="2" rx="2"/><path d="M12 18h.01"/>',
  lock: '<rect width="18" height="11" x="3" y="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
  mail: '<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>',
  repeat: '<path d="m17 2 4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14"/><path d="m7 22-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/>',
  call: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>',
  chat: '<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>',
  pin: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
  clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  cal: '<rect width="18" height="18" x="3" y="4" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  arrow: '<path d="M5 12h14M12 5l7 7-7 7"/>',
  star: '<path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z"/>',
  trash: '<path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
  copy: '<rect width="14" height="14" x="8" y="8" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>',
  pen: '<path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4z"/>',
  dl: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/><path d="M12 15V3"/>',
  x: '<path d="M18 6 6 18M6 6l12 12"/>',
  fb: '<path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/>',
  box: '<path d="M11 21.73a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73z"/><path d="M12 22V12"/><path d="m3.3 7 8.7 5 8.7-5"/>',
  eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>',
  target: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
  sparkle: '<path d="m12 3 1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/>',
  search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>'
};
function injectSprite() {
  if (document.getElementById("i-scissors")) return;
  const s = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  s.setAttribute("width", "0"); s.setAttribute("height", "0"); s.style.position = "absolute"; s.setAttribute("aria-hidden", "true");
  s.innerHTML = Object.entries(SPRITE).map(([k, v]) => `<symbol id="i-${k}" viewBox="0 0 24 24">${v}</symbol>`).join("");
  document.body.prepend(s);
}

/* ---------- header + footer (add <div id="site-header"></div> and <div id="site-footer"></div> to a page) ---------- */
const PAGES = [["Home","index.html"],["About Us","About Us.html"],["Contact Us","Contact Us.html"],["Products","Products.html"],["Bookings","Bookings.html"]];
function renderChrome() {
  injectSprite();
  const here = decodeURIComponent(location.pathname.split("/").pop() || "index.html");
  const head = $("#site-header");
  if (head) {
    head.innerHTML = `
      <div class="announce">${ico("scissors")} Book online in a minute. No login needed. <a href="Bookings.html">Book now</a></div>
      <header class="nav"><div class="wrap nav-in">
        <a href="index.html" class="brand"><img src="${CONFIG.logo}" alt="Modern Cutz logo"><span>Modern Cutz</span></a>
        <nav id="menu" class="menu" aria-label="Main">${PAGES.map(([n, h]) => `<a href="${h}" class="${h === here ? "active" : ""}">${n}</a>`).join("")}</nav>
        <a href="Bookings.html" class="btn sm nav-cta">Book a Cut</a>
        <button id="burger" class="burger" aria-label="Menu" aria-expanded="false">☰</button>
      </div></header>`;
    const burger = $("#burger"), menu = $("#menu");
    burger.addEventListener("click", () => { const o = menu.classList.toggle("open"); burger.setAttribute("aria-expanded", o); burger.textContent = o ? "✕" : "☰"; });
  }
  const foot = $("#site-footer");
  if (foot) {
    const wa = `https://wa.me/${CONFIG.shop.whatsapp}`;
    foot.innerHTML = `
      <footer><div class="wrap">
        <a href="index.html" class="brand"><img src="${CONFIG.logo}" alt=""><span>${esc(CONFIG.shop.name)}</span></a>
        <nav class="flinks">${PAGES.map(([n, h]) => `<a href="${h}">${n}</a>`).join("")}<a href="barber.html">Barber login</a></nav>
        <p class="flinks" style="margin-top:6px"><a href="tel:${digits(CONFIG.shop.phone)}">${esc(CONFIG.shop.phone)}</a><a href="${wa}">WhatsApp</a>${CONFIG.shop.facebook ? `<a href="${esc(CONFIG.shop.facebook)}" target="_blank" rel="noopener">Facebook</a>` : ""}</p>
        <p class="copy">© ${new Date().getFullYear()} ${esc(CONFIG.shop.name)} · Built by Umuzi Explorers</p>
      </div></footer>
      ${foot.dataset.fab ? `<div class="mbar"><a href="Bookings.html" class="btn">Book a Cut</a><a href="${wa}" class="btn ghost wa" aria-label="WhatsApp">${ico("chat")}</a></div><a href="${wa}" class="wafloat" aria-label="WhatsApp">${ico("chat")}</a>` : ""}`;
  }
}
if (typeof document !== "undefined") document.addEventListener("DOMContentLoaded", renderChrome);

/* ---------- availability ---------- */
function dayHours(dateStr) {
  if (CONFIG.closedDates.includes(dateStr)) return null;
  return CONFIG.hours[new Date(dateStr + "T00:00").getDay()] || null;
}
function openDates() {
  const out = [], d = new Date();
  for (let i = 0; i <= CONFIG.daysAhead; i++) {
    const s = ymd(new Date(d.getFullYear(), d.getMonth(), d.getDate() + i));
    if (dayHours(s)) out.push(s);
  }
  return out;
}
/* busy = [{barber,start,end,code}] in minutes. Returns [{time, barbers:[ids free]}] */
function slotsFor(dateStr, service, barberId, busy, ignoreCode, now = new Date()) {
  const h = dayHours(dateStr); if (!h || !service) return [];
  const open = toMin(h[0]), close = toMin(h[1]);
  const cand = barberId === "any" ? CONFIG.barbers.map(b => b.id) : [barberId];
  const live = busy.filter(x => x.code !== ignoreCode);
  const nowMin = now.getHours() * 60 + now.getMinutes();
  const out = [];
  for (let t = open; t + service.duration <= close; t += CONFIG.slotMinutes) {
    if (dateStr === ymd(now) && t < nowMin + 30) continue;
    const free = cand.filter(id => !live.some(x => x.barber === id && t < x.end && t + service.duration > x.start));
    if (free.length) out.push({ time: fmtMin(t), barbers: free });
  }
  return out;
}

/* ---------- data layer: Firebase (cloud) or localStorage (demo) ---------- */
const toBusy = b => ({ code: b.code, date: b.date, barber: b.barber, start: toMin(b.time), end: toMin(b.time) + b.duration });
const DB = (() => {
  const cloud = typeof window !== "undefined" && !!(CONFIG.firebase && window.firebase);
  let fs = null;
  if (cloud) { firebase.initializeApp(CONFIG.firebase); fs = firebase.firestore(); }
  const LS = "mc_bookings";
  const all = () => JSON.parse(localStorage.getItem(LS) || "[]");
  const save = a => localStorage.setItem(LS, JSON.stringify(a));
  return {
    mode: cloud ? "cloud" : "demo",
    async busy(date) {
      if (cloud) return (await fs.collection("busy").where("date", "==", date).get()).docs.map(d => d.data());
      return all().filter(b => b.date === date && b.status === "booked").map(toBusy);
    },
    async create(b) {
      if (cloud) {
        const batch = fs.batch();
        batch.set(fs.collection("bookings").doc(b.code), b);
        batch.set(fs.collection("busy").doc(b.code), toBusy(b));
        return batch.commit();
      }
      const a = all(); a.push(b); save(a);
    },
    async get(code) {
      if (cloud) { const d = await fs.collection("bookings").doc(code).get(); return d.exists ? d.data() : null; }
      return all().find(b => b.code === code) || null;
    },
    async update(code, patch) {
      const cur = await this.get(code); if (!cur) throw new Error("Booking not found");
      const next = { ...cur, ...patch };
      if (cloud) {
        const batch = fs.batch();
        batch.update(fs.collection("bookings").doc(code), patch);
        const busyRef = fs.collection("busy").doc(code);
        next.status === "booked" ? batch.set(busyRef, toBusy(next)) : batch.delete(busyRef);
        await batch.commit();
      } else save(all().map(b => b.code === code ? next : b));
      return next;
    },
    async list(fromDate) {
      let rows;
      if (cloud) rows = (await fs.collection("bookings").where("date", ">=", fromDate).orderBy("date").get()).docs.map(d => d.data());
      else rows = all().filter(b => b.date >= fromDate);
      return rows.sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
    },
    signIn: (e, p) => firebase.auth().signInWithEmailAndPassword(e, p),
    signOut: () => firebase.auth().signOut(),
    onAuth: cb => firebase.auth().onAuthStateChanged(cb)
  };
})();

/* ---------- booking codes + emails ---------- */
function newCode() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789", r = new Uint8Array(6);
  crypto.getRandomValues(r); return [...r].map(n => chars[n % chars.length]).join("");
}
function mailText(b, kind, forShop) {
  const what = { new: "is confirmed", moved: "was moved", cancelled: "was cancelled" }[kind];
  const lines = [`${b.service} with ${barberName(b.barber)}`, `${prettyDate(b.date)} at ${b.time}`, `Price: R${b.price}`];
  if (forShop) return `Booking ${what}.\n\nClient: ${b.name}\nPhone: ${b.phone}\nEmail: ${b.email}\n${lines.join("\n")}\nNotes: ${b.notes || "-"}\nCode: ${b.code}`;
  return `Hi ${b.name},\n\nYour booking ${what}.\n\n${lines.join("\n")}\nBooking code: ${b.code}\n\nTo move or cancel, open our Bookings page and use your code.\n${CONFIG.shop.name} · ${CONFIG.shop.phone}`;
}
async function sendMail(b, kind) {
  const e = CONFIG.emailjs;
  if (!e.publicKey || typeof emailjs === "undefined") return { sent: false, reason: "EmailJS not set up yet" };
  emailjs.init({ publicKey: e.publicKey });
  const subj = { new: "Booking confirmed", moved: "Booking moved", cancelled: "Booking cancelled" }[kind] + " - " + CONFIG.shop.name;
  const jobs = [];
  if (b.email) jobs.push(emailjs.send(e.serviceId, e.templateId, { to_email: b.email, subject: subj, message: mailText(b, kind, false) }));
  if (CONFIG.shop.notifyEmail) jobs.push(emailjs.send(e.serviceId, e.templateId, { to_email: CONFIG.shop.notifyEmail, subject: "[Barber] " + subj, message: mailText(b, kind, true) }));
  const r = await Promise.allSettled(jobs);
  return { sent: r.length > 0 && r.every(x => x.status === "fulfilled") };
}

/* ---------- send a booking by WhatsApp, email or calendar (no server needed) ---------- */
function bookingText(b, kind = "new") {
  const title = { new: "NEW BOOKING", moved: "BOOKING MOVED", cancelled: "BOOKING CANCELLED" }[kind];
  return `${title} - ${CONFIG.shop.name}\n\nName: ${b.name}\nPhone: ${b.phone}\nService: ${b.service} (R${b.price}, ${b.duration} min)\nBarber: ${barberName(b.barber)}\nDate: ${prettyDate(b.date)} (${b.date})\nTime: ${b.time}\n${b.notes ? "Notes: " + b.notes + "\n" : ""}Booking code: ${b.code}`;
}
const waLink = (text, num = CONFIG.shop.whatsapp) => `https://wa.me/${num}?text=${encodeURIComponent(text)}`;
const mailLink = (b, kind = "new") => {
  const subj = { new: "New booking", moved: "Booking moved", cancelled: "Booking cancelled" }[kind] + " - " + b.name + ", " + b.date + " " + b.time;
  return `mailto:${CONFIG.shop.notifyEmail}?cc=${encodeURIComponent(b.email || "")}&subject=${encodeURIComponent(subj)}&body=${encodeURIComponent(bookingText(b, kind))}`;
};
function downloadICS(b) {
  const z = n => String(n).padStart(2, "0"), d = b.date.replace(/-/g, "");
  const st = toMin(b.time), en = st + b.duration, hm = m => z(Math.floor(m / 60)) + z(m % 60) + "00";
  const n = new Date(), stamp = `${n.getUTCFullYear()}${z(n.getUTCMonth() + 1)}${z(n.getUTCDate())}T${z(n.getUTCHours())}${z(n.getUTCMinutes())}${z(n.getUTCSeconds())}Z`;
  const ics = ["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//Modern Cutz//Booking//EN","BEGIN:VEVENT",`UID:${b.code}@moderncutz`,`DTSTAMP:${stamp}`,
    `DTSTART:${d}T${hm(st)}`,`DTEND:${d}T${hm(en)}`,`SUMMARY:${b.service} at ${CONFIG.shop.name}`,`LOCATION:${CONFIG.shop.address}`,
    `DESCRIPTION:Booking code ${b.code} with ${barberName(b.barber)}`,"END:VEVENT","END:VCALENDAR"].join("\r\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([ics], { type: "text/calendar" })); a.download = `moderncutz-${b.code}.ics`;
  document.body.appendChild(a); a.click(); a.remove();
}
