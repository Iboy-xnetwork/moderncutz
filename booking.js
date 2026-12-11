/* Booking page. No server: bookings are saved in this browser, and sent to the barber by WhatsApp / email. */
(function () {
  const S = { service: null, barber: "any", date: null, time: null, resched: null, found: null };
  const single = CONFIG.barbers.length === 1;
  if (single) S.barber = CONFIG.barbers[0].id;
  const MY = "mc_my";
  const myCodes = () => { try { return JSON.parse(localStorage.getItem(MY) || "[]"); } catch (e) { return []; } };
  const addMy = c => localStorage.setItem(MY, JSON.stringify([c, ...myCodes().filter(x => x !== c)].slice(0, 10)));
  const optCls = sel => "opt" + (sel ? " sel" : "");
  const rowsHTML = b => [["Service", `${esc(b.service)} · R${b.price}`], ["Barber", esc(barberName(b.barber))], ["Date", prettyDate(b.date)], ["Time", esc(b.time)], ["Name", esc(b.name)], ["Phone", esc(b.phone)]]
    .map(([k, v]) => `<div class="t-row"><span>${k}</span><b>${v}</b></div>`).join("");

  document.addEventListener("DOMContentLoaded", () => {
    if (DB.mode === "demo") $("#demoNote").classList.remove("hidden");
    if (single) $("#stepBarber").classList.add("hidden");
    const q = new URLSearchParams(location.search);   // links from the home page: ?service=&barber=&date=
    if (svcById(q.get("service"))) S.service = svcById(q.get("service"));
    if (q.get("barber") === "any" || CONFIG.barbers.some(b => b.id === q.get("barber"))) S.barber = single ? S.barber : q.get("barber");
    if (openDates().includes(q.get("date"))) S.date = q.get("date");
    renderServices(); renderBarbers(); renderDates(); loadTimes(); refresh(); renderMine();
    $("#form").addEventListener("submit", onSubmit);
    $("#form").addEventListener("input", refresh);
    $("#findForm").addEventListener("submit", onFind);
    $("#reschedBtn").addEventListener("click", startResched);
    $("#cancelBtn").addEventListener("click", onCancel);
    $("#keepOld").addEventListener("click", () => location.reload());
    $("#tCopy").addEventListener("click", () => { navigator.clipboard && navigator.clipboard.writeText($("#tCode").textContent); $("#tCopy").textContent = "Copied ✓"; });
  });

  /* ---- steps ---- */
  function renderServices() {
    $("#svc").innerHTML = CONFIG.services.map(s => `
      <button type="button" data-id="${s.id}" class="${optCls(S.service && S.service.id === s.id)}">
        <span style="display:block;font-weight:600">${esc(s.name)}</span><small>${s.duration} min · <b>R${s.price}</b></small></button>`).join("");
    $$("#svc button").forEach(b => b.onclick = () => { S.service = svcById(b.dataset.id); S.time = null; renderServices(); loadTimes(); refresh(); });
  }
  function renderBarbers() {
    const list = [{ id: "any", name: "Any available" }, ...CONFIG.barbers];
    $("#barbers").innerHTML = list.map(b => `<button type="button" data-id="${b.id}" class="${optCls(S.barber === b.id)}"><span style="font-weight:600">${esc(b.name)}</span></button>`).join("");
    $$("#barbers button").forEach(b => b.onclick = () => { S.barber = b.dataset.id; S.time = null; renderBarbers(); loadTimes(); refresh(); });
  }
  function renderDates() {
    $("#dates").innerHTML = openDates().map(d => {
      const dt = new Date(d + "T00:00");
      return `<button type="button" data-d="${d}" class="${optCls(S.date === d)}"><small>${dt.toLocaleDateString("en-ZA", { weekday: "short" })}</small><strong>${dt.getDate()}</strong><small>${dt.toLocaleDateString("en-ZA", { month: "short" })}</small></button>`;
    }).join("");
    $$("#dates button").forEach(b => b.onclick = () => { S.date = b.dataset.d; S.time = null; renderDates(); loadTimes(); refresh(); });
  }
  async function loadTimes() {
    const msg = $("#timesMsg"), box = $("#times");
    box.innerHTML = "";
    if (!S.service) { msg.textContent = "Choose a service first, then a day."; return; }
    if (!S.date) { msg.textContent = "Now choose a day."; return; }
    msg.textContent = "Checking free times...";
    let slots;
    try { slots = slotsFor(S.date, S.service, S.barber, await DB.busy(S.date), S.resched && S.resched.code); }
    catch (e) { msg.textContent = "Could not load times. Try again."; return; }
    if (!slots.length) { msg.textContent = "Fully booked for this day. Try another day."; return; }
    msg.textContent = `${slots.length} free times (${S.service.duration} min)`;
    box.innerHTML = slots.map(s => `<button type="button" data-t="${s.time}" class="${optCls(S.time === s.time)}">${s.time}</button>`).join("");
    $$("#times button").forEach(b => b.onclick = () => { S.time = b.dataset.t; loadTimes(); refresh(); });
  }

  function formOk() {
    if (S.resched) return true;
    const v = id => $("#" + id).value.trim();
    return v("name").length >= 2 && /^(\+27|0)\d{9}$/.test(v("phone").replace(/[\s-]/g, "")) && /^\S+@\S+\.\S+$/.test(v("email"));
  }
  function refresh() {
    const ready = S.service && S.date && S.time;
    $("#hSvc").classList.toggle("ok", !!S.service);
    $("#hBar").classList.toggle("ok", !!S.barber);
    $("#hWhen").classList.toggle("ok", !!(S.date && S.time));
    $("#hYou").classList.toggle("ok", !!ready && formOk());
    $("#summary").classList.toggle("hidden", !ready);
    if (ready) $("#summary").innerHTML = `<b>${esc(S.service.name)}</b> · R${S.service.price}<br>${prettyDate(S.date)} at <b>${S.time}</b>${single ? "" : " · " + (S.barber === "any" ? "first free barber" : esc(barberName(S.barber)))}`;
    $("#submit").disabled = !(ready && formOk());
    $("#submit").textContent = S.resched ? "Move my booking" : "Confirm booking";
  }
  const showMsg = t => { const m = $("#msg"); m.textContent = t; m.classList.toggle("hidden", !t); };

  /* ---- create / move ---- */
  async function onSubmit(e) {
    e.preventDefault(); showMsg("");
    if (!(S.service && S.date && S.time) || !formOk()) { showMsg("Please finish every step. Check your cell number and email."); return; }
    const btn = $("#submit"); btn.disabled = true; btn.textContent = "Booking...";
    try {
      const slot = slotsFor(S.date, S.service, S.barber, await DB.busy(S.date), S.resched && S.resched.code).find(s => s.time === S.time);
      if (!slot) { showMsg("Sorry, that time was just taken. Please pick another."); S.time = null; await loadTimes(); refresh(); return; }
      const base = { service: S.service.name, serviceId: S.service.id, price: S.service.price, duration: S.service.duration, barber: slot.barbers[0], date: S.date, time: S.time };
      let b, kind;
      if (S.resched) { b = await DB.update(S.resched.code, base); kind = "moved"; }
      else {
        b = { code: newCode(), ...base, name: $("#name").value.trim(), phone: $("#phone").value.trim(), email: $("#email").value.trim(), notes: $("#notes").value.trim(), status: "booked", createdAt: Date.now() };
        await DB.create(b); kind = "new"; addMy(b.code);
      }
      showTicket(b, kind);
    } catch (err) { console.error(err); showMsg("Something went wrong. Please try again or WhatsApp us."); refresh(); }
  }

  /* ---- confirmation ticket: shows the booking on the page + sends it ---- */
  function showTicket(b, kind) {
    ["#flow", "#manage", "#mine", "#demoNote"].forEach(s => $(s).classList.add("hidden"));
    $("#ticket").classList.remove("hidden");
    const bad = kind === "cancelled";
    $("#tIcon").textContent = bad ? "✕" : "✓"; $("#tIcon").classList.toggle("bad", bad);
    $("#tTitle").textContent = { new: "You're booked!", moved: "Booking moved", cancelled: "Booking deleted" }[kind];
    $("#tSub").textContent = bad ? "That time is free again." : "Keep your code. You need it to change or delete this booking.";
    $("#tCode").textContent = b.code; $("#tCopy").style.display = bad ? "none" : "";
    $("#tRows").innerHTML = rowsHTML(b);
    $("#tActions").innerHTML = `
      <a class="btn" id="aWa" target="_blank" rel="noopener" href="${waLink(bookingText(b, kind))}">${ico("chat")} Send to barber on WhatsApp</a>
      <a class="btn ghost" id="aMail" href="${mailLink(b, kind)}">${ico("mail")} Email it to the shop and me</a>
      ${bad ? "" : `<button class="btn ghost" id="aIcs" type="button">${ico("cal")} Add to my calendar</button>`}
      <button class="btn ghost" id="aNew" type="button">${bad ? "Make a new booking" : "Make another booking"}</button>`;
    const st = { saved: true, wa: false, mail: null };
    const draw = () => $("#tStatus").innerHTML = [
      `<li class="ok">${ico("check")}<span>Saved ${DB.mode === "cloud" ? "online" : "in this browser"}. The barber sees it on the barber page.</span></li>`,
      `<li class="${st.wa ? "ok" : "todo"}">${ico(st.wa ? "check" : "arrow")}<span>${st.wa ? "WhatsApp opened. Press send there." : "WhatsApp: tap \"Send to barber on WhatsApp\" below."}</span></li>`,
      `<li class="${st.mail === true ? "ok" : "todo"}">${ico(st.mail === true ? "check" : "arrow")}<span>${st.mail === true ? "Email sent automatically." : st.mail === "opened" ? "Email app opened. Press send there." : "Email: tap \"Email it\" below (or it sends itself once EmailJS is set up)."}</span></li>`
    ].join("");
    draw();
    $("#aWa").addEventListener("click", () => { st.wa = true; draw(); });
    $("#aMail").addEventListener("click", () => { if (st.mail !== true) { st.mail = "opened"; draw(); } });
    $("#aNew").addEventListener("click", () => location.href = "Bookings.html");
    const ics = $("#aIcs"); if (ics) ics.addEventListener("click", () => downloadICS(b));
    window.scrollTo({ top: 0, behavior: "smooth" });
    sendMail(b, kind).then(r => { if (r.sent) { st.mail = true; draw(); } });   // automatic email if EmailJS is set up
  }

  /* ---- my bookings on this device ---- */
  async function renderMine() {
    const codes = myCodes(); if (!codes.length) return;
    const list = (await Promise.all(codes.map(c => DB.get(c).catch(() => null)))).filter(b => b && b.status === "booked" && b.date >= ymd(new Date()));
    if (!list.length) return;
    $("#mine").classList.remove("hidden");
    $("#mineList").innerHTML = list.map(b => `<div class="mine-item">
      <div><b>${esc(b.service)}</b> · R${b.price}<br><span class="muted">${prettyDate(b.date)} at ${esc(b.time)} · code ${esc(b.code)}</span></div>
      <div class="acts"><button class="mini" data-c="${esc(b.code)}" data-a="move">Change</button><button class="mini del" data-c="${esc(b.code)}" data-a="del">Delete</button></div></div>`).join("");
    $$("#mineList button").forEach(btn => btn.onclick = () => { S.found = list.find(x => x.code === btn.dataset.c); btn.dataset.a === "move" ? startResched() : onCancel(); });
  }

  /* ---- find by code: change or delete ---- */
  async function onFind(e) {
    e.preventDefault();
    const code = $("#fCode").value.trim().toUpperCase(), ph = digits($("#fPhone").value).slice(-9), m = $("#fMsg");
    m.classList.add("hidden"); $("#found").classList.add("hidden");
    try {
      const b = code.length === 6 ? await DB.get(code) : null;
      if (!b || digits(b.phone).slice(-9) !== ph) { m.textContent = "We couldn't find that booking. Check the code and cell number."; m.classList.remove("hidden"); return; }
      S.found = b;
      $("#foundInfo").innerHTML = rowsHTML(b) + `<div class="t-row"><span>Status</span><b class="st ${esc(b.status)}">${esc(b.status)}</b></div>`;
      $("#foundBtns").classList.toggle("hidden", b.status !== "booked");
      $("#found").classList.remove("hidden");
    } catch (err) { m.textContent = "Could not search right now. Try again."; m.classList.remove("hidden"); }
  }
  function startResched() {
    const b = S.found; S.resched = b; S.service = svcById(b.serviceId) || S.service; S.barber = single ? S.barber : b.barber; S.date = null; S.time = null;
    $("#flow").classList.remove("hidden"); ["#manage", "#mine"].forEach(s => $(s).classList.add("hidden"));
    $("#fields").classList.add("hidden"); $("#keepOld").classList.remove("hidden");
    $("#hYou").textContent = "Confirm the change";
    renderServices(); renderBarbers(); renderDates(); loadTimes(); refresh();
    $("#stepWhen").scrollIntoView({ behavior: "smooth" });
  }
  async function onCancel() {
    if (!confirm("Delete this booking? That time will be free again.")) return;
    try { showTicket(await DB.update(S.found.code, { status: "cancelled" }), "cancelled"); }
    catch (err) { alert("Could not delete right now. Please call us."); }
  }
})();
