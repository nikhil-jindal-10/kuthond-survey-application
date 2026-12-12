/*
 * =========================================================
 * FIELDWORK APP - FIELD FINDINGS & ATR (findings.js, v20.33)
 * =========================================================
 * Loaded after app.js. Home -> FIELD FINDINGS & ATR. Five kinds:
 *   Wrong tariff (photos required), Duplicate connection (2-3 accounts),
 *   BCD not ledgerized (no account: consumer details + photos),
 *   ATR of defaulter list, General remark (account ID required).
 * Saved on the phone first (works offline), then sent to the sheet
 * "Field Findings" of the subdivision (findings.gs); photos to R2.
 * Each kind's fields become columns of that sheet (by column name).
 */
(() => {
  const USE_OPTS = [["Domestic", "Domestic(घरेलू)"], ["Commercial (shop / office)", "Commercial - shop / office(व्यावसायिक - दुकान / ऑफिस)"],
    ["Industrial (chakki / workshop)", "Industrial - chakki / workshop(औद्योगिक - चक्की / वर्कशॉप)"], ["Agriculture / tubewell", "Agriculture / tubewell(कृषि / नलकूप)"],
    ["Private school", "Private school(निजी स्कूल)"], ["Government / institution", "Government / institution(सरकारी / संस्था)"], ["Other", "Other(अन्य)"]];
  const DUP_REASONS = [["Two or more connections on the same premises", "Two or more connections on the same premises(एक ही परिसर पर दो/अधिक कनेक्शन)"],
    ["Old connection not made PD", "Old connection not made PD(पुराना कनेक्शन PD नहीं हुआ)"],
    ["Two accounts of the same person", "Two accounts of the same person(एक ही व्यक्ति के दो खाते)"], ["Other", "Other(अन्य)"]];

  /* field kinds: chips | text | number | date | mobile | textarea | photo ; col = column in the sheet */
  const KINDS = {
    WRONG_TARIFF: {
      name: "Wrong tariff connection", label: "WRONG TARIFF(गलत टैरिफ)", account: "required",
      fields: [
        { key: "use", kind: "chips", label: "Actual use at the premises(परिसर में वास्तविक उपयोग)", col: "Actual Use", options: USE_OPTS, required: true },
        { key: "activity", kind: "text", label: "What activity did you see?(क्या गतिविधि दिखी?)", col: "Activity Seen", placeholder: "e.g. grocery shop, atta chakki, dhaba", required: true },
        { key: "photos", kind: "photo", label: "Photos of the premises, 1 to 3(परिसर की फोटो, 1 से 3)", col: "Photo", max: 3, required: true }
      ]
    },
    DUPLICATE: {
      name: "Duplicate connection", label: "DUPLICATE CONNECTION(डुप्लीकेट कनेक्शन)", account: "duplicate",
      intro: "Enter all accounts of the same premises / person.(एक ही परिसर / व्यक्ति के सभी खाते डालें।)",
      fields: [
        { key: "reason", kind: "chips", label: "Reason(कारण)", col: "Reason", options: DUP_REASONS, required: true },
        { key: "inUse", kind: "inuse", label: "Which account is in use now?(अभी कौन-सा खाता इस्तेमाल में है?)", col: "Account In Use" },
        { key: "photos", kind: "photo", label: "Photo, if needed(फोटो, यदि आवश्यक)", col: "Photo", max: 1 }
      ]
    },
    BCD_NOT_LEDGERIZED: {
      name: "BCD not ledgerized", label: "BCD NOT LEDGERIZED(BCD - लेजराइज़ नहीं)", account: "none",
      intro: "Connection was given but no account was made in billing.(कनेक्शन दिया गया है पर बिलिंग सिस्टम में खाता नहीं बना।)",
      fields: [
        { key: "name", kind: "text", label: "Consumer name(उपभोक्ता का नाम)", col: "Consumer Name", required: true },
        { key: "father", kind: "text", label: "Father / husband name(पिता / पति का नाम)", col: "Father/Husband" },
        { key: "address", kind: "text", label: "Address / village(पता / गाँव)", col: "Address / Village", required: true },
        { key: "mobile", kind: "mobile", label: "Mobile number(मोबाइल नंबर)", col: "Mobile" },
        { key: "regNo", kind: "text", label: "Receipt / application number(रसीद / आवेदन नंबर)", col: "Receipt / Application No", upper: true },
        { key: "connDate", kind: "date", label: "Connection date(कनेक्शन की तारीख)", col: "Connection Date" },
        { key: "meterNo", kind: "text", label: "Meter number(मीटर नंबर)", col: "Meter No (site)", upper: true },
        { key: "load", kind: "number", label: "Load, kW(भार, kW)", col: "Load kW" },
        { key: "use", kind: "chips", label: "Use(उपयोग)", col: "Use", options: USE_OPTS },
        { key: "photos", kind: "photo", label: "Photos of the premises, 1 to 3(परिसर की फोटो, 1 से 3)", col: "Premises Photo", max: 3, required: true },
        { key: "receipt", kind: "photo", label: "Photo of the connection receipt, if any(कनेक्शन रसीद की फोटो, वैकल्पिक)", col: "Receipt Photo", max: 1 },
        { key: "meterPhoto", kind: "photo", label: "Photo of the meter number, if any(मीटर नंबर की फोटो, वैकल्पिक)", col: "Meter Photo", max: 1 }
      ]
    },
    ATR: {
      name: "ATR of defaulter list", label: "ATR OF DEFAULTER LIST(बकायेदार सूची की ATR)", account: "required",
      fields: [
        { key: "atr", kind: "textarea", label: "Action taken report(की गई कार्यवाही)", col: "Action Taken", required: true, placeholder: "Write the action taken on this consumer" },
        { key: "photos", kind: "photo", label: "Photo, if needed(फोटो, यदि आवश्यक)", col: "Photo", max: 1 }
      ]
    },
    GENERAL: {
      name: "General remark", label: "GENERAL REMARK(सामान्य टिप्पणी)", account: "required",
      fields: [
        { key: "note", kind: "textarea", label: "Remark(टिप्पणी)", col: "Finding", required: true, placeholder: "Write what you found" },
        { key: "photos", kind: "photo", label: "Photo, if needed(फोटो, यदि आवश्यक)", col: "Photo", max: 1 }
      ]
    }
  };
  const ORDER = ["WRONG_TARIFF", "DUPLICATE", "BCD_NOT_LEDGERIZED", "ATR", "GENERAL"];
  const DB_NAME = "FieldworkFindings", STORE = "findings", KEEP_DAYS = 30;
  const e = v => escapeHtml(String(v == null ? "" : v));
  const h = (tag, attrs, html) => { const el = document.createElement(tag); Object.assign(el, attrs || {}); if (html != null) el.innerHTML = html; return el; };

  /* ---------- screens ---------- */
  const moduleCard = h("section", { id: "findingsModuleCard", className: "card" },
    "<h2>Field Findings & ATR(फील्ड निष्कर्ष व ATR)</h2>" +
    '<div class="survey-type-grid">' + ORDER.map(k =>
      '<button class="survey-type-btn ff-kind-btn" type="button" data-kind="' + k + '">' + KINDS[k].label + "</button>").join("") + "</div>" +
    '<button id="ffMyBtn" class="secondary" type="button">MY ENTRIES(मेरी प्रविष्टियाँ)</button>' +
    '<div id="ffPendingLine" class="muted"></div>');
  const card = h("section", { id: "findingsCard", className: "card hidden" },
    '<div class="pg-top"><h2 id="ffTitle">Field Findings & ATR</h2>' +
    '<button id="ffBackBtn" class="small-btn" type="button">BACK(वापस)</button></div>' +
    '<div id="ffForm"></div>' +
    '<button id="ffSaveBtn" class="primary" type="button">SAVE(सेव करें)</button>' +
    '<div id="ffStatus" class="status"></div>');
  const listCard = h("section", { id: "findingsListCard", className: "card hidden" },
    '<div class="pg-top"><h2>My entries, last ' + KEEP_DAYS + ' days(मेरी प्रविष्टियाँ)</h2>' +
    '<button id="ffListBackBtn" class="small-btn" type="button">BACK(वापस)</button></div>' +
    '<div id="ffListInfo" class="muted"></div>' +
    '<button id="ffUploadBtn" class="secondary hidden" type="button">UPLOAD NOW(अभी अपलोड करें)</button>' +
    '<div id="ffListStatus" class="status"></div><div id="ffList"></div>');

  const anchor = $("phoneCallingModuleCard") || $("consumerLookupModuleCard");
  if (anchor) anchor.insertAdjacentElement("afterend", moduleCard); else document.body.appendChild(moduleCard);
  moduleCard.insertAdjacentElement("afterend", listCard);
  moduleCard.insertAdjacentElement("afterend", card);

  document.head.appendChild(h("style", null,
    ".ff-chips{display:flex;flex-wrap:wrap;gap:8px;margin:4px 0 6px}" +
    ".ff-chip{flex:1 1 calc(50% - 8px);min-width:130px;margin:0;border:1.5px solid #cbd5e1;background:#fff;color:#1e293b;border-radius:10px;padding:10px 8px;font-size:14px;font-weight:600;text-transform:none}" +
    ".ff-chip.on{border-color:#0f766e;background:#ccfbf1;color:#0f766e}" +
    ".ff-req{color:#b91c1c}.ff-acc{border-left:4px solid #0d9488;padding-left:10px;margin:10px 0}" +
    ".ff-row{display:flex;gap:8px;align-items:center}.ff-row input{flex:1}.ff-row .small-btn{margin:0;white-space:nowrap}" +
    ".ff-photos{display:flex;flex-wrap:wrap;gap:8px;margin:4px 0}" +
    ".ff-ph{position:relative;width:92px;height:92px;border-radius:8px;overflow:hidden;border:1px solid #e2e8f0}" +
    ".ff-ph img{width:100%;height:100%;object-fit:cover}" +
    ".ff-ph button{position:absolute;top:2px;right:2px;margin:0;padding:0;width:26px;height:26px;border-radius:50%;background:#000a;color:#fff;font-size:15px}" +
    ".ff-add{position:relative;width:92px;height:92px;border:2px dashed #94a3b8;border-radius:8px;display:flex;align-items:center;justify-content:center;text-align:center;color:#0f766e;font-size:12.5px;font-weight:700}" +
    ".ff-add input{position:absolute;inset:0;opacity:0;width:100%;height:100%;padding:0;margin:0}" +
    ".ff-item{border:1px solid #e2e8f0;border-radius:8px;padding:8px 10px;margin:6px 0;font-size:13px}" +
    ".ff-tag{display:inline-block;font-size:11px;font-weight:700;border-radius:10px;padding:1px 8px;margin-left:6px}" +
    ".ff-ok{background:#dcfce7;color:#166534}.ff-wait{background:#fef3c7;color:#92400e}"));

  if (typeof MAIN_VIEW_IDS !== "undefined") {
    ["findingsModuleCard", "findingsCard", "findingsListCard"].forEach(id => { if (MAIN_VIEW_IDS.indexOf(id) === -1) MAIN_VIEW_IDS.push(id); });
  }
  if (typeof showMainView === "function") {
    const baseShow = showMainView;
    showMainView = function (view) {          /* the home screen also shows this section */
      baseShow(view);
      if (view === "home") moduleCard.classList.remove("hidden");
    };
  }

  /* ---------- storage on the phone ---------- */
  let dbPromise = null;
  function db() {
    if (!dbPromise) dbPromise = new Promise((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => { if (!req.result.objectStoreNames.contains(STORE)) req.result.createObjectStore(STORE, { keyPath: "finding_id" }); };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => { dbPromise = null; reject(req.error); };
    });
    return dbPromise;
  }
  const tx = async (mode, fn) => { const d = await db(); return new Promise((res, rej) => { const t = d.transaction(STORE, mode); const r = fn(t.objectStore(STORE)); t.oncomplete = () => res(r && r.result); t.onerror = () => rej(t.error); }); };
  const put = rec => tx("readwrite", s => s.put(rec));
  const del = id => tx("readwrite", s => s.delete(id));
  const mine = async () => ((await tx("readonly", s => s.getAll())) || []).filter(r => String(r.user_id || "") === String(state.userId || ""));

  /* ---------- form parts ---------- */
  function question(label, required, el) {
    const w = h("div");
    w.appendChild(h("label", null, e(label) + (required ? ' <span class="ff-req">*</span>' : "")));
    w.appendChild(el);
    return w;
  }
  function chips(options, onChange) {
    const box = h("div", { className: "ff-chips" });
    const o = { el: box, value: "" };
    options.forEach(([v, label]) => {
      const b = h("button", { type: "button", className: "ff-chip" }, e(label));
      b.addEventListener("click", () => {
        o.value = o.value === v ? "" : v;
        box.querySelectorAll(".ff-chip").forEach(x => x.classList.toggle("on", x === b && o.value === v));
        if (onChange) onChange();
      });
      box.appendChild(b);
    });
    return o;
  }
  /* photos made smaller on the phone (about 1280 px, JPEG) */
  async function shrink(file) {
    try {
      const bmp = await createImageBitmap(file);
      const s = Math.min(1, 1280 / Math.max(bmp.width, bmp.height));
      const cv = h("canvas", { width: Math.round(bmp.width * s), height: Math.round(bmp.height * s) });
      cv.getContext("2d").drawImage(bmp, 0, 0, cv.width, cv.height);
      return (await new Promise(r => cv.toBlob(r, "image/jpeg", 0.75))) || file;
    } catch (err) { return file; }
  }
  function photoPicker(max) {
    const box = h("div", { className: "ff-photos" });
    const o = { el: box, photos: [] };
    const draw = () => {
      box.innerHTML = "";
      o.photos.forEach((b, i) => {
        const ph = h("div", { className: "ff-ph" });
        ph.appendChild(h("img", { src: URL.createObjectURL(b), alt: "" }));
        const x = h("button", { type: "button" }, "×");
        x.addEventListener("click", () => { o.photos.splice(i, 1); draw(); });
        ph.appendChild(x);
        box.appendChild(ph);
      });
      if (o.photos.length < max) {
        const add = h("label", { className: "ff-add" }, "+ PHOTO<br>(फोटो)");
        const inp = h("input", { type: "file", accept: "image/*" });
        inp.setAttribute("capture", "environment");
        inp.addEventListener("change", async () => {
          const f = inp.files && inp.files[0];
          if (f) { o.photos.push(await shrink(f)); draw(); }
        });
        add.appendChild(inp);
        box.appendChild(add);
      }
    };
    draw();
    return o;
  }
  function consumerHtml(c) {
    const npl = typeof nplTag === "function" ? nplTag(c) : "";
    const row = (l, v) => "<div><span>" + e(l) + "</span><b>" + (String(v == null ? "" : v).trim() ? e(v) : "—") + "</b></div>";
    return '<div class="details">' + row("Name", c.NAME) + row("Father / husband", c.FATHER_NAME) + row("Village", c.feeded_village_name) +
      row("Substation / feeder", [c.SUBSTATION, c.FEEDER].filter(Boolean).join(" / ")) + row("Tariff (supply type) / load", [c.SUPPLY_TYPE, c.LOAD].filter(Boolean).join(" / ")) +
      row("Connection status", c.CONNECTION_STATUS) + row("Meter no", c.METER_NO) + row("Total outstanding", c.TOTAL_OUTSTANDING) +
      (npl ? row("Office list", npl) : "") + "</div>";
  }
  /* account ID: looked up in the Master Data on this phone; if not there, the name is typed */
  function accountField(label, onChange) {
    const wrap = h("div", { className: "ff-acc" });
    const inp = h("input", { inputMode: "numeric", placeholder: "Account ID" });
    const btn = h("button", { type: "button", className: "small-btn" }, "FIND(खोजें)");
    const row = h("div", { className: "ff-row" }); row.appendChild(inp); row.appendChild(btn);
    wrap.appendChild(question(label, true, row));
    const out = h("div");
    const nameIn = h("input", { placeholder: "Consumer name" });
    const nameQ = question("Not in the Master Data on this phone: write the consumer name(उपभोक्ता का नाम लिखें)", true, nameIn);
    nameQ.classList.add("hidden");
    wrap.appendChild(out); wrap.appendChild(nameQ);
    const st = { el: wrap, acct: "", consumer: null, looked: "", nameIn: nameIn, input: inp };
    const look = async () => {
      const a = inp.value.replace(/\D/g, "");
      inp.value = a;
      if (a === st.looked) return;
      st.acct = a; st.looked = a; st.consumer = null; out.innerHTML = ""; nameQ.classList.add("hidden");
      if (a.length < 5) { if (onChange) onChange(); return; }
      const c = state.masterReady ? await getMasterByAccountInput(a).catch(() => null) : null;
      if (inp.value !== a) return;
      st.consumer = c;
      if (c) out.innerHTML = consumerHtml(c); else nameQ.classList.remove("hidden");
      if (typeof applyLanguage === "function") applyLanguage();
      if (onChange) onChange();
    };
    btn.addEventListener("click", look);
    inp.addEventListener("change", look);
    inp.addEventListener("input", () => { inp.value = inp.value.replace(/\D/g, ""); if (inp.value.length >= 10) look(); });
    st.check = async () => { await look(); };
    return st;
  }

  /* ---------- one form ---------- */
  let form = null;
  function openForm(kind) {
    const spec = KINDS[kind];
    showMainView("findingsCard");
    window.scrollTo(0, 0);
    $("ffTitle").textContent = spec.label;
    setStatus("ffStatus", "");
    const box = $("ffForm");
    box.innerHTML = "";
    if (spec.intro) box.appendChild(h("p", { className: "muted" }, e(spec.intro)));
    form = { kind: kind, spec: spec, accounts: [], ctl: {} };

    const inUseWrap = h("div");
    let inUse = null;
    const redrawInUse = () => {
      if (kind !== "DUPLICATE") return;
      const prev = inUse ? inUse.value : "";
      const opts = form.accounts.filter(a => a.acct).map((a, i) => [a.acct, "Account " + (i + 1) + ": " + a.acct]);
      opts.push(["All in use", "All in use(सभी चालू हैं)"], ["Do not know", "Do not know(पता नहीं)"]);
      inUse = chips(opts);
      if (opts.some(o => o[0] === prev)) { inUse.value = prev; inUse.el.querySelectorAll(".ff-chip")[opts.findIndex(o => o[0] === prev)].classList.add("on"); }
      inUseWrap.innerHTML = "";
      inUseWrap.appendChild(question("Which account is in use now?(अभी कौन-सा खाता इस्तेमाल में है?)", false, inUse.el));
      form.ctl.inUse = { f: spec.fields.find(f => f.key === "inUse"), get: () => inUse.value };
      if (typeof applyLanguage === "function") applyLanguage();
    };

    if (spec.account === "required") {
      form.accounts.push(accountField("Account ID(खाता संख्या)"));
      box.appendChild(form.accounts[0].el);
    } else if (spec.account === "duplicate") {
      const accWrap = h("div");
      box.appendChild(accWrap);
      const add = () => {
        const n = form.accounts.length + 1;
        const a = accountField("Account ID " + n + "(खाता संख्या " + n + ")", redrawInUse);
        form.accounts.push(a);
        accWrap.appendChild(a.el);
        if (form.accounts.length >= 3) addBtn.classList.add("hidden");
        redrawInUse();
      };
      const addBtn = h("button", { type: "button", className: "secondary" }, "+ ADD A THIRD ACCOUNT(तीसरा खाता जोड़ें)");
      addBtn.addEventListener("click", add);
      add(); add();
      box.appendChild(addBtn);
    }

    spec.fields.forEach(f => {
      if (f.kind === "inuse") { box.appendChild(inUseWrap); redrawInUse(); return; }
      let el, get;
      if (f.kind === "chips") { const c = chips(f.options); el = c.el; get = () => c.value; }
      else if (f.kind === "photo") { const p = photoPicker(f.max || 1); el = p.el; get = () => p.photos; }
      else if (f.kind === "textarea") { el = h("textarea", { rows: 3, placeholder: f.placeholder || "" }); get = () => el.value.trim(); }
      else {
        el = h("input", { placeholder: f.placeholder || "" });
        if (f.kind === "number") { el.inputMode = "decimal"; }
        if (f.kind === "date") el.type = "date";
        if (f.kind === "mobile") { el.inputMode = "numeric"; el.maxLength = 10; el.placeholder = "10 digit mobile (optional)"; el.addEventListener("input", () => { el.value = el.value.replace(/\D/g, ""); }); }
        get = () => f.upper ? el.value.trim().toUpperCase() : el.value.trim();
      }
      form.ctl[f.key] = { f: f, get: get };
      box.appendChild(question(f.label, !!f.required, el));
    });
    if (!spec.fields.some(f => f.kind === "textarea")) {
      const rm = h("textarea", { rows: 2, placeholder: "Any other information (optional)" });
      form.ctl.remarks = { f: { key: "remarks", kind: "textarea", col: "Remarks" }, get: () => rm.value.trim() };
      box.appendChild(question("Remark(टिप्पणी)", false, rm));
    }
    if (typeof applyLanguage === "function") applyLanguage();
    if (form.accounts[0]) setTimeout(() => form.accounts[0].input.focus(), 60);
  }

  function location() {
    return new Promise(resolve => {
      if (!navigator.geolocation) return resolve(null);
      navigator.geolocation.getCurrentPosition(
        p => resolve({ lat: p.coords.latitude, lng: p.coords.longitude, acc: Math.round(p.coords.accuracy) }),
        () => resolve(null), { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 });
    });
  }

  let saving = false;
  async function save() {
    if (!form || saving) return;
    const { kind, spec } = form;
    for (const a of form.accounts) await a.check();
    const accts = form.accounts.filter(a => a.acct);
    if (spec.account === "required" && !(form.accounts[0].acct.length >= 5)) return setStatus("ffStatus", "Enter the account ID (5 to 10 digits).", "error");
    if (spec.account === "duplicate") {
      if (!(form.accounts[0].acct.length >= 5) || !(form.accounts[1].acct.length >= 5)) return setStatus("ffStatus", "Enter at least two account IDs.", "error");
      const list = accts.map(a => a.acct);
      if (new Set(list).size !== list.length) return setStatus("ffStatus", "The same account ID is entered twice.", "error");
    }
    for (const a of accts) if (!a.consumer && !a.nameIn.value.trim()) return setStatus("ffStatus", "Account " + a.acct + " is not in the Master Data: write the consumer name.", "error");
    const v = {};
    for (const k of Object.keys(form.ctl)) {
      const { f, get } = form.ctl[k];
      v[k] = get();
      const empty = f.kind === "photo" ? !v[k].length : !v[k];
      if (f.required && empty) return setStatus("ffStatus", f.kind === "photo" ? "Take at least 1 photo: " + f.label.replace(/\(.*\)$/, "") : "Fill in: " + f.label.replace(/\(.*\)$/, ""), "error");
      if (f.kind === "mobile" && v[k] && !/^\d{10}$/.test(v[k])) return setStatus("ffStatus", "Enter a valid 10 digit mobile number.", "error");
    }

    /* confirmation, as in the other forms */
    const items = [["Kind", spec.name]];
    accts.forEach((a, i) => items.push([accts.length > 1 ? "Account " + (i + 1) : "Account", a.acct + " - " + (a.consumer ? a.consumer.NAME : a.nameIn.value.trim() + " (not in list)")]));
    if (kind === "WRONG_TARIFF" && accts[0] && accts[0].consumer) items.push(["Tariff in master", accts[0].consumer.SUPPLY_TYPE || "—"]);
    Object.keys(form.ctl).forEach(k => {
      const { f } = form.ctl[k];
      const val = v[k];
      items.push([f.label ? f.label.replace(/\(.*\)$/, "") : "Remark", f.kind === "photo" ? (val.length ? val.length + " photo(s)" : "—") : (val || "—")]);
    });
    openConfirmation("Is this correct?", items, () => store(v, accts));
  }

  async function store(v, accts) {
    if (saving) return;
    saving = true;
    if (typeof closeConfirmation === "function") closeConfirmation();
    setStatus("ffStatus", "Saving…");
    try {
      const { kind, spec } = form;
      const loc = await location();
      const c = (accts[0] && accts[0].consumer) || {};
      const cols = {}, photos = [];
      if (kind === "DUPLICATE") {
        [0, 1, 2].forEach(i => {
          const a = accts[i];
          cols["Account " + (i + 1)] = a ? a.acct : "";
          cols["Name " + (i + 1)] = a ? (a.consumer ? a.consumer.NAME || "" : a.nameIn.value.trim() + " (not in list)") : "";
          cols["Status " + (i + 1)] = a && a.consumer ? a.consumer.CONNECTION_STATUS || "" : "";
        });
      } else if (accts[0] && !accts[0].consumer) {
        cols["Name (not in list)"] = accts[0].nameIn.value.trim();
      }
      spec.fields.concat(form.ctl.remarks ? [form.ctl.remarks.f] : []).forEach(f => {
        if (!form.ctl[f.key]) return;
        const val = v[f.key];
        if (f.kind === "photo") {
          const max = f.max || 1;
          for (let i = 0; i < max; i++) {
            const col = max > 1 ? f.col + " " + (i + 1) : f.col;
            cols[col] = "";
            if (val[i]) photos.push({ col: col, blob: val[i], type: val[i].type || "image/jpeg" });
          }
        } else {
          cols[f.col] = val;
        }
      });
      const rec = {
        finding_id: "FND-" + String(state.userId || "u").replace(/[^A-Za-z0-9_]/g, "") + "-" + Date.now(),
        kind: kind, user_id: state.userId, user_name: state.userName || state.userId,
        account_id: accts[0] ? accts[0].acct : "",
        consumer_name: c.NAME || (accts[0] && !accts[0].consumer ? accts[0].nameIn.value.trim() : v.name || ""),
        father_name: c.FATHER_NAME || "", village: c.feeded_village_name || "", substation: c.SUBSTATION || "",
        feeder: c.FEEDER || "", sdo_code: c.SDO_CODE || "", supply_type: c.SUPPLY_TYPE || "", load: c.LOAD || "",
        connection_status: c.CONNECTION_STATUS || "", meter_no: c.METER_NO || "", outstanding: c.TOTAL_OUTSTANDING || "",
        cols: cols, photos: photos,
        latitude: loc ? loc.lat : "", longitude: loc ? loc.lng : "", gps_accuracy: loc ? loc.acc : "",
        created_at: new Date().toISOString(), upload_status: "PENDING"
      };
      await put(rec);
      setStatus("ffStatus", "Saved on this phone." + (navigator.onLine ? " Uploading…" : " It uploads when there is internet."), "ok");
      showAppToast("Saved: " + spec.name + " (सेव हुआ)");
      openForm(kind);                                       /* empty form for the next one */
      setStatus("ffStatus", "Saved. Fill the next one, or tap BACK.", "ok");
      refreshPending();
      if (navigator.onLine) uploadFindings(false);
    } catch (err) {
      setStatus("ffStatus", "Could not save: " + ((err && err.message) || err), "error");
    } finally {
      saving = false;
    }
  }

  /* ---------- upload ---------- */
  let uploading = false;
  async function uploadFindings(loud) {
    if (uploading || !state.sessionToken) return;
    if (!navigator.onLine) { if (loud) setStatus("ffListStatus", "No internet. Entries upload when there is internet.", "error"); return; }
    uploading = true;
    let done = 0;
    try {
      const list = (await mine()).filter(r => r.upload_status !== "UPLOADED").sort((a, b) => String(a.created_at).localeCompare(String(b.created_at)));
      for (const r of list) {
        for (const p of r.photos || []) {
          if (p.key || !p.blob) continue;
          const link = await serverPost("finding_photo_url", { finding_id: r.finding_id, photo_col: p.col, size_bytes: p.blob.size, content_type: p.type || "image/jpeg" });
          if (!link.success) throw new Error(link.message || "Photo link not given.");
          const res = await fetch(link.upload_url, { method: "PUT", headers: { "Content-Type": link.content_type }, body: p.blob });
          if (!res.ok) throw new Error("Photo upload failed (HTTP " + res.status + ").");
          p.key = link.key;
          await put(r);
        }
        const out = Object.assign({}, r, { cols: Object.assign({}, r.cols) });
        (r.photos || []).forEach(p => { out.cols[p.col] = p.key || ""; });
        delete out.photos;
        const saved = await serverPost("finding_save", { finding: out });
        if (!saved.success) throw new Error(saved.message || "Entry not saved on the server.");
        r.upload_status = "UPLOADED";
        r.uploaded_at = new Date().toISOString();
        (r.photos || []).forEach(p => { p.blob = null; });          /* the photos are in the cloud now */
        await put(r);
        done++;
      }
      if (loud || done) setStatus("ffListStatus", done ? done + " entr" + (done === 1 ? "y" : "ies") + " uploaded." : "Nothing to upload.", "ok");
    } catch (err) {
      setStatus("ffListStatus", (done ? done + " uploaded. " : "") + "Upload stopped: " + ((err && err.message) || err) + " It will try again later.", "error");
    } finally {
      uploading = false;
      refreshPending();
      if (!listCard.classList.contains("hidden")) renderList();
    }
  }

  /* ---------- my entries ---------- */
  async function refreshPending() {
    let list = [];
    try { list = await mine(); } catch (err) { return; }
    const n = list.filter(r => r.upload_status !== "UPLOADED").length;
    $("ffPendingLine").textContent = n ? n + " entr" + (n === 1 ? "y" : "ies") + " waiting to upload." : "";
  }
  async function renderList() {
    let list = [];
    try { list = await mine(); } catch (err) { return; }
    const old = Date.now() - KEEP_DAYS * 86400000;
    for (const r of list) if (r.upload_status === "UPLOADED" && Date.parse(r.created_at) < old) await del(r.finding_id);
    list = list.filter(r => !(r.upload_status === "UPLOADED" && Date.parse(r.created_at) < old))
      .sort((a, b) => String(b.created_at).localeCompare(String(a.created_at)));
    const pending = list.filter(r => r.upload_status !== "UPLOADED").length;
    $("ffListInfo").textContent = list.length ? list.length + " entries" + (pending ? ", " + pending + " waiting to upload" : ", all uploaded") + "." : "No entries yet.";
    $("ffUploadBtn").classList.toggle("hidden", !pending);
    $("ffList").innerHTML = list.slice(0, 100).map(r => {
      const cols = r.cols || {};
      const detail = Object.keys(cols).filter(k => cols[k] && !/Photo/.test(k)).map(k => k + ": " + cols[k]).join(" · ");
      const nPh = (r.photos || []).length;
      return '<div class="ff-item"><b>' + e((KINDS[r.kind] || {}).name || r.kind) + "</b>" +
        '<span class="ff-tag ' + (r.upload_status === "UPLOADED" ? 'ff-ok">Uploaded' : 'ff-wait">Waiting') + "</span>" +
        (r.account_id || r.consumer_name ? "<div>" + e([r.account_id, r.consumer_name, r.village].filter(Boolean).join(" · ")) + "</div>" : "") +
        (detail ? "<div>" + e(detail) + "</div>" : "") +
        '<div class="muted">' + e(new Date(r.created_at).toLocaleString("en-IN")) + (nPh ? " · " + nPh + " photo(s)" : "") + "</div></div>";
    }).join("");
  }

  /* ---------- wiring ---------- */
  moduleCard.querySelectorAll(".ff-kind-btn").forEach(b => b.addEventListener("click", () => openForm(b.dataset.kind)));
  $("ffMyBtn").addEventListener("click", () => { showMainView("findingsListCard"); window.scrollTo(0, 0); renderList(); if (navigator.onLine) uploadFindings(false); });
  $("ffBackBtn").addEventListener("click", () => { form = null; showMainView("home"); });
  $("ffListBackBtn").addEventListener("click", () => showMainView("home"));
  $("ffSaveBtn").addEventListener("click", save);
  $("ffUploadBtn").addEventListener("click", () => uploadFindings(true));
  window.addEventListener("online", () => setTimeout(() => uploadFindings(false), 3000));
  setTimeout(() => { if (state.sessionToken) { refreshPending(); if (navigator.onLine) uploadFindings(false); } }, 12000);
  if (typeof applyLanguage === "function") applyLanguage();
})();
