/* Home page behaviour (frontend only). Uses CONFIG from config.js and helpers from app.js */
document.addEventListener("DOMContentLoaded", () => {
  const shop = CONFIG.shop, now = new Date();
  const dayNames = ["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
  const ico = (n, cls = "") => `<svg class="i ${cls}"><use href="#i-${n}"/></svg>`;

  /* nav + scroll progress */
  const burger = $("#burger"), menu = $("#menu");
  burger.addEventListener("click", () => { const o = menu.classList.toggle("open"); burger.setAttribute("aria-expanded", o); burger.textContent = o ? "✕" : "☰"; });
  $$("#menu a").forEach(a => a.addEventListener("click", () => menu.classList.remove("open")));
  const prog = $("#prog");
  addEventListener("scroll", () => { const h = document.documentElement; prog.style.width = (h.scrollTop / (h.scrollHeight - h.clientHeight) * 100) + "%"; }, { passive: true });

  /* open / closed pill */
  const h = dayHours(ymd(now)), m = now.getHours() * 60 + now.getMinutes();
  const isOpen = h && m >= toMin(h[0]) && m < toMin(h[1]);
  $("#openNow").textContent = isOpen ? `Open now until ${h[1]}` : h && m < toMin(h[0]) ? `Opens today at ${h[0]}` : "Closed now. Book for later";
  $("#openDot").classList.toggle("off", !isOpen);

  /* stats count-up */
  const openDays = Object.values(CONFIG.hours).filter(Boolean).length;
  [["stServices", CONFIG.services.length], ["stBarbers", CONFIG.barbers.length], ["stDays", openDays]].forEach(([id, n]) => {
    const el = $("#" + id); let i = 0; const step = Math.max(1, Math.ceil(n / 20));
    const t = setInterval(() => { i = Math.min(n, i + step); el.textContent = i; if (i >= n) clearInterval(t); }, 40);
  });

  if (CONFIG.barbers.length === 1) { $("#stBarbers").nextElementSibling.textContent = "barber"; $("#barberList").closest("section").querySelector("h2").innerHTML = "Meet your <span>barber</span>"; }

  /* ticker */
  const words = CONFIG.services.map(s => s.name).concat(["Book online", "No login needed", "Fresh fades"]);
  const tick = words.map(w => `<span>${esc(w)}</span>`).join("");
  $("#ticker").innerHTML = tick + tick;

  /* menu board */
  $("#serviceList").innerHTML = CONFIG.services.map((s, i) => `
    <a class="row" href="Bookings.html?service=${encodeURIComponent(s.id)}">
      <span class="nm">${esc(s.name)}${i === 1 ? '<span class="hot">Popular</span>' : ""}<small>${s.duration} min</small></span>
      <span class="ld"></span><span class="pr">R${s.price}</span></a>`).join("");

  /* quick-book card */
  const svcSel = $("#qbSvc"), barSel = $("#qbBarber"), daySel = $("#qbDay");
  svcSel.innerHTML = CONFIG.services.map(s => `<option value="${esc(s.id)}">${esc(s.name)} · R${s.price}</option>`).join("");
  barSel.innerHTML = `<option value="any">Any available</option>` + CONFIG.barbers.map(b => `<option value="${esc(b.id)}">${esc(b.name)}</option>`).join("");
  if (CONFIG.barbers.length === 1) { barSel.value = CONFIG.barbers[0].id; barSel.closest("label").style.display = "none"; }
  const label = (d, i) => i === 0 && d === ymd(now) ? "Today" : prettyDate(d);
  daySel.innerHTML = openDates().map((d, i) => `<option value="${d}">${label(d, i)}</option>`).join("");
  $("#qb").addEventListener("submit", e => {
    e.preventDefault();
    location.href = `Bookings.html?service=${encodeURIComponent(svcSel.value)}&barber=${encodeURIComponent(barSel.value)}&date=${daySel.value}`;
  });
  (async () => {
    const out = $("#nextFree span");
    try {
      if (CONFIG.firebase && DB.mode !== "cloud") { $("#nextFree").style.display = "none"; return; } // cloud wanted but not loaded
      const svc = CONFIG.services[0];
      for (const d of openDates()) {
        const slots = slotsFor(d, svc, "any", await DB.busy(d));
        if (slots.length) { out.innerHTML = `Next free time: <b>${d === ymd(now) ? "today" : prettyDate(d)} at ${slots[0].time}</b>`; return; }
      }
      out.textContent = "Fully booked for now. Check back soon.";
    } catch (e) { $("#nextFree").style.display = "none"; }
  })();

  /* story photo */
  const photos = CONFIG.gallery;
  $("#aboutPhoto").src = photos[0] || CONFIG.logo; $("#aboutLogo").src = CONFIG.logo;

  /* style finder */
  const STYLES = [
    { n: "Low Fade", svc: "fade", d: "A clean fade that starts low near the ears and neck and blends up into longer hair on top. Neat but not too sharp.", up: 60, look: 70 },
    { n: "Taper", svc: "fade", d: "Hair gets gradually shorter toward the neckline and ears. A classic, tidy look that suits work and weekends.", up: 50, look: 65 },
    { n: "Brush Cut", svc: "cut", d: "Short, even and easy. Hair is cut close all over, so there is almost nothing to style.", up: 20, look: 55 },
    { n: "3 Step Fade", svc: "fade", d: "Three clear levels of length, stepping from short to longer. Bold and easy to spot.", up: 75, look: 85 },
    { n: "Fade With Line", svc: "line", d: "A fade finished with a sharp line-up along the hairline for a crisp, defined edge.", up: 85, look: 95 }
  ];
  const chips = $("#styleChips"), panel = $("#stylePanel");
  function showStyle(i) {
    const s = STYLES[i], q = svcById(s.svc) ? `?service=${s.svc}` : "";
    $$(".chip", chips).forEach((c, j) => c.classList.toggle("on", j === i));
    panel.innerHTML = `<div><h3>${esc(s.n)}</h3><p class="muted" style="margin:8px 0 18px">${esc(s.d)}</p><a href="Bookings.html${q}" class="btn sm">Book this cut ${ico("arrow")}</a></div>
      <div class="meter"><span>Upkeep</span><div class="bar"><i style="width:${s.up}%"></i></div><span>Sharpness</span><div class="bar"><i style="width:${s.look}%"></i></div></div>`;
  }
  chips.innerHTML = STYLES.map((s, i) => `<button class="chip" type="button" data-i="${i}">${esc(s.n)}</button>`).join("");
  chips.addEventListener("click", e => { const b = e.target.closest(".chip"); if (b) showStyle(+b.dataset.i); });
  showStyle(0);

  /* barbers */
  $("#barberList").innerHTML = CONFIG.barbers.map(b => `
    <div class="barber"><div class="avatar">${esc(b.name.charAt(0).toUpperCase())}</div><h3>${esc(b.name)}</h3><p>Barber</p>
    <a href="Bookings.html?barber=${encodeURIComponent(b.id)}" class="btn sm">Book ${esc(b.name)}</a></div>`).join("");

  /* gallery + lightbox */
  $("#gallery").classList.toggle("many", photos.length >= 5);
  $("#gallery").innerHTML = photos.map(src => `<button type="button" data-src="${esc(src)}"><img src="${esc(src)}" alt="Modern Cutz cut" loading="lazy"></button>`).join("");
  const lb = $("#lightbox"), lbImg = $("img", lb);
  $("#gallery").addEventListener("click", e => { const b = e.target.closest("button"); if (b) { lbImg.src = b.dataset.src; lb.classList.add("open"); } });
  lb.addEventListener("click", () => lb.classList.remove("open"));
  document.addEventListener("keydown", e => { if (e.key === "Escape") lb.classList.remove("open"); });
  $("#shopVideo").src = CONFIG.video;

  /* reviews: only real ones from CONFIG.reviews = [{name, text}]. Nothing invented. */
  const rv = CONFIG.reviews || [];
  $("#reviewList").innerHTML = rv.length
    ? rv.map(r => `<div class="review"><div class="stars">${ico("star")}${ico("star")}${ico("star")}${ico("star")}${ico("star")}</div><p>“${esc(r.text)}”</p><p class="muted" style="margin-top:10px">${esc(r.name)}</p></div>`).join("")
    : `<div class="review empty" style="grid-column:1/-1"><div class="stars">${ico("star")}${ico("star")}${ico("star")}${ico("star")}${ico("star")}</div><p><b>Been in for a cut?</b></p><p class="muted">Tell us how it went. Your review will show up right here.</p><a class="btn sm" id="revWa">Send a review on WhatsApp</a></div>`;
  const revWa = $("#revWa"); if (revWa) revWa.href = `https://wa.me/${shop.whatsapp}?text=${encodeURIComponent("Hi Modern Cutz, here is my review: ")}`;

  /* hours + contact + map */
  $("#hours").innerHTML = [1,2,3,4,5,6,0].map(d => `<li class="${d === now.getDay() ? "today" : ""}"><span>${dayNames[d]}</span><span>${CONFIG.hours[d] ? CONFIG.hours[d].join(" - ") : "Closed"}</span></li>`).join("");
  $("#address").textContent = shop.address;
  if (shop.mapQuery) $("#map").innerHTML = `<iframe loading="lazy" title="Map" src="https://maps.google.com/maps?q=${encodeURIComponent(shop.mapQuery)}&output=embed"></iframe>`;
  $("#callBtn").href = "tel:" + digits(shop.phone); $("#callBtn span").textContent = "Call " + shop.phone;
  const wa = `https://wa.me/${shop.whatsapp}?text=${encodeURIComponent("Hi Modern Cutz, I'd like to book a haircut.")}`;
  $("#waBtn").href = wa; $("#mWa").href = wa; $("#waFloat").href = wa;
  const soc = [];
  if (shop.facebook) soc.push(`<a href="${esc(shop.facebook)}" target="_blank" rel="noopener">Facebook</a>`);
  if (shop.instagram) soc.push(`<a href="${esc(shop.instagram)}" target="_blank" rel="noopener">Instagram</a>`);
  if (shop.tiktok) soc.push(`<a href="${esc(shop.tiktok)}" target="_blank" rel="noopener">TikTok</a>`);
  $("#socials").innerHTML = soc.join("");
  $("#yr").textContent = now.getFullYear();

  /* reveal on scroll */
  const io = "IntersectionObserver" in window ? new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: .12 }) : null;
  $$(".reveal").forEach(el => io ? io.observe(el) : el.classList.add("in"));
});
