/* ============================================================
   BEAUTY & COFFEE — app logic
   100% client-side. No photo or personal data ever leaves the device.
   ============================================================ */
(function(){
  "use strict";

  const state = {
    lang: "nl",
    profile: null,        // 'kind' | 'man' | 'vrouw'
    ageBracket: null,     // '16-24' | '25-34' | '35-44' | '45plus'
    sunExposed: null,     // bool
    healthFlags: { phlebitis:false, contactLenses:false, menstruation:false, pregnant:false, pregStage:null, musclePain:false, roaccutane:false, dietExercise:false, sport:false, diet:false },
    kidsDrink: null,      // 'water' | 'chocolate'
    allergies: [],        // allergy ids from ALLERGY_ASK (session only)
    focus: null,          // gerichte match: { cat, ans:{questionId:optionId} } or null
    mood: null,
    complaintText: "",
    avoid: [],
    category: null,
    temperature: null,   // 'hot' | 'iced'
    caffeine: null,
    milk: "none",
    extras: [],
    context: null,        // 'salon' | 'thuis'
    slots: [],            // preferred weekend moments for the booking message
    skinFact: null,       // code of the skin fact shown on the result screen
    sunFact: null,        // code of the fact shown on the sun-check step
    photoDataUrl: null,
    filter: "none",       // 'none' | 'glow' | 'warm' | 'bw' | 'vintage'
    cameraStream: null,
    match: null
  };

  const STEP_WEIGHTS = {
    welcome:0, profile:8, age:16, sunCheck:24, healthCheck:30, kidsDrink:16, focus:34, focuswish:36, mood:38, category:48,
    temperature:56, caffeine:66, toppings:76, context:84, photo:92, loading:96, result:100
  };
  let history = ["welcome"];

  const FILTERS = {
    none:  "",
    glow:    "brightness(1.08) saturate(1.15) contrast(0.96)",
    warm:    "sepia(0.28) saturate(1.35) brightness(1.05)",
    bw:      "grayscale(1) contrast(1.08)",
    vintage: "sepia(0.35) contrast(0.9) brightness(1.05) saturate(0.8)"
  };
  const FILTER_IDS = ["none","glow","warm","bw","vintage","cartoon","mangacolor"];
  const cartoonCache = { sourceUrl: null, filterId: null, resultUrl: null };

  /* ---------------- helpers ---------------- */
  // Never run inside someone else's page (click-jacking): break out of frames.
  if (window.top !== window.self){
    // browsers often block that silently, so the app also hides itself
    document.documentElement.style.display = "none";
    try { window.top.location.replace(window.location.href); } catch(e){ /* stays hidden */ }
  }
  const $ = (sel, ctx) => (ctx||document).querySelector(sel);
  const $$ = (sel, ctx) => Array.from((ctx||document).querySelectorAll(sel));
  // Anything a person typed or that came from outside the app goes through
  // esc() before it is put into the page, so it can never become code.
  const esc = v => String(v == null ? "" : v).replace(/[&<>"'`]/g, c => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;", "`":"&#96;" }[c]));
  const cleanStr = (v, max) => typeof v === "string" ? v.replace(/[<>]/g, "").slice(0, max || 120) : "";

  function showToast(msg){
    const el = $("#toast");
    el.textContent = msg;
    el.classList.add("is-visible");
    clearTimeout(showToast._t);
    showToast._t = setTimeout(()=> el.classList.remove("is-visible"), 3200);
  }

  /* ---------------- i18n ---------------- */
  // v180: the welcome screen is kept quiet and high-end: no emoji at the start of its labels
  function stripLeadEmoji(v){ return String(v).replace(/^(?:[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{FE0F}\u{200D}]+\s*)+/u, ""); }
  function applyI18n(){
    $$("[data-i18n]").forEach(el => {
      const val = t(el.getAttribute("data-i18n"), state.lang);
      if (val != null) el.innerHTML = el.closest('section[data-step="welcome"], .reviews-card, .news-card, .newsletter-card') ? stripLeadEmoji(val) : val;
    });
    document.documentElement.lang = state.lang;
    $$(".lang-btn").forEach(b => {
      const active = b.dataset.lang === state.lang;
      b.classList.toggle("is-active", active);
      b.setAttribute("aria-pressed", active ? "true" : "false");
    });
    renderProfileOptions();
    renderAgeOptions();
    renderSunOptions();
    renderHealthOptions();
    renderKidsDrinkOptions();
    renderMoodOptions();
    renderFocusOptions();
    if (state.focus) renderFocusWish();
    renderCategoryOptions();
    renderTemperatureOptions();
    renderCaffeineOptions();
    renderMilkOptions();
    renderExtrasOptions();
    renderContextOptions();
    renderFilterOptions();
    if (state.match && !state.match.quick) { renderResultDetails(); renderResultBlocks(); renderMatchTools(); renderLoyaltyBlock(); }
    renderSlotPicker();
    const ps = $("#priceSearch"); if (ps) ps.placeholder = t("pricelist_search", state.lang) || "";
    if (typeof PRICE_LIST !== "undefined" && $('section.step[data-step="pricelist"]').classList.contains("is-active")) renderPriceList();
    renderSunFact();
    if (typeof HOUSE_RULES !== "undefined" && $('section.step[data-step="houserules"]').classList.contains("is-active")) renderHouseRules();
    if ($('section.step[data-step="findme"]') && $('section.step[data-step="findme"]').classList.contains("is-active")) renderFindMe();
    if (typeof localData !== "undefined" && ($("#loyaltyBlock") || $("#loyaltyBlockStandalone"))) renderLoyaltyBlock();
    if ($('section.step[data-step="photopick"]') && $('section.step[data-step="photopick"]').classList.contains("is-active")) renderPhotoPick();
    if (state.quickPhoto && $('section.step[data-step="photoshare"]') && $('section.step[data-step="photoshare"]').classList.contains("is-active")) drawResultCanvas();
    if (typeof localData !== "undefined") renderReturningUserBlock();
    renderApptCard();
    if (season.theme) renderSeasonCard();
    if (typeof renderAdventCard === "function"){ renderAdventCard(); if ($('section.step[data-step="advent"]') && $('section.step[data-step="advent"]').classList.contains("is-active")) renderAdvent(); }
    if ($('section.step[data-step="myappt"]') && $('section.step[data-step="myappt"]').classList.contains("is-active")) renderApptForm();
    if ($('section.step[data-step="ingredients"]') && $('section.step[data-step="ingredients"]').classList.contains("is-active")) renderIngredients();
    if ($('section.step[data-step="giftcard"]') && $('section.step[data-step="giftcard"]').classList.contains("is-active")) renderGiftCard();
    renderSocialLinks();
    renderActions();
    if (typeof renderPreviewBar === "function") renderPreviewBar();
    if (typeof news !== "undefined" && news.posts) renderNewsCard();
    renderReviewsCard();
    renderProfCard();
  }

  function setLang(lang){
    state.lang = lang;
    applyI18n();
    try { renderCopyName(); } catch(e){ /* not ready yet */ }
  }

  /* ---------------- step navigation ---------------- */
  function updateProgress(name){
    const w = STEP_WEIGHTS[name] ?? 0;
    $("#progressFill").style.width = w + "%";
    $(".progress").style.visibility = (name==="welcome" || name==="giftcard" || name==="shop" || name==="pricelist" || name==="houserules" || name==="stampcard" || name==="findme" || name==="myappt" || name==="photopick" || name==="photoshare" || name==="advent" || name==="ingredients" || (name==="photo" && state.quickPhoto)) ? "hidden" : "visible";
  }

  function showStep(name){
    $$(".step").forEach(sec => sec.classList.toggle("is-active", sec.dataset.step === name));
    document.body.dataset.step = name;   // seasonal figures only on the start screen (calmer elsewhere)
    const topBack = $("#topbarBack"); if (topBack) topBack.hidden = (name === "welcome");
    updateProgress(name);

    if (name === "pricelist") {
      renderPriceList();
    }
    if (name === "shop") renderShop();
    if (name === "search") { try { gsRender(); } catch(e){ /* search module not ready yet */ } }
    try { shopSyncLinks(); } catch(e){ /* shop module not ready yet */ }
    try { accBanner(); } catch(e){ /* accounting module not ready yet */ }
    if (name === "focus") renderFocusOptions();
    if (name === "focuswish") renderFocusWish();
    if (name === "houserules") {
      renderHouseRules();
      const il = $("#rulesIngrLink"); if (il) il.hidden = !(typeof ingrIsLive === "function" && ingrIsLive());
    }
    if (name === "ingredients") {
      renderIngredients();
    }
    if (name === "stampcard") {
      renderLoyaltyBlock();
    }
    if (name === "giftcard") {
      renderGiftCard(); giftBind();
    }
    if (name === "findme") {
      renderFindMe();
    }
    if (name === "advent") {
      renderAdvent();
    }
    if (name === "sunCheck") {
      state.sunFact = randomFactCode(SKIN_FACT_POOLS.sun);
      renderSunFact();
    }
    if (name === "healthCheck") {
      renderHealthOptions();
    }
    if (name === "temperature") {
      renderTemperatureOptions();
    }
    if (name === "toppings") {
      renderMilkOptions();
      renderExtrasOptions();
    }
    if (name === "photo") {
      enterPhotoStep();
    } else if (state.cameraStream) {
      stopCamera();
    }

    window.scrollTo({top:0, behavior:"smooth"});
  }

  /* Every step is also an entry in the browser history, so the phone's own
     back button / back gesture works like the "Terug" button (feedback:
     people could not find the way back). NB: "history" (lower case) is the
     app's own step list; the browser's is window.history. */
  function goTo(name){
    history.push(name);
    try { window.history.pushState({ bcStep:name }, ""); } catch(e){ /* ignore */ }
    showStep(name);
  }
  function stepBack(){
    if (history.length > 1) history.pop();
    showStep(history[history.length-1]);
  }
  function back(){
    if (window.history.state && window.history.state.bcStep && history.length > 1) window.history.back();  // → popstate → stepBack()
    else stepBack();
  }
  window.addEventListener("popstate", () => {
    if (document.getElementById("stampScanOverlay")) { closeStampScanner(); return; }
    if (document.getElementById("adventVoucherOverlay")) { closeAdventVoucher(); }
    if (history.length > 1) stepBack();
  });
  // Result screen: go back to the first question with every answer kept,
  // so someone who clicked the wrong profile can simply change it.
  function editAnswers(){
    history = ["welcome"];
    goTo("profile");
  }

  /* ---------------- option rendering ---------------- */
  function renderProfileOptions(){
    const wrap = $("#profileOptions");
    wrap.innerHTML = "";
    PROFILES.filter(id => !(id === "kind" && BC_UNAVAILABLE.has("kindermanicure"))).forEach(id => {
      const data = t(`profiles.${id}`, state.lang);
      const card = document.createElement("button");
      card.type = "button";
      card.className = "option-card" + (state.profile===id ? " is-selected" : "");
      card.innerHTML = `<span class="option-card__icon">${PROFILE_ICONS[id]}</span>
        <span class="option-card__text">
          <span class="option-card__title">${data.title}</span>
          <span class="option-card__sub">${data.sub}</span>
        </span>`;
      card.addEventListener("click", () => {
        state.profile = id; renderProfileOptions();
        localData.savedProfile = id;
        if (id === "kind"){ localData.savedAgeBracket = null; }
        saveLocalData();
        setTimeout(() => { goTo(id === "kind" ? "kidsDrink" : "age"); }, 200);
      });
      wrap.appendChild(card);
    });
  }

  function renderAgeOptions(){
    const wrap = $("#ageOptions");
    if (!wrap) return;
    wrap.innerHTML = "";
    AGE_BRACKETS.forEach(id => {
      const tile = document.createElement("button");
      tile.type = "button";
      tile.className = "option-tile" + (state.ageBracket===id ? " is-selected" : "");
      tile.innerHTML = `<span class="option-tile__icon">${AGE_ICONS[id]}</span>
        <span class="option-tile__title">${t(`age.${id}`, state.lang)}</span>`;
      tile.addEventListener("click", () => { state.ageBracket = id; renderAgeOptions(); localData.savedAgeBracket = id; saveLocalData(); setTimeout(()=>goTo("sunCheck"), 200); });
      wrap.appendChild(tile);
    });
  }

  function renderSunOptions(){
    const wrap = $("#sunOptions");
    wrap.innerHTML = "";
    [["yes",true],["no",false]].forEach(([key,val]) => {
      const tile = document.createElement("button");
      tile.type = "button";
      tile.className = "option-tile" + (state.sunExposed===val ? " is-selected" : "");
      tile.innerHTML = `<span class="option-tile__icon">${key==="yes" ? "🌞" : "🌥️"}</span>
        <span class="option-tile__title">${t(`sun_${key}`, state.lang)}</span>`;
      tile.addEventListener("click", () => { state.sunExposed = val; renderSunOptions(); setTimeout(()=>goTo("healthCheck"), 200); });
      wrap.appendChild(tile);
    });
    let notice = wrap.parentElement.querySelector(".sun-notice");
    if (!notice){
      notice = document.createElement("div");
      notice.className = "sun-notice";
      wrap.insertAdjacentElement("afterend", notice);
    }
    notice.innerHTML = `<span class="sun-notice__icon">🧴</span><span>${t("sun_filtered_notice", state.lang)}</span>`;
  }

  function renderHealthOptions(){
    renderAllergyOptions();
    const checkWrap = $("#healthChecklist");
    if (checkWrap){
      checkWrap.innerHTML = "";
      const items = [
        ["phlebitis", "🩸"],
        ["contactLenses", "👓"],
        ["musclePain", "💪"],
        ["roaccutane", "💊"]
      ];
      if (state.profile === "vrouw") items.push(["menstruation", "🌙"], ["pregnant", "🤰"]);
      (typeof HEALTH_EXTRA !== "undefined" ? HEALTH_EXTRA : []).forEach(h => items.push([h.key, h.icon, h]));
      items.forEach(([key, icon, h]) => {
        const chip = document.createElement("button");
        chip.type = "button";
        chip.className = "chip chip--check" + (state.healthFlags[key] ? " is-selected" : "");
        chip.innerHTML = `<span class="chip__icon">${icon}</span> ${h ? esc(h.label[state.lang] || h.label.nl) : t(`health_${key}`, state.lang)}`;
        chip.addEventListener("click", () => {
          state.healthFlags[key] = !state.healthFlags[key];
          if (key === "pregnant" && !state.healthFlags.pregnant) state.healthFlags.pregStage = null;
          renderHealthOptions();
        });
        checkWrap.appendChild(chip);
      });
      // v172: pregnant → how far along (last 3 months = no ordinary massage)
      checkWrap.parentElement.querySelectorAll(".preg-stage").forEach(n => n.remove());
      if (state.healthFlags.pregnant && state.profile === "vrouw"){
        const ps = document.createElement("div"); ps.className = "preg-stage";
        const cur = state.healthFlags.pregStage;
        ps.innerHTML = `<p class="preg-stage__q">🤰 ${t("preg_q", state.lang)}</p><div class="options options--chip">${["1-3","4-6","7-9"].map(k => `<button type="button" class="chip chip--check${cur === k ? " is-selected" : ""}" data-preg="${k}" aria-pressed="${cur === k}">${t("preg_" + k.replace("-", "_"), state.lang)}</button>`).join("")}</div>${cur === "7-9" ? `<div class="sun-notice"><span class="sun-notice__icon">🤰</span><span>${t("preg_note_late", state.lang)}</span></div>` : ""}`;
        ps.querySelectorAll("[data-preg]").forEach(b => b.addEventListener("click", () => { state.healthFlags.pregStage = state.healthFlags.pregStage === b.dataset.preg ? null : b.dataset.preg; renderHealthOptions(); }));
        checkWrap.insertAdjacentElement("afterend", ps);
      }
      // notes for the extra health points
      checkWrap.parentElement.querySelectorAll(".health-extra-notice").forEach(n => n.remove());
      (typeof HEALTH_EXTRA !== "undefined" ? HEALTH_EXTRA : []).filter(h => state.healthFlags[h.key]).reverse().forEach(h => {
        const n = document.createElement("div"); n.className = "sun-notice health-extra-notice";
        n.innerHTML = `<span class="sun-notice__icon">${h.icon}</span><span>${esc(h.note[state.lang] || h.note.nl)}</span>`;
        checkWrap.insertAdjacentElement("afterend", n);
      });
      let rNotice = checkWrap.parentElement.querySelector(".roaccutane-notice");
      if (state.healthFlags.roaccutane){
        if (!rNotice){
          rNotice = document.createElement("div");
          rNotice.className = "sun-notice roaccutane-notice";
          checkWrap.insertAdjacentElement("afterend", rNotice);
        }
        rNotice.innerHTML = `<span class="sun-notice__icon">💊</span><span>${t("roaccutane_filtered_notice", state.lang)}</span>`;
      } else if (rNotice){
        rNotice.remove();
      }
    }

    // Sport and diet are two separate choices (both may be ticked);
    // "neither" clears them. The matching logic still only needs
    // dietExercise = sport OR diet (for the slimming massage).
    const dietWrap = $("#dietOptions");
    if (dietWrap){
      dietWrap.innerHTML = "";
      const hf = state.healthFlags;
      [["sport","🏃"],["diet","🥗"],["none","🙅"]].forEach(([key, icon]) => {
        const selected = key === "none" ? (!hf.sport && !hf.diet) : !!hf[key];
        const tile = document.createElement("button");
        tile.type = "button";
        tile.className = "option-tile" + (selected ? " is-selected" : "");
        tile.setAttribute("aria-pressed", selected ? "true" : "false");
        tile.innerHTML = `<span class="option-tile__icon">${icon}</span>
          <span class="option-tile__title">${t(`diet_opt_${key}`, state.lang)}</span>`;
        tile.addEventListener("click", () => {
          if (key === "none"){ hf.sport = false; hf.diet = false; }
          else hf[key] = !hf[key];
          hf.dietExercise = hf.sport || hf.diet;
          renderHealthOptions();
        });
        dietWrap.appendChild(tile);
      });
    }
  }

  function renderKidsDrinkOptions(){
    const wrap = $("#kidsDrinkOptions");
    wrap.innerHTML = "";
    KIDS_DRINKS.forEach(d => {
      const tile = document.createElement("button");
      tile.type = "button";
      tile.className = "option-tile option-tile--kid" + (state.kidsDrink===d.id ? " is-selected" : "");
      tile.innerHTML = `<span class="option-tile__icon">${d.icon}</span>
        <span class="option-tile__title">${d.name[state.lang]}</span>`;
      tile.addEventListener("click", () => { state.kidsDrink = d.id; renderKidsDrinkOptions(); setTimeout(()=>{ state.context = "salon"; runGeneration(); }, 200); });
      wrap.appendChild(tile);
    });
  }

  /* ---------------- gerichte match (v155) ---------------- */
  function focusGuides(){
    if (typeof FOCUS_GUIDES === "undefined") return [];
    return FOCUS_ORDER.filter(id => FOCUS_GUIDES[id] && (!FOCUS_GUIDES[id].genders || FOCUS_GUIDES[id].genders.includes(state.profile)));
  }
  function fx(o){ return o ? (o[state.lang] || o.nl || "") : ""; }
  function renderFocusOptions(){
    const wrap = $("#focusOptions"); if (!wrap) return;
    wrap.innerHTML = "";
    const add = (id, icon, title, sub) => {
      const card = document.createElement("button");
      card.type = "button";
      const sel = id === "surprise" ? (state.focus === null && history.includes("mood")) : (state.focus && state.focus.cat === id);
      card.className = "option-card" + (sel ? " is-selected" : "");
      card.dataset.focus = id;
      card.innerHTML = `<span class="option-card__icon">${icon}</span><span class="option-card__text"><span class="option-card__title">${title}</span><span class="option-card__sub">${sub}</span></span>`;
      card.addEventListener("click", () => {
        if (id === "surprise"){ state.focus = null; setTimeout(() => goTo("mood"), 200); }
        else { if (!state.focus || state.focus.cat !== id) state.focus = { cat:id, ans:{} }; setTimeout(() => goTo("focuswish"), 200); }
        renderFocusOptions();
      });
      wrap.appendChild(card);
    };
    focusGuides().forEach(id => { const g = FOCUS_GUIDES[id]; add(id, g.icon, fx(g.label), fx(g.sub)); });
    add("surprise", "✨", t("focus_surprise_title", state.lang), t("focus_surprise_sub", state.lang));
  }
  function renderFocusWish(){
    const wrap = $("#focusQuestions"); if (!wrap || !state.focus) return;
    const g = FOCUS_GUIDES[state.focus.cat]; if (!g) return;
    const ttl = $("#focusWishTitle"); if (ttl) ttl.textContent = g.icon + " " + fx(g.label);
    wrap.innerHTML = g.questions.map(q => `
      <div class="focus-q">
        <p class="focus-q__label">${esc(fx(q.label))}${q.required ? "" : ` <span class="focus-q__opt">${t("focus_optional", state.lang)}</span>`}</p>
        <div class="options options--chip">${q.options.filter(o => !o.genders || o.genders.includes(state.profile)).map(o => {
          const on = state.focus.ans[q.id] === o.id;
          return `<button type="button" class="chip${on ? " is-selected" : ""}" data-fq="${q.id}" data-fo="${o.id}" aria-pressed="${on}">${esc(fx(o.label))}</button>`;
        }).join("")}</div>
      </div>`).join("");
    wrap.querySelectorAll("[data-fq]").forEach(b => b.addEventListener("click", () => {
      const q = b.dataset.fq, o = b.dataset.fo;
      if (state.focus.ans[q] === o) delete state.focus.ans[q]; else state.focus.ans[q] = o;
      renderFocusWish();
    }));
  }
  function focusNext(){
    const g = state.focus && FOCUS_GUIDES[state.focus.cat];
    if (!g) { goTo("mood"); return; }
    const missing = g.questions.find(q => q.required && !state.focus.ans[q.id]);
    if (missing){ showToast(t("focus_need", state.lang)); return; }
    goTo("category");
  }
  // scores + notes + advice from the answers (used by generateMatch)
  // v212: free text about acne / large pores / blackheads
  function acneComplaint(txt){
    return /acne|acné|puist|pistje|poriën|porien|pores|mee-?eter|zwarte puntjes|points? noirs?|blackhead|onzuiver|pimple|boutons?/i.test(String(txt || ""));
  }
  function focusEvaluate(){
    const f = state.focus, g = f && FOCUS_GUIDES[f.cat];
    if (!g) return null;
    const month = new Date().getMonth() + 1;
    const scores = {}, notes = [], tips = [], labels = [], mu = {}, block = [];
    let family = null;
    const addS = obj => Object.entries(obj || {}).forEach(([k, v]) => { scores[k] = (scores[k] || 0) + v; });
    g.questions.forEach(q => {
      const o = q.options.find(x => x.id === f.ans[q.id] && (!x.genders || x.genders.includes(state.profile))); if (!o) return;
      labels.push(fx(o.label));
      if (o.months && !o.months.includes(month)){ addS(o.off); if (o.offNote) notes.push(fx(o.offNote)); }
      else addS(o.s);
      if (o.ageNote && state.ageBracket !== "45plus") notes.push(fx(o.ageNote));
      if (o.tip) tips.push(fx(o.tip));
      if (o.block) o.block.forEach(id => { if (!block.includes(id)) block.push(id); });   // never propose these (v212: Fill Me bij acne/poriën)
      if (o.derm) notes.push(t("acne_derm_note", state.lang));
      if (o.kit && BC_UNAVAILABLE.has(o.kit)) notes.push(t("acne_purple_note", state.lang));   // kit op: Janssen purple line (Signature) in the meantime (v213)                              // painful acne -> dermatologist (v212)
      Object.entries(o.mu || {}).forEach(([k, v]) => { mu[k] = (mu[k] || 0) + v; });
      if (o.family) family = o.family;
    });
    // make-up: which type suits best
    if (f.cat === "makeup"){
      let best = "mineral", bv = mu.mineral || 0;
      ["hd","camouflage"].forEach(k => { if ((mu[k] || 0) > bv){ best = k; bv = mu[k]; } });
      if (typeof FOCUS_MAKEUP_TYPES !== "undefined") tips.unshift(fx(FOCUS_MAKEUP_TYPES[best]));
    }
    // nails: colour tips (not when "no colour")
    if (f.cat === "nails" && f.ans.last !== "none" && typeof FOCUS_COLOURS !== "undefined"){
      let fam = family || "season";
      if (fam === "season") fam = [12,1,2].includes(month) ? "winter" : [3,4,5].includes(month) ? "spring" : [6,7,8].includes(month) ? "summer" : "autumn";
      const c = FOCUS_COLOURS[fam];
      if (c) tips.push(t("focus_colours", state.lang).replace("{family}", fx(c.label)).replace("{names}", c.names.join(", ")));
    }
    return { cat:f.cat, scores, notes, tips, labels, group: g.group, block };
  }
  function focusGroupIds(group){
    if (group === "nails") return [...new Set([...(AVOID_GROUPS.hands || []), ...(AVOID_GROUPS.feet || [])])].filter(id => id !== "cateye");
    return AVOID_GROUPS[group] || [];
  }

  function renderMoodOptions(){
    renderAvoidOptions();
    const wrap = $("#moodOptions");
    wrap.innerHTML = "";
    MOODS.forEach(id => {
      const data = t(`moods.${id}`, state.lang);
      const card = document.createElement("button");
      card.type = "button";
      card.className = "option-card" + (state.mood===id ? " is-selected" : "");
      card.innerHTML = `<span class="option-card__icon">${MOOD_ICONS[id]}</span>
        <span class="option-card__text">
          <span class="option-card__title">${data.title}</span>
          <span class="option-card__sub">${data.sub}</span>
        </span>`;
      card.addEventListener("click", () => { state.mood = id; renderMoodOptions(); setTimeout(()=>goTo("category"), 220); });
      wrap.appendChild(card);
    });
  }

  function renderCategoryOptions(){
    const wrap = $("#categoryOptions");
    wrap.innerHTML = "";
    CATEGORIES.forEach(id => {
      const data = t(`categories.${id}`, state.lang);
      const tile = document.createElement("button");
      tile.type = "button";
      tile.className = "option-tile" + (state.category===id ? " is-selected" : "");
      tile.innerHTML = `<span class="option-tile__icon">${CATEGORY_ICONS[id]}</span>
        <span class="option-tile__title">${data.title}</span>
        <span class="option-tile__sub">${data.sub}</span>`;
      tile.addEventListener("click", () => {
        state.category = id; renderCategoryOptions();
        // Tea is always served hot: skip the "warm of koud" question
        if (id === "tea"){ state.temperature = "hot"; setTimeout(()=>goTo("caffeine"), 220); }
        else setTimeout(()=>goTo("temperature"), 220);
      });
      wrap.appendChild(tile);
    });
  }

  function renderTemperatureOptions(){
    const wrap = $("#temperatureOptions");
    if (!wrap) return;
    wrap.innerHTML = "";
    TEMPERATURE_OPTIONS.forEach(id => {
      const data = t(`temperature.${id}`, state.lang);
      const tile = document.createElement("button");
      tile.type = "button";
      tile.className = "option-tile" + (state.temperature===id ? " is-selected" : "");
      tile.innerHTML = `<span class="option-tile__icon">${TEMPERATURE_ICONS[id]}</span>
        <span class="option-tile__title">${data.title}</span>
        <span class="option-tile__sub">${data.sub}</span>`;
      tile.addEventListener("click", () => {
        state.temperature = id; renderTemperatureOptions();
        setTimeout(() => {
          if (state.category === "matcha"){ state.caffeine = "caff"; goTo("toppings"); }
          else { goTo("caffeine"); }
        }, 220);
      });
      wrap.appendChild(tile);
    });

    const hint = $("#temperatureHint");
    if (hint){
      if (state.category === "tea"){
        hint.hidden = false;
        hint.textContent = t("temperature_tea_hint", state.lang);
      } else {
        hint.hidden = true;
      }
    }
  }

  function renderCaffeineOptions(){
    const wrap = $("#caffeineOptions");
    wrap.innerHTML = "";
    CAFFEINE_OPTIONS.forEach(id => {
      const data = t(`caffeine.${id}`, state.lang);
      const tile = document.createElement("button");
      tile.type = "button";
      tile.className = "option-tile" + (state.caffeine===id ? " is-selected" : "");
      tile.innerHTML = `<span class="option-tile__icon">${CAFFEINE_ICONS[id]}</span>
        <span class="option-tile__title">${data.title}</span>
        <span class="option-tile__sub">${data.sub}</span>`;
      tile.addEventListener("click", () => { state.caffeine = id; renderCaffeineOptions(); setTimeout(()=>goTo("toppings"), 220); });
      wrap.appendChild(tile);
    });
  }

  function renderMilkOptions(){
    const group = $("#milkGroup");
    const wrap = $("#milkOptions");
    // Plain teas don't take milk — except Matcha, our only caffeinated tea
    // that comes with a milk option (choosing milk turns it into a Matcha
    // Latte). So: hidden for decaf tea, shown otherwise.
    const milkApplies = !(state.category === "tea" && state.caffeine === "decaf");
    if (group) group.hidden = !milkApplies;
    if (!milkApplies && state.milk !== "none") state.milk = "none";

    wrap.innerHTML = "";
    // Tea never comes with milk: hide the whole milk group
    const milkGroup = wrap.closest(".refine-group");
    if (milkGroup) milkGroup.hidden = state.category === "tea";
    if (state.category === "tea"){ state.milk = "none"; wrap.innerHTML = ""; return; }
    const milkChoices = state.category === "matcha" ? MILK_OPTIONS.filter(m => m !== "none") : MILK_OPTIONS;
    if (state.category === "matcha" && state.milk === "none") state.milk = "whole";
    milkChoices.forEach(id => {
      const chip = document.createElement("button");
      chip.type = "button";
      chip.className = "chip" + (state.milk===id ? " is-selected" : "");
      chip.textContent = t(`milk.${id}`, state.lang);
      chip.addEventListener("click", () => { state.milk = id; renderMilkOptions(); });
      wrap.appendChild(chip);
    });

    let hint = group ? group.querySelector(".milk-hint") : null;
    if (milkApplies && state.category === "tea"){
      if (!hint){
        hint = document.createElement("p");
        hint.className = "milk-hint";
        group.appendChild(hint);
      }
      hint.textContent = t("milk_tea_hint", state.lang);
    } else if (hint){
      hint.remove();
    }
  }

  function renderExtrasOptions(){
    const wrap = $("#extrasOptions");
    wrap.innerHTML = "";
    const options = state.category === "matcha" ? MATCHA_EXTRA_OPTIONS : (state.category === "tea" ? TEA_EXTRA_OPTIONS : EXTRA_OPTIONS);
    // drop any previously-picked extras that no longer apply (e.g. switched from coffee to tea)
    state.extras = state.extras.filter(id => options.includes(id));
    options.forEach(id => {
      const chip = document.createElement("button");
      chip.type = "button";
      chip.className = "chip" + (state.extras.includes(id) ? " is-selected" : "");
      chip.textContent = t(`extras.${id}`, state.lang);
      chip.addEventListener("click", () => {
        const i = state.extras.indexOf(id);
        if (i>-1) state.extras.splice(i,1); else state.extras.push(id);
        renderExtrasOptions();
      });
      wrap.appendChild(chip);
    });
    }

  // "Liever niet" chips on the last question: rule out treatment groups.
  // Remembered on this device, so a client only has to set it once.
  function renderAvoidOptions(){
    const wrap = $("#avoidOptions");
    if (!wrap || typeof AVOID_GROUPS === "undefined") return;
    if (!state.avoidLoaded && typeof localData !== "undefined"){ state.avoid = Array.isArray(localData.savedAvoid) ? [...localData.savedAvoid] : []; state.avoidLoaded = true; }
    wrap.innerHTML = "";
    Object.keys(AVOID_GROUPS).forEach(g => {
      const on = state.avoid.includes(g);
      const chip = document.createElement("button");
      chip.type = "button";
      chip.className = "chip chip--avoid" + (on ? " is-selected" : "");
      chip.setAttribute("aria-pressed", on ? "true" : "false");
      chip.textContent = `${AVOID_ICONS[g]} ${t("avoid." + g, state.lang)}`;
      chip.addEventListener("click", () => {
        state.avoid = on ? state.avoid.filter(x => x !== g) : state.avoid.concat([g]);
        localData.savedAvoid = [...state.avoid]; saveLocalData();
        renderAvoidOptions();
      });
      wrap.appendChild(chip);
    });
  }
  function renderContextOptions(){
    renderAvoidOptions();
    const wrap = $("#contextOptions");
    wrap.innerHTML = "";
    [
      { id:"salon", icon:"🏢", key:"context_salon", sub:"context_salon_sub" },
      { id:"thuis", icon:"🏡", key:"context_home", sub:"context_home_sub" }
    ].forEach(opt => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "option-card" + (state.context===opt.id ? " is-selected" : "");
      card.innerHTML = `<span class="option-card__icon">${opt.icon}</span>
        <span class="option-card__text">
          <span class="option-card__title">${t(opt.key, state.lang)}</span>
          <span class="option-card__sub">${t(opt.sub, state.lang)}</span>
        </span>`;
      card.addEventListener("click", () => {
        state.context = opt.id; renderContextOptions();
        setTimeout(() => { runGeneration(); }, 200);
      });
      wrap.appendChild(card);
    });
  }

  /* ---------------- camera / photo ---------------- */
  const video = () => $("#cameraVideo");
  const canvas = () => $("#captureCanvas");
  const preview = () => $("#photoPreview");
  const placeholder = () => $("#photoPlaceholder");
  let cameraFacing = "user";

  /* Called every time the photo step becomes active. The camera/upload flow
     is available regardless of salon vs. thuis — thuis just adds a visible
     "skip this" hint since Generate never requires a photo either way. */
  function enterPhotoStep(){
    $("#photoEditor").hidden = true;
    $("#photoStage").hidden = false;
    $("#filterRow").hidden = false;
    $("#photoHomeBlock").hidden = state.context !== "thuis";
    $("#generateBtn").disabled = false;

    if (state.photoDataUrl){
      showPhotoPreview();
    } else {
      openCamera();
    }
  }

  /* Camera (since v92):
     - the back camera asks for its native 4:3 picture (asking for a portrait
       size made some phones crop the sensor = "zoomed in");
     - digital zoom with a slider (and pinch): 1 = the whole picture;
       the back camera starts at 1, the selfie camera as before (filled);
     - the switch button walks through ALL cameras (front, main, wide…)
       when the phone has more than two;
     - "Manga" and "Manga kleur" are shown live, with the same effect as
       on the result. The photo = exactly what you see in the frame. */
  const cam = { zoom:1, minZoom:1, maxZoom:4, deviceId:null, live:null, liveBusy:false };
  function camStageSize(){ const r = $("#photoStage").getBoundingClientRect(); return { w: r.width || 360, h: r.height || 450 }; }
  function camFit(){
    const v = video(), st = camStageSize();
    const vw = v.videoWidth || 4, vh = v.videoHeight || 3;
    const s0 = Math.min(st.w / vw, st.h / vh), s1 = Math.max(st.w / vw, st.h / vh);
    return { vw, vh, st, s0, cover: s1 / s0 };
  }
  // part of the video that is visible at the current zoom (video pixels)
  function camRegion(){
    const f = camFit(), s = f.s0 * cam.zoom;
    const sw = Math.min(f.vw, f.st.w / s), sh = Math.min(f.vh, f.st.h / s);
    return { sx:(f.vw - sw) / 2, sy:(f.vh - sh) / 2, sw, sh, f };
  }
  function setCamZoom(z, quiet){
    cam.zoom = Math.min(cam.maxZoom, Math.max(cam.minZoom, z || 1));
    video().style.setProperty("--cz", String(cam.zoom));
    const sl = $("#cameraZoom");
    if (sl && !quiet) sl.value = String(cam.zoom);
  }
  function camInitZoom(){
    const f = camFit();
    cam.minZoom = 1;
    cam.maxZoom = Math.max(4, f.cover * 3);
    const sl = $("#cameraZoom");
    if (sl){ sl.min = "1"; sl.max = String(cam.maxZoom.toFixed(2)); sl.step = "0.01"; }
    setCamZoom(cameraFacing === "user" ? f.cover : 1);
    $("#cameraZoomWrap").hidden = false;
  }

  async function openCamera(facing, deviceId){
    if (facing) cameraFacing = facing;
    stopCamera();
    $("#photoEditor").hidden = true;
    $("#photoStage").hidden = false;
    placeholder().hidden = false;
    placeholder().querySelector("p").textContent = t("camera_starting", state.lang);
    video().hidden = true;
    preview().hidden = true;
    try {
      const size = cameraFacing === "user"
        ? { width:{ ideal:1080 }, height:{ ideal:1350 } }
        : { width:{ ideal:1920 }, height:{ ideal:1440 } };
      const vc = deviceId ? Object.assign({ deviceId:{ exact:deviceId } }, size)
                          : Object.assign({ facingMode:{ ideal:cameraFacing } }, size);
      const stream = await navigator.mediaDevices.getUserMedia({ video: vc, audio: false });
      state.cameraStream = stream;
      const track = stream.getVideoTracks()[0];
      try {
        const set = track.getSettings ? track.getSettings() : {};
        cam.deviceId = set.deviceId || deviceId || null;
        if (set.facingMode === "user" || set.facingMode === "environment") cameraFacing = set.facingMode;
        // start the lens itself fully zoomed out
        const caps = track.getCapabilities ? track.getCapabilities() : {};
        if (caps.zoom && typeof caps.zoom.min === "number") await track.applyConstraints({ advanced:[{ zoom: caps.zoom.min }] });
      } catch(e){ /* not supported: fine */ }
      const v = video();
      v.srcObject = stream;
      v.hidden = false;
      v.classList.toggle("is-mirrored", cameraFacing === "user");
      placeholder().hidden = true;
      try { await v.play(); } catch(e){ /* some browsers auto-play once metadata loads */ }
      if (!v.videoWidth) await new Promise(r => { v.onloadedmetadata = () => r(); setTimeout(r, 1500); });
      camInitZoom();
      applyGlowPreview();
      $("#photoActionsIdle").hidden = true;
      $("#photoActionsCamera").hidden = false;
      $("#photoActionsRetake").hidden = true;
      $("#uploadInsteadBtn").hidden = false;
      updateSwitchCameraVisibility();
    } catch(err){
      placeholder().hidden = false;
      placeholder().querySelector("p").textContent = t("camera_denied_text", state.lang);
      $("#photoActionsCamera").hidden = true;
      $("#uploadInsteadBtn").hidden = true;
      $("#photoActionsIdle").hidden = false;
      $("#switchCameraBtn").hidden = true;
      $("#cameraZoomWrap").hidden = true;
      showToast(t("toast_camera_denied", state.lang));
    }
  }

  async function camList(){
    try { return (await navigator.mediaDevices.enumerateDevices()).filter(d => d.kind === "videoinput"); }
    catch(e){ return []; }
  }
  async function updateSwitchCameraVisibility(){
    const cams = await camList();
    $("#switchCameraBtn").hidden = cams.length ? cams.length < 2 : false;
  }

  // front ↔ back; with 3+ cameras (main, wide, tele…) walk through all of them
  async function switchCamera(){
    const cams = await camList();
    if (cams.length > 2 && cams.every(c => c.deviceId)){
      const front = c => /front|user|voor|selfie/i.test(c.label || "");
      const ordered = cams.filter(front).concat(cams.filter(c => !front(c)));
      let i = ordered.findIndex(c => c.deviceId === cam.deviceId);
      const next = ordered[(i + 1) % ordered.length];
      await openCamera(front(next) ? "user" : "environment", next.deviceId);
      const pos = ordered.findIndex(c => c.deviceId === cam.deviceId);
      showToast(t("camera_lens", state.lang).replace("{n}", String((pos < 0 ? 0 : pos) + 1)).replace("{t}", String(ordered.length)));
      return;
    }
    openCamera(cameraFacing === "user" ? "environment" : "user");
  }

  function stopCamera(){
    stopLiveFilter();
    if (state.cameraStream){
      state.cameraStream.getTracks().forEach(tr => tr.stop());
      state.cameraStream = null;
    }
    video().hidden = true;
    $("#switchCameraBtn").hidden = true;
    const zw = $("#cameraZoomWrap"); if (zw) zw.hidden = true;
  }

  /* live manga preview: process small frames of the visible part, one at a time */
  function startLiveFilter(){
    const lc = $("#liveFilterCanvas");
    if (!lc || !state.cameraStream || !isMangaFilter(state.filter)){ stopLiveFilter(); return; }
    lc.hidden = false;
    video().classList.add("is-under-live");
    if (cam.live) return;
    cam.live = true;
    const off = document.createElement("canvas");
    const tick = () => {
      if (!cam.live) return;
      const v = video();
      if (!state.cameraStream || !v.videoWidth || !isMangaFilter(state.filter)){ cam.liveTimer = setTimeout(tick, 120); return; }
      const R = camRegion(), st = R.f.st;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const W = Math.round(st.w * dpr), H = Math.round(st.h * dpr);
      if (lc.width !== W || lc.height !== H){ lc.width = W; lc.height = H; }
      // destination of the visible region inside the frame (contain at zoom)
      const s = R.f.s0 * cam.zoom, dw = R.sw * s * dpr, dh = R.sh * s * dpr;
      const dx = (W - dw) / 2, dy = (H - dh) / 2;
      const MAX = 380, k = Math.min(1, MAX / Math.max(R.sw, R.sh));
      const ow = Math.max(8, Math.round(R.sw * k)), oh = Math.max(8, Math.round(R.sh * k));
      off.width = ow; off.height = oh;
      const octx = off.getContext("2d", { willReadFrequently:true });
      octx.save();
      if (cameraFacing === "user"){ octx.translate(ow, 0); octx.scale(-1, 1); }
      octx.drawImage(v, R.sx, R.sy, R.sw, R.sh, 0, 0, ow, oh);
      octx.restore();
      try {
        const d = octx.getImageData(0, 0, ow, oh).data;
        const px = state.filter === "mangacolor" ? mangaColorPixels(d, ow, oh) : mangaPixels(d, ow, oh);
        octx.putImageData(new ImageData(px, ow, oh), 0, 0);
      } catch(e){ /* keep the plain frame */ }
      const ctx = lc.getContext("2d");
      ctx.fillStyle = "#241A14"; ctx.fillRect(0, 0, W, H);
      ctx.imageSmoothingEnabled = true;
      ctx.drawImage(off, dx, dy, dw, dh);
      cam.liveTimer = setTimeout(() => requestAnimationFrame(tick), 30);
    };
    tick();
  }
  function stopLiveFilter(){
    cam.live = null;
    clearTimeout(cam.liveTimer);
    const lc = $("#liveFilterCanvas"); if (lc) lc.hidden = true;
    const v = $("#cameraVideo"); if (v) v.classList.remove("is-under-live");
  }

  function setupCameraZoom(){
    const sl = $("#cameraZoom"), stage = $("#photoStage");
    if (sl) sl.addEventListener("input", e => setCamZoom(parseFloat(e.target.value), true));
    // pinch to zoom on the frame
    const pts = new Map(); let startDist = 0, startZoom = 1;
    const dist = () => { const a = [...pts.values()]; return Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y); };
    stage.addEventListener("pointerdown", e => {
      if (!state.cameraStream) return;
      pts.set(e.pointerId, { x:e.clientX, y:e.clientY });
      if (pts.size === 2){ startDist = dist(); startZoom = cam.zoom; }
    });
    stage.addEventListener("pointermove", e => {
      if (!pts.has(e.pointerId)) return;
      pts.set(e.pointerId, { x:e.clientX, y:e.clientY });
      if (pts.size === 2 && startDist > 0) setCamZoom(startZoom * dist() / startDist);
    });
    const up = e => { pts.delete(e.pointerId); if (pts.size < 2) startDist = 0; };
    ["pointerup","pointercancel","pointerleave"].forEach(ev => stage.addEventListener(ev, up));
  }

  // the photo = exactly the part you see in the frame
  function snapPhoto(){
    const v = video();
    const c = canvas();
    const R = camRegion();
    c.width = Math.round(R.sw); c.height = Math.round(R.sh);
    const ctx = c.getContext("2d");
    if (cameraFacing === "user"){
      ctx.translate(c.width, 0);
      ctx.scale(-1, 1);
    }
    ctx.drawImage(v, R.sx, R.sy, R.sw, R.sh, 0, 0, c.width, c.height);
    const dataUrl = c.toDataURL("image/jpeg", 0.92);
    stopCamera();
    useTakenPhoto(dataUrl);
  }

  function cancelCamera(){
    stopCamera();
    $("#photoActionsCamera").hidden = true;
    $("#uploadInsteadBtn").hidden = true;
    $("#photoActionsIdle").hidden = false;
    placeholder().hidden = !!state.photoDataUrl;
    preview().hidden = !state.photoDataUrl;
  }

  function showPhotoPreview(){
    $("#photoEditor").hidden = true;
    $("#photoStage").hidden = false;
    $("#filterRow").hidden = false;   // fix v28: filters stayed hidden after the photo editor
    preview().src = state.photoDataUrl;
    preview().hidden = false;
    placeholder().hidden = true;
    $("#photoActionsCamera").hidden = true;
    $("#uploadInsteadBtn").hidden = true;
    $("#photoActionsIdle").hidden = true;
    $("#photoActionsRetake").hidden = false;
    $("#generateBtn").disabled = false;
    applyGlowPreview();
  }

  function retakePhoto(){
    state.photoDataUrl = null;
    preview().hidden = true;
    placeholder().hidden = false;
    $("#photoActionsRetake").hidden = true;
    $("#photoActionsIdle").hidden = false;
  }

  // The photo is used right away (no "Gebruik deze foto" step, no crop):
  // only scaled down to max. 1600 px. Cropping/rotating stays available
  // via the "Bewerken" button.
  function useTakenPhoto(dataUrl){
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, 1600 / Math.max(img.width, img.height));
      const c = document.createElement("canvas");
      c.width = Math.round(img.width * scale); c.height = Math.round(img.height * scale);
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
      state.photoDataUrl = c.toDataURL("image/jpeg", 0.9);
      showPhotoPreview();
    };
    img.src = dataUrl;
  }

  function handleFileUpload(file){
    if (!file) return;
    stopCamera();
    const reader = new FileReader();
    reader.onload = e => useTakenPhoto(e.target.result);
    reader.readAsDataURL(file);
  }

  /* ---------------- photo editor: crop, zoom & rotate ---------------- */
  const editor = {
    img: null, rotation: 0, scale: 1, offsetX: 0, offsetY: 0,
    dragging: false, lastX: 0, lastY: 0, previousUrl: null
  };
  const editorCanvasEl = () => $("#editorCanvas");

  function openEditor(dataUrl, opts){
    opts = opts || {};
    editor.previousUrl = opts.previousUrl || null;
    editor.rotation = 0; editor.scale = 1; editor.offsetX = 0; editor.offsetY = 0;
    $("#editorZoom").value = 1;

    const img = new Image();
    img.onload = () => {
      editor.img = img;
      $("#photoStage").hidden = true;
      $("#filterRow").hidden = true;
      $("#photoActionsCamera").hidden = true;
      $("#uploadInsteadBtn").hidden = true;
      $("#photoActionsIdle").hidden = true;
      $("#photoActionsRetake").hidden = true;
      $("#photoEditor").hidden = false;
      drawEditor();
    };
    img.src = dataUrl;
  }

  function editorBaseScale(){
    const c = editorCanvasEl();
    const swapped = editor.rotation % 180 !== 0;
    const iw = swapped ? editor.img.height : editor.img.width;
    const ih = swapped ? editor.img.width : editor.img.height;
    return Math.max(c.width / iw, c.height / ih);
  }

  function clampEditorOffset(){
    const c = editorCanvasEl();
    const scale = editorBaseScale() * editor.scale;
    const swapped = editor.rotation % 180 !== 0;
    const dw = (swapped ? editor.img.height : editor.img.width) * scale;
    const dh = (swapped ? editor.img.width : editor.img.height) * scale;
    const maxX = Math.max(0, (dw - c.width) / 2);
    const maxY = Math.max(0, (dh - c.height) / 2);
    editor.offsetX = Math.min(maxX, Math.max(-maxX, editor.offsetX));
    editor.offsetY = Math.min(maxY, Math.max(-maxY, editor.offsetY));
  }

  // Cache the 2D context once instead of re-fetching it on every redraw
  // (getContext() is cheap but not free, and drawEditor can run dozens
  // of times per second while dragging).
  let editorCtx = null;
  function getEditorCtx(){
    if (!editorCtx) editorCtx = editorCanvasEl().getContext("2d", { alpha: false });
    return editorCtx;
  }

  // ctx.filter (the CSS-filter-on-canvas API used for the preview filters,
  // especially the "cartoon" SVG filter) forces a slow, software-rendered
  // path in several mobile browsers. Applying it on every pointermove while
  // dragging or zooming is the main source of jank on older/cheaper phones.
  // Fix: skip the filter entirely while actively dragging or zooming (show
  // the plain image, which stays fast), and only render the filtered
  // version once the gesture ends. Also coalesce rapid-fire events
  // (pointermove, the zoom slider's "input") into one draw per animation
  // frame instead of one draw per event.
  let editorDrawQueued = false;
  function drawEditor(skipFilter){
    if (!editor.img) return;
    clampEditorOffset();
    const c = editorCanvasEl();
    const ctx = getEditorCtx();
    ctx.clearRect(0, 0, c.width, c.height);
    ctx.fillStyle = "#241A14";
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.filter = skipFilter ? "none" : (isMangaFilter(state.filter)
      ? mangaLiveCss(state.filter)
      : (FILTERS[state.filter] || "none"));
    const scale = editorBaseScale() * editor.scale;
    ctx.save();
    ctx.translate(c.width/2 + editor.offsetX, c.height/2 + editor.offsetY);
    ctx.rotate(editor.rotation * Math.PI / 180);
    ctx.scale(scale, scale);
    ctx.drawImage(editor.img, -editor.img.width/2, -editor.img.height/2);
    ctx.restore();
    ctx.filter = "none";
  }
  function requestEditorDraw(skipFilter){
    if (editorDrawQueued) return;
    editorDrawQueued = true;
    requestAnimationFrame(() => { editorDrawQueued = false; drawEditor(skipFilter); });
  }

  function editorRotate(){
    editor.rotation = (editor.rotation + 90) % 360;
    editor.offsetX = 0; editor.offsetY = 0;
    drawEditor();
  }

  function editorConfirm(){
    state.photoDataUrl = editorCanvasEl().toDataURL("image/jpeg", 0.92);
    showPhotoPreview();
  }

  function editorCancel(){
    $("#photoEditor").hidden = true;
    if (editor.previousUrl){
      state.photoDataUrl = editor.previousUrl;
      showPhotoPreview();
    } else {
      state.photoDataUrl = null;
      openCamera();
    }
  }

  function editExistingPhoto(){
    if (!state.photoDataUrl) return;
    openEditor(state.photoDataUrl, { previousUrl: state.photoDataUrl });
  }

  function setupEditorDrag(){
    const c = editorCanvasEl();
    const ratio = () => c.width / c.getBoundingClientRect().width;

    c.addEventListener("pointerdown", e => {
      editor.dragging = true;
      editor.lastX = e.clientX; editor.lastY = e.clientY;
      c.setPointerCapture(e.pointerId);
    });
    c.addEventListener("pointermove", e => {
      if (!editor.dragging) return;
      const r = ratio();
      editor.offsetX += (e.clientX - editor.lastX) * r;
      editor.offsetY += (e.clientY - editor.lastY) * r;
      editor.lastX = e.clientX; editor.lastY = e.clientY;
      requestEditorDraw(true); // skip the filter while dragging, for smoothness
    });
    const endDrag = () => {
      const wasDragging = editor.dragging;
      editor.dragging = false;
      if (wasDragging) requestEditorDraw(false); // one final draw, filter back on
    };
    c.addEventListener("pointerup", endDrag);
    c.addEventListener("pointercancel", endDrag);
    c.addEventListener("pointerleave", endDrag);

    let zoomEndTimer = null;
    $("#editorZoom").addEventListener("input", e => {
      editor.scale = parseFloat(e.target.value);
      requestEditorDraw(true); // skip the filter while the slider is moving
      clearTimeout(zoomEndTimer);
      zoomEndTimer = setTimeout(() => requestEditorDraw(false), 120);
    });
  }

  async function applyGlowPreview(){
    if (isMangaFilter(state.filter)){
      const liveCartoonCss = mangaLiveCss(state.filter);
      video().style.filter = "";
      if (state.cameraStream) startLiveFilter();
      if (!state.photoDataUrl){
        preview().style.filter = liveCartoonCss;
        return;
      }
      preview().style.filter = "";
      const cartoonUrl = await getCartoonDataUrl();
      if (isMangaFilter(state.filter) && cartoonUrl){
        preview().src = cartoonUrl;
      }
      return;
    }
    if (state.photoDataUrl && preview().src !== state.photoDataUrl){
      preview().src = state.photoDataUrl;
    }
    stopLiveFilter();
    const filterCss = FILTERS[state.filter] || "";
    preview().style.filter = filterCss;
    video().style.filter = filterCss;
  }

  function renderFilterOptions(){
    const wrap = $("#filterOptions");
    if (!wrap) return;
    wrap.innerHTML = "";
    FILTER_IDS.forEach(id => {
      const chip = document.createElement("button");
      chip.type = "button";
      chip.className = "chip" + (state.filter===id ? " is-selected" : "");
      chip.textContent = t(`filters.${id}`, state.lang);
      chip.addEventListener("click", () => { state.filter = id; renderFilterOptions(); applyGlowPreview(); });
      wrap.appendChild(chip);
    });
  }

  /* ---------------- matching engine ---------------- */
  const KID_CONTENT = {
    benefits: { nl:"Een veilige, kindvriendelijke verzorging van kleine handjes met een drankje erbij.",
                en:"Safe, kid-friendly care for little hands, paired with a drink." },
    funfact: { nl:"We gebruiken peel-off nagellak speciaal voor kinderen — na een paar dagen kunnen ze het laagje er zelf, in één stuk, afpellen.",
               en:"We use peel-off nail polish made for kids — after a few days they can peel the whole layer off themselves." },
    aftercare: { nl:"Geen aceton of remover nodig — laat het laklaagje eerst goed drogen, daarna is het gewoon zelf af te pellen.",
                 en:"No acetone or remover needed — just let the polish dry first, then it simply peels off by hand." }
  };
  // French text lives in lang-fr.js
  if (window.KID_CONTENT_FR){
    ["benefits","funfact","aftercare"].forEach(k => { KID_CONTENT[k].fr = window.KID_CONTENT_FR[k]; });
  }

  /* ---------------- scent of the essential oil (v163) ---------------- */
  function scentGroup(tid){
    if (typeof AVOID_GROUPS === "undefined") return null;
    for (const g of ["feet", "face", "massage"]) if ((AVOID_GROUPS[g] || []).includes(tid)) return g;
    return null;
  }
  /* v170: needs ("ergens last van?") → recommended oil. Auto-filled from the
     match, adjustable in the scent box (state.scentNeeds). */
  function scentNeedsAuto(){
    if (typeof SCENT_NEEDS === "undefined") return [];
    const out = new Set();
    const txt = " " + (state.complaintText || "").toLowerCase().replace(/[^a-zà-ÿ'’ -]+/g, " ").replace(/\s+/g, " ") + " ";
    SCENT_NEEDS.forEach(n => { if (n.words.some(w => txt.includes(" " + w + " ") || (w.length >= 6 && txt.includes(" " + w)))) out.add(n.id); });
    const wish = state.focus && state.focus.ans ? state.focus.ans.wish : null;
    if (state.mood === "relax" || wish === "relax") out.add("stress");
    if (wish === "legs") out.add("circulation");
    return SCENT_NEEDS.filter(n => out.has(n.id)).map(n => n.id);
  }
  function scentNeedList(){ return (typeof SCENT_NEEDS === "undefined" ? [] : SCENT_NEEDS).filter(n => (state.scentNeeds || []).includes(n.id)); }
  function scentRecFor(oid){ return scentNeedList().filter(n => n.oils.includes(oid)); }
  function scentChoices(m){
    if (!m || m.isKid || !m.treatment || typeof SCENT_OPTIONS === "undefined") return { list:[] };
    const g = scentGroup(m.treatment.id); if (!g) return { list:[] };
    const al = (state.allergies || []), hf = state.healthFlags || {};
    if (al.includes("fragrance")) return { list:[], noScent:true };
    let today; try { today = seasonTodayKey(); } catch(e){ today = todayKey(); }
    const month = Number(today.slice(5, 7)), tid = m.treatment.id;
    const needs = scentNeedList();
    const rank = id => { let r = 99; needs.forEach(n => { const i = n.oils.indexOf(id); if (i >= 0 && i < r) r = i; }); return r; };
    const safe = o => o.groups.includes(g) && !(o.notPregnant && hf.pregnant && !(o.pregLateOk && hf.pregStage === "7-9")) && !(o.notEpilepsy && hf.epilepsy) && !(o.allergy && al.includes(o.allergy));
    const pool = SCENT_OPTIONS.filter(o => safe(o) && (o.months.includes(month) || rank(o.id) < 99));
    const rec = pool.filter(o => rank(o.id) < 99).sort((a, b) => rank(a.id) - rank(b.id)).slice(0, 3);
    const def = pool.find(o => o.isDefault);
    const head = rec.slice(); if (def && !head.includes(def)) head.push(def);
    const rest = pool.filter(o => !head.includes(o) && (rank(o.id) === 99)).map((o, i) => ({ o, sc: ((o.boost || {})[tid] || 0) * 3 + (o.months.length < 12 ? 7 : 0) - i * 0.01 }))
      .sort((a, b) => b.sc - a.sc).slice(0, Math.max(0, 4 - head.length)).map(x => x.o);
    return { list: head.concat(rest), group: g };
  }
  function scentPicked(m){
    const c = scentChoices(m); if (!c.list.length) return null;
    if (state.scent === "none") return "none";
    return c.list.find(o => o.id === state.scent) || c.list[0];
  }
  function scentLabel(m, L){
    const p = scentPicked(m); if (!p) return "";
    if (p === "none") return t("scent_none", L);
    const r = scentRecFor(p.id);
    return (p.label[L] || p.label.nl) + (r.length ? " (" + r.map(n => (n.label[L] || n.label.nl).split(" (")[0].toLowerCase()).join(", ") + ")" : "");
  }
  function scentHtml(m){
    const L = state.lang, c = scentChoices(m);
    if (c.noScent) return `<div class="scent-box"><p class="scent-box__title">🌿 ${t("scent_title", L)}</p><p class="scent-box__hint">${t("scent_fragrance", L)}</p></div>`;
    if (!c.list.length) return "";
    const cur = scentPicked(m), curId = cur === "none" ? "none" : cur.id;
    const chip = (id, icon, label, text) => `<button type="button" class="scent-chip${curId === id ? " is-selected" : ""}" data-action="pick-scent" data-scent="${esc(id)}" aria-pressed="${curId === id}"><span class="scent-chip__name">${icon} ${esc(label)}</span>${text ? `<span class="scent-chip__text">${esc(text)}</span>` : ""}</button>`;
    const sel = state.scentNeeds || [];
    const needChips = (typeof SCENT_NEEDS === "undefined" ? [] : SCENT_NEEDS).map(n => `<button type="button" class="scent-need${sel.includes(n.id) ? " is-selected" : ""}" data-action="pick-scent-need" data-need="${esc(n.id)}" aria-pressed="${sel.includes(n.id)}">${n.icon} ${esc(n.label[L] || n.label.nl)}</button>`).join("");
    const needs = scentNeedList(), noFit = needs.filter(n => !c.list.some(o => n.oils.includes(o.id)));
    const txt = o => { const r = scentRecFor(o.id); return [r.length ? "⭐ " + t("scent_rec", L) + " " + r.map(n => (n.label[L] || n.label.nl).split(" (")[0].toLowerCase()).join(", ") : "", o.isDefault ? t("scent_usual", L) : "", o.text[L] || o.text.nl].filter(Boolean).join(" · "); };
    return `<div class="scent-box"><p class="scent-box__title">🌿 ${t("scent_title", L)}</p><p class="scent-box__hint">${t("scent_hint", L)}</p>
      <details class="scent-needs"${sel.length ? " open" : ""}><summary>${t("scent_need_q", L)}</summary><div class="scent-needs__chips">${needChips}</div><p class="scent-box__hint">${t("scent_need_note", L)}</p>${noFit.length ? `<p class="scent-box__hint">${esc(t("scent_need_nofit", L).replace("{n}", noFit.map(n => (n.label[L] || n.label.nl).split(" (")[0].toLowerCase()).join(", ")))}</p>` : ""}</details>
      <div class="scent-chips">${c.list.map(o => chip(o.id, o.icon, o.label[L] || o.label.nl, txt(o))).join("")}${chip("none", "○", t("scent_none", L), "")}</div></div>`;
  }
  function pickScent(id){
    state.scent = id;
    const b = $("#scentBlock"); if (b) b.innerHTML = scentHtml(state.match);
    updateBookingLink(state.match, drinkFullFor(state.match));
    try { renderCopyName(); } catch(e){}
  }
  function pickScentNeed(id){
    const a = new Set(state.scentNeeds || []);
    a.has(id) ? a.delete(id) : a.add(id);
    state.scentNeeds = (typeof SCENT_NEEDS === "undefined" ? [] : SCENT_NEEDS).filter(n => a.has(n.id)).map(n => n.id);
    state.scent = null;
    pickScent(null);
  }

  function generateMatch(){
    state.scent = null; state.scentNeeds = scentNeedsAuto();
    if (state.profile === "kind"){
      const drinkDef = KIDS_DRINKS.find(d => d.id === state.kidsDrink) || KIDS_DRINKS[0];
      const homecarePick = pickHomecareProduct("hand", null, "kind");
      const soapPick = pickSecondarySoap(homecarePick ? homecarePick.categoryId : null);
      state.match = {
        isKid: true,
        treatment: { name: KIDS_TREATMENT, benefits:KID_CONTENT.benefits, funfact:KID_CONTENT.funfact, aftercare:KID_CONTENT.aftercare },
        drinkId: drinkDef.id, drink: null,
        milkId: "none", extrasIds: [],
        homecarePick, soapPick
      };
      return;
    }

    const mFlags = {
      ...state.healthFlags,
      avoid: state.avoid || [],
      age30Plus: state.ageBracket === "30-44" || state.ageBracket === "45plus",
      age45Plus: state.ageBracket === "45plus",
      allergyExclude: allergyPicked().flatMap(a => a.exclude || []).concat(healthExtraExclude())
    };
    const focusEval = state.focus ? focusEvaluate() : null;
    // v212: acne / large pores / blackheads (wish or free text) -> Fill Me Up is never proposed
    const acneBlock = (focusEval && focusEval.block ? focusEval.block.slice() : []);
    if (acneComplaint(state.complaintText) && !acneBlock.includes("fillme")) acneBlock.push("fillme");
    if (acneBlock.length) mFlags.allergyExclude = (mFlags.allergyExclude || []).concat(acneBlock);
    let treatmentObj = null;
    if (focusEval){
      // the client's own wishes, then any treatment of that kind that is safe for her
      treatmentObj = matchTreatment(null, state.profile, !!state.sunExposed, { ...mFlags, avoid: [] }, "", focusEval.scores);
      if (!treatmentObj){
        const any = {}; focusGroupIds(focusEval.group).forEach(id => { any[id] = 1; });
        treatmentObj = matchTreatment(null, state.profile, !!state.sunExposed, { ...mFlags, avoid: [] }, "", any);
        if (treatmentObj) focusEval.fallback = true; else focusEval.none = true;
      }
    }
    if (!treatmentObj) treatmentObj = matchTreatment(state.mood || "relax", state.profile, !!state.sunExposed, mFlags, state.complaintText);
    let drink;
    const wantsMilk = state.milk !== "none";
    const isIced = state.temperature === "iced";

    if (state.category === "coffee"){
      if (isIced){
        const list = BEVERAGES.coffeeIced[state.caffeine];
        const bev = pickRandom(list);
        drink = { name: bev.name, origin:null, notes: bev.notes||null, coffee:true };
      } else {
        // "Geen melk" must only ever surface black/slow-brew coffees; a milk
        // choice must only ever surface milk-based coffees — no more mismatches.
        const fullList = BEVERAGES.coffee[state.caffeine];
        let list = fullList.filter(b => wantsMilk ? b.style === "milk" : b.style !== "milk");
        if (!list.length) list = fullList; // safety net if a filter ever empties the pool
        const bev = pickRandom(list);
        // v258: geen vaste bonen of blend meer in de naam (de specialty koffie wisselt naargelang de voorraad)
        drink = { name: bev.name, origin:null, notes:null, coffee:true };
      }
    } else if (state.category === "matcha"){
      // Matcha is always a latte (with milk); hot (optionally with white
      // chocolate) or iced on request.
      const hotMatcha = Math.random() < 0.3 ? "Matcha Latte met witte choco" : "Matcha Latte";
      drink = { name: isIced ? "Iced Matcha Latte" : hotMatcha, origin:null, notes:null };
    } else { // tea — always served hot; no iced plain-tea option on the menu
      const pool = state.caffeine === "decaf" ? [...TEAS_DECAF, ...HOT_EXTRAS_DECAF] : TEAS_CAFF;
      drink = { name: pickRandom(pool), origin:null, notes:null };
    }

    const homecarePick = pickHomecareProduct(treatmentObj.homecare.category, treatmentObj.homecare.soapHint, state.profile);
    const soapPick = pickSecondarySoap(homecarePick ? homecarePick.categoryId : null);

    // build a copy of the treatment so we can safely append a lens warning
    // without mutating the shared catalog entry
    let treatment = treatmentObj;
    if (treatmentObj.lensWarning && state.healthFlags.contactLenses){
      treatment = {
        ...treatment,
        aftercare: {
          nl: treatment.aftercare.nl + " " + t("lens_warning_note", "nl"),
          en: treatment.aftercare.en + " " + t("lens_warning_note", "en"),
          fr: (treatment.aftercare.fr || treatment.aftercare.en) + " " + t("lens_warning_note", "fr")
        }
      };
    }

    state.match = {
      isKid:false, treatment, drink,
      milkId: state.milk, extrasIds: [...state.extras],
      homecarePick, soapPick,
      // the answers behind this match, for "Waarom deze match?"
      why: { mood: focusEval ? null : state.mood, focus: focusEval ? { fallback: !!focusEval.fallback, none: !!focusEval.none } : null, sun: !!state.sunExposed, complaint: complaintMatched(state.complaintText, treatment.id),
             category: state.category, caffeine: state.caffeine, temperature: state.temperature }
    };
  }

  /* ---------------- drink "jumps out of the screen" ----------------
     Free and 100% client-side: a CSS 3D animation of the real drink photo
     (from the website). With a cut-out the drink leaps over the edge of
     its frame towards the viewer (like the LinkedIn tiger); without one
     the photo zooms forward inside the frame. Tap to replay. */
  function drinkPhotoFor(m){
    const extras = m.extrasIds || [];
    for (const id of extras){
      const byName = DRINK_PHOTOS_BY_EXTRA[id];
      if (byName && byName[m.drink.name]) return pickRandom(byName[m.drink.name]);
    }
    const list = DRINK_PHOTOS[m.drink.name];
    return list ? pickRandom(list) : null;
  }
  function drinkPopHtml(m, alt){
    const photo = m.quick ? m.drinkPhoto : drinkPhotoFor(m);
    if (!photo) return "";
    const cut = DRINK_CUTOUTS[photo];
    const hot = state.temperature !== "iced";
    const alts = (m.quick ? [] : (DRINK_PHOTOS[m.drink.name] || [])).filter(p => p !== photo);
    return `
      <div class="drink-pop${cut ? "" : " drink-pop--flat"} is-playing" data-action="replay-drink-pop" role="img" aria-label="${alt}">
        <div class="drink-pop__floor" aria-hidden="true"></div>
        <div class="drink-pop__screen"><img class="drink-pop__bg" src="${photo}" alt="" data-alts="${esc(JSON.stringify(alts))}" data-fallback="drink"></div>
        ${cut ? `<img class="drink-pop__cut" src="${cut}" alt="" data-fallback="cut">` : ""}
        ${hot ? `<span class="drink-pop__steam" aria-hidden="true"><i></i><i></i><i></i></span>` : ""}
        <span class="drink-pop__hint">↻ ${t("drink_pop_replay", state.lang)}</span>
      </div>`;
  }
  // A photo that can't load (e.g. not uploaded yet) never shows as a black
  // box: try another photo of the same drink, otherwise hide the animation.
  window.bcDrinkFallback = function(img){
    const pop = img.closest(".drink-pop");
    let alts = []; try { alts = JSON.parse(img.dataset.alts || "[]"); } catch(e){}
    const cut = pop && pop.querySelector(".drink-pop__cut");
    if (cut) cut.remove();
    if (pop) pop.classList.add("drink-pop--flat");
    if (alts.length){ img.dataset.alts = JSON.stringify(alts.slice(1)); img.src = alts[0]; }
    else if (pop) pop.hidden = true;
  };
  window.bcCutFallback = function(cut){
    const pop = cut.closest(".drink-pop");
    cut.remove();
    if (pop) pop.classList.add("drink-pop--flat");
  };
  // no inline onerror="" (blocked by the security policy): one listener for all
  document.addEventListener("error", e => {
    const el = e.target;
    if (!el || !el.dataset) return;
    if (el.dataset.fallback === "drink") window.bcDrinkFallback(el);
    else if (el.dataset.fallback === "cut") window.bcCutFallback(el);
    // advent: a product photo that is missing (not uploaded yet) shows its icon, never an empty box
    else if (el.dataset.fallback === "adv"){
      const span = document.createElement("span");
      span.className = (el.className || "") + " adv-photo-missing";
      span.textContent = el.dataset.emoji || "🎁";
      el.replaceWith(span);
    }
  }, true);
  function replayDrinkPop(el){
    el.classList.remove("is-playing");
    void el.offsetWidth; // restart the CSS animation
    el.classList.add("is-playing");
  }

  // true only if the free-text complaint really steered this treatment choice
  function complaintMatched(text, tid){
    const words = (text || "").toLowerCase().split(/[^a-zà-ÿ'’-]+/).filter(Boolean);
    if (!words.length || typeof COMPLAINT_KEYWORDS === "undefined") return false;
    return COMPLAINT_KEYWORDS.some(k => k.ids.includes(tid) && k.words.some(w => words.includes(w)));
  }
  /* "Waarom deze match?" — a short, honest explanation built from the
     client's own answers (mood, sun, complaint, drink choices). */
  function whyHtml(m, drinkFull, drinkNotes){
    if (!m || m.isKid || !m.why) return "";
    const L = state.lang, w = m.why, tn = trName(m.treatment.name, L);
    const parts = [];
    if (w.mood) parts.push(t("why_mood_" + w.mood, L).replace("{treatment}", tn));
    const fe = w.focus && state.focus ? focusEvaluate() : null;   // re-evaluated so a language switch translates it
    if (fe && w.focus.fallback) fe.notes.push(t("focus_fallback", L));
    if (fe && w.focus.none) fe.notes.push(t("focus_none", L));
    if (fe) parts.push(t("why_focus", L).replace("{cat}", fx(FOCUS_GUIDES[fe.cat] && FOCUS_GUIDES[fe.cat].label).toLowerCase()).replace("{answers}", fe.labels.map(x => x.charAt(0).toLowerCase() + x.slice(1)).join(", ")).replace("{treatment}", tn));
    if (w.complaint) parts.push(t("why_complaint", L));
    if (w.sun) parts.push(t("why_sun", L));
    let dk;
    if (w.category === "matcha") dk = "why_drink_matcha";
    else if (w.temperature === "iced") dk = "why_drink_iced";
    else if (w.category === "tea") dk = w.caffeine === "decaf" ? "why_drink_tea_decaf" : "why_drink_tea";
    else dk = w.caffeine === "decaf" ? "why_drink_decaf" : (drinkNotes ? "why_drink_coffee_notes" : "why_drink_coffee");
    parts.push(t(dk, L).replace("{drink}", drinkFull).replace("{notes}", (drinkNotes || "").toLowerCase()));
    if (!fe && acneComplaint(state.complaintText)){            // free text about acne: same dermatologist advice
      const n = t("acne_derm_note", L);
      return `<div class="match-why">
        <p class="match-why__title">💡 ${t("why_title", L)}</p>
        <p class="match-why__text">${parts.join(" ")}</p>
      </div><div class="match-focus"><p class="match-why__title">🎯 ${t("focus_advice_title", L)}</p><p class="match-focus__note">${n}</p></div>${allergyClientHtml(m, L)}`;
    }
    const fa = fe && (fe.notes.length || fe.tips.length) ? `<div class="match-focus">
        <p class="match-why__title">🎯 ${t("focus_advice_title", L)}</p>
        ${fe.notes.map(n => `<p class="match-focus__note">${n}</p>`).join("")}
        ${fe.tips.length ? `<ul class="match-focus__tips">${fe.tips.map(x => `<li>${x}</li>`).join("")}</ul>` : ""}
      </div>` : "";
    return `<div class="match-why">
        <p class="match-why__title">💡 ${t("why_title", L)}</p>
        <p class="match-why__text">${parts.join(" ")}</p>
      </div>${fa}${allergyClientHtml(m, L)}${(() => { try { return ingrSandra() ? healthSandraHtml(L) + protoLinksHtml(m.treatment.id, L) : ""; } catch(e){ return ""; } })()}`;
  }

  function renderResultDetails(){
    const wrap = $("#resultDetails");
    const m = state.match;
    if (!wrap) return;
    if (!m) { wrap.innerHTML = ""; return; }

    let drinkFull, drinkNotes;
    if (m.isKid){
      const drinkDef = KIDS_DRINKS.find(d => d.id === m.drinkId) || KIDS_DRINKS[0];
      drinkFull = drinkDef.name[state.lang];
      drinkNotes = null;
    } else {
      drinkFull = trName(m.drink.name, state.lang);   // v258: oude opgeslagen keuzes met een bonennaam tonen enkel de drank
      drinkNotes = m.drink.origin ? null : trName(m.drink.notes, state.lang);
    }

    const milkLabel = m.milkId && m.milkId !== "none" ? t(`milk.${m.milkId}`, state.lang) : null;
    const extrasLabel = (m.extrasIds || []).map(id => t(`extras.${id}`, state.lang));
    const customLine = [milkLabel, ...extrasLabel].filter(Boolean).join(" · ");

    const drinkPhotoHtml = !m.isKid && m.drink ? drinkPopHtml(m, drinkFull) : "";

    wrap.innerHTML = `
      <div class="result-row">
        <span class="result-row__icon">☕</span>
        <div>
          <div class="result-row__label">${t("drink_label", state.lang)}</div>
          <div class="result-row__value">${drinkFull}</div>
          ${drinkNotes ? `<div class="result-row__notes">${drinkNotes}</div>` : ""}
          ${!m.isKid && m.drink && m.drink.coffee ? `<div class="result-row__notes">${t("drink_beans_note", state.lang)}</div>` : ""}
          ${customLine ? `<div class="result-row__notes">${t("with_label", state.lang)}${state.lang === "fr" ? "\u00a0:" : ":"} ${customLine}</div>` : ""}
          ${drinkPhotoHtml}
        </div>
      </div>
      <div class="result-row">
        <span class="result-row__icon">✨</span>
        <div>
          <div class="result-row__label">${t("treatment_label", state.lang)}</div>
          <div class="result-row__value">${trName(m.treatment.name, state.lang)}</div>
        </div>
      </div>
      <div id="scentBlock">${scentHtml(m)}</div>
      ${whyHtml(m, drinkFull, drinkNotes)}`;

    const titleEl = $("#resultTitle");
    if (titleEl) titleEl.textContent = t(state.context === "thuis" ? "result_saved_title" : "result_title", state.lang);

    updateBookingLink(m, drinkFull);
  }

  const BOOKING_EMAIL = "beautyandcoffeemechelen@gmail.com";
  const BOOKING_WHATSAPP = "32499221901"; // wa.me format: country code + number, no + or spaces
  function drinkFullFor(m){
    if (!m) return "";
    if (m.isKid){
      const d = KIDS_DRINKS.find(x => x.id === m.drinkId) || KIDS_DRINKS[0];
      return d.name[state.lang];
    }
    return trName(m.drink.name, state.lang);
  }

  function slotsText(){
    if (typeof BOOKING_SLOTS === "undefined") return "";
    return state.slots
      .map(id => BOOKING_SLOTS.find(s => s.id === id))
      .filter(Boolean)
      .map(s => s[state.lang] || s.nl)
      .join(", ");
  }

  function pregLine(L){
    const hf = state.healthFlags || {}; if (!hf.pregnant || state.profile !== "vrouw") return "";
    return t("book_preg_line", L).replace("{s}", hf.pregStage ? t("preg_" + hf.pregStage.replace("-", "_"), L) : t("preg_unknown", L));
  }
  function updateBookingLink(m, drinkFull){
    if (!m) return;
    const slots = slotsText();
    const emailLink = $("#bookEmailCta");
    if (emailLink){
      const subject = t("book_email_subject", state.lang);
      const body = t("book_email_body", state.lang)
        .replace("{treatment}", trName(m.treatment.name, state.lang))
        .replace("{drink}", drinkFull || "")
        .replace("{slots}", slots) + (scentLabel(m, state.lang) ? "\n" + t("book_scent_line", state.lang).replace("{s}", scentLabel(m, state.lang)) : "") + (allergyPicked().length ? "\n" + t("book_allergy_line", state.lang).replace("{a}", allergyLabels(state.lang).join(", ")) : "") + (pregLine(state.lang) ? "\n" + pregLine(state.lang) : "");
      emailLink.href = `mailto:${BOOKING_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    }
    const onl = $("#bookOnlineCta");
    if (onl){ const u = (typeof ONLINE_BOOKING_URL !== "undefined" && ONLINE_BOOKING_URL) || ""; onl.hidden = !u; if (u) onl.href = u; }
    const waLink = $("#bookWhatsappCta");
    if (waLink){
      const waText = t("book_whatsapp_text", state.lang)
        .replace("{treatment}", trName(m.treatment.name, state.lang))
        .replace("{drink}", drinkFull || "")
        .replace("{slots}", slots)
        .trim() + (scentLabel(m, state.lang) ? " " + t("book_scent_line", state.lang).replace("{s}", scentLabel(m, state.lang)) : "") + (allergyPicked().length ? " " + t("book_allergy_line", state.lang).replace("{a}", allergyLabels(state.lang).join(", ")) : "") + (pregLine(state.lang) ? " " + pregLine(state.lang) : "");
      waLink.href = `https://wa.me/${BOOKING_WHATSAPP}?text=${encodeURIComponent(waText)}`;
    }
    renderCopyName();
  }

  /* ---------------- slot picker (weekend preference) ---------------- */
  function renderSlotPicker(){
    const wrap = $("#slotPicker");
    if (!wrap) return;
    if (typeof BOOKING_SLOTS === "undefined" || !BOOKING_SLOTS.length){ wrap.innerHTML = ""; return; }
    wrap.innerHTML = `
      <p class="slot-picker__title">${t("slots_title", state.lang)}</p>
      <div class="slot-picker__chips">
        ${BOOKING_SLOTS.map(s => {
          const on = state.slots.includes(s.id);
          return `<button type="button" class="slot-chip${on ? " is-selected" : ""}" data-action="toggle-slot" data-slot="${s.id}" aria-pressed="${on}">${s[state.lang] || s.nl}</button>`;
        }).join("")}
      </div>
      <p class="slot-picker__hint">${t("slots_hint", state.lang)}</p>
      ${closedNoticeHtml()}`;
  }

  /* closed days (data.js → CLOSED_DAYS): 25/12, 31/12, 1/1, 1st day of Chinese New Year */
  function closedDaysAhead(fromKey, days){
    if (typeof CLOSED_DAYS !== "object" || !CLOSED_DAYS) return [];
    const y = Number(fromKey.slice(0, 4)), out = [];
    const k = dt => `${dt.getUTCFullYear()}-${String(dt.getUTCMonth()+1).padStart(2,"0")}-${String(dt.getUTCDate()).padStart(2,"0")}`;
    const add = (key, kind) => { const diff = seasonDays(fromKey, key); if (diff >= 0 && diff <= days && !out.some(o => o.key === key)) out.push({ key, kind }); };
    [y, y + 1].forEach(yy => (CLOSED_DAYS.days || []).forEach(md => {
      if (md === "cny"){ const c = typeof LUNAR_DATES === "object" && LUNAR_DATES.cny[yy]; if (c) add(`${yy}-${c}`, "cny"); return; }
      if (/^\d{2}-\d{2}$/.test(md)) add(`${yy}-${md}`, md);
    }));
    return out.sort((a, b) => a.key < b.key ? -1 : 1);
  }
  function closedNoticeHtml(){
    let today; try { today = seasonTodayKey(); } catch(e){ today = todayKey(); }
    const list = closedDaysAhead(today, (CLOSED_DAYS && CLOSED_DAYS.noticeDays) || 28);
    if (!list.length) return "";
    const L = state.lang;
    const names = { "12-25":"closed_xmas", "12-31":"closed_nye", "01-01":"closed_ny", "08-15":"closed_aug15", cny:"closed_cny" };
    // days next to each other → one period
    const groups = [];
    list.forEach(c => { const g = groups[groups.length - 1]; if (g && seasonDays(g.to, c.key) === 1){ g.to = c.key; g.kinds.push(c.kind); } else groups.push({ from:c.key, to:c.key, kinds:[c.kind] }); });
    const dates = groups.map(g => {
      const lbl = [...new Set(g.kinds.map(x => names[x]).filter(Boolean))].map(x => t(x, L)).join(", ");
      const when = g.from === g.to ? actionFmt(g.from, L, true) : `${actionFmt(g.from, L, false)} ${t("closed_until", L)} ${actionFmt(g.to, L, true)}`;
      return `<b>${when}</b>${lbl ? ` (${lbl})` : ""}`;
    }).join(", ");
    return `<p class="closed-note">🚫 ${t("closed_note", L).replace("{dates}", dates)}</p>`;
  }

  function toggleSlot(id){
    const i = state.slots.indexOf(id);
    if (i >= 0) state.slots.splice(i, 1); else state.slots.push(id);
    renderSlotPicker();
    if (state.match) updateBookingLink(state.match, drinkFullFor(state.match));
  }

  /* ---------------- favorites + "another match" ---------------- */
  function favKey(m){
    const tid = m.isKid ? "kindermanicure" : m.treatment.id;
    return tid + "|" + drinkFullFor(m);
  }
  function isFavorite(m){
    return (localData.favorites || []).some(f => f.key === favKey(m));
  }
  function favBookHref(f){
    const text = t("fav_book_text", state.lang).replace("{treatment}", trName(f.tname, state.lang)).replace("{drink}", f.drink).trim();
    return `https://wa.me/${BOOKING_WHATSAPP}?text=${encodeURIComponent(text)}`;
  }

  function renderMatchTools(){
    const wrap = $("#matchTools");
    if (!wrap) return;
    const m = state.match;
    if (!m){ wrap.innerHTML = ""; return; }
    const fav = isFavorite(m);
    wrap.innerHTML = `
      ${m.isKid ? "" : `<button type="button" class="btn btn--outline" data-action="another-match">${t("another_match_button", state.lang)}</button>`}
      <button type="button" class="btn ${fav ? "btn--primary" : "btn--outline"}" data-action="toggle-fav" aria-pressed="${fav}">${t(fav ? "fav_saved" : "fav_add", state.lang)}</button>`;
  }

  function toggleFavorite(){
    const m = state.match;
    if (!m) return;
    const key = favKey(m);
    const list = localData.favorites || (localData.favorites = []);
    const i = list.findIndex(f => f.key === key);
    if (i >= 0){
      list.splice(i, 1);
      showToast(t("fav_removed_toast", state.lang));
    } else {
      list.unshift({ key, tname: m.treatment.name, drink: drinkFullFor(m) });
      localData.favorites = list.slice(0, 8);
      showToast(t("fav_added_toast", state.lang));
    }
    saveLocalData();
    renderMatchTools();
    renderReturningUserBlock();
  }

  function removeFavorite(index){
    if (!localData.favorites) return;
    localData.favorites.splice(index, 1);
    saveLocalData();
    renderReturningUserBlock();
    renderMatchTools();
  }

  let rerolling = false;
  async function rerollMatch(){
    const prev = state.match;
    if (!prev || prev.isKid || rerolling) return;
    rerolling = true;
    try {
      let tries = 0;
      do { generateMatch(); tries++; }
      while (state.match.treatment.id === prev.treatment.id && tries < 10);
      state.skinFact = chooseSkinFact();
      await drawResultCanvas();
      renderResultDetails();
      renderResultBlocks();
      renderMatchTools();
      const isNew = recordDiscovery();
      renderLoyaltyBlock();
      trackEvent("match-rerolled");
      if (isNew) trackEvent("new-discovery");
      const card = $("#resultCardWrap");
      if (card) card.scrollIntoView({ behavior:"smooth", block:"start" });
    } finally { rerolling = false; }
  }

  /* ---------------- skin facts ("Weetje: huid, haar en voeten") ---------------- */
  const ALL_FACTS = SKIN_FACTS
    .concat(typeof CONDITION_FACTS !== "undefined" ? CONDITION_FACTS : [])
    .concat(typeof PRACTICE_FACTS !== "undefined" ? PRACTICE_FACTS : [])
    .concat(typeof CELL_FACTS !== "undefined" ? CELL_FACTS : [])
    .concat(typeof NAIL_FACTS !== "undefined" ? NAIL_FACTS : [])
    .concat(typeof LASH_FACTS !== "undefined" ? LASH_FACTS : [])
    .concat(typeof FACIAL_FACTS !== "undefined" ? FACIAL_FACTS : [])
    .concat(typeof SKINKNOW_FACTS !== "undefined" ? SKINKNOW_FACTS : [])
    .concat(typeof EXTRA_FACTS !== "undefined" ? EXTRA_FACTS : []);
  function factPoolFor(m){
    if (m.isKid) return SKIN_FACTS.filter(f => SKIN_FACT_POOLS.kids.includes(f.theme));
    const skinThemes = SKIN_FACT_POOLS.byTreatment[m.treatment.id] || null;
    const condThemes = (typeof CONDITION_FACT_POOLS !== "undefined") ? (CONDITION_FACT_POOLS.byTreatment[m.treatment.id] || null) : null;
    const pracThemes = (typeof PRACTICE_FACT_POOLS !== "undefined") ? (PRACTICE_FACT_POOLS.byTreatment[m.treatment.id] || null) : null;
    const moreThemes = (typeof MORE_FACT_POOLS !== "undefined") ? (MORE_FACT_POOLS.byTreatment[m.treatment.id] || null) : null;
    if (!skinThemes && !condThemes && !pracThemes && !moreThemes) return SKIN_FACTS.slice();
    const pool = [];
    if (skinThemes) pool.push(...SKIN_FACTS.filter(f => skinThemes.includes(f.theme)));
    if (condThemes) pool.push(...CONDITION_FACTS.filter(f => condThemes.includes(f.theme)));
    if (pracThemes) pool.push(...PRACTICE_FACTS.filter(f => pracThemes.includes(f.theme)));
    if (moreThemes) {
      if (moreThemes.includes("NA")) pool.push(...NAIL_FACTS.filter(f => moreThemes.includes(f.theme)));
      if (moreThemes.includes("LL")) pool.push(...LASH_FACTS.filter(f => moreThemes.includes(f.theme)));
      if (moreThemes.includes("GV") || moreThemes.includes("SK")) {
        pool.push(...FACIAL_FACTS.filter(f => moreThemes.includes(f.theme)));
        pool.push(...SKINKNOW_FACTS.filter(f => moreThemes.includes(f.theme)));
      }
      if (typeof EXTRA_FACTS !== "undefined") pool.push(...EXTRA_FACTS.filter(f => moreThemes.includes(f.theme)));
    }
    if (typeof CELL_FACTS !== "undefined" && pool.length) pool.push(...CELL_FACTS);
    return pool.length ? pool : ALL_FACTS.slice();
  }
  function randomFrom(pool, avoidCode){
    let f, n = 0;
    do { f = pool[Math.floor(Math.random() * pool.length)]; n++; }
    while (f.code === avoidCode && pool.length > 1 && n < 20);
    return f.code;
  }
  function chooseSkinFact(){
    if (!state.match) return null;
    return randomFrom(factPoolFor(state.match), state.skinFact);
  }
  function randomFactCode(themes){
    const pool = SKIN_FACTS.filter(f => themes.includes(f.theme));
    if (typeof CONDITION_FACT_POOLS !== "undefined" && CONDITION_FACT_POOLS.sun) {
      pool.push(...CONDITION_FACTS.filter(f => CONDITION_FACT_POOLS.sun.includes(f.theme)));
    }
    return randomFrom(pool, state.sunFact);
  }
  function renderSkinFact(){
    const wrap = $("#skinFactCard");
    if (!wrap) return;
    const fact = ALL_FACTS.find(f => f.code === state.skinFact);
    if (!state.match || !fact){ wrap.innerHTML = ""; return; }
    const lang = state.lang;
    const canMore = factPoolFor(state.match).length > 1;
    wrap.innerHTML = `
      <p class="skinfact__title">${t("skinfact_title", lang)}</p>
      ${fact.kop ? `<p class="skinfact__kop">${lang === "nl" ? fact.kop : (lang === "en" ? (fact.kopEn || fact.kop) : (fact.kopFr || fact.kopEn || fact.kop))}</p>` : ""}
      <p class="skinfact__text">${fact[lang] || fact.nl}</p>
      ${canMore ? `<button type="button" class="skinfact__more" data-action="another-fact">${t("skinfact_more", lang)}</button>` : ""}
      <p class="skinfact__disclaimer">${t("skinfact_disclaimer", lang)}</p>`;
  }
  function anotherFact(){
    state.skinFact = chooseSkinFact();
    renderSkinFact();
  }
  function renderSunFact(){
    const el = $("#sunFact");
    if (!el) return;
    const fact = ALL_FACTS.find(f => f.code === state.sunFact);
    el.innerHTML = fact ? `💡 ${fact[state.lang] || fact.nl}` : "";
  }

  /* ---------------- house rules (screen "Huisregels") ---------------- */
  function renderHouseRulesTeaser(){
    const wrap = $("#houseRulesTeaser");
    if (!wrap) return;
    const lang = state.lang;
    wrap.innerHTML = `
      <p class="rules-teaser__title">${t("houserules_teaser_title", lang)}</p>
      <ul class="rules-teaser__list">
        <li>${t("houserules_teaser_1", lang)}</li>
        <li>${t("houserules_teaser_2", lang)}</li>
        <li>${t("houserules_teaser_3", lang)}</li>
      </ul>
      <button type="button" class="rules-teaser__more" data-action="open-houserules">${t("houserules_teaser_more", lang)}</button>`;
  }

  /* Parking + map, shown in three places: the "Zo vind je me" screen, the
     parking section of the house rules (map right under the explanation)
     and "Praktisch om te weten" on the result screen. */
  const ROUTE_URL = "https://www.google.com/maps/dir/?api=1&destination=Beauty%20%26%20Coffee%2C%20Barbarastraat";
  function routeMapHtml(lang){
    return `<a class="route-map" href="${ROUTE_URL}" target="_blank" rel="noopener noreferrer">
        <img src="assets/route-map.svg" alt="" width="789" height="658" loading="lazy">
        <span class="route-map__caption">${t("route_map_caption", lang)}</span>
      </a>`;
  }
  function renderFindMe(){
    const body = $("#findMeBody");
    if (!body || typeof HOUSE_RULES === "undefined") return;
    const lang = state.lang;
    const sec = HOUSE_RULES.find(s => s.id === "parking");
    const items = sec ? sec.groups[0].items.slice(0, -1) : [];   // last item points to the map itself
    body.innerHTML = `
      ${routeMapHtml(lang)}
      <a class="btn btn--primary btn--wide findme-route" href="${ROUTE_URL}" target="_blank" rel="noopener noreferrer">${t("practical_info_route", lang)}</a>
      <ul class="rules-list findme-list">${items.map(it => `<li>${it[lang]}</li>`).join("")}</ul>
      <div class="findme-contact">
        <p class="price-contact__title">${t("contact_title", lang)}</p>
        <p class="price-contact__hint">${t("contact_hint", lang)}</p>
        <div class="findme-contact__buttons">
          <a class="btn btn--primary" href="tel:+${BOOKING_WHATSAPP}" data-contact="call">${t("contact_call", lang)}</a>
          <a class="btn btn--outline" href="https://wa.me/${BOOKING_WHATSAPP}?text=${encodeURIComponent(t("contact_wa_text", lang))}" target="_blank" rel="noopener noreferrer" data-contact="whatsapp">${t("contact_whatsapp", lang)}</a>
          <a class="btn btn--outline" href="mailto:${BOOKING_EMAIL}?subject=${encodeURIComponent(t("contact_mail_subject", lang))}" data-contact="mail">${t("contact_mail", lang)}</a>
        </div>
      </div>
      <div class="findme-voice" id="voice">
        <p class="price-contact__title">${t("voice_title", lang)}</p>
        <p class="price-contact__hint">${t("voice_text", lang)}</p>
        <ul class="findme-voice__list">
          <li>${t("voice_ex1", lang)}</li>
          <li>${t("voice_ex2", lang)}</li>
          <li>${t("voice_ex3", lang)}</li>
        </ul>
        <div class="findme-contact__buttons">
          <a class="btn btn--outline" href="assets/beauty-and-coffee.vcf" download="Beauty-and-Coffee.vcf" type="text/vcard" data-contact="vcard">${t("voice_save", lang)}</a>
          <a class="btn btn--text" href="ai.html">${t("voice_ai_link", lang)}</a>
        </div>
      </div>`;
    body.querySelectorAll("[data-contact]").forEach(a => a.addEventListener("click", () => trackEvent("contact-" + a.dataset.contact)));
  }

  function renderHouseRules(){
    const body = $("#houseRulesBody");
    if (!body || typeof HOUSE_RULES === "undefined") return;
    const lang = state.lang;
    const openIds = new Set($$("#houseRulesBody details[open]").map(d => d.dataset.sec));
    const first = openIds.size === 0 && !body.dataset.rendered;
    body.dataset.rendered = "1";
    body.innerHTML = HOUSE_RULES.map((sec, idx) => {
      const open = (openIds.has(sec.id) || (first && idx === 0)) ? " open" : "";
      return `<details class="price-section" data-sec="${sec.id}"${open}>
        <summary><span class="price-section__icon" aria-hidden="true"></span><span class="price-section__title">${sec.title[lang]}</span></summary>
        ${sec.intro ? `<p class="rules-intro">${sec.intro[lang]}</p>` : ""}
        ${sec.groups.map(g => `
          ${g.title ? `<h3 class="rules-group">${g.title[lang]}</h3>` : ""}
          <ul class="rules-list">${g.items.map(it => `<li>${it[lang]}</li>`).join("")}</ul>`).join("")}
        ${sec.outro ? `<p class="rules-intro rules-outro">${sec.outro[lang]}</p>` : ""}
        ${sec.id === "parking" ? routeMapHtml(lang) : ""}
      </details>`;
    }).join("");
  }

  /* ---------------- price list (tab "Prijslijst") ---------------- */
  function renderPriceList(){
    const body = $("#priceListBody");
    if (!body || typeof PRICE_LIST === "undefined") return;
    const lang = state.lang;
    const q = (($("#priceSearch") || {}).value || "").trim().toLowerCase();
    const openIds = new Set($$("#priceListBody details[open]").map(d => d.dataset.sec));
    // category chips (tabs) for quick filtering on a phone
    const cats = $("#priceCats");
    if (cats){
      cats.innerHTML = [`<button type="button" class="price-cat${!state.priceCat ? " is-active" : ""}" data-price-cat="">${t("pricelist_all", lang)}</button>`]
        .concat(PRICE_LIST.map(sec => `<button type="button" class="price-cat${state.priceCat === sec.id ? " is-active" : ""}" data-price-cat="${sec.id}">${sec.title[lang]}</button>`)).join("");
      cats.querySelectorAll("[data-price-cat]").forEach(b => b.addEventListener("click", () => {
        state.priceCat = b.dataset.priceCat || ""; renderPriceList();
      }));
    }
    let html = "";
    let today; try { today = seasonTodayKey(); } catch(e){ today = todayKey(); }
    const offItems = new Set((typeof CURRENT_ACTIONS !== "undefined" ? CURRENT_ACTIONS : []).filter(a => a.priceItem && !actionIsOn(a.id, today)).map(a => a.priceItem));
    if (!state.priceCat && !q) html += priceActionsHtml(today);
    PRICE_LIST.forEach(sec => {
      if (state.priceCat && sec.id !== state.priceCat) return;
      const items = bhItemsFor(sec).filter(it => {
        if (offItems.has(it.n.nl)) return false;
        if (!q) return true;
        const hay = [it.n.nl, it.n.en, it.n.fr, it.d && it.d.nl, it.d && it.d.en, it.d && it.d.fr, sec.title.nl, sec.title.en, sec.title.fr].join(" ").toLowerCase();
        return hay.includes(q);
      });
      if (!items.length) return;
      const open = (q || state.priceCat === sec.id || openIds.has(sec.id)) ? " open" : "";
      html += `<details class="price-section" data-sec="${sec.id}"${open}>
        <summary><span class="price-section__icon" aria-hidden="true"></span><span class="price-section__title">${sec.title[lang]}</span><span class="price-section__count">${items.length}</span></summary>
        ${sec.note ? `<p class="price-section__note">${sec.note[lang]}</p>` : ""}
        <ul class="price-items">
          ${items.map(it => `<li class="price-item">
            <div class="price-item__main"><span class="price-item__name">${it.n[lang]}</span><span class="price-item__price">${it.price}</span></div>
            ${priceMore(it, lang)}
            ${bhEditRow(it)}
          </li>`).join("")}
        </ul>
      </details>`;
    });
    body.innerHTML = (BH && (BH.view === "pop" || BH.view === "acc") && actSalon()) ? bhPanelHtml() : bhPanelHtml() + (html || `<p class="price-empty">${t("pricelist_empty", lang)}</p>`);

    const onl = $("#priceOnline");
    if (onl){ const u = (typeof ONLINE_BOOKING_URL !== "undefined" && ONLINE_BOOKING_URL) || ""; onl.hidden = !u; if (u) onl.href = u; }
    const wa = $("#priceWhatsapp");
    if (wa) wa.href = `https://wa.me/${BOOKING_WHATSAPP}?text=${encodeURIComponent(t("pricelist_wa_text", lang))}`;
    const mail = $("#priceMail");
    if (mail) mail.href = `mailto:${BOOKING_EMAIL}?subject=${encodeURIComponent(t("pricelist_mail_subject", lang))}&body=${encodeURIComponent(t("pricelist_mail_body", lang))}`;
  }

  /* ---------------- BEHEER (v196): prijslijst, eigen acties en producten "op" ----------------
     Sandra changes things herself in the app (salon mode: key or preview link):
     - Prijslijst → "Prijslijst en acties beheren": change price / duration / description of
       a line, delete a line (restore it later), add a new line to a section.
       A linked treatment (PRICE_LINKS in data.js) follows the new price in the match result.
     - Eigen acties: add an action with title, text and optional end date; delete it again.
     - Ingrediënten → Gebruiksvolgorde: tap "Op" → the product disappears for everyone.
     Everything is published as beheer.json in the site repo (same GitHub key as the gift
     vouchers; file is made by the app, NOT in the zip, never delete it when uploading).
     Without key: the change stays on this phone only (and the app says so). */
  var BH = { pub:null, loc:null, edit:false, busy:false };
  const BH_CACHE = "bc_beheer_pub_v1";   // last published beheer.json: hides deleted treatments at once, also offline
  try { const c0 = localStorage.getItem(BH_CACHE); if (c0) BH.pub = bhClean(JSON.parse(c0)); } catch(e){ /* ignore */ }
  const BH_FILE = "beheer.json", BH_KEY = "bc_beheer_v1";
  const bhStr = (x, n) => String(x == null ? "" : x).replace(/[<>]/g, "").trim().slice(0, n);
  function bhClean(v){
    const o = { prices:{}, hide:[], add:[], acts:[], op:[], unused:{} };
    if (!v || typeof v !== "object") return o;
    if (v.prices && typeof v.prices === "object") Object.keys(v.prices).slice(0, 200).forEach(k => {
      const p = v.prices[k]; if (!p || typeof p !== "object") return;
      const e = {}; if (p.price) e.price = bhStr(p.price, 40); if (p.time) e.time = bhStr(p.time, 30); if (p.d) e.d = bhStr(p.d, 240); if (p.t) e.t = bhStr(p.t, 120);
      if (Object.keys(e).length) o.prices[bhStr(k, 140)] = e;
    });
    o.hide = (Array.isArray(v.hide) ? v.hide : []).map(x => bhStr(x, 140)).filter(Boolean).slice(0, 200);
    o.add = (Array.isArray(v.add) ? v.add : []).slice(0, 100).map(a => a && typeof a === "object" ? { id:bhStr(a.id, 30).replace(/[^a-z0-9_-]/gi, ""), sec:bhStr(a.sec, 30), nl:bhStr(a.nl, 120), en:bhStr(a.en, 120), fr:bhStr(a.fr, 120), time:bhStr(a.time, 30), price:bhStr(a.price, 40), d:bhStr(a.d, 240) } : null).filter(a => a && a.id && a.sec && a.nl && a.price);
    o.acts = (Array.isArray(v.acts) ? v.acts : []).slice(0, 30).map(a => a && typeof a === "object" ? { id:bhStr(a.id, 30).replace(/[^a-z0-9_-]/gi, ""), title:bhStr(a.title, 120), text:bhStr(a.text, 500), until:/^\d{4}-\d{2}-\d{2}$/.test(a.until || "") ? a.until : "" } : null).filter(a => a && a.id && a.title);
    o.op = (Array.isArray(v.op) ? v.op : []).map(x => bhStr(x, 60)).filter(Boolean).slice(0, 400);
    if (v.unused && typeof v.unused === "object") Object.keys(v.unused).slice(0, 120).forEach(k => {   // treatment id → products Sandra does NOT use there
      const l = (Array.isArray(v.unused[k]) ? v.unused[k] : []).map(x => bhStr(x, 60)).filter(Boolean).slice(0, 200);
      if (l.length) o.unused[bhStr(k, 60)] = l;
    });
    return o;
  }
  function bhLocal(){ try { const v = localStorage.getItem(BH_KEY); return v ? bhClean(JSON.parse(v)) : null; } catch(e){ return null; } }
  function bhSaveLocal(){ try { if (BH.loc) localStorage.setItem(BH_KEY, JSON.stringify(BH.loc)); else localStorage.removeItem(BH_KEY); } catch(e){ /* ignore */ } }
  function bhEff(){ return (BH && (BH.loc || BH.pub)) || bhClean(null); }
  function bhCopy(){ return bhClean(JSON.parse(JSON.stringify(bhEff()))); }
  function bhPrice(v){ v = bhStr(v, 40); return /^\d+([.,]\d{1,2})?$/.test(v) ? "€" + v.replace(".", ",") : v; }
  // linked treatments follow the price list (first euro amount in their price text)
  function bhApplyTreatPrices(){
    try {
      if (typeof PRICE_LINKS === "undefined" || typeof TREATMENTS_CATALOG === "undefined") return;
      const e = bhEff();
      // what is no longer on the price list is no longer offered (match, actions, repeat-last)
      const hid = new Set(e.hide), un = new Set();
      new Set(Object.keys(PRICE_LINKS).concat(Object.keys(PRICE_AVAIL_EXTRA))).forEach(id => { const nm = priceAvailNames(id); if (nm && nm.length && nm.every(n => hid.has(n))) un.add(id); });
      BC_UNAVAILABLE.clear(); un.forEach(x => BC_UNAVAILABLE.add(x));
      TREATMENTS_CATALOG.forEach(tr => {
        const link = PRICE_LINKS[tr.id]; if (!link) return;
        if (tr._basePrice == null) tr._basePrice = tr.price;
        const ov = e.prices[link], add = ov && ov.price;
        tr.price = add && /€\s?\d/.test(tr._basePrice) && /^€\d+([.,]\d{1,2})?$/.test(bhPrice(add)) ? tr._basePrice.replace(/€\s?\d+(?:[.,]\d+)?/, bhPrice(add)) : tr._basePrice;
      });
    } catch(err){ /* ignore */ }
  }
  function bhItemsFor(sec){
    const e = bhEff(), hid = new Set(e.hide);
    const base = sec.items.filter(it => !hid.has(it.n.nl)).map(it => {
      const o = Object.assign({}, it, { _key: it.n.nl }), ov = e.prices[it.n.nl];
      if (ov){ if (ov.price) o.price = bhPrice(ov.price); if (ov.time) o.time = ov.time; if (ov.d) o.d = { nl:ov.d, en:ov.d, fr:ov.d }; if (ov.t) o.n = { nl:ov.t, en:ov.t, fr:ov.t }; o._edited = true; }
      return o;
    });
    const add = e.add.filter(a => a.sec === sec.id).map(a => ({ n:{ nl:a.nl, en:a.en || a.nl, fr:a.fr || a.nl }, price:bhPrice(a.price), time:a.time, d:a.d ? { nl:a.d, en:a.d, fr:a.d } : null, note:null, _key:"add:" + a.id, _added:true }));
    return base.concat(add);
  }
  function bhActsActive(today){
    return bhEff().acts.filter(a => !a.until || today <= a.until).map(a => ({ icon:"✨", id:a.id, title:{ nl:esc(a.title) }, text:{ nl:esc(a.text) } }));
  }
  function bhEditRow(it){
    if (!(BH && BH.edit) || !actSalon()) return "";
    const L = state.lang, k = esc(it._key);
    return `<div class="bh-row">
      ${it._added ? "" : `<label class="bh-lab bh-wide">${t("bh_title", L)} <input type="text" class="pm-input bh-f" data-key="${k}" data-f="t" value="${esc(it.n.nl)}" maxlength="120"></label>`}
      <label class="bh-lab">${t("bh_price", L)} <input type="text" class="pm-input bh-f" data-key="${k}" data-f="price" value="${esc(it.price)}" maxlength="40" size="9"></label>
      <label class="bh-lab">${t("bh_time", L)} <input type="text" class="pm-input bh-f" data-key="${k}" data-f="time" value="${esc(it.time || "")}" maxlength="30" size="8"></label>
      <label class="bh-lab bh-wide">${t("bh_desc", L)} <input type="text" class="pm-input bh-f" data-key="${k}" data-f="d" value="${esc((it.d && it.d.nl) || "")}" maxlength="240"></label>
      <button type="button" class="btn btn--sm btn--outline" data-bh="del" data-key="${k}">🗑 ${t("bh_delete", L)}</button>
      ${it._edited ? `<button type="button" class="btn btn--sm btn--text" data-bh="reset" data-key="${k}">↺ ${t("bh_reset", L)}</button>` : ""}
    </div>`;
  }
  function bhActsHtml(){
    const L = state.lang, e = bhEff();
    return `<p class="gift-block__title">${t("bh_acts_title", L)}</p>
      <ul class="act-list">${e.acts.map(a => `<li class="act-row"><span class="act-row__name">✨ ${esc(a.title)}${a.until ? ` <em>(${esc(a.until)})</em>` : ""}</span>
        <button type="button" class="btn btn--sm btn--outline" data-bh="actdel" data-id="${esc(a.id)}">🗑 ${t("bh_delete", L)}</button></li>`).join("")}</ul>
      <div class="bh-row"><input type="text" id="bhActTitle" class="pm-input bh-wide" maxlength="120" placeholder="${t("bh_act_title", L)}">
      <input type="text" id="bhActText" class="pm-input bh-wide" maxlength="500" placeholder="${t("bh_act_text", L)}">
      <label class="bh-lab">${t("bh_act_until", L)} <input type="date" id="bhActUntil" class="pm-input"></label>
      <button type="button" class="btn btn--sm btn--primary" data-bh="actadd">➕ ${t("bh_act_add", L)}</button></div>`;
  }
  function bhPanelHtml(){
    if (!actSalon() || typeof PRICE_LIST === "undefined") return "";
    const L = state.lang, e = bhEff();
    const popOn = !!(BH && BH.view === "pop"), accOn = !!(BH && BH.view === "acc");
    let h = `<div class="bh-panel"><div class="bh-row bh-row--top"><button type="button" class="btn btn--sm ${BH && BH.edit && !popOn && !accOn ? "btn--primary" : "btn--outline"}" data-bh="toggle">⚙️ ${t(BH && BH.edit && !popOn && !accOn ? "bh_done" : "bh_manage", L)}</button>
      <button type="button" class="btn btn--sm ${popOn ? "btn--primary" : "btn--outline"}" data-bh="pop">📊 ${t("pop_title", L)}</button>
      <button type="button" class="btn btn--sm ${accOn ? "btn--primary" : "btn--outline"}" data-bh="acc">📒 Boekhouding</button></div>`;
    if (popOn) return h + popHtml() + `</div>`;
    if (accOn) return h + accHtml() + `</div>`;
    if (BH && BH.edit){
      const hidden = e.hide.map(k => `<li class="act-row"><span class="act-row__name">${esc(k)}</span><button type="button" class="btn btn--sm btn--outline" data-bh="restore" data-key="${esc(k)}">↺ ${t("bh_restore", L)}</button></li>`).join("");
      h += `<p class="ingr-muted">${t("bh_intro", L)}</p>
        <p class="gift-block__title">➕ ${t("bh_new_title", L)}</p>
        <div class="bh-row"><select id="bhSec" class="pm-input">${PRICE_LIST.map(s => `<option value="${esc(s.id)}">${esc(s.title[L] || s.title.nl)}</option>`).join("")}</select>
        <input type="text" id="bhName" class="pm-input bh-wide" maxlength="120" placeholder="${t("bh_name", L)}">
        <input type="text" id="bhPrice" class="pm-input" maxlength="40" size="8" placeholder="${t("bh_price", L)}">
        <input type="text" id="bhTime" class="pm-input" maxlength="30" size="8" placeholder="${t("bh_time", L)}">
        <input type="text" id="bhDesc" class="pm-input bh-wide" maxlength="240" placeholder="${t("bh_desc", L)}">
        <button type="button" class="btn btn--sm btn--primary" data-bh="add">➕ ${t("bh_add", L)}</button></div>
        ${hidden ? `<p class="gift-block__title">${t("bh_hidden_title", L)}</p><ul class="act-list">${hidden}</ul>` : ""}
        ${bhActsHtml()}`;
    }
    return h + `</div>`;
  }
  async function bhPublish(silent){
    const L = state.lang, tok = (() => { try { return localStorage.getItem(GIFT_GH_KEY) || ""; } catch(e){ return ""; } })();
    if (!tok){ showToast(t("bh_pub_nokey", L)); return false; }
    const { owner, repo } = giftRepo();
    if (!owner || !repo){ if (!silent) showToast(t("gift_live_norepo", L)); return false; }
    if (BH.busy){ BH.again = true; return false; }
    BH.busy = true;
    const snap = bhCopy(), out = Object.assign({ v:1, u:new Date().toISOString() }, snap);
    const api = `https://api.github.com/repos/${owner}/${repo}/contents/${BH_FILE}`;
    const H = { Authorization: "Bearer " + tok, Accept: "application/vnd.github+json" };
    let ok = false, err = "";
    for (let attempt = 0; attempt < 2 && !ok; attempt++){
      try {
        let sha;
        const g = await fetch(api, { headers: H, cache:"no-store" });
        if (g.ok) sha = (await g.json()).sha; else if (g.status !== 404){ err = "GET " + g.status; continue; }
        const p = await fetch(api, { method:"PUT", headers: { ...H, "Content-Type":"application/json" },
          body: JSON.stringify({ message: "Beheer bijgewerkt (app)", content: giftToken64(JSON.stringify(out, null, 1)), ...(sha ? { sha } : {}) }) });
        if (p.ok) ok = true; else err = "PUT " + p.status;
      } catch(e){ err = String(e && e.message || e); }
    }
    BH.busy = false;
    if (ok){ BH.pub = snap; try { localStorage.setItem(BH_CACHE, JSON.stringify(snap)); } catch(e){ /* ignore */ } if (!BH.again) { BH.loc = null; bhSaveLocal(); } }
    showToast(t(ok ? "act_pub_ok" : "act_pub_fail", L).replace("{e}", err));
    if (BH.again){ BH.again = false; return bhPublish(true); }
    return ok;
  }
  function bhRefresh(){
    bhApplyTreatPrices();
    try { renderPriceList(); } catch(e){}
    try { renderActions(); } catch(e){}
    try { renderProfileOptions(); } catch(e){}      // no kid profile when Kindermanicure is gone
    try { renderReturningUserBlock(); } catch(e){}  // favourites / last moment: "niet meer beschikbaar"
    try { renderCopyName(); } catch(e){}
    try { if (typeof renderIngredients === "function" && document.querySelector("#ingrBody")) renderIngredients(); } catch(e){}
  }
  function bhCommit(e2){ BH.loc = bhClean(e2); bhSaveLocal(); bhRefresh(); bhPublish(true); }
  function bhClick(ev){
    const b = ev.target.closest && ev.target.closest("[data-bh]"); if (!b) return;
    if (b.dataset.bh === "openall"){   // open / close every row of the list (everybody)
      ev.preventDefault();
      const ds = [...(b.closest("#ingrBody") || document).querySelectorAll("details.ingr-row")];
      const open = ds.some(d => !d.open); ds.forEach(d => { d.open = open; }); return;
    }
    if (!(actSalon() || ingrSandra())) return;
    const a = b.dataset.bh, L = state.lang, key = b.dataset.key || "", e2 = bhCopy();
    if (a === "unused" || a === "used"){   // "gebruik ik hier niet": product is not counted for that treatment
      ev.preventDefault(); ev.stopPropagation();
      const tid = b.dataset.treat, pid = b.dataset.prod; if (!tid || !pid) return;
      const l = e2.unused[tid] || (e2.unused[tid] = []), i = l.indexOf(pid);
      if (a === "unused" && i < 0) l.push(pid); if (a === "used" && i >= 0) l.splice(i, 1);
      if (!l.length) delete e2.unused[tid];
      return bhCommit(e2);
    }
    if (!actSalon()) return;
    if (a === "toggle"){ BH.view = ""; BH.edit = !BH.edit; bhRefresh(); return; }
    if (a === "pop"){ BH.view = BH.view === "pop" ? "" : "pop"; BH.edit = false; renderPriceList(); if (BH.view === "pop") popSeed(); return; }
    if (a === "acc"){ BH.view = BH.view === "acc" ? "" : "acc"; BH.edit = false; renderPriceList(); return; }
    if (a === "del"){
      if (!confirm(t("bh_confirm_del", L).replace("{p}", key.replace(/^add:/, "")))) return;
      if (key.startsWith("add:")) e2.add = e2.add.filter(x => "add:" + x.id !== key);
      else if (!e2.hide.includes(key)) e2.hide.push(key);
      return bhCommit(e2);
    }
    if (a === "restorefile"){ const fi = $("#popFile"); if (fi) fi.click(); return; }
    if (a === "restore"){ e2.hide = e2.hide.filter(x => x !== key); return bhCommit(e2); }
    if (a === "reset"){ delete e2.prices[key]; return bhCommit(e2); }
    if (a === "add"){
      const nm = bhStr(($("#bhName") || {}).value, 120), pr = bhStr(($("#bhPrice") || {}).value, 40);
      if (!nm || !pr){ showToast(t("bh_err", L)); return; }
      e2.add.push({ id:"n" + Date.now().toString(36), sec:($("#bhSec") || {}).value, nl:nm, en:"", fr:"", time:bhStr(($("#bhTime") || {}).value, 30), price:pr, d:bhStr(($("#bhDesc") || {}).value, 240) });
      return bhCommit(e2);
    }
    if (a === "actadd"){
      const ti = bhStr(($("#bhActTitle") || {}).value, 120); if (!ti){ showToast(t("bh_err", L)); return; }
      e2.acts.push({ id:"a" + Date.now().toString(36), title:ti, text:bhStr(($("#bhActText") || {}).value, 500), until:($("#bhActUntil") || {}).value || "" });
      return bhCommit(e2);
    }
    if (a === "actdel"){ e2.acts = e2.acts.filter(x => x.id !== b.dataset.id); return bhCommit(e2); }
  }
  function bhChange(ev){
    const el = ev.target; if (!el.classList || !el.classList.contains("bh-f") || !actSalon()) return;
    const key = el.dataset.key, f = el.dataset.f, val = bhStr(el.value, f === "d" ? 240 : f === "t" ? 120 : 40), e2 = bhCopy();
    if (f === "t" && val === key) val = "";   // unchanged title = no override
    if (key.startsWith("add:")){ const x = e2.add.find(y => "add:" + y.id === key); if (!x) return; x[f] = val; if (f === "price" && !val) return; }
    else { const o = e2.prices[key] || (e2.prices[key] = {}); if (val) o[f] = val; else delete o[f]; if (!Object.keys(o).length) delete e2.prices[key]; }
    bhCommit(e2);
  }
  document.addEventListener("click", bhClick);

  /* ---------------- POPULARITEIT (v198): jouw teller, alleen op deze gsm ----------------
     Salonmodus → Prijslijst → "📊 Populariteit". You log what was done / chosen (treatments, massages,
     gel colours, drinks, other); the app ranks them. Stored ONLY in this phone's localStorage
     (bc_pop_v1): the repo is public, so it is deliberately NOT published. Use "Back-up kopiëren".
     Entry = {d:"YYYY-MM-DD", c:"beh"|"gel"|"drink"|"ov", k:name, n:count}. Massages are a filtered
     view of "beh". Gel colours and "overig" items are added by Sandra herself. */
  const POP_KEY = "bc_pop_v1";
  var POP = { data:null, cat:"beh", period:"all", mas:false, sec:"all" };
  const popToday = () => new Date().toISOString().slice(0, 10);
  function popLoad(){
    if (POP.data) return POP.data;
    let d = null; try { d = JSON.parse(localStorage.getItem(POP_KEY) || "null"); } catch(e){ d = null; }
    POP.data = popClean(d); return POP.data;
  }
  function popClean(d){
    const o = { v:1, e:[], custom:{ gel:[], drink:[], ov:[] } };
    if (!d || typeof d !== "object") return o;
    (Array.isArray(d.e) ? d.e : []).slice(0, 20000).forEach(x => { if (x && /^\d{4}-\d{2}-\d{2}$/.test(x.d || "") && ["beh", "gel", "drink", "ov"].includes(x.c) && x.k && Number.isFinite(+x.n) && +x.n !== 0) o.e.push(Object.assign({ d:x.d, c:x.c, k:bhStr(x.k, 120), n:Math.round(+x.n) }, x.s ? { s:1 } : {})); });
    ["gel", "drink", "ov"].forEach(c => { o.custom[c] = ((d.custom && Array.isArray(d.custom[c])) ? d.custom[c] : []).map(x => bhStr(x, 120)).filter(Boolean).slice(0, 300); });
    return o;
  }
  /* v205: start figures from the agenda, ENCRYPTED (populariteit-start.enc, AES-GCM, key = Sandra's preview key).
     The repo is public, so the file is unreadable without that key; the figures end up only on this phone.
     Runs once (bc_pop_seeded_v2) when the screen opens; replaces the monthly v204 start figures (day 15). */
  async function popDecrypt(blob, secret){
    const b64 = s => Uint8Array.from(atob(String(s)), ch => ch.charCodeAt(0));
    if (!blob || blob.v !== 2 || !(blob.it > 0 && blob.it <= 1000000)) throw new Error("format");
    const km = await crypto.subtle.importKey("raw", new TextEncoder().encode(String(secret).trim().toUpperCase()), "PBKDF2", false, ["deriveKey"]);
    const key = await crypto.subtle.deriveKey({ name:"PBKDF2", salt:b64(blob.salt), iterations:blob.it, hash:"SHA-256" }, km, { name:"AES-GCM", length:256 }, false, ["decrypt"]);
    return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name:"AES-GCM", iv:b64(blob.iv) }, key, b64(blob.ct))));
  }
  async function popSeed(){
    let done = 0; try { done = Number(localStorage.getItem("bc_pop_seeded_v2") || 0); } catch(e){ return; }
    let blob; try { const r = await fetch("populariteit-start.enc?t=" + Date.now(), { cache:"no-store" }); if (!r.ok) return; blob = JSON.parse(await r.text()); } catch(e){ return; }
    const rev = Number(blob && blob.r) || 2; if (done >= rev) return;   // v207: a higher revision in the file (new agenda data) is loaded once, replacing only the old start rows
    let secret = new URLSearchParams(location.search).get("voorproef") || ""; try { secret = secret || sessionStorage.getItem("bc_pop_pk") || ""; } catch(e){ /* ignore */ }
    if (!secret) secret = window.prompt(t("pop_seed_prompt", state.lang)) || "";
    if (!secret) return;
    let j; try { j = await popDecrypt(blob, secret); } catch(e){ showToast(t("pop_seed_bad", state.lang)); return; }
    try { sessionStorage.setItem("bc_pop_pk", String(secret).trim()); } catch(e){ /* ignore */ }
    const c = popClean({ e: j.e }); if (!c.e.length) return;
    const d = popLoad();
    d.e = d.e.filter(x => !x.s && !(x.c === "beh" && /-15$/.test(x.d) && x.d <= "2026-10-15"));   // old seed rows only, never Sandra's own counts
    c.e.forEach(x => d.e.push(x)); popSave();
    try { localStorage.setItem("bc_pop_seeded_v2", String(rev)); } catch(e){ /* ignore */ }
    showToast(t("pop_seeded", state.lang)); renderPriceList();
  }
  function popSave(){ try { localStorage.setItem(POP_KEY, JSON.stringify(popLoad())); } catch(e){ showToast(t("pop_save_fail", state.lang)); } }
  function popDrinkNames(){
    const out = new Set(), walk = v => { if (!v || typeof v !== "object") return; if (typeof v.name === "string") out.add(v.name); else if (v.name && v.name.nl) out.add(v.name.nl); Object.values(v).forEach(x => { if (x && typeof x === "object") walk(x); }); };
    try { walk(BEVERAGES); walk(TEAS_DECAF); walk(TEAS_CAFF); } catch(e){ /* ignore */ }
    return [...out];
  }
  /* v204: all gel/peel-off colours already known from the product notes (single source: ingredients.js) */
  function popGelDefaults(){   // v217: one entry per colour product (each colour is now its own product with variant + gelSeries)
    const S = (typeof SALON_PRODUCTS === "object" && SALON_PRODUCTS) || {}, out = [];
    Object.keys(S).forEach(id => { const p = S[id]; if (p && p.gelSeries && p.variant) out.push(p.variant + " (" + p.gelSeries + ")"); });
    return out.map(x => bhStr(x, 120)).filter(Boolean);
  }
  /* v205: groups per kind of treatment, nicer labels, and the keep-or-drop overview */
  const SIG_BASE = "Signature gelaatsverzorging";
  const SIG_VARIANTS = ["paars (vette huid)", "groen (combinatiehuid)", "goud (anti-age)", "roze (gevoelige en oncologische huid)", "blauw (hydrateren)", "heren"].map(x => SIG_BASE + " – " + x);   // v216: same price, other products
  const POP_GROUPS = [["face","Gelaat"],["makeup","Make-up"],["brows","Wenkbrauwen"],["lashes","Wimpers"],["mani","Manicure"],["pedi","Pedicure"],["supp","Supplementen hand/voet"],["wax","Ontharing"],["body","Massage & body"],["work","Workshops"],["other","Overig"]];
  const POP_SECGRP = { facial:"face", "facial-extra":"face", makeup:"makeup", brows:"brows", lashes:"lashes", manicure:"mani", pedicure:"pedi", waxing:"wax", body:"body", workshops:"work" };
  function popSecMap(){
    const m = {}, add = (n, s) => { (m[n] || (m[n] = new Set())).add(s); };
    try { PRICE_LIST.forEach(s => s.items.forEach(it => add(it.n.nl, s.id))); bhEff().add.forEach(x => add(x.nl, x.sec)); SIG_VARIANTS.forEach(v => add(v, "facial")); } catch(e){ /* ignore */ }
    return m;
  }
  function popGroup(k){
    const m = popSecMap()[k];
    if (m){ const g = [...new Set([...m].map(s => POP_SECGRP[s] || "other"))]; if (g.length === 1) return g[0]; if (g.includes("mani") && g.includes("pedi")) return "supp"; return g[0]; }
    const n = String(k).toLowerCase();
    if (/pedicure|eelt|likdoorn|ingegroeid|voetverzorging/.test(n)) return "pedi"; if (/supplement|gellak|nagellak|biab/.test(n)) return "supp"; if (/manicure/.test(n)) return "mani";
    if (/make-?up/.test(n)) return "makeup"; if (/lash|wimper/.test(n)) return "lashes"; if (/shaping|brow|wenkbrauw|henna/.test(n)) return "brows";
    if (/wax|onthar|bovenlip|oksel|bikini|onderbenen|benen/.test(n)) return "wax";
    if (/massage|cupping|lymfe|pakking|body|hot stone/.test(n)) return "body";
    if (/gelaat|peeling|masker|anti-?aging|acn|onzuiver|huidtype|oncolog|guinot|facial|hydra|lift|botanisch|ampul|signature|express|fill me/.test(n)) return "face";
    return "other";
  }
  function popLabel(k){
    const m = popSecMap()[k];
    if (m && m.size === 1){ const s = [...m][0]; if ((s === "brows" || s === "waxing") && !/wenkbrauw|brow|ontharing|wax/i.test(k)) return (s === "brows" ? "Wenkbrauwen · " : "Ontharing · ") + k; }
    return k;
  }
  function popAnalysisHtml(){
    const e = popLoad().e.filter(x => x.c === "beh"), y1 = new Date(Date.now() - 365 * 864e5).toISOString().slice(0, 10), st = {};
    popItems("beh").forEach(k => { st[k] = { tot:0, y:0, last:"" }; });
    e.forEach(x => { const s = st[x.k] || (st[x.k] = { tot:0, y:0, last:"" }); s.tot += x.n; if (x.d >= y1) s.y += x.n; if (x.d > s.last) s.last = x.d; });
    const vague = k => /niet nader omschreven/i.test(k), gl = Object.fromEntries(POP_GROUPS);
    const rows = Object.entries(st).filter(([k]) => !vague(k)).map(([k, s]) => Object.assign({ k, g:popGroup(k) }, s));
    const gen = {}; Object.entries(st).filter(([k]) => vague(k)).forEach(([k, s]) => { const g = popGroup(k); gen[g] = (gen[g] || 0) + s.tot; });
    const li = r => `<li class="pop-row"><div class="pop-row__top"><span class="pop-row__name">${esc(popLabel(r.k))}</span><b class="pop-row__n">${r.y}×</b></div><div class="ingr-muted">${esc(gl[r.g] || "")} · totaal ${r.tot}× · ${r.last ? "laatst " + esc(r.last) : "nooit geteld"}${r.y === 0 && gen[r.g] ? " · ⚠️ titels vaag" : ""}</div></li>`;
    const blk = (title, list) => `<h4 class="pop-h">${title} (${list.length})</h4><ol class="pop-list">${list.map(li).join("") || '<li class="ingr-muted">—</li>'}</ol>`;
    const by = (a, b) => b.y - a.y || b.tot - a.tot || a.k.localeCompare(b.k);
    const genTxt = Object.entries(gen).filter(([, n]) => n > 0).map(([g, n]) => `${esc(gl[g] || g)}: ${n}×`).join(", ");
    return `<p class="ingr-muted">Laatste 12 maanden, totaal en laatste keer. Jij beslist: dit zijn enkel de cijfers uit je agenda en je eigen tellers.</p>
      ${blk("Vaste waarden: 6× of meer in 12 maanden", rows.filter(r => r.y >= 6).sort(by))}
      ${blk("Af en toe: 1 tot 5× in 12 maanden", rows.filter(r => r.y >= 1 && r.y < 6).sort(by))}
      ${blk("Niet in de laatste 12 maanden", rows.filter(r => r.y === 0).sort((a, b) => b.tot - a.tot || a.k.localeCompare(b.k)))}
      <p class="ingr-muted">⚠️ Je agendatitels zeggen vaak enkel “pedicure”, “gelaat” of “wax”. Zulke ‘niet nader omschreven’ afspraken (${genTxt || "geen"}) staan niet bij de losse behandelingen, dus een 0 in die groepen betekent niet dat je ze nooit deed.</p>`;
  }
  function popItems(cat){
    const d = popLoad(), names = [];
    if (cat === "gel") popGelDefaults().forEach(n => names.push(n));
    if (cat === "beh"){
      const e = bhEff(); PRICE_LIST.forEach(s => { s.items.forEach(it => { names.push(it.n.nl); if (it.n.nl === SIG_BASE) SIG_VARIANTS.forEach(v => names.push(v)); }); e.add.filter(x => x.sec === s.id).forEach(x => names.push(x.nl)); });
    } else if (cat === "drink") popDrinkNames().forEach(n => names.push(n));
    (d.custom[cat] || []).forEach(n => names.push(n));
    d.e.filter(x => x.c === cat).forEach(x => names.push(x.k));   // keep history of things no longer on the list
    return [...new Set(names)];
  }
  const popIsMassage = n => /massage|cupping|hot stone/i.test(n);
  function popFrom(){
    const p = POP.period, now = new Date();
    if (p === "year") return now.getFullYear() + "-01-01";
    if (p === "month") return now.toISOString().slice(0, 7) + "-01";
    if (p === "90") return new Date(now.getTime() - 90 * 864e5).toISOString().slice(0, 10);
    return "0000-00-00";
  }
  function popCounts(cat){
    const from = popFrom(), m = {};
    popLoad().e.forEach(x => { if (x.c === cat && x.d >= from) m[x.k] = (m[x.k] || 0) + x.n; });
    return m;
  }
  function popAdd(c, k, n, d){
    const data = popLoad(); d = d || popToday();
    const ex = data.e.find(x => x.c === c && x.k === k && x.d === d);
    if (ex){ ex.n += n; if (ex.n === 0) data.e.splice(data.e.indexOf(ex), 1); } else data.e.push({ d, c, k, n });
    popSave();
  }
  function popDec(c, k){
    const data = popLoad(), mine = data.e.filter(x => x.c === c && x.k === k && x.n > 0).sort((p, q) => q.d.localeCompare(p.d));
    if (!mine.length) return;
    mine[0].n -= 1; if (mine[0].n <= 0) data.e.splice(data.e.indexOf(mine[0]), 1);
    popSave();
  }
  function popText(){
    const L = state.lang, cats = [["beh", false], ["beh", true], ["gel"], ["drink"], ["ov"]];
    return cats.map(([c, mas]) => { const cn = popCounts(c), rows = Object.entries(cn).filter(([k, v]) => v > 0 && (!mas || popIsMassage(k))).sort((x, y) => y[1] - x[1] || x[0].localeCompare(y[0])).slice(0, 15);
      return rows.length ? t("pop_cat_" + (mas ? "mas" : c), L) + ":\n" + rows.map(([k, v], i) => (i + 1) + ". " + k + " — " + v + "×").join("\n") : ""; }).filter(Boolean).join("\n\n") || t("pop_empty", L);
  }
  function popHtml(){
    const L = state.lang, cat = POP.cat, isMas = cat === "mas", store = isMas ? "beh" : cat, cn = popCounts(store);
    let items = popItems(store); if (isMas) items = items.filter(popIsMassage);
    const secOn = store === "beh" && !isMas;
    const allItems = items; if (secOn && POP.sec !== "all" && POP.sec !== "analyse") items = items.filter(k => popGroup(k) === POP.sec);
    const rows = items.map(k => ({ k, n:cn[k] || 0 })).sort((x, y) => y.n - x.n || x.k.localeCompare(y.k));
    const max = Math.max(1, ...rows.map(r => r.n)), total = rows.reduce((s, r) => s + r.n, 0);
    const row = r => `<li class="pop-row"><div class="pop-row__top"><span class="pop-row__name">${esc(popLabel(r.k))}</span><b class="pop-row__n">${r.n}×</b></div>
        <div class="pop-bar"><i style="width:${Math.round(r.n / max * 100)}%"></i></div>
        <div class="pop-row__btns"><button type="button" class="btn btn--sm btn--primary" data-pop="inc" data-c="${store}" data-k="${esc(r.k)}">＋1</button>
        <button type="button" class="btn btn--sm btn--outline" data-pop="dec" data-c="${store}" data-k="${esc(r.k)}">−1</button></div></li>`;
    const top = rows.filter(r => r.n > 0), zero = rows.filter(r => r.n === 0);
    const chip = (id, label, on, attr) => `<button type="button" class="chip chip--sm${on ? " is-on" : ""}" data-pop="${attr}" data-v="${id}">${label}</button>`;
    return `<div class="pop-box">
      <div class="pop-chips">${["beh", "mas", "gel", "drink", "ov"].map(c => chip(c, t("pop_cat_" + c, L), POP.cat === c, "cat")).join("")}</div>
      <div class="pop-chips">${[["all", "pop_p_all"], ["year", "pop_p_year"], ["90", "pop_p_90"], ["month", "pop_p_month"]].map(([id, k]) => chip(id, t(k, L), POP.period === id, "period")).join("")}</div>
      ${secOn ? `<div class="pop-chips">${chip("all", "Alle groepen", POP.sec === "all", "sec")}${POP_GROUPS.map(([id, lb]) => { const n = allItems.filter(k => popGroup(k) === id).reduce((sum, k) => sum + (cn[k] || 0), 0); return n || allItems.some(k => popGroup(k) === id) ? chip(id, esc(lb) + " (" + n + ")", POP.sec === id, "sec") : ""; }).join("")}${chip("analyse", "📉 Behouden of schrappen?", POP.sec === "analyse", "sec")}</div>` : ""}
      <p class="ingr-muted">${t("pop_total", L).replace("{n}", total)}</p>
      ${secOn && POP.sec === "analyse" ? popAnalysisHtml() : ""}
      ${secOn && POP.sec === "analyse" ? "" : (top.length ? `<ol class="pop-list">${top.slice(0, 10).map(row).join("")}</ol>` : `<p class="ingr-muted">${t("pop_none", L)}</p>`)}
      ${top.length > 10 && !(secOn && POP.sec === "analyse") ? `<details class="ingr-more"><summary>${t("pop_more", L).replace("{n}", top.length - 10)}</summary><ol class="pop-list">${top.slice(10).map(row).join("")}</ol></details>` : ""}
      ${secOn && POP.sec === "analyse" ? "" : `<details class="ingr-more"><summary>${t("pop_log_title", L).replace("{n}", zero.length)}</summary><ol class="pop-list">${zero.map(row).join("") || `<li class="ingr-muted">—</li>`}</ol></details>`}
      <details class="ingr-more"><summary>${t("pop_backfill", L)}</summary>
        <div class="bh-row"><select id="popSel" class="pm-input bh-wide">${items.map(k => `<option value="${esc(k)}">${esc(popLabel(k))}</option>`).join("")}</select>
        <input type="number" id="popN" class="pm-input" min="1" max="999" value="1" size="4">
        <input type="date" id="popD" class="pm-input" value="${popToday()}" max="${popToday()}">
        <button type="button" class="btn btn--sm btn--primary" data-pop="addn" data-c="${store}">${t("pop_add", L)}</button></div></details>
      ${["gel", "drink", "ov"].includes(store) ? `<div class="bh-row"><input type="text" id="popNew" class="pm-input bh-wide" maxlength="120" placeholder="${t("pop_new_" + store, L)}"><button type="button" class="btn btn--sm btn--outline" data-pop="newitem" data-c="${store}">＋ ${t("pop_new_btn", L)}</button></div>` : ""}
      <div class="bh-row"><button type="button" class="btn btn--sm btn--outline" data-pop="copy">${t("pop_copy", L)}</button>
        <button type="button" class="btn btn--sm btn--outline" data-pop="backup">${t("pop_backup", L)}</button>
        <button type="button" class="btn btn--sm btn--text" data-pop="restore">${t("pop_restore", L)}</button><button type="button" class="btn btn--sm btn--text" data-pop="restorefile">${t("pop_restore_file", L)}</button><input type="file" id="popFile" accept=".txt,.json,text/plain,application/json" hidden></div>
      <p class="ingr-muted">${t("pop_note", L)}</p></div>`;
  }
  async function popClip(txt){ try { await navigator.clipboard.writeText(txt); showToast(t("pop_copied", state.lang)); } catch(e){ window.prompt(t("pop_copy_manual", state.lang), txt); } }
  function popClick(ev){
    const b = ev.target.closest && ev.target.closest("[data-pop]"); if (!b || !actSalon()) return;
    const a = b.dataset.pop, c = b.dataset.c, k = b.dataset.k, L = state.lang;
    if (a === "cat"){ POP.cat = b.dataset.v; return renderPriceList(); }
    if (a === "period"){ POP.period = b.dataset.v; return renderPriceList(); }
    if (a === "sec"){ POP.sec = b.dataset.v; return renderPriceList(); }
    if (a === "inc"){ popAdd(c, k, 1); return renderPriceList(); }
    if (a === "dec"){ popDec(c, k); return renderPriceList(); }
    if (a === "addn"){
      const kk = ($("#popSel") || {}).value, n = Math.max(1, Math.min(999, parseInt(($("#popN") || {}).value, 10) || 1)), d = ($("#popD") || {}).value || popToday();
      if (!kk) return; popAdd(c, kk, n, d > popToday() ? popToday() : d); return renderPriceList();
    }
    if (a === "newitem"){
      const v = bhStr(($("#popNew") || {}).value, 120); if (!v){ showToast(t("bh_err", L)); return; }
      const d = popLoad(); if (!d.custom[c].includes(v)) d.custom[c].push(v); popSave(); return renderPriceList();
    }
    if (a === "copy") return popClip(popText());
    if (a === "backup") return popClip(JSON.stringify(popLoad()));
    if (a === "restore"){
      const s = window.prompt(t("pop_restore_ask", L)); if (!s) return;
      try { const d = JSON.parse(s); if (!d || !Array.isArray(d.e)) throw new Error("x"); POP.data = popClean(d); popSave(); renderPriceList(); showToast(t("pop_restored", L)); }
      catch(e){ showToast(t("pop_restore_bad", L)); }
    }
  }


  /* ===== v208: Boekhouding (voorraad + vaste data), only for Sandra, only on this device =====
     Nothing here is ever sent to GitHub: the repo is public. Back up with the JSON/Excel buttons. */
  const ACC_KEY = "bc_acc_v1";
  const ACC = { data:null, year:0, tab:"stock", edit:"", mv:"", filter:"all" };
  const ACC_CATS = { verkoop:"Handelsgoederen (om te verkopen)", cabine:"Cabine / verbruik", grondstof:"Grondstof (zeep maken)", ander:"Ander" };
  const ACC_REASONS = { verkocht:"Verkocht", vervallen:"Vervallen / weggegooid", verbruikt:"Verbruikt", weggegeven:"Weggegeven", ander:"Andere" };
  const ACC_FIXED = [ ["01-01", "Start fiscaal jaar", 0], ["04-10", "Voorafbetaling personenbelasting kwartaal 1", 1], ["07-10", "Voorafbetaling personenbelasting kwartaal 2", 1], ["10-10", "Voorafbetaling personenbelasting kwartaal 3", 1], ["03-31", "Omzetmelding en klantenlisting via Intervat (ook voor btw-vrijgestelde kleine ondernemingen, ook als nihil): datum controleren bij FOD Financiën", 0], ["10-20", "Het jaar loopt ten einde", 0], ["12-20", "Je voorraad bijhouden", 0], ["12-20", "Voorafbetaling personenbelasting kwartaal 4", 1] ];
  const accPad = n => String(n).padStart(2, "0");
  const accToday = () => { const d = new Date(); return d.getFullYear() + "-" + accPad(d.getMonth() + 1) + "-" + accPad(d.getDate()); };
  const accIso = d => d.getFullYear() + "-" + accPad(d.getMonth() + 1) + "-" + accPad(d.getDate());
  const accIsDate = s => /^\d{4}-\d{2}-\d{2}$/.test(String(s || ""));
  const accNum = x => { const n = Number(String(x === null || x === undefined ? "" : x).trim().replace(",", ".")); return Number.isFinite(n) ? n : NaN; };
  const accEur = n => "€ " + (Math.round(n * 100) / 100).toFixed(2).replace(".", ",");
  const accFmtD = s => accIsDate(s) ? s.slice(8, 10) + "/" + s.slice(5, 7) + "/" + s.slice(0, 4) : "";
  const accDays = (a, b) => Math.round((new Date(b + "T12:00:00") - new Date(a + "T12:00:00")) / 864e5);
  function accClean(d){
    d = d || {}; const o = { v:1, lead:[7, 14, 30].includes(+d.lead) ? +d.lead : 14, items:[], dates:[], done:{}, vatIncl:d.vatIncl ? 1 : 0, incl:{ verkoop:1, cabine:1, grondstof:1, ander:1 }, health:{ target:60, fixed:0, cost:{}, ov:{} }, costs:{ fixed:[], shareSale:20, small:[], recipes:[], rate:1, buf:15 }, skip:{}, showSkip:0, todos:[], settings:{ start:"2026-02-01", status:"vrijgesteld", askBuy:1 }, cash:[], dx:{}, checks:{}, lastBackup:"", hasDocs:0, docIdx:[] };
    { const st = d.settings || {}; if (accIsDate(st.start)) o.settings.start = st.start; if (["vrijgesteld", "plichtig", "onbekend"].includes(st.status)) o.settings.status = st.status; if (st.askBuy === 0 || st.askBuy === false) o.settings.askBuy = 0; }
    { const cc = d.costs || {}, cid = v => String(v || ("c" + Math.random().toString(36).slice(2, 9))).replace(/[^a-z0-9-]/gi, "-").slice(0, 30), sp = accNum(cc.shareSale);
      if (sp >= 0 && sp <= 100) o.costs.shareSale = sp;
      { const rt = accNum(cc.rate), bf = accNum(cc.buf); if (rt > 0 && rt <= 100) o.costs.rate = rt; if (bf >= 0 && bf <= 240) o.costs.buf = bf; }
      (Array.isArray(cc.fixed) ? cc.fixed : []).slice(0, 100).forEach(f => { if (f && f.name){ const am = accNum(f.amt), pr = accNum(f.prof); o.costs.fixed.push({ id:cid(f.id), name:String(f.name).slice(0, 80), amt:(am >= 0 && am <= 1e6) ? am : 0, per:f.per === "jaar" ? "jaar" : "maand", scope:["cabine", "verkoop", "gedeeld"].includes(f.scope) ? f.scope : "cabine", prof:(pr >= 0 && pr <= 100) ? pr : 100, dex:String(f.dex || "").slice(0, 100) }); } });
      (Array.isArray(cc.small) ? cc.small : []).slice(0, 100).forEach(s => { if (s && s.name){ const c0 = accNum(s.cost); o.costs.small.push({ id:cid(s.id), name:String(s.name).slice(0, 80), cost:(c0 >= 0 && c0 <= 1e4) ? c0 : 0 }); } });
      (Array.isArray(cc.recipes) ? cc.recipes : []).slice(0, 200).forEach(r => { if (r && r.name){ const yy = accNum(r.yield); o.costs.recipes.push({ id:cid(r.id), name:String(r.name).slice(0, 100), kind:["behandeling", "zeep", "boeket", "ander"].includes(r.kind) ? r.kind : "behandeling", yield:(yy > 0 && yy <= 1e5) ? yy : 1,
        lines:(Array.isArray(r.lines) ? r.lines : []).slice(0, 60).map(l => { const q = accNum(l && l.qty), p = accNum(l && l.price); return { item:String((l && l.item) || "").slice(0, 40), name:String((l && l.name) || "").slice(0, 100), qty:(q > 0 && q <= 1e6) ? q : 0, unit:String((l && l.unit) || "").slice(0, 12), price:(p >= 0 && p <= 1e6) ? p : 0 }; }).filter(l => l.qty > 0 && (l.item || l.name)) }); } });
    }
    // v220: skipped steps ("niet van toepassing") and open actions with reminders
    Object.keys(d.skip || {}).slice(0, 400).forEach(k => { if (d.skip[k]) o.skip[String(k).slice(0, 160)] = 1; });
    o.showSkip = d.showSkip ? 1 : 0;
    if (Array.isArray(d.todos)) d.todos.slice(0, 200).forEach(q => { if (q && q.t) o.todos.push({ id:String(q.id || ("t" + Math.random().toString(36).slice(2, 8))).replace(/[^a-z0-9-]/gi, "-").slice(0, 30), t:String(q.t).slice(0, 400), d:accIsDate(q.d) ? q.d : "", done:q.done ? 1 : 0, note:String(q.note || "").slice(0, 400) }); });
    // Keep private bookkeeping reminders in this device's saved data, never in public source.
    if (!d.costs){   // v216: ready-made lines (amounts still to fill in) for the fixed costs Sandra named
      [["Water (behandelingen en was van de handdoeken)", "cabine"], ["Elektriciteit en gas (verwarming salon en onthaal, droogkast, toestellen, warm water)", "cabine"], ["Onthaal (koffie, thee, chocomelk)", "cabine"]].forEach(([n, sc], k) => o.costs.fixed.push({ id:"seed" + k, name:n, amt:0, per:"maand", scope:sc, prof:100 }));
      ["Watjes", "Tissues", "Oorstokjes", "Lipbrushes", "Wimperbrushes"].forEach((n, k) => o.costs.small.push({ id:"seeds" + k, name:n, cost:0 }));
    }
    (Array.isArray(d.cash) ? d.cash : []).slice(0, 6000).forEach(c => { if (c && accIsDate(c.d)){ const a = accNum(c.cash), b = accNum(c.card); o.cash.push({ id:String(c.id || ("k" + Math.random().toString(36).slice(2, 8))).replace(/[^a-z0-9-]/gi, "-").slice(0, 30), d:c.d, cash:(a >= 0 && a <= 1e6) ? a : 0, card:(b >= 0 && b <= 1e6) ? b : 0, note:String(c.note || "").slice(0, 160) }); } });
    Object.keys(d.dx || {}).slice(0, 240).forEach(k => { if (/^\d{4}-\d{2}$/.test(k)){ const n = accNum(d.dx[k]); if (n >= 0 && n <= 1e7) o.dx[k] = n; } });
    Object.keys(d.checks || {}).slice(0, 400).forEach(k => { if (d.checks[k]) o.checks[String(k).slice(0, 60)] = 1; });
    o.lastBackup = accIsDate(d.lastBackup) ? d.lastBackup : ""; o.hasDocs = d.hasDocs ? 1 : 0;
    (Array.isArray(d.docIdx) ? d.docIdx : []).slice(0, 3000).forEach(q => { if (q && accIsDate(q.d)) o.docIdx.push({ id:String(q.id || "").slice(0, 30), dir:q.dir === "out" ? "out" : "in", d:q.d, party:String(q.party || "").slice(0, 100), nr:String(q.nr || "").slice(0, 40), excl:Math.max(0, accNum(q.excl) || 0), vat:Math.min(100, Math.max(0, accNum(q.vat) || 0)), mention:q.mention ? 1 : 0 }); });
    { const hh = d.health || {}, tg = accNum(hh.target), fx = accNum(hh.fixed); if (tg > 0 && tg <= 1000) o.health.target = tg; if (fx >= 0 && fx <= 1e6) o.health.fixed = fx; [ "rev", "buy", "exp", "fixed" ].forEach(k => { if (hh.ov && hh.ov[k] !== undefined && hh.ov[k] !== null && hh.ov[k] !== ""){ const n = accNum(hh.ov[k]); if (n >= 0 && n <= 1e7) o.health.ov[k] = n; } }); Object.keys(hh.cost || {}).slice(0, 300).forEach(k => { const n = accNum(hh.cost[k]); if (n >= 0 && n <= 1e5) o.health.cost[String(k).slice(0, 140)] = n; }); }
    if (d.incl && typeof d.incl === "object") Object.keys(o.incl).forEach(k => { if (d.incl[k] === 0 || d.incl[k] === false) o.incl[k] = 0; });
    o.inclSet = d.inclSet ? 1 : 0; if (!o.inclSet) o.incl = { verkoop:1, cabine:0, grondstof:0, ander:0 };   // v221: by default only goods for resale count as stock for Dexxter
    (Array.isArray(d.items) ? d.items : []).slice(0, 3000).forEach(i => {
      if (!i || !i.name) return;
      const qty = accNum(i.qty), cost = accNum(i.cost), vat = accNum(i.vat), price = (i.price === null || i.price === "" || i.price === undefined) ? NaN : accNum(i.price);
      o.items.push({
        id: String(i.id || ("a" + Math.random().toString(36).slice(2, 9))).replace(/[^a-z0-9-]/gi, "-").slice(0, 40),
        name: String(i.name).slice(0, 140), cat: ACC_CATS[i.cat] ? i.cat : "verkoop", supplier: String(i.supplier || "").slice(0, 80), inv: String(i.inv || "").slice(0, 40),
        date: accIsDate(i.date) ? i.date : "", qty: (qty > 0 && qty <= 1e6) ? qty : 1, unit: String(i.unit || "").slice(0, 12),
        cost: (cost >= 0 && cost <= 1e6) ? Math.round(cost * 100) / 100 : 0, vat: (vat >= 0 && vat <= 100) ? vat : 0,
        exp: accIsDate(i.exp) ? i.exp : "", price: (price >= 0 && price <= 1e5) ? Math.round(price * 100) / 100 : null, note: String(i.note || "").slice(0, 300), pid: String(i.pid || "").replace(/[^a-z0-9]/gi, "").slice(0, 40), doc: String(i.doc || "").replace(/[^a-z0-9-]/gi, "").slice(0, 40),
        mv: (Array.isArray(i.mv) ? i.mv : []).slice(0, 300).map(m => ({ d: accIsDate(m && m.d) ? m.d : "", q: accNum(m && m.q), r: ACC_REASONS[m && m.r] ? m.r : "ander", p: (m && m.p !== null && m.p !== "" && m.p !== undefined && accNum(m.p) >= 0) ? Math.round(accNum(m.p) * 100) / 100 : null })).filter(m => m.d && m.q > 0 && m.q <= 1e6)
      });
    });
    (Array.isArray(d.dates) ? d.dates : []).slice(0, 200).forEach(x => { if (x && accIsDate(x.d) && x.t) o.dates.push({ d:x.d, t:String(x.t).slice(0, 120) }); });
    Object.keys(d.done || {}).slice(0, 500).forEach(k => { if (d.done[k]) o.done[String(k).slice(0, 160)] = 1; });
    return o;
  }
  function accLoad(){ if (!ACC.data){ try { ACC.data = accClean(JSON.parse(localStorage.getItem(ACC_KEY) || "{}")); } catch(e){ ACC.data = accClean({}); } } return ACC.data; }
  function accSave(){ try { localStorage.setItem(ACC_KEY, JSON.stringify(ACC.data)); } catch(e){ showToast("⚠️ Opslaan mislukt: opslagruimte vol of geblokkeerd."); } }
  const accBase = i => i.cost * (accLoad().vatIncl ? 1 + i.vat / 100 : 1);   // value basis: excl. btw (default) or incl. non-recoverable btw
  const accUnit = i => i.qty > 0 ? accBase(i) / i.qty : 0;
  const accLeft = (i, d) => (!i.date || i.date > d) ? 0 : Math.max(0, i.qty - i.mv.filter(m => m.d <= d).reduce((s, m) => s + m.q, 0));
  const accValueAt = (items, d) => items.reduce((s, i) => s + accUnit(i) * accLeft(i, d), 0);
  const actSalonSafe = () => { try { return actSalon(); } catch(e){ return false; } };
  const accIncl = () => { const x = accLoad(); return x.items.filter(i => x.incl[i.cat]); };
  function accSummary(items, y){
    const b = accValueAt(items, (y - 1) + "-12-31"), e = accValueAt(items, y + "-12-31"), r = { b, e, buy:0, soldCost:0, soldRev:0, expCost:0, otherCost:0 };
    items.forEach(i => {
      if (i.date && i.date.slice(0, 4) === String(y)) r.buy += accBase(i);
      i.mv.forEach(m => { if (m.d.slice(0, 4) !== String(y) || !i.date) return; const c = accUnit(i) * m.q;
        if (m.r === "verkocht"){ r.soldCost += c; r.soldRev += m.q * (m.p !== null ? m.p : (i.price || 0)); } else if (m.r === "vervallen") r.expCost += c; else r.otherCost += c; });
    });
    r.check = r.b + r.buy - r.soldCost - r.expCost - r.otherCost - r.e; return r;
  }
  function accStatus(i, d){
    const mv = i.mv.filter(m => m.d <= d), left = accLeft(i, d); if (!mv.length) return "Op voorraad";
    const rs = [...new Set(mv.map(m => m.r))]; if (left > 0) return "Deels afgeboekt";
    return rs.length === 1 ? ({ verkocht:"Verkocht", vervallen:"Vervallen" }[rs[0]] || "Afgeboekt") : "Afgeboekt";
  }
  function accFixedDates(y){
    return ACC_FIXED.map(([md, t, shift]) => { let d = new Date(y + "-" + md + "T12:00:00"); if (shift) while (d.getDay() === 0 || d.getDay() === 6) d.setDate(d.getDate() + 1); return { d: accIso(d), t, key: y + "|" + t }; });
  }
  function accAllDates(){
    const y = Number(accToday().slice(0, 4)), x = accLoad(), out = [];
    [y - 1, y, y + 1].forEach(yy => accFixedDates(yy).forEach(f => out.push(f)));
    x.dates.forEach(c => out.push({ d:c.d, t:c.t, key:"eigen|" + c.d + "|" + c.t, own:true }));
    x.todos.filter(q => q.d && !q.done).forEach(q => out.push({ d:q.d, t:"✅ Actie: " + q.t, key:"todo|" + q.id }));
    out.forEach(e => { if (x.skip[e.key]) e.skipped = true; });
    return out.sort((a, b) => a.d.localeCompare(b.d) || a.t.localeCompare(b.t));
  }
  function accDue(){
    const x = accLoad(), t = accToday(); return accAllDates().filter(e => !e.skipped && !x.done[e.key] && accDays(t, e.d) <= x.lead && accDays(t, e.d) >= -7);
  }
  function accBanner(){
    const wa = $("#welcomeAcc"); if (wa){ let on = false; try { on = actSalon(); } catch(e){ on = false; } wa.innerHTML = on ? `<button type="button" class="btn btn--outline btn--wide welcome-shopbtn" data-action="open-acc">Boekhouding</button><button type="button" class="btn btn--outline btn--wide welcome-shopbtn" data-action="open-salon">📲 Salon-QR (stempel, cadeaubon, advent)</button><button type="button" class="btn btn--outline btn--wide welcome-shopbtn" data-action="open-salon-remote">🔑 Klantcodes en stempelcode per mail</button>` : ""; }
    const el = $("#accBanner"); if (!el) return;
    let due = []; try { due = actSalon() ? accDue() : []; } catch(e){ due = []; }
    let drs = []; try { drs = actSalon() ? accDrafts() : []; } catch(e){ drs = []; }
    const x0 = accLoad(), t00 = accToday(), yy = Number(t00.slice(0, 4)), mm = Number(t00.slice(5, 7)), cy2 = mm === 1 ? yy - 1 : yy, nChk = ACC_CHECKS.filter(([k]) => x0.checks[cy2 + "|" + k]).length;
    const needBk = actSalonSafe() && (x0.items.length || x0.cash.length || x0.hasDocs) && (!x0.lastBackup || accDays(x0.lastBackup, t00) > 30), yearEnd = actSalonSafe() && (mm === 12 || mm === 1) && nChk < ACC_CHECKS.length;
    if (!due.length && !drs.length && !needBk && !yearEnd){ el.hidden = true; el.innerHTML = ""; return; }
    const t0 = accToday();
    el.innerHTML = (due.length ? `<p class="acc-banner__title">📒 Boekhouding: nog te doen</p><ul>${due.slice(0, 4).map(e => { const n = accDays(t0, e.d); return `<li><b>${esc(e.t)}</b> · ${esc(accFmtD(e.d))} <span class="ingr-muted">(${n === 0 ? "vandaag" : n > 0 ? "over " + n + " dagen" : Math.abs(n) + " dagen geleden"})</span></li>`; }).join("")}</ul><button type="button" class="btn btn--text btn--sm" data-action="open-acc">Open boekhouding</button>` : "")
      + (yearEnd ? `<p class="acc-banner__title">📋 Afsluiten ${cy2}: ${nChk} van ${ACC_CHECKS.length} af</p><button type="button" class="btn btn--text btn--sm" data-action="open-acc-dates">Open de afsluitlijst</button>` : "")
      + (needBk ? `<p class="acc-banner__title">💾 Maak een back-up van je boekhouding</p><p class="ingr-muted">${x0.lastBackup ? "Laatste back-up: " + esc(accFmtD(x0.lastBackup)) : "Nog nooit een back-up gemaakt."}</p><button type="button" class="btn btn--text btn--sm" data-action="open-acc">Open boekhouding</button>` : "")
      + (drs.length ? `<p class="acc-banner__title">✏️ Niet-bewaard concept</p><ul>${drs.slice(0, 3).map(d => `<li>${esc(d.label)} <button type="button" class="chip chip--sm" data-action="resume-draft" data-key="${esc(d.key)}">Hervat</button></li>`).join("")}</ul>` : "");
    el.hidden = false;
  }
  /* ---------- Excel (.xlsx) without any library: a tiny zip (stored) + SpreadsheetML ---------- */
  const ACC_CRC = (() => { const t = []; for (let n = 0; n < 256; n++){ let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  const accCrc = u8 => { let c = 0xFFFFFFFF; for (let i = 0; i < u8.length; i++) c = ACC_CRC[(c ^ u8[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
  function accZip(files, mime){
    const enc = new TextEncoder(), loc = [], cen = []; let off = 0;
    files.forEach(f => {
      const nm = enc.encode(f.name), data = f.bytes || enc.encode(f.text), crc = accCrc(data), sz = data.length;
      const lh = new DataView(new ArrayBuffer(30)); lh.setUint32(0, 0x04034b50, true); lh.setUint16(4, 20, true); lh.setUint16(6, 0x0800, true); lh.setUint16(12, 0x21, true); lh.setUint32(14, crc, true); lh.setUint32(18, sz, true); lh.setUint32(22, sz, true); lh.setUint16(26, nm.length, true);
      loc.push(new Uint8Array(lh.buffer), nm, data);
      const ch = new DataView(new ArrayBuffer(46)); ch.setUint32(0, 0x02014b50, true); ch.setUint16(4, 20, true); ch.setUint16(6, 20, true); ch.setUint16(8, 0x0800, true); ch.setUint16(14, 0x21, true); ch.setUint32(16, crc, true); ch.setUint32(20, sz, true); ch.setUint32(24, sz, true); ch.setUint16(28, nm.length, true); ch.setUint32(42, off, true);
      cen.push(new Uint8Array(ch.buffer), nm); off += 30 + nm.length + sz;
    });
    const cs = cen.reduce((s, a) => s + a.length, 0), en = new DataView(new ArrayBuffer(22)); en.setUint32(0, 0x06054b50, true); en.setUint16(8, files.length, true); en.setUint16(10, files.length, true); en.setUint32(12, cs, true); en.setUint32(16, off, true);
    return new Blob([...loc, ...cen, new Uint8Array(en.buffer)], { type: mime });
  }
  const accX = s => String(s).replace(/[&<>"]/g, c => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;" }[c])).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "");
  const accCol = n => { let s = ""; n++; while (n > 0){ const m = (n - 1) % 26; s = String.fromCharCode(65 + m) + s; n = Math.floor((n - 1) / 26); } return s; };
  const accSerial = s => Math.round(Date.UTC(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10)) / 864e5) + 25569;
  function accSheet(rows, widths){
    const body = rows.map((r, ri) => `<row r="${ri + 1}">${r.map((c, ci) => {
      if (c === null || c === undefined || c === "") return ""; const ref = accCol(ci) + (ri + 1);
      if (typeof c === "object"){ if (c.d) return accIsDate(c.d) ? `<c r="${ref}" s="2"><v>${accSerial(c.d)}</v></c>` : ""; if (c.m !== undefined) return `<c r="${ref}" s="3"><v>${Math.round(c.m * 100) / 100}</v></c>`; if (c.n !== undefined) return `<c r="${ref}"><v>${c.n}</v></c>`; if (c.h) return `<c r="${ref}" t="inlineStr" s="1"><is><t>${accX(c.h)}</t></is></c>`; if (c.b) return `<c r="${ref}" t="inlineStr" s="4"><is><t>${accX(c.b)}</t></is></c>`; }
      return `<c r="${ref}" t="inlineStr"><is><t xml:space="preserve">${accX(c)}</t></is></c>`; }).join("")}</row>`).join("");
    return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><cols>${widths.map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`).join("")}</cols><sheetData>${body}</sheetData></worksheet>`;
  }
  function accXlsx(y){
    const items = accLoad().items, s = accSummary(items, y), pre = (y - 1) + "-12-31", end = y + "-12-31", H = a => a.map(h => ({ h }));
    const rel = items.filter(i => i.date && i.date <= end && (i.date.slice(0, 4) === String(y) || accLeft(i, pre) > 0 || i.mv.some(m => m.d.slice(0, 4) === String(y)))).sort((a, b) => a.date.localeCompare(b.date) || a.name.localeCompare(b.name));
    const sum = [[{ b:"Voorraad voor " + y + " (voor Dexxter)" }], [], ["Beginvoorraad (01-01)", { m:s.b }], ["Eindvoorraad (31-12)", { m:s.e }], [], [{ b:"Beweging in " + y }], ["Aankopen (volgens de gekozen waardering)", { m:s.buy }], ["Verkocht: kostprijs", { m:s.soldCost }], ["Verkocht: omzet (verkoopprijs, zoals ingevuld)", { m:s.soldRev }], ["Marge op verkoop", { m:s.soldRev - s.soldCost }], ["Vervallen / weggegooid (verlies)", { m:s.expCost }], ["Verbruikt, weggegeven of andere", { m:s.otherCost }], ["Controle: begin + aankopen − afboekingen − eind (moet 0 zijn)", { m:s.check }], [], [{ b:"Per soort (verkoop en cabine apart)" }], ...Object.keys(ACC_CATS).flatMap(k => { const q = accSummary(items.filter(i => i.cat === k), y); return [[ACC_CATS[k] + ": beginvoorraad (01-01)", { m:q.b }], [ACC_CATS[k] + ": eindvoorraad (31-12)", { m:q.e }]]; }), [], ["Waardering: " + (accLoad().vatIncl ? "aankoopprijs inclusief btw" : "aankoopprijs exclusief btw") + ". Alle bedragen zijn gewaardeerd aan aankoopprijs. Gemaakt met de Beauty & Coffee-app op " + accFmtD(accToday()) + ". Controleer de regels met je boekhouder of Dexxter."]];
    const buy = [H(["Product", "Categorie", "Leverancier", "Factuurnummer", "Aankoopdatum", "Aantal", "Eenheid", "Aankoopprijs excl. btw", "Btw %", "Kostprijs per stuk", "Vervaldatum", "Verkoopprijs per stuk", "Nog op voorraad 31/12/" + y, "Waarde 31/12/" + y, "Status 31/12/" + y, "Opmerking", "Aankoopprijs incl. btw"])].concat(rel.map(i => [i.name, ACC_CATS[i.cat], i.supplier, i.inv, { d:i.date }, { n:i.qty }, i.unit, { m:i.cost }, { n:i.vat }, { m:accUnit(i) }, { d:i.exp }, i.price === null ? "" : { m:i.price }, { n:Math.round(accLeft(i, end) * 1000) / 1000 }, { m:accUnit(i) * accLeft(i, end) }, accStatus(i, end), i.note, { m:i.cost * (1 + i.vat / 100) }]));
    const out = [H(["Product", "Datum", "Aantal", "Reden", "Verkoopprijs per stuk", "Omzet", "Kostprijs", "Marge"])]; items.forEach(i => i.mv.filter(m => m.d.slice(0, 4) === String(y)).forEach(m => { const p = m.r === "verkocht" ? (m.p !== null ? m.p : (i.price || 0)) : null, c = accUnit(i) * m.q; out.push([i.name, { d:m.d }, { n:m.q }, ACC_REASONS[m.r], p === null ? "" : { m:p }, p === null ? "" : { m:p * m.q }, { m:c }, p === null ? "" : { m:p * m.q - c }]); }));
    const ns = "http://schemas.openxmlformats.org/spreadsheetml/2006/main", R = "http://schemas.openxmlformats.org/officeDocument/2006/relationships", names = ["Samenvatting " + y, "Aankopen", "Afboekingen " + y];
    const files = [
      { name:"[Content_Types].xml", text:`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>${[1, 2, 3].map(n => `<Override PartName="/xl/worksheets/sheet${n}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join("")}<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>` },
      { name:"_rels/.rels", text:`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${R}/officeDocument" Target="xl/workbook.xml"/></Relationships>` },
      { name:"xl/workbook.xml", text:`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="${ns}" xmlns:r="${R}"><sheets>${names.map((n, k) => `<sheet name="${accX(n)}" sheetId="${k + 1}" r:id="rId${k + 1}"/>`).join("")}</sheets></workbook>` },
      { name:"xl/_rels/workbook.xml.rels", text:`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${[1, 2, 3].map(n => `<Relationship Id="rId${n}" Type="${R}/worksheet" Target="worksheets/sheet${n}.xml"/>`).join("")}<Relationship Id="rId4" Type="${R}/styles" Target="styles.xml"/></Relationships>` },
      { name:"xl/styles.xml", text:`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="${ns}"><numFmts count="1"><numFmt numFmtId="164" formatCode="&quot;€&quot;\\ #,##0.00"/></numFmts><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FFE9DCC6"/><bgColor indexed="64"/></patternFill></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="5"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1"/><xf numFmtId="14" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/><xf numFmtId="164" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/><xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>` },
      { name:"xl/worksheets/sheet1.xml", text:accSheet(sum, [62, 18]) },
      { name:"xl/worksheets/sheet2.xml", text:accSheet(buy, [38, 28, 22, 16, 14, 9, 9, 18, 8, 16, 13, 16, 18, 16, 18, 30]) },
      { name:"xl/worksheets/sheet3.xml", text:accSheet(out, [38, 13, 9, 22, 18, 12, 12, 12]) }
    ];
    return accZip(files, "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
  }
  function accDownload(blob, name){ const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500); }
  /* ---------- screen ---------- */
  function accHtml(){
    const x = accLoad(), t0 = accToday(), cy = Number(t0.slice(0, 4)); if (!ACC.year) ACC.year = cy;
    const ys = x.items.map(i => Number((i.date || "").slice(0, 4))).filter(Boolean).concat([cy - 1, cy]), y0 = Math.min(...ys), years = []; for (let k = y0; k <= cy; k++) years.push(k);
    const chip = (v, lb, on, a) => `<button type="button" class="chip chip--sm${on ? " is-on" : ""}" data-acc="${a}" data-v="${esc(v)}">${lb}</button>`;
    const head = `<div class="pop-chips">${chip("stock", "📦 Voorraad", ACC.tab === "stock", "tab")}${chip("docs", "🧾 Facturen", ACC.tab === "docs", "tab")}${chip("kassa", "💶 Kassa", ACC.tab === "kassa", "tab")}${chip("costs", "🧮 Kosten", ACC.tab === "costs", "tab")}${chip("health", "🩺 Gezondheid", ACC.tab === "health", "tab")}${chip("help", "🧭 Hulp & acties", ACC.tab === "help", "tab")}${chip("advice", "💡 Advies", ACC.tab === "advice", "tab")}${chip("dates", "🗓️ Data", ACC.tab === "dates", "tab")}</div>`;
    const note = `<p class="ingr-muted">Alleen op dit toestel in deze browser; de app versleutelt dit niet en synchroniseert het niet. Beveilig je toestel met schijfversleuteling en een persoonlijk account, en bewaar back-ups op een beveiligde plek. Iedereen met toegang tot dit browserprofiel kan deze gegevens bekijken. Wat je typt wordt onderweg bewaard als concept. Tel je producten per stuk? Dat staat bij <button type="button" class="btn btn--text btn--sm" data-action="open-inv">Voorraad per product</button>.</p>`;
    if (ACC.tab === "docs") return head + note + accDocsSkeleton();
    if (ACC.tab === "health") return head + note + accHealthHtml();
    if (ACC.tab === "costs") return head + note + accCostsHtml(x);
    if (ACC.tab === "kassa") return head + note + accKassaHtml();
    if (ACC.tab === "advice") return head + note + accAdviceHtml();
    if (ACC.tab === "help") return head + note + accHelpHtml();
    if (ACC.tab === "dates"){
      const t = accAllDates().filter(e => e.d >= accIso(new Date(Date.now() - 30 * 864e5)) && (x.showSkip || !e.skipped)).slice(0, 14), nSkip = accAllDates().filter(e => e.skipped).length;
      return head + note + accChecklistHtml(Number(t0.slice(5, 7)) === 1 ? cy - 1 : cy) + `<p class="ingr-muted">Bij “+1 binnen” in Voorraad per product een aankoop voorstellen: <button type="button" class="chip chip--sm${x.settings.askBuy ? " is-on" : ""}" data-acc="askbuy">${x.settings.askBuy ? "aan" : "uit"}</button></p>`
        + `<p class="ingr-muted">Stappen die niet voor jou gelden (bv. btw-kwartalen als je btw-vrijgesteld bent) zet je op “Niet van toepassing”: ze verdwijnen uit de lijst en uit de waarschuwingen. Overgeslagen: ${nSkip} <button type="button" class="chip chip--sm${x.showSkip ? " is-on" : ""}" data-acc="showskip">${x.showSkip ? "verberg ze" : "toon ze"}</button></p>`
        + `<p class="ingr-muted">Waarschuwing op het startscherm: ${[7, 14, 30].map(n => chip(String(n), n + " dagen vooraf", x.lead === n, "lead")).join("")}</p>
        <ol class="pop-list">${t.map(e => { const n = accDays(t0, e.d), dn = !!x.done[e.key]; return `<li class="pop-row"><div class="pop-row__top"><span class="pop-row__name">${esc(e.t)}</span><b class="pop-row__n">${esc(accFmtD(e.d))}</b></div><div class="ingr-muted">${n === 0 ? "vandaag" : n > 0 ? "over " + n + " dagen" : Math.abs(n) + " dagen geleden"}${dn ? " · ✅ gedaan" : ""}</div><div class="shop-actions"><button type="button" class="chip chip--sm" data-acc="done" data-k="${esc(e.key)}">${dn ? "↺ Terug open" : "✓ Gedaan"}</button><button type="button" class="chip chip--sm" data-acc="skip" data-k="${esc(e.key)}">${e.skipped ? "↺ Weer tonen" : "⏭️ Niet van toepassing"}</button>${e.own ? `<button type="button" class="chip chip--sm" data-acc="deldate" data-k="${esc(e.key)}">Verwijderen</button>` : ""}</div></li>`; }).join("")}</ol>
        <div class="shop-edit"><label>Eigen datum toevoegen<input id="accNewD" type="date"></label><label>Wat<input id="accNewT" maxlength="120" placeholder="bv. Aangifte personenbelasting"></label><div class="shop-actions"><button type="button" class="btn btn--primary btn--sm" data-acc="adddate">Toevoegen</button></div></div>
        <p class="ingr-muted">De vaste data komen uit je Dexxter-tijdlijn (voorafbetalingen verschuiven naar de eerstvolgende werkdag). Controleer ze in Dexxter: feestdagen houd ik niet bij.</p>`;
    }
    const y = ACC.year, s = accSummary(accIncl(), y), past = y < cy, endIso = y + "-12-31";
    const val = n => String(Math.round(n * 100) / 100).replace(".", ",");
    const sorted = x.items.slice().sort((a, b) => (b.date || "").localeCompare(a.date || "") || a.name.localeCompare(b.name));
    const shown = sorted.filter(i => (!ACC.soort || ACC.soort === "all" || i.cat === ACC.soort) && (ACC.filter === "all" || (ACC.filter === "open" ? accLeft(i, t0) > 0 : accLeft(i, t0) === 0)));
    const form = i => `<div class="shop-edit" data-draft="acc-edit:${esc(i.id)}" data-label="Aankoop: ${esc(i.name || "nieuw")}">
        <label>Product<input id="accE_name" maxlength="140" value="${esc(i.name)}"></label>
        <label>Soort<select id="accE_cat">${Object.entries(ACC_CATS).map(([k, v]) => `<option value="${k}"${i.cat === k ? " selected" : ""}>${esc(v)}</option>`).join("")}</select></label>
        <label>Leverancier<input id="accE_supplier" maxlength="80" value="${esc(i.supplier)}"></label>
        <label>Factuurnummer<input id="accE_inv" maxlength="40" value="${esc(i.inv)}"></label>
        <label>Aankoopdatum<input id="accE_date" type="date" value="${esc(i.date)}"></label>
        <label>Aantal<input id="accE_qty" inputmode="decimal" value="${esc(String(i.qty).replace(".", ","))}"></label>
        <label>Eenheid (stuks, ml, g…)<input id="accE_unit" maxlength="12" value="${esc(i.unit)}"></label>
        <label>Aankoopprijs totaal op de factuur, zonder btw (€)<input id="accE_cost" inputmode="decimal" value="${esc(String(i.cost).replace(".", ","))}"></label>
        <label>Btw % op de factuur<input id="accE_vat" inputmode="decimal" value="${esc(String(i.vat).replace(".", ","))}"></label>
        <label>Vervaldatum (THT)<input id="accE_exp" type="date" value="${esc(i.exp)}"></label>
        <label>Verkoopprijs per stuk (€, optioneel)<input id="accE_price" inputmode="decimal" value="${i.price === null ? "" : esc(String(i.price).replace(".", ","))}"></label>
        <label>Opmerking<input id="accE_note" maxlength="300" value="${esc(i.note)}"></label>
        <div class="shop-actions"><button type="button" class="btn btn--primary btn--sm" data-acc="save" data-id="${esc(i.id)}">Bewaren</button><button type="button" class="btn btn--outline btn--sm" data-acc="cancel">Annuleren</button></div></div>`;
    const mvForm = i => `<div class="shop-edit" data-draft="acc-mv:${esc(i.id)}" data-label="Afboeken: ${esc(i.name)}"><p class="ingr-muted">Afboeken van “${esc(i.name)}” (nog ${accLeft(i, "9999-12-31")} op voorraad)</p>
        <label>Aantal<input id="accM_q" inputmode="decimal" value="1"></label><label>Datum<input id="accM_d" type="date" value="${t0}"></label>
        <label>Reden<select id="accM_r">${Object.entries(ACC_REASONS).map(([k, v]) => `<option value="${k}">${esc(v)}</option>`).join("")}</select></label>
        <label>Verkoopprijs per stuk (€, enkel bij verkocht)<input id="accM_p" inputmode="decimal" value="${i.price === null ? "" : esc(String(i.price).replace(".", ","))}"></label>
        <div class="shop-actions"><button type="button" class="btn btn--primary btn--sm" data-acc="savemv" data-id="${esc(i.id)}">Afboeken</button><button type="button" class="btn btn--outline btn--sm" data-acc="cancel">Annuleren</button></div></div>`;
    const card = i => { const left = accLeft(i, "9999-12-31"), st = accStatus(i, "9999-12-31"); return `<li class="pop-row"><div class="pop-row__top"><span class="pop-row__name">${esc(i.name)}</span><b class="pop-row__n">${esc(accEur(i.cost))}</b></div>
        <div class="ingr-muted">${esc(accFmtD(i.date) || "⚠️ aankoopdatum ontbreekt")} · ${esc(String(i.qty).replace(".", ","))} ${esc(i.unit)} · ${esc(ACC_CATS[i.cat])}${i.supplier ? " · " + esc(i.supplier) : ""} · <b>${esc(st)}</b>${left > 0 && i.mv.length ? " (nog " + esc(String(left).replace(".", ",")) + ")" : ""}${i.exp ? " · THT " + esc(accFmtD(i.exp)) : ""}</div>
        ${ACC.edit === i.id ? form(i) : ACC.mv === i.id ? mvForm(i) : `<div class="shop-actions"><button type="button" class="chip chip--sm" data-acc="edit" data-id="${esc(i.id)}">Bewerken</button><button type="button" class="chip chip--sm" data-acc="mv" data-id="${esc(i.id)}">Afboeken</button><button type="button" class="chip chip--sm" data-acc="del" data-id="${esc(i.id)}">Verwijderen</button></div>`}</li>`; };
    return head + note + `<div class="pop-chips">${years.map(k => chip(String(k), String(k), k === y, "year")).join("")}</div>
      ${accSoortCards(x, y, past)}
      ${accExpiredHtml(x)}
      <div class="shop-actions"><button type="button" class="btn btn--primary btn--sm" data-acc="add">+ Aankoop toevoegen</button><button type="button" class="btn btn--outline btn--sm" data-acc="xlsx">⬇ Excel ${y}</button></div>
      <div class="pop-chips">${chip("all", "Alle soorten", !ACC.soort || ACC.soort === "all", "soort")}${Object.entries(ACC_CATS).map(([k, lb]) => chip(k, esc(lb.split(" (")[0]), ACC.soort === k, "soort")).join("")}</div>
      <div class="pop-chips">${chip("all", "Alles", ACC.filter === "all", "filter")}${chip("open", "Nog op voorraad", ACC.filter === "open", "filter")}${chip("gone", "Afgeboekt", ACC.filter === "gone", "filter")}</div>
      ${ACC.edit === "new" ? form({ id:"new", name:"", cat:"verkoop", supplier:"", inv:"", date:t0, qty:1, unit:"", cost:0, vat:21, exp:"", price:null, note:"" }) : ""}
      ${shown.length ? `<ol class="pop-list">${shown.map(card).join("")}</ol>` : `<p class="ingr-muted">Nog niets ingegeven. Stuur me je facturen, dan zet ik ze voor je klaar, of voeg ze zelf toe.</p>`}
      <div class="shop-actions"><button type="button" class="chip chip--sm" data-acc="backup">Back-up (json)</button><button type="button" class="chip chip--sm" data-acc="restore">Herstellen uit bestand</button><input type="file" id="accFile" accept=".json,application/json" hidden><button type="button" class="chip chip--sm" data-acc="merge">Facturen toevoegen uit bestand</button><input type="file" id="accMerge" hidden></div>`;
  }
  function accRender(){ renderPriceList(); }
  /* v252: zodra je een gekende naam kiest of volledig typt, komen eenheid en prijs vanzelf in de lege velden */
  function accMemFill(ev){
    const el = ev.target; if (!el || !el.id || !accMemOn()) return;
    const mr = el.id.match(/^accRl_name_(.+)$/), isSm = el.id === "accS2_name"; if (!mr && !isSm) return;
    const k = accMemK(el.value); if (!k) return;
    const e = accMemList(isSm ? "sm" : "rl", accLoad())[k]; if (!e || !(e.p > 0)) return;
    const fmt = n => String(Math.round(n * 10000) / 10000).replace(".", ",");
    const pEl = document.getElementById(isSm ? "accS2_cost" : "accRl_price_" + mr[1]), uEl = isSm ? null : document.getElementById("accRl_unit_" + mr[1]);
    let did = false;
    if (pEl && pEl.value.trim() === ""){ pEl.value = fmt(e.p); did = true; }
    if (uEl && uEl.value.trim() === "" && e.u){ uEl.value = e.u; did = true; }
    if (did) showToast("Prijs uit je geheugen ingevuld: " + accEur(e.p) + (isSm ? "" : (e.u ? " per " + e.u : "")) + ".");
  }
  document.addEventListener("input", ev => {
    const el = ev.target; if (!el || el.id !== "accRcFilter") return;
    const q = el.value.trim().toLowerCase(); document.querySelectorAll("li.acc-rc").forEach(li => { li.hidden = !!q && (li.dataset.n || "").indexOf(q) < 0; });
  });
  document.addEventListener("change", accMemFill);
  document.addEventListener("input", ev => { if (ev.inputType === "insertReplacementText" || ev.inputType === undefined) accMemFill(ev); });
  document.addEventListener("click", ev => {
    const b = ev.target.closest && ev.target.closest("[data-acc]"); if (!b || !actSalon()) return;
    const a = b.dataset.acc, v = b.dataset.v, id = b.dataset.id, x = accLoad();
    if (a === "tab"){ ACC.tab = v; ACC.edit = ""; ACC.mv = ""; return accRender(); }
    if (a === "year"){ ACC.year = Number(v); return accRender(); }
    if (a === "filter"){ ACC.filter = v; return accRender(); }
    if (a === "vat"){ x.vatIncl = v === "1" ? 1 : 0; accSave(); return accRender(); }
    if (a === "incl"){ x.incl[v] = x.incl[v] ? 0 : 1; x.inclSet = 1; accSave(); return accRender(); }
    if (a === "lead"){ x.lead = Number(v); accSave(); accBanner(); return accRender(); }
    if (a === "done"){ const k = b.dataset.k; if (x.done[k]) delete x.done[k]; else x.done[k] = 1; accSave(); accBanner(); return accRender(); }
    if (a === "deldate"){ const k = b.dataset.k; x.dates = x.dates.filter(c => ("eigen|" + c.d + "|" + c.t) !== k); accSave(); accBanner(); return accRender(); }
    if (a === "adddate"){ const d = ($("#accNewD") || {}).value, t = (($("#accNewT") || {}).value || "").trim(); if (!accIsDate(d) || !t){ showToast("Vul een datum en een omschrijving in."); return; } x.dates.push({ d, t: t.slice(0, 120) }); accSave(); accBanner(); return accRender(); }
    if (a === "copy"){ try { navigator.clipboard.writeText(v); showToast("Gekopieerd: " + v); } catch(e){ window.prompt("Kopieer dit bedrag:", v); } return; }
    if (a === "add"){ ACC.edit = "new"; ACC.mv = ""; return accRender(); }
    if (a === "cancel"){ drClear(ACC.edit ? "acc-edit:" + ACC.edit : ""); drClear(ACC.mv ? "acc-mv:" + ACC.mv : ""); ACC.edit = ""; ACC.mv = ""; return accRender(); }
    if (a === "edit"){ ACC.edit = id; ACC.mv = ""; return accRender(); }
    if (a === "mv"){ ACC.mv = id; ACC.edit = ""; return accRender(); }
    if (a === "del"){ const i = x.items.find(q => q.id === id); if (i && window.confirm("Dit product verwijderen?\n" + i.name)){ x.items.splice(x.items.indexOf(i), 1); accSave(); accRender(); } return; }
    if (a === "save"){
      const g = k => (($("#accE_" + k) || {}).value || "").trim(), name = g("name"), cost = accNum(g("cost")), qty = accNum(g("qty")), vat = g("vat") === "" ? 0 : accNum(g("vat")), pr = g("price") === "" ? null : accNum(g("price"));
      if (!name || !(qty > 0) || !(cost >= 0) || !(vat >= 0 && vat <= 100) || (pr !== null && !(pr >= 0))){ showToast("Controleer naam, aantal, prijs en btw."); return; }
      if (vat === 0 && x.settings.status !== "plichtig" && !window.confirm("Btw 0% klopt niet in jouw situatie (btw-vrijgesteld, bijberoep): de btw op aankopen is 21% of 6%.\n\nRekent een (buitenlandse) leverancier toch 0% aan met je btw-nummer, dan moet je zelf een bijzondere btw-aangifte (formulier 629) indienen. Alternatief: vraag de leverancier je als particulier te behandelen en btw aan te rekenen, en vraag een creditnota voor de eerste factuur.\n\nToch bewaren met 0% en een herinnering zetten?")) return;
      if (vat === 0 && x.settings.status !== "plichtig" && accIsDate(g("date"))) x.todos.push({ id:"z" + Date.now().toString(36), t:"Bijzondere btw-aangifte (formulier 629) nakijken: aankoop “" + name.slice(0, 60) + "” met 0% btw. Of vraag een nieuwe factuur met btw en een creditnota voor de eerste.", d:accQuarterDeadline(g("date")), done:0, note:"" });
      const rec = { name, cat:g("cat"), supplier:g("supplier"), inv:g("inv"), date:g("date"), qty, unit:g("unit"), cost, vat, exp:g("exp"), price:pr, note:g("note") };
      if (id === "new"){ x.items.push(accClean({ items:[Object.assign({ id:"a" + Date.now().toString(36), mv:[] }, rec)] }).items[0]); } else { const i = x.items.find(q => q.id === id); if (!i) return; Object.assign(i, accClean({ items:[Object.assign({}, i, rec)] }).items[0]); }
      drClear("acc-edit:" + id); ACC.edit = ""; accSave(); return accRender();
    }
    if (a === "savemv"){
      const i = x.items.find(q => q.id === id); if (!i) return; const q = accNum(($("#accM_q") || {}).value), d = ($("#accM_d") || {}).value, r = ($("#accM_r") || {}).value, pv = (($("#accM_p") || {}).value || "").trim();
      if (!(q > 0) || !accIsDate(d)){ showToast("Vul een aantal en een datum in."); return; }
      const left = accLeft(i, "9999-12-31"); if (q > left + 1e-9){ showToast("Er zijn maar " + String(left).replace(".", ",") + " op voorraad."); return; }
      i.mv.push({ d, q, r, p: (r === "verkocht" && pv !== "" && accNum(pv) >= 0) ? accNum(pv) : null }); drClear("acc-mv:" + id); ACC.mv = ""; accSave(); return accRender();
    }
    if (a === "xlsx"){ try { accDownload(accXlsx(ACC.year), "voorraad-" + ACC.year + ".xlsx"); showToast("Excel gedownload: voorraad-" + ACC.year + ".xlsx"); } catch(e){ showToast("Excel maken mislukt."); } return; }
    if (a === "backup"){ x.lastBackup = accToday(); accSave(); accDownload(new Blob([JSON.stringify(x, null, 1)], { type:"application/json" }), "boekhouding-back-up-" + accToday() + ".json"); return; }
    if (a === "restore"){ const fi = $("#accFile"); if (fi) fi.click(); return; }
    if (a === "merge"){ const fi = $("#accMerge"); if (fi) fi.click(); return; }
  });
  document.addEventListener("change", ev => {
    const fi = ev.target; if (!fi || fi.id !== "accFile" || !actSalon() || !fi.files || !fi.files[0]) return;
    const f0 = fi.files[0]; if (f0.size > 5 * 1024 * 1024){ fi.value = ""; showToast("Bestand te groot."); return; }
    const rd = new FileReader(); rd.onload = () => { try { const d = accClean(JSON.parse(String(rd.result || ""))); if (!window.confirm("Dit vervangt je huidige boekhoudgegevens door het bestand (" + d.items.length + " producten). Doorgaan?")) { fi.value = ""; return; } ACC.data = d; accSave(); accRender(); showToast("Hersteld."); } catch(e){ showToast("Dat bestand is geen geldige back-up."); } fi.value = ""; };
    rd.readAsText(f0);
  });


  // v227: ADD invoices and stock lines from a file. Never replaces or deletes anything; invoices that already exist (same supplier + number) are skipped.
  async function accMergeFile(j){
    if (!j || j.kind !== "bc-add" || !Array.isArray(j.invoices)) throw new Error("format");
    const x = accLoad(), haveItem = new Set(x.items.map(i => i.id));
    const inv = j.invoices.slice(0, 200).filter(v => v && v.id && v.party);
    // an invoice already exists when the number matches and the supplier name matches OR the amount (excl. VAT) matches: the name may be written differently
    const normNr = s2 => String(s2 || "").toLowerCase().replace(/[^a-z0-9]/g, "");
    const sameInv = (v, q) => { const a2 = normNr(v.nr), b2 = normNr(q.nr); if (a2 && a2 === b2 && (normNr(v.party) === normNr(q.party) || Math.abs(Number(v.excl) - Number(q.excl)) < 0.02)) return true; return q.id === String(v.id).replace(/[^a-z0-9-]/gi, "-").slice(0, 30); };
    const fresh = inv.filter(v => !x.docIdx.some(q => sameInv(v, q)));
    const skipped = inv.length - fresh.length, nLines = fresh.reduce((n, v) => n + (Array.isArray(v.lines) ? v.lines.length : 0), 0);
    if (!fresh.length){ showToast("Alles uit dit bestand staat er al in (" + skipped + " facturen overgeslagen)."); return; }
    if (!window.confirm("Dit voegt " + fresh.length + " facturen en " + nLines + " voorraadregels toe" + (skipped ? " (" + skipped + " bestaan al en worden overgeslagen)" : "") + ". Er wordt niets vervangen of verwijderd. Doorgaan?")) return;
    for (const v of fresh){
      const m = docMeta({ id:String(v.id).replace(/[^a-z0-9-]/gi, "-").slice(0, 30), dir:"in", date:v.date, party:v.party, nr:v.nr, excl:v.excl, vat:v.vat, cat:v.cat, note:v.note, mention:0 });
      await docPut(Object.assign({}, m, { name:"", type:"", size:0, blob:null, sent:0, sentAt:"", added:accToday(), imported:1 }));
      accIndexDoc(m);
      (Array.isArray(v.lines) ? v.lines : []).slice(0, 60).forEach((l, k) => {
        const id = (m.id + "-" + k).slice(0, 40); if (haveItem.has(id)) return;
        const it = accClean({ items:[{ id, name:l.name, cat:l.cat, supplier:m.party, inv:m.nr, date:m.date, qty:l.qty, unit:l.unit || "stuk", cost:l.cost, vat:m.vat, price:(l.price === undefined ? null : l.price), doc:m.id, note:l.note || ("uit factuur " + m.nr), mv:[] }] }).items[0];
        if (it){ x.items.push(it); haveItem.add(id); }
      });
    }
    accSave(); accRender(); showToast(fresh.length + " facturen toegevoegd" + (skipped ? ", " + skipped + " overgeslagen" : "") + ". Bijlagen (pdf) kan je later nog toevoegen.");
  }
  document.addEventListener("change", ev => {
    const fi = ev.target; if (!fi || (fi.id !== "accMerge" && fi.id !== "accMergeTop") || !actSalon() || !fi.files || !fi.files[0]) return;
    const f0 = fi.files[0]; if (f0.size > 2 * 1024 * 1024){ fi.value = ""; showToast("Bestand te groot."); return; }
    const rd = new FileReader(); rd.onload = async () => { try { await accMergeFile(JSON.parse(String(rd.result || ""))); } catch(e){ showToast("Dat bestand is geen geldig invoerbestand."); } fi.value = ""; }; rd.readAsText(f0);
  });

  /* ===== v209: Signature per line, invoices zone (+ share to Dexxter), business health ===== */
  const SIG_LINES = [
    { id:"blauw", e:"🔵", nl:"Blauw – droge huid (hydrateren)", prot:["droog"] },
    { id:"roze", e:"🌸", nl:"Roze – gevoelige huid", prot:["gevoelig"] },
    { id:"roze-onco", e:"🌸", nl:"Roze – oncologische huid", prot:["oncologisch"] },
    { id:"goud", e:"🟡", nl:"Goud – anti-aging (rijpe huid)", prot:["rijp"] },
    { id:"paars", e:"🟣", nl:"Paars – vette huid, zonder acne", prot:["vet"], swap:{ "bha cleanser":"Purifying Cleansing Gel", "purifying bha serum":"", "light mattifying cream":"Regulating Retinol Cream" } },
    { id:"paars-acne", e:"🟣", nl:"Paars – vette huid, met acne of comedonen", prot:["vet"] },
    { id:"groen", e:"🟢", nl:"Groen + paars – gecombineerde huid", prot:["gemengd"] },
    { id:"vetterijp", e:"▫️", nl:"Vette, rijpe huid", prot:["vetterijp"] },
    { id:"heren", e:"▫️", nl:"Herenverzorging", prot:["heren"], extra:["Microsilver Serum", "Regulating Retinol Cream", "AHA Face Cream"] }
  ];
  const SIG_ALIAS = { "soft cleaning mousse":"janssensoftmousse", "gentle cleaning powder":"janssencleansingpowder", "hyaluron replenisch cream":"janssenhyaluron3", "peel off mask aloe de stress":"janssenaloe", "peel off dead sea black mask":"janssendeadsea", "skin contour fluid flawless":"jacontour", "caviar extract engery":"jacaviar", "stem cell fluid intense":"jastemcell", "peel off mask acrola vitamin c":"janssenacerola" };
  const sigNorm = s => String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, " ").trim();
  // v215: split per line, drop the "Type/Type: " prefix first, never split on a bare "/" (that cut "Tonic/Lotion: Purifying Tonic" into the wrong pieces), drop durations like 20’
  const SIG_GENERIC = new Set(["dagcreme", "nachtcreme"]);   // generic hints in the protocols, not a product
  const sigTokens = cell => String(cell || "").split(/\n/).flatMap(line => {
    line = line.replace(/\(.*?\)/g, "").replace(/^[^:]*:\s*/, "").replace(/\d+\s*m[lL]\s*water/i, "").replace(/\s*-?\s*\d+(\s*-\s*\d+)?\s*['’′]\s*$/, "").trim();
    return line.split(/\s\/\s|\s\+\s/);
  }).map(x => x.trim()).filter(x => sigNorm(x).length >= 5 && !SIG_GENERIC.has(sigNorm(x)));
  const sigShort = nm => sigNorm(String(nm).replace(/^[^–]*–\s*/, "").replace(/\(.*$/, "").replace(/,.*$/, ""));
  function sigProducts(lineId){
    const line = SIG_LINES.find(l => l.id === lineId); if (!line) return [];
    const cat = ingrCatalog(), out = new Map();
    const sw = line.swap || {}, tokOf = r => sigTokens(r[1]).map(tk => { const n0 = sigNorm(tk); return Object.prototype.hasOwnProperty.call(sw, n0) ? sw[n0] : tk; }).filter(Boolean).concat(r === null ? (line.extra || []) : []);   // v216: per-line swaps (paars zonder acne) and day/night cream for men
    line.prot.forEach(pid => { const pr = (typeof PROTOCOLS !== "undefined" ? PROTOCOLS : []).find(p => p.id === pid); if (!pr) return;
      pr.rows.concat(line.extra ? [[ "", (line.extra || []).join("\n") ]] : []).forEach(r => tokOf(r).forEach(tk => { const n = sigNorm(tk), hit0 = (SIG_ALIAS[n] ? cat.filter(([id]) => id === SIG_ALIAS[n]) : cat.filter(([, p]) => sigNorm(ingrName(p)).includes(n))).filter(([, p]) => !/staaltje|tester|proefje/i.test(ingrName(p))), ex = hit0.filter(([, p]) => sigShort(ingrName(p)) === n), hit = ex.length ? ex : hit0, j = hit.filter(([, p]) => /janssen/i.test(ingrName(p))); (j.length ? j : hit).slice(0, 2).forEach(h => out.set(h[0], h)); })); });
    return [...out.values()];
  }
  /* ---------- invoices & receipts (IndexedDB, only on this phone) ---------- */
  const ACC_ADDR = "bc_dexxter_addr";
  const accDB = () => new Promise((res, rej) => { const r = indexedDB.open("bc_acc_docs", 1); r.onupgradeneeded = () => r.result.createObjectStore("docs", { keyPath:"id" }); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
  async function accTx(mode, fn){ const db = await accDB(); return new Promise((res, rej) => { const tx = db.transaction("docs", mode); let rq; try { rq = fn(tx.objectStore("docs")); } catch(e){ db.close(); rej(e); return; } tx.oncomplete = () => { db.close(); res(rq && rq.result); }; tx.onerror = tx.onabort = () => { db.close(); rej(tx.error); }; }); }
  const docAll = () => accTx("readonly", s => s.getAll()).then(a => (a || []).filter(d => !String(d.id).startsWith("draft-")));
  const docGet = id => accTx("readonly", s => s.get(id));
  const docPut = rec => accTx("readwrite", s => s.put(rec));
  const docDel = id => accTx("readwrite", s => s.delete(id));
  const docMeta = d => ({ id:d.id, dir:d.dir === "out" ? "out" : "in", date:accIsDate(d.date) ? d.date : accToday(), party:String(d.party || "").slice(0, 100), nr:String(d.nr || "").slice(0, 40), excl:Math.max(0, accNum(d.excl) || 0), vat:Math.min(100, Math.max(0, accNum(d.vat) || 0)), cat:String(d.cat || "").slice(0, 60), note:String(d.note || "").slice(0, 300), mention:(d.mention === true || d.mention === 1 || d.mention === "1" || d.mention === "on") ? 1 : 0 });
  const accSlug = s => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^A-Za-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40) || "document";
  const accExt = d => { const m = String(d.name || "").match(/\.([A-Za-z0-9]{2,5})$/); return m ? m[1].toLowerCase() : (d.type === "application/pdf" ? "pdf" : "jpg"); };
  async function accShrink(file){
    if (!/^image\//.test(file.type) || file.size < 400000) return file;
    try {
      const bm = await createImageBitmap(file), sc = Math.min(1, 2200 / Math.max(bm.width, bm.height)), c = document.createElement("canvas"); c.width = Math.round(bm.width * sc); c.height = Math.round(bm.height * sc); c.getContext("2d").drawImage(bm, 0, 0, c.width, c.height);
      const bl = await new Promise(r => c.toBlob(r, "image/jpeg", 0.85)); return bl ? new File([bl], file.name.replace(/\.[^.]+$/, "") + ".jpg", { type:"image/jpeg" }) : file;
    } catch(e){ return file; }
  }
  function accDocsSkeleton(){ setTimeout(accDocsRender, 0); return `<div id="accDocs"><p class="ingr-muted">Laden…</p></div>`; }
  async function accDocsRender(){
    const box = $("#accDocs"); if (!box) return;
    let all; try { all = await docAll(); } catch(e){ box.innerHTML = `<p class="ingr-muted">⚠️ Opslag op dit toestel is niet beschikbaar (privénavigatie of geblokkeerd). Facturen kunnen hier niet bewaard worden.</p>`; return; }
    const cy = Number(accToday().slice(0, 4)), ys = [...new Set(all.map(d => Number(String(d.date).slice(0, 4))).concat([cy]))].sort(), y = ACC.docYear || (ACC.docYear = cy), dirF = ACC.docDir || "all", onlyOpen = !!ACC.docOpen;
    if (!(localStorage.getItem(ACC_ADDR) || "")) await accCfgSeed(false);
    const addr = (() => { try { return localStorage.getItem(ACC_ADDR) || ""; } catch(e){ return ""; } })();
    const list = all.filter(d => String(d.date).slice(0, 4) === String(y) && (dirF === "all" || d.dir === dirF) && (!onlyOpen || (d.dir === "in" && !d.sent))).sort((a, b) => b.date.localeCompare(a.date));
    const sum = k => all.filter(d => String(d.date).slice(0, 4) === String(y) && d.dir === k).reduce((s, d) => s + d.excl, 0);
    const ch = (v, lb, on, a) => `<button type="button" class="chip chip--sm${on ? " is-on" : ""}" data-acc="${a}" data-v="${esc(v)}">${lb}</button>`;
    const fld = (id, lb, v, ex) => `<label>${lb}<input id="accD_${id}" ${ex || ""} value="${esc(v)}"></label>`;
    const P = ACC.docForm;
    const form = !P ? "" : `<div class="shop-edit" data-draft="doc:${esc(P.id)}" data-label="Factuur: ${esc(P.fileName)}"><p class="ingr-muted">${esc(P.fileName)}</p>
      <label>Soort<select id="accD_dir"><option value="in"${P.dir === "in" ? " selected" : ""}>Aankoopfactuur of bon (van een leverancier)</option><option value="out"${P.dir === "out" ? " selected" : ""}>Verkoopfactuur (uit Dexxter, naar een klant)</option></select></label>
      ${fld("date", "Datum", P.date, 'type="date"')}${fld("party", "Leverancier of klant", P.party, 'maxlength="100"')}${fld("nr", "Factuurnummer", P.nr, 'maxlength="40"')}
      ${fld("excl", "Bedrag zonder btw (€)", String(P.excl || "").replace(".", ","), 'inputmode="decimal"')}${fld("vat", P.dir === "out" ? "Btw % (0 als vrijgesteld)" : "Btw % op de aankoopfactuur (21 of 6; nooit 0% bij een Belgische leverancier)", String(P.vat || 0).replace(".", ","), 'inputmode="decimal"')}
      <label>Categorie in Dexxter (optioneel)${accDexSelect("accD_cat", P.cat)}</label>${P.dir === "out" ? `<label><input type="checkbox" id="accD_mention"${P.mention ? " checked" : ""}> De vermelding “kleine onderneming onderworpen aan de vrijstellingsregeling, btw niet toepasselijk” staat op de factuur</label>` : ""}${fld("note", "Opmerking", P.note, 'maxlength="300"')}
      ${P.dir === "out" ? "" : accLinesHtml(P)}
      <div class="shop-actions"><button type="button" class="btn btn--primary btn--sm" data-acc="docsave">Bewaren</button><button type="button" class="btn btn--outline btn--sm" data-acc="dexcopy">📋 Kopieer voor Dexxter</button><button type="button" class="btn btn--outline btn--sm" data-acc="doccancel">Annuleren</button></div></div>`;
    box.innerHTML = `<div class="shop-info"><p><b>Digitale bonnen en facturen</b></p>
      <p class="ingr-muted">Facturen en bonnetjes worden in de lokale browseropslag op dit toestel bewaard; de app uploadt ze niet. Deze opslag is niet door de app versleuteld en kan verloren gaan als browsergegevens worden gewist of het toestel verloren gaat. Bewaar originele documenten ook in Dexxter of een beveiligde, versleutelde opslag en maak veilige back-ups. Deel de ZIP-back-up niet via een openbare link.</p><details class="ingr-more"><summary>Waarom en hoe lang bewaren?</summary><p class="ingr-muted">Het bewaren hoort bij de btw-plicht of de vrijstellingsregeling: maak daarom af en toe een back-up (zip), en beveilig je e-mail en cloudopslag goed. De wettelijke bewaartermijn is volgens mijn algemene kennis meestal 7 jaar voor de boekhouding en tot 10 jaar voor btw-stukken: vraag het bevestigen aan Dexxter of je boekhouder.</p></details>
      <p>Dexxter-adres voor facturen: <input id="accAddr" type="email" autocomplete="off" placeholder="het adres dat Dexxter je gaf" value="${esc(addr)}" style="min-width:70%"> <button type="button" class="chip chip--sm" data-acc="docaddr">Bewaren</button></p>
      <p class="ingr-muted">Dit adres is persoonlijk: het staat nooit leesbaar in de app-code of de openbare repo. Het blijft alleen op dit toestel. ${addr ? "" : `<button type="button" class="chip chip--sm" data-acc="getaddr">🔑 Adres ophalen met je voorproefsleutel</button>`}</p></div>
      ${form}
      <div class="shop-actions"><label class="btn btn--primary btn--sm">📷 Foto nemen<input type="file" id="accDocCam" accept="image/*" capture="environment" hidden></label><label class="btn btn--outline btn--sm">📎 Bestand kiezen<input type="file" id="accDocFile" accept="image/*,application/pdf" hidden></label><label class="btn btn--outline btn--sm">📄 E-factuur (UBL/XML)<input type="file" id="accUblTop" accept=".xml,application/xml,text/xml" hidden></label><label class="btn btn--outline btn--sm">📥 Facturen uit lijst (json)<input type="file" id="accMergeTop" hidden></label></div>
      <div class="pop-chips">${ys.map(k => ch(String(k), String(k), k === y, "docyear")).join("")}</div>
      <div class="pop-chips">${ch("all", "Alles", dirF === "all", "docdir")}${ch("in", "Aankoop", dirF === "in", "docdir")}${ch("out", "Verkoop (Dexxter)", dirF === "out", "docdir")}${ch("open", onlyOpen ? "✓ Aankoop nog niet doorgestuurd" : "Aankoop nog niet doorgestuurd", onlyOpen, "docopen")}</div>
      <p class="ingr-muted">${y}: aankoopfacturen ${esc(accEur(sum("in")))} · verkoopfacturen ${esc(accEur(sum("out")))} (zonder btw) · ${all.filter(d => String(d.date).slice(0, 4) === String(y)).length} stukken</p>
      ${list.length ? `<ol class="pop-list">${list.map(d => `<li class="pop-row"><div class="pop-row__top"><span class="pop-row__name">${esc(d.party || "(zonder naam)")}</span><b class="pop-row__n">${esc(accEur(d.excl))}</b></div>
        <div class="ingr-muted">${esc(accFmtD(d.date))} · ${d.dir === "out" ? "verkoopfactuur" : "aankoop"}${d.nr ? " · " + esc(d.nr) : ""}${d.vat ? " · btw " + esc(String(d.vat).replace(".", ",")) + "%" : ""}${d.cat ? " · " + esc(d.cat) : ""} · ${d.dir === "out" ? "uit Dexxter" : (d.sent ? "✅ gedeeld met Dexxter op " + esc(accFmtD(d.sentAt)) : "nog niet doorgestuurd")}</div>
        <div class="shop-actions"><button type="button" class="chip chip--sm" data-acc="docview" data-id="${esc(d.id)}">Bekijk</button>${d.dir === "out" ? "" : `<button type="button" class="chip chip--sm" data-acc="docsend" data-id="${esc(d.id)}">→ Dexxter</button><button type="button" class="chip chip--sm" data-acc="docsent" data-id="${esc(d.id)}">${d.sent ? "↺ Niet doorgestuurd" : "✓ Doorgestuurd"}</button>`}<button type="button" class="chip chip--sm" data-acc="docedit" data-id="${esc(d.id)}">Bewerken</button><button type="button" class="chip chip--sm" data-acc="docdel" data-id="${esc(d.id)}">Verwijderen</button></div></li>`).join("")}</ol>` : `<p class="ingr-muted">Nog geen stukken voor ${y}.</p>`}
      <div class="shop-actions"><button type="button" class="chip chip--sm" data-acc="doczip">⬇ Alles van ${y} (zip + overzicht)</button></div>
      <p class="ingr-muted">“→ Dexxter” opent het deelmenu van je telefoon met de factuur als bijlage en kopieert het adres; kies je mailapp en plak het adres bij Aan. De app kan zelf geen e-mail versturen, en kan niet controleren of de mail effectief is aangekomen: kijk dat na in Dexxter.</p>`;
    const onFile = async ev => { const f = ev.target.files && ev.target.files[0]; ev.target.value = ""; if (!f) return; if (f.size > 25 * 1024 * 1024){ showToast("Bestand te groot (max. 25 MB)."); return; } const g = await accShrink(f); try { await docPut({ id:"draft-new", name:g.name, type:g.type || "application/octet-stream", size:g.size, blob:g, draftFile:true }); } catch(e){ /* storage full: continue without a saved copy */ } ACC.docForm = { id:"new", file:g, fileName:g.name + " (" + Math.round(g.size / 1024) + " KB)", dir:ACC.docDir === "out" ? "out" : "in", date:accToday(), party:"", nr:"", excl:"", vat:ACC.docDir === "out" ? 0 : 21, cat:"", note:"" }; accDocsRender(); };
    const c1 = $("#accDocCam"), c2 = $("#accDocFile"); if (c1) c1.onchange = onFile; if (c2) c2.onchange = onFile;
  }
  async function accDocSend(id){
    let addr = ""; try { addr = (localStorage.getItem(ACC_ADDR) || "").trim(); } catch(e){ /* ignore */ }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(addr)){ showToast("Vul eerst het Dexxter-adres in en tik op Bewaren."); return; }
    const d = await docGet(id); if (!d) return; if (!d.blob){ showToast("Bij deze factuur zit geen bestand (ingevoerd uit een lijst)."); return; } const file = new File([d.blob], d.name || ("factuur." + accExt(d)), { type:d.type || "application/octet-stream" }), subj = "Factuur " + (d.party || "") + (d.nr ? " " + d.nr : "") + " " + d.date;
    try { await navigator.clipboard.writeText(addr); } catch(e){ /* ignore */ }
    if (navigator.canShare && navigator.canShare({ files:[file] })){
      try { await navigator.share({ files:[file], title:subj, text:subj }); d.sent = 1; d.sentAt = accToday(); await docPut(d); showToast("Gedeeld. Adres gekopieerd: plak het bij Aan. Controleer later in Dexxter."); accDocsRender(); return; }
      catch(e){ if (e && e.name === "AbortError") return; }
    }
    accDownload(d.blob, file.name); window.location.href = "mailto:" + addr + "?subject=" + encodeURIComponent(subj) + "&body=" + encodeURIComponent("Bijlage: " + file.name + " (staat in je downloads).");
    showToast("Deelmenu niet beschikbaar: het bestand is gedownload en je mailapp opent. Voeg het bestand toe als bijlage.");
  }
  async function accDocZip(y){
    const all = (await docAll()).filter(d => String(d.date).slice(0, 4) === String(y)); if (!all.length){ showToast("Geen stukken in " + y + "."); return; }
    const files = [], rows = [["Datum", "Soort", "Leverancier of klant", "Factuurnummer", "Zonder btw", "Btw %", "Categorie", "Opmerking", "Bestand", "Met Dexxter gedeeld"]];
    for (const d of all.sort((a, b) => a.date.localeCompare(b.date))){ const nm = String(y) + "/" + (d.dir === "out" ? "uitgaand" : "inkomend") + "/" + d.date + "_" + accSlug(d.party) + (d.nr ? "_" + accSlug(d.nr) : "") + "_" + d.id.slice(-4) + "." + accExt(d); if (d.blob) files.push({ name:nm, bytes:new Uint8Array(await d.blob.arrayBuffer()) }); rows.push([d.date, d.dir === "out" ? "uitgaand" : "inkomend", d.party, d.nr, String(d.excl).replace(".", ","), String(d.vat).replace(".", ","), d.cat, d.note, (d.blob ? nm : "(geen bijlage)"), d.sent ? d.sentAt : ""]); }
    const csv = "\uFEFF" + rows.map(r => r.map(c => '"' + String(c === undefined || c === null ? "" : c).replace(/"/g, '""') + '"').join(";")).join("\r\n");
    files.push({ name:"overzicht-" + y + ".csv", text:csv });
    accDownload(accZip(files, "application/zip"), "facturen-" + y + ".zip"); showToast("Zip gemaakt: facturen-" + y + ".zip");
  }
  /* ---------- business health: colour gauges per treatment and overall ---------- */
  const RAYG = ["#4CA64C", "#E8C547", "#EE8B2B", "#D8442F"], RAYG_NL = ["groen", "geel", "oranje", "rood"];
  const hNum = s => { const m = String(s || "").replace(",", ".").match(/\d+(\.\d+)?/); return m ? parseFloat(m[0]) : 0; };
  const hMin = s => { const m = String(s || "").match(/(\d+)(?:\s*[–-]\s*(\d+))?/); return m ? (m[2] ? (+m[1] + +m[2]) / 2 : +m[1]) : 0; };
  function hLevelDemand(n, prev){ let l = n >= 6 ? 0 : n >= 3 ? 1 : n >= 1 ? 2 : 3; if (prev >= 4 && n < prev * 0.5 && l < 3) l++; return l; }
  const hLevelHour = (eh, tg) => eh >= tg ? 0 : eh >= tg * 0.8 ? 1 : eh >= tg * 0.6 ? 2 : 3;
  const hLevelMargin = m => m >= 70 ? 0 : m >= 50 ? 1 : m >= 30 ? 2 : 3;
  /* ===== v215: Kosten & kostprijs, vaste kosten cabine/verkoop, beroepsmatig %, klikbare meters ===== */
  const ACC_KINDS = { behandeling:"Behandeling", zeep:"Zeep", boeket:"Boeket", ander:"Ander product" };
  function accFixedYear(x){
    const c = x.costs, r = { cabine:0, verkoop:0, gedeeld:0, total:0, deduct:0, cabineD:0, verkoopD:0 }, sh = c.shareSale / 100;
    c.fixed.forEach(f => { const y = f.amt * (f.per === "jaar" ? 1 : 12), d = y * f.prof / 100; r[f.scope] += y; r.total += y; r.deduct += d;
      if (f.scope === "cabine") r.cabineD += d; else if (f.scope === "verkoop") r.verkoopD += d; else { r.verkoopD += d * sh; r.cabineD += d * (1 - sh); } });
    return r;
  }
  function accOverhead(x){
    const F = accFixedYear(x), d12 = accIso(new Date(Date.now() - 365 * 864e5)); let beh = 0, sold = 0;
    try { popLoad().e.forEach(e => { if (e.c === "beh" && e.d >= d12) beh += e.n; }); } catch(e){ /* ignore */ }
    x.items.forEach(i => i.mv.forEach(m => { if (m.r === "verkocht" && m.d >= d12) sold += m.q; }));
    return { F, beh, sold, perBeh: beh > 0 ? F.cabineD / beh : 0, perSold: sold > 0 ? F.verkoopD / sold : 0 };
  }
  function accRecipeCost(x, r, O){
    let mat = 0; const rows = r.lines.map(l => { const it = l.item ? x.items.find(i => i.id === l.item) : null, unit = it ? accUnit(it) : l.price, c = (unit > 0 ? unit : 0) * l.qty; mat += c; return { l, c, unit, it }; });
    const y = r.yield > 0 ? r.yield : 1, small = r.kind === "behandeling" ? x.costs.small.reduce((s, q) => s + q.cost, 0) : 0, over = r.kind === "behandeling" ? O.perBeh : (r.kind === "ander" ? 0 : O.perSold);
    return { rows, mat, matEach: mat / y, small, over, total: mat / y + small + over };
  }
  /* v252: geheugen voor namen en prijzen bij recepten en kleine materialen (enkel in de voorproef tot Sandra goedkeurt) */
  const ACC_MEM_KEY = "bc_acc_mem_v1", ACC_MEM_LIVE = true;
  const ACC_FOLD_LIVE = true;   // v255: live (Sandra 25/12/2026)
  function accMemOn(){ return ACC_MEM_LIVE === true || accPrevOk(); }
  function accFoldOn(){ return ACC_FOLD_LIVE === true || accPrevOk(); }
  function accPrevOk(){
    try { const q = new URLSearchParams(location.search).get("voorproef") || ""; if (q && previewMatch(q)) return true; } catch(e){ /* ignore */ }
    try { const k = localStorage.getItem("bc_pp_key") || ""; if (k && previewMatch(k)) return true; } catch(e){ /* ignore */ }
    return false;
  }
  const accMemK = n => String(n || "").trim().toLowerCase();
  function accMemLoad(){ try { const m = JSON.parse(localStorage.getItem(ACC_MEM_KEY) || "{}"); return m && typeof m === "object" ? m : {}; } catch(e){ return {}; } }
  function accMemPut(kind, name, unit, price){
    if (!accMemOn() || !accMemK(name)) return;
    const m = accMemLoad(), box = m[kind] = m[kind] || {}, k = accMemK(name);
    box[k] = { n:String(name).trim().slice(0, 100), u:String(unit || "").slice(0, 12), p:Number(price) > 0 ? Number(price) : 0, t:Date.now() };
    const ks = Object.keys(box); if (ks.length > 300) ks.sort((p, q) => box[p].t - box[q].t).slice(0, ks.length - 300).forEach(z => delete box[z]);
    try { localStorage.setItem(ACC_MEM_KEY, JSON.stringify(m)); } catch(e){ /* ignore */ }
  }
  function accMemList(kind, x){   // geheugen + wat al in je recepten staat
    const out = {}, m = accMemLoad()[kind] || {}; Object.keys(m).forEach(k => { out[k] = m[k]; });
    try {
      if (kind === "rl") x.costs.recipes.forEach(r => r.lines.forEach(l => { if (!l.item && accMemK(l.name) && !out[accMemK(l.name)]) out[accMemK(l.name)] = { n:l.name, u:l.unit || "", p:l.price || 0, t:0 }; }));
      else x.costs.small.forEach(s => { if (accMemK(s.name) && !out[accMemK(s.name)]) out[accMemK(s.name)] = { n:s.name, u:"", p:s.cost || 0, t:0 }; });
    } catch(e){ /* ignore */ }
    return out;
  }
  const accMemOpts = list => Object.keys(list).sort().map(k => `<option value="${esc(list[k].n)}"></option>`).join("");
  function accFoldWrap(h, r){
    if (!accFoldOn()) return h;
    const m = h.match(/^<li class="pop-row">(<div class="pop-row__top">)([\s\S]*?)<\/div>([\s\S]*)<\/li>$/); if (!m) return h;
    ACC.rcOpen = ACC.rcOpen || {}; const open = !!ACC.rcOpen[r.id];
    return `<li class="pop-row acc-rc" data-n="${esc(String(r.name).toLowerCase())}"><button type="button" class="acc-rc-head" data-acc="rcfold" data-id="${esc(r.id)}" aria-expanded="${open}"><span class="acc-rc-arrow">${open ? "▾" : "▸"}</span>${m[2]}</button><div class="acc-rc-body"${open ? "" : " hidden"}>${m[3]}</div></li>`;
  }
  function accSecHead(k, title){
    if (!accFoldOn()) return `<p><b>${title}</b></p>`;
    const open = !!(ACC.secOpen && ACC.secOpen[k]);
    return `<button type="button" class="acc-sec-head" data-acc="secfold" data-k="${k}" aria-expanded="${open}"><span class="acc-rc-arrow">${open ? "▾" : "▸"}</span><span class="pop-row__name"><b>${title}</b></span></button>`;
  }
  function accSecHid(k){ return (accFoldOn() && !(ACC.secOpen && ACC.secOpen[k])) ? " hidden" : ""; }
  function accCostsHtml(x){
    const c = x.costs, O = accOverhead(x), F = O.F, v = n => esc(String(Math.round(n * 100) / 100).replace(".", ","));
    const sel = (id, opts, cur) => `<select id="${id}">${opts.map(([k, lb]) => `<option value="${esc(k)}"${cur === k ? " selected" : ""}>${esc(lb)}</option>`).join("")}</select>`;
    const fx = c.fixed.map(f => `<li class="pop-row"><div class="pop-row__top"><span class="pop-row__name">${esc(f.name)}</span><b class="pop-row__n">${esc(accEur(f.amt))} / ${f.per}</b></div>
      <div class="ingr-muted">${f.dex ? esc(f.dex) + " · " : ""}${esc(f.scope === "cabine" ? "Cabine" : f.scope === "verkoop" ? "Verkoop" : "Gedeeld cabine en verkoop")} · ${v(f.prof)}% beroepsmatig · per jaar ${esc(accEur(f.amt * (f.per === "jaar" ? 1 : 12)))}</div>
      <div class="shop-actions"><button type="button" class="chip chip--sm" data-acc="fxdel" data-id="${esc(f.id)}">Verwijderen</button></div></li>`).join("");
    const sm = c.small.map(s => `<li class="pop-row"><div class="pop-row__top"><span class="pop-row__name">${esc(s.name)}</span><b class="pop-row__n">${esc(accEur(s.cost))}</b></div><div class="shop-actions"><button type="button" class="chip chip--sm" data-acc="smdel" data-id="${esc(s.id)}">Verwijderen</button></div></li>`).join("");
    const memOn = accMemOn(), dlHtml = memOn ? `<datalist id="accDl_rl">${accMemOpts(accMemList("rl", x))}</datalist><datalist id="accDl_sm">${accMemOpts(accMemList("sm", x))}</datalist>` : "", dlAttr = id => memOn ? ` list="${id}" autocomplete="off"` : "";
    const itemOpts = [["", "(vrije regel, zonder aankoop)"]].concat(x.items.slice().sort((a, b) => a.name.localeCompare(b.name)).map(i => [i.id, i.name + " (" + accEur(accUnit(i)) + " per " + (i.unit || "stuk") + ")"]));
    const rc = c.recipes.map(r => { const k = accRecipeCost(x, r, O);
      const h = `<li class="pop-row"><div class="pop-row__top"><span class="pop-row__name">${esc(r.name)} <small>(${esc(ACC_KINDS[r.kind])}${r.yield !== 1 ? ", " + v(r.yield) + " stuks per keer" : ""})</small></span><b class="pop-row__n">${esc(accEur(k.total))}</b></div>
        <div class="ingr-muted">Materiaal ${esc(accEur(k.matEach))}${r.kind === "behandeling" ? " · kleine materialen " + esc(accEur(k.small)) + " · aandeel vaste kosten cabine " + esc(accEur(k.over)) : r.kind !== "ander" ? " · aandeel vaste kosten verkoop " + esc(accEur(k.over)) : ""} = <b>${esc(accEur(k.total))} per ${r.kind === "behandeling" ? "behandeling" : "stuk"}</b></div>
        <ul class="ingr-muted">${k.rows.map((q, n) => `<li>${esc(q.it ? q.it.name : q.l.name)}: ${v(q.l.qty)} ${esc(q.l.unit || (q.it && q.it.unit) || "")} × ${esc(accEur(q.unit))} = ${esc(accEur(q.c))} <button type="button" class="chip chip--sm" data-acc="rldel" data-id="${esc(r.id)}" data-v="${n}">✕</button></li>`).join("") || "<li>nog geen regels</li>"}</ul>
        <div class="shop-edit"><label>Product uit je aankopen ${sel("accRl_item_" + r.id, itemOpts, "")}</label><label>Of vrije naam<input id="accRl_name_${esc(r.id)}" maxlength="100" placeholder="bv. lavendelolie"${dlAttr("accDl_rl")}></label>
          <label>Hoeveelheid<input id="accRl_qty_${esc(r.id)}" inputmode="decimal" placeholder="bv. 5 (ml, g of stuks)"></label><label>Eenheid<input id="accRl_unit_${esc(r.id)}" maxlength="12" placeholder="ml"></label><label>Prijs per eenheid (€, enkel bij een vrije regel)<input id="accRl_price_${esc(r.id)}" inputmode="decimal"></label>
          <div class="shop-actions"><button type="button" class="chip chip--sm" data-acc="rladd" data-id="${esc(r.id)}">+ Regel toevoegen</button>${r.kind === "behandeling" ? `<button type="button" class="chip chip--sm" data-acc="rcuse" data-id="${esc(r.id)}">Gebruik als materiaalkost in de gezondheidsmeter</button>` : ""}<button type="button" class="chip chip--sm" data-acc="rcdel" data-id="${esc(r.id)}">Recept verwijderen</button></div></div></li>`; return accFoldWrap(h, r); }).join("");
    const rate = c.rate, tOpts = [["", "(geen)"]]; try { PRICE_LIST.forEach(s => s.items.forEach(i => { const p = hNum(i.price); if (p > 0) tOpts.push([s.id + "|" + i.n.nl, i.n.nl + " · €" + p + " · " + hMin(i.time) + " min"]); })); } catch(e){ /* ignore */ }
    const sf = ACC.sessF || {};
    const sess = `<div class="shop-info"><p><b>⏱️ Prijs per minuut-check (doel €${v(rate)} per minuut)</b></p><p class="ingr-muted">Je rekent €${v(rate)} per minuut aan, en dat moet vaste kosten, materiaal en producten dekken. Kies wat je in één bezoek deed, vul de echte begin- en eindtijd in (of laat leeg voor de tijd uit de prijslijst) en de opruim- en wisseltijd erna (handdoeken, kuisen). Gratis extra's of kortingen: vul het bedrag in dat je minder rekende.</p>
      <div class="shop-edit"><label>Behandeling 1 ${sel("accQ_t1", tOpts, sf.t1 || "")}</label><label>Behandeling 2 ${sel("accQ_t2", tOpts, sf.t2 || "")}</label><label>Behandeling 3 ${sel("accQ_t3", tOpts, sf.t3 || "")}</label>
        <label>Begin<input id="accQ_start" type="time" value="${esc(sf.start || "")}"></label><label>Einde (vertrek klant)<input id="accQ_end" type="time" value="${esc(sf.end || "")}"></label>
        <label>Opruimen en wisselen erna (minuten)<input id="accQ_buf" inputmode="decimal" value="${esc(String(sf.buf !== undefined ? sf.buf : c.buf).replace(".", ","))}"></label><label>Korting of gratis extra's (€ minder gerekend)<input id="accQ_disc" inputmode="decimal" value="${esc(sf.disc || "")}"></label>
        <label>Doel per minuut (€)<input id="accQ_rate" inputmode="decimal" value="${esc(String(rate).replace(".", ","))}"></label>
        <div class="shop-actions"><button type="button" class="btn btn--primary btn--sm" data-acc="sess">Bereken</button></div></div>${ACC.sessRes || ""}</div>
      `;
    return sess + `<div class="shop-info">${accSecHead("fx","Vaste kosten")}<div class="acc-sec-body"${accSecHid("fx")}><p class="ingr-muted">Water, elektriciteit, huur, verzekering, software… Kies waarvoor de kost dient: <b>cabine</b> (behandelingen), <b>verkoop</b> (zepen, boeketten, verkoophoekje) of <b>gedeeld</b>. Bij “beroepsmatig” zet je het deel dat je echt voor je zaak gebruikt (100% voor een aparte cabine, minder voor iets wat je ook privé gebruikt). Bepaal dat percentage samen met je boekhouder of in Dexxter: de app rekent er enkel mee.</p>
      ${c.fixed.length ? `<ol class="pop-list">${fx}</ol>` : `<p class="ingr-muted">Nog geen vaste kosten ingegeven.</p>`}
      <div class="shop-edit"><label>Kost<input id="accF_name" maxlength="80" placeholder="bv. elektriciteit"></label><label>Bedrag (€)<input id="accF_amt" inputmode="decimal"></label><label>Per ${sel("accF_per", [["maand", "maand"], ["jaar", "jaar"]], "maand")}</label>
        <label>Voor ${sel("accF_scope", [["cabine", "cabine (behandelingen)"], ["verkoop", "verkoop"], ["gedeeld", "gedeeld"]], "cabine")}</label><label>Categorie in Dexxter (optioneel)${accDexSelect("accF_dex", "")}</label><label>Beroepsmatig gebruik (%)<input id="accF_prof" inputmode="decimal" value="100"></label>
        <div class="shop-actions"><button type="button" class="btn btn--primary btn--sm" data-acc="fxadd">+ Vaste kost toevoegen</button></div><p class="ingr-muted">Kies je een Dexxter-categorie met een standaardpercentage voor bijberoep (bv. 20% voor een personenwagen), dan vult de app dat percentage in; je kan het aanpassen.</p></div>
      ${c.fixed.length ? `<p class="ingr-muted"><b>Per jaar:</b> cabine ${esc(accEur(F.cabine))} · verkoop ${esc(accEur(F.verkoop))} · gedeeld ${esc(accEur(F.gedeeld))} = <b>${esc(accEur(F.total))}</b>. Beroepsmatig deel: <b>${esc(accEur(F.deduct))}</b> (privé: ${esc(accEur(F.total - F.deduct))}).<br>Verdeeld over de zaak: cabine ${esc(accEur(F.cabineD))}, verkoop ${esc(accEur(F.verkoopD))}. Van de gedeelde kosten gaat <input id="accF_share" inputmode="decimal" size="3" value="${v(c.shareSale)}">% naar verkoop <button type="button" class="chip chip--sm" data-acc="shsave">Bewaren</button></p>
      <p class="ingr-muted">Aandeel per behandeling: ${O.beh > 0 ? esc(accEur(O.perBeh)) + " (" + O.beh + " behandelingen in 12 maanden)" : "nog geen telgegevens (open Populariteit)"} · per verkocht stuk: ${O.sold > 0 ? esc(accEur(O.perSold)) + " (" + v(O.sold) + " verkocht in 12 maanden)" : "nog niets verkocht afgeboekt"}.</p>` : ""}</div></div>
      <div class="shop-info">${accSecHead("sm","Kleine materialen per behandeling")}<div class="acc-sec-body"${accSecHid("sm")}><p class="ingr-muted">Watjes, oorstokjes, tissues, handschoenen… Vul de kost <b>per behandeling</b> in. Ze tellen mee bij elk recept van het soort “behandeling”.</p>
      ${dlHtml}${c.small.length ? `<ol class="pop-list">${sm}</ol><p class="ingr-muted">Samen: <b>${esc(accEur(c.small.reduce((s, q) => s + q.cost, 0)))}</b> per behandeling.</p>` : ""}
      <div class="shop-edit"><label>Materiaal<input id="accS2_name" maxlength="80" placeholder="bv. watjes"${dlAttr("accDl_sm")}></label><label>Kost per behandeling (€)<input id="accS2_cost" inputmode="decimal" placeholder="bv. 0,15"></label><div class="shop-actions"><button type="button" class="btn btn--primary btn--sm" data-acc="smadd">+ Toevoegen</button></div></div></div></div>
      <div class="shop-info"><p><b>Kostprijs per behandeling of product (recepten)</b></p><p class="ingr-muted">Een behandeling of een zeep bestaat uit meerdere producten. Maak een recept, voeg per regel een product uit je aankopen toe met de hoeveelheid, en de app rekent de kostprijs per behandeling of per stuk uit, met kleine materialen en je aandeel vaste kosten erbij.</p>
      ${c.recipes.length && accFoldOn() ? `<div class="shop-edit acc-rc-tools"><label>Zoek een recept<input id="accRcFilter" type="search" maxlength="60" placeholder="bv. zeep" autocomplete="off"></label><div class="shop-actions"><button type="button" class="chip chip--sm" data-acc="rcall" data-v="1">Alles open</button><button type="button" class="chip chip--sm" data-acc="rcall" data-v="0">Alles dicht</button></div></div>` : ""}${c.recipes.length ? `<ol class="pop-list">${rc}</ol>` : ""}${memOn ? `<p class="ingr-muted">🧠 Namen en prijzen die je hier typt, onthoudt de app op dit toestel en stelt ze voor als je opnieuw begint te typen. <button type="button" class="chip chip--sm" data-acc="memclear">Geheugen wissen</button></p>` : ""}
      <div class="shop-edit"><label>Naam<input id="accR_name" maxlength="100" placeholder="bv. Signature gelaatsverzorging of Lavendelzeep"></label><label>Soort ${sel("accR_kind", Object.entries(ACC_KINDS), "behandeling")}</label><label>Aantal stuks per keer (zeep: 12 per bak, behandeling: 1)<input id="accR_yield" inputmode="decimal" value="1"></label>
        <div class="shop-actions"><button type="button" class="btn btn--primary btn--sm" data-acc="rcadd">+ Recept maken</button></div></div></div>`;
  }
  function accGaugeDetail(H, i){
    const D = H.det, h = H.h, eur = n => esc(accEur(n)), OVr = (k, lb, auto) => `<label>${lb}<input id="accO_${k}" inputmode="decimal" placeholder="automatisch: ${esc(String(Math.round(auto * 100) / 100).replace(".", ","))}" value="${h.ov && h.ov[k] !== undefined ? esc(String(h.ov[k]).replace(".", ",")) : ""}"></label>`;
    const ovBtn = `<div class="shop-actions"><button type="button" class="chip chip--sm" data-acc="hov">Bewaren</button><button type="button" class="chip chip--sm" data-acc="hovreset">Terug naar automatisch</button></div>`;
    let body = "";
    if (i === 0){
      const top = H.items.filter(q => q.n > 0 || q.prev > 0).sort((a, b) => b.n - a.n).slice(0, 15);
      body = `<p class="ingr-muted">De vraag telt hoeveel keer elke behandeling in de laatste 12 maanden voorkwam (uit Populariteit), tegenover het jaar daarvoor. Totaal: ${D.tot12} nu, ${D.totP} vorig jaar. Je wijzigt de aantallen in Populariteit.</p><ol class="pop-list">${top.map(q => `<li class="pop-row"><div class="pop-row__top"><span class="pop-row__name">${esc(popLabel(q.k))}</span><b class="pop-row__n">${q.n}× (vorig jaar ${q.prev}×)</b></div></li>`).join("")}</ol>`;
    } else if (i === 1){
      body = `<p class="ingr-muted">Omzet per uur = prijs ÷ duur × 60, gewogen over alle behandelingen van de laatste 12 maanden: ${D.avgEh === null ? "geen gegevens" : eur(D.avgEh)} (${D.hrs ? D.hrs.toFixed(1).replace(".", ",") : 0} uur, omzet ${eur(D.rv || 0)}). Je doel: ${eur(h.target)} per uur.</p><div class="shop-edit"><label>Doel omzet per uur (€)<input id="accG_t" inputmode="decimal" value="${esc(String(h.target).replace(".", ","))}"></label><div class="shop-actions"><button type="button" class="chip chip--sm" data-acc="hgoal2">Bewaren</button></div></div>`;
    } else if (i === 2){
      const li = accLoad().items, vv = []; li.forEach(it => it.mv.forEach(m => { if (m.r === "vervallen" && m.d >= D.d12) vv.push({ n:it.name, d:m.d, q:m.q, w:accUnit(it) * m.q }); }));
      body = `<p class="ingr-muted">Aankopen laatste 12 maanden: ${eur(D.buy12)}${D.buy12 !== D.buyA ? " (aangepast, automatisch " + eur(D.buyA) + ")" : ""}. Vervallen of weggegooid: ${eur(D.exp12)}${D.exp12 !== D.expA ? " (aangepast, automatisch " + eur(D.expA) + ")" : ""} = ${D.lossPct === null ? "onbekend" : Math.round(D.lossPct) + "%"}.</p>
        ${vv.length ? `<ol class="pop-list">${vv.slice(0, 20).map(q => `<li class="pop-row"><div class="pop-row__top"><span class="pop-row__name">${esc(q.n)}</span><b class="pop-row__n">${eur(q.w)}</b></div><div class="ingr-muted">${esc(accFmtD(q.d))} · ${v2(q.q)} stuks</div></li>`).join("")}</ol>` : ""}
        <div class="shop-edit">${OVr("buy", "Aankopen laatste 12 maanden, werkelijk (€)", D.buyA)}${OVr("exp", "Vervallen of weggegooid, werkelijk (€)", D.expA)}${ovBtn}</div>`;
    } else if (i === 3){
      body = `<p class="ingr-muted">Marge = (omzet − aankopen − vaste kosten) ÷ omzet. Omzet ${eur(D.revBase)}${D.act12 > 0 ? " (werkelijk: kassa en verkoopfacturen)" : " (schatting uit je prijslijst)"}, aankopen ${eur(D.buy12)}, vaste kosten ${eur(D.fixedU)}${D.fixedU !== D.fixedA ? " (aangepast, automatisch " + eur(D.fixedA) + ")" : ""} = ${D.margin === null ? "onbekend" : Math.round(D.margin) + "%"}. Heb je vaste kosten ingegeven bij Kosten, dan gebruikt de meter het beroepsmatige deel daarvan.</p>
        <div class="shop-edit">${OVr("rev", "Omzet laatste 12 maanden, werkelijk (€, zonder btw)", D.act12A > 0 ? D.act12A : H.rev12)}${OVr("buy", "Aankopen laatste 12 maanden, werkelijk (€)", D.buyA)}${OVr("fixed", "Vaste kosten per jaar, werkelijk (€)", D.fixedA)}${ovBtn}</div>`;
    } else {
      body = `<p class="ingr-muted">De algemene meter is de slechtste van de vier. Tik op een van de andere meters voor de cijfers erachter.</p>`;
    }
    return `<div class="shop-info gauge-detail"><p><b>${i < 0 ? "Algemeen" : esc(H.g[i].t)}</b> ${i >= 0 ? esc(H.g[i].s) : ""}</p>${body}<div class="shop-actions"><button type="button" class="chip chip--sm" data-acc="gauge" data-v="${i}">Sluiten</button></div></div>`;
  }
  const v2 = n => String(Math.round(n * 100) / 100).replace(".", ",");
  /* ===== v220: Hulp & acties (Dexxter-support, nov 2026): open acties met herinneringen + stappen per situatie ===== */
  const ACC_HELP = [
    { t:"Leverancier rekent 0% btw met je btw-nummer (bv. een buitenlandse leverancier)", s:["Betaal die btw niet aan de leverancier: je geeft ze zelf aan, anders betaal je ze twee keer.",
      "Dien een bijzondere btw-aangifte (formulier 629) in via Intervat: tussen de 1e en de 25e van de maand na het kwartaal waarin je de factuur ontving (4e kwartaal: 1 tot 25 januari 2027). Meerdere facturen van hetzelfde kwartaal bundel je in één aangifte. De app zet voor de zekerheid de 20e in je lijst.",
      "Vul in de aangifte enkel de geldige factuur in: het bedrag zonder btw in vak 71 en de btw in vak 80. Een factuur die je liet crediteren en de creditnota zelf horen er niet in. Vak 77 en 78 hoef je niet aan te duiden.",
      "Boek de betaalde btw in Dexxter als kost: leverancier van het type particulier met de naam “Bijzondere btw-aangifte”, factuurdatum = de dag waarop je de btw betaalt, bedrag = de betaalde btw, dezelfde kostencategorie als de oorspronkelijke aankoop. Koppel de bankbetaling eraan.",
      "Bankdeel: koppel je oorspronkelijke betaling (met btw) aan de factuur zonder btw. Het deel boven het factuurbedrag (de btw) en een terugbetaling van die btw boek je als overige betaling, met in de omschrijving een verwijzing naar je eerste betaling en de factuur.",
      "Volgende keer vermijden: vraag een buitenlandse leverancier vooraf om je als particulier te behandelen en gewoon btw aan te rekenen."] },
    { t:"Leverancier rekende 0% btw en stuurt een nieuwe factuur met 21%", s:["Boek de nieuwe factuur in met 21% btw.","Vraag de leverancier een creditnota voor de eerste factuur (0%). Een factuur annuleren kan enkel met een creditnota; zolang die er niet is, bestaat de eerste factuur nog en lijkt het alsof je goederen zonder btw invoerde, wat een bijzondere aangifte kan vragen.","Boek de creditnota in bij dezelfde leverancier en koppel de terugbetaling op je rekening aan die creditnota."] },
    { t:"Betaald zonder btw, maar de factuur bevat btw (bv. Mrs. Highbrow)", s:["Vraag een nieuwe, juiste factuur en boek het terugbetalingsbewijs van de eerste bestelling in als creditnota bij dezelfde leverancier.","Koppel de terugbetaling op je rekening aan die creditnota."] },
    { t:"Je rekende een klant te veel aan", s:["Maak een creditnota voor het verschil (bv. € 4) en stuur ze naar je klant: je inkomsten dalen met dat bedrag.","Heeft de klant al het volledige bedrag betaald, stort dan het verschil terug."] },
    { t:"Reclamespot of figuratie (Le Quartier, Creative Shelter)", s:["Voor reclamespots waarin je acteert mag een deel als auteursrechten worden aangerekend: dat wordt mild belast. Voorwaarde: de facturen lopen via een bureau zoals Creative Shelter. Zij houden een beperkte commissie in, die kleiner is dan het belastingvoordeel.",
      "Maak je zelf een gewone factuur zonder auteursrechten, dan moet er geen (roerende) voorheffing betaald worden.",
      "Bij een volgende figuratie- of reclameopdracht: laat de factuur opmaken via het Craft-platform van Creative Shelter (zie het filmpje bij de links), niet zelf.",
      "Heeft het bureau je al uitbetaald alsof je auteursrechten aanrekende? Vraag eerst aan Creative Shelter of zij nog kunnen factureren aan Le Quartier; dan maak jij voor je eigen factuur een creditnota. Heeft Le Quartier de voorheffing al doorgestort aan de FOD, dan kan dat niet meer: dan moet Le Quartier je een fiscale fiche bezorgen, die je nodig hebt voor je aangifte personenbelasting van volgend jaar.",
      "Een lager ontvangen bedrag dan gefactureerd is geen probleem. Je kan Le Quartier vragen het resterende bedrag uit te betalen omdat je enkel de prestaties factureert en geen auteursrechten wil gebruiken (dus geen voorheffing)."] },
    { t:"Twee facturen met dezelfde factuurdatum", s:["Het maakt niet uit welke je eerst hebt opgemaakt, zolang de nummering klopt met de factuurdatums."] }
  ];
  function accHelpHtml(){
    const x = accLoad(), t0 = accToday(), esc2 = esc;
    const todos = x.todos.slice().sort((a, b) => (a.done - b.done) || (a.d || "9999").localeCompare(b.d || "9999"));
    const rows = todos.map(q => `<li class="pop-row"><div class="pop-row__top"><span class="pop-row__name">${q.done ? "✅ " : ""}${esc2(q.t)}</span>${q.d ? `<b class="pop-row__n">${esc2(accFmtD(q.d))}</b>` : ""}</div>${q.note ? `<div class="ingr-muted">${esc2(q.note)}</div>` : ""}<div class="shop-actions"><button type="button" class="chip chip--sm" data-acc="tododone" data-id="${esc2(q.id)}">${q.done ? "↺ Terug open" : "✓ Gedaan"}</button><button type="button" class="chip chip--sm" data-acc="tododel" data-id="${esc2(q.id)}">Verwijderen</button></div></li>`).join("");
    const proc = ACC_HELP.map(h => `<details class="shop-more"><summary data-more="" data-less=""><span>${esc2(h.t)}</span></summary><ol>${h.s.map(s => `<li>${esc2(s)}</li>`).join("")}</ol></details>`).join("");
    return `<div class="shop-info"><p><b>✅ Openstaande acties</b></p><p class="ingr-muted">Acties met een datum verschijnen ook in Data en op het startscherm.</p>${rows ? `<ol class="pop-list">${rows}</ol>` : `<p class="ingr-muted">Geen acties.</p>`}
      <div class="shop-edit"><label>Nieuwe actie<input id="accT_t" maxlength="300" placeholder="bv. creditnota vragen aan leverancier"></label><label>Uiterste datum (optioneel)<input id="accT_d" type="date"></label><div class="shop-actions"><button type="button" class="btn btn--primary btn--sm" data-acc="todoadd">+ Actie toevoegen</button></div></div></div>
      <div class="shop-info"><p><b>🧭 Wat moet ik doen als…</b></p><p class="ingr-muted">Stappen uit de support van Dexxter (jouw berichten van november 2026). Controleer bij twijfel altijd met Dexxter of je boekhouder: dit is geen boekhoudkundig advies.</p>${proc}
      <p class="ingr-muted"><b>Btw-regel voor jou</b>: als btw-vrijgestelde in bijberoep betaal je 21% of 6% btw aan Belgische leveranciers en reken je die door in je prijzen. Btw 0% op een aankoop klopt dus niet, behalve bij een buitenlandse leverancier: dan volgt een bijzondere btw-aangifte. Bij het inboeken van een aankoop met 0% vraagt de app daarom bevestiging en zet ze een herinnering.</p>
      <ul>${ACC_LINKS.filter(([tt]) => /Bijzondere|Craft|Intervat inloggen|klantenlisting/i.test(tt)).map(([tt, u]) => `<li><a href="${esc2(u)}" target="_blank" rel="noopener noreferrer">${esc2(tt)}</a></li>`).join("")}</ul></div>`;
  }
  /* ===== v221: cost categories as in Dexxter (main category > sub-category with the default "% beroepsmatig gebruik" for a side job) ===== */
  const ACC_DEX_MAIN = ["Algemene kosten", "Erelonen & consultancy", "Handelsgoederen", "Huur", "Investeringen", "Kosten lichte vracht", "Kosten motorvoertuig", "Kosten personenwagen", "Kosten software", "Kosten woning", "Onderaannemingen", "Opstartkosten", "Overige diensten", "Personeel", "Publiciteit & marketing", "Sociale bijdragen", "Verzekeringen"];
  const ACC_DEX_SUB = [["Aflossing financiële leasing (motor)fiets", "Kosten motorvoertuig", 20], ["Aflossing financiële leasing lichte vracht", "Kosten lichte vracht", 75], ["Aflossing financiële leasing materiaal & overige", "Algemene kosten", 100], ["Aflossing financiële leasing personenwagen", "Kosten personenwagen", 20],
    ["Algemene kosten & onderhoud (motor)fiets", "Kosten motorvoertuig", 20], ["Algemene kosten & onderhoud lichte vracht", "Kosten lichte vracht", 75], ["Algemene kosten & onderhoud personenwagen", "Kosten personenwagen", 20], ["Boeken, opleidingen, (vak)tijdschriften, ...", "Algemene kosten", 100], ["Brandstof lichte vracht", "Kosten lichte vracht", null]];
  const accDexLabel = (m, s) => s ? m + " › " + s : m;
  function accDexSelect(id, cur){
    const opts = ACC_DEX_MAIN.map(m => { const subs = ACC_DEX_SUB.filter(s => s[1] === m); return `<optgroup label="${esc(m)}"><option value="${esc(m)}"${cur === m ? " selected" : ""}>${esc(m)} (algemeen)</option>${subs.map(s => `<option value="${esc(accDexLabel(m, s[0]))}"${cur === accDexLabel(m, s[0]) ? " selected" : ""}>${esc(s[0])}${s[2] !== null ? " (" + s[2] + "% beroepsmatig)" : ""}</option>`).join("")}</optgroup>`; }).join("");
    const known = ACC_DEX_MAIN.some(m => cur === m || ACC_DEX_SUB.some(s => cur === accDexLabel(m, s[0])));
    return `<select id="${id}"><option value="">—</option>${opts}${cur && !known ? `<option value="${esc(cur)}" selected>${esc(cur)}</option>` : ""}</select>`;
  }
  const accDexPct = v => { const s = ACC_DEX_SUB.find(q => accDexLabel(q[1], q[0]) === v); return s ? s[2] : null; };
  /* ===== v221: invoice lines fill the stock (Boekhouding) and the product inventory (Ingrediënten) in one go; e-invoice (UBL/Peppol XML) import ===== */
  const accNameNorm = s => String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, " ").trim();
  function accFindPid(name){
    const n = accNameNorm(name); if (n.length < 4 || typeof SALON_PRODUCTS === "undefined") return "";
    const ids = Object.keys(SALON_PRODUCTS); let best = "", bl = 0;
    ids.forEach(id => { const pn = accNameNorm(ingrName(SALON_PRODUCTS[id])); if (pn === n) { best = id; bl = 1e9; } else if (bl < 1e9 && pn.length >= 8 && (pn.includes(n) || n.includes(pn)) && pn.length > bl){ best = id; bl = pn.length; } });
    return best;
  }
  function accSyncDocForm(){
    const P = ACC.docForm; if (!P) return; const g = k => (($("#accD_" + k) || {}).value || "");
    ["date", "party", "nr", "excl", "vat", "cat", "note"].forEach(k => { const el = $("#accD_" + k); if (el) P[k] = g(k); }); const d = $("#accD_dir"); if (d) P.dir = d.value;
  }
  function accLinesHtml(P){
    const lines = P.lines || [], sum = lines.reduce((s, l) => s + l.qty * l.price, 0), names = new Set();
    try { Object.keys(SALON_PRODUCTS).forEach(id => names.add(ingrName(SALON_PRODUCTS[id]))); accLoad().items.forEach(i => names.add(i.name)); } catch(e){ /* ignore */ }
    return `<div class="shop-info"><p><b>Producten op deze factuur</b></p><p class="ingr-muted">Vul ze hier één keer in: ze komen automatisch in je voorraad (Boekhouding) en bij Ingrediënten → Voorraad (ongeopend + aantal), met de aankoopprijs voor de materiaalkost per behandeling. Je hoeft ze niet nog eens in te geven. Heb je een e-factuur als XML (UBL/Peppol)? Importeer ze hieronder: de regels worden dan automatisch ingevuld.</p>
      ${lines.length ? `<ul class="acc-checks">${lines.map((l, n) => `<li>${esc(l.name)} · ${l.qty} × ${esc(accEur(l.price))} excl. · ${esc(ACC_CATS[l.cat] || l.cat)}${l.pid ? " · gekoppeld aan product ✔" : ""} <button type="button" class="chip chip--sm" data-acc="dlrem" data-v="${n}">✕</button></li>`).join("")}</ul><p class="ingr-muted">Samen: ${esc(accEur(sum))} zonder btw.</p>` : ""}
      <div class="shop-edit"><label>Product<input id="accL_name" list="accL_dl" maxlength="140" placeholder="typ om te zoeken in je productlijst"></label><datalist id="accL_dl">${[...names].sort().map(n => `<option value="${esc(n)}">`).join("")}</datalist>
        <label>Aantal<input id="accL_qty" inputmode="decimal" value="1"></label><label>Prijs per stuk zonder btw (€)<input id="accL_price" inputmode="decimal"></label>
        <label>Soort<select id="accL_cat">${Object.keys(ACC_CATS).map(k => `<option value="${k}">${esc(ACC_CATS[k])}</option>`).join("")}</select></label>
        <div class="shop-actions"><button type="button" class="chip chip--sm" data-acc="dladd">+ Regel toevoegen</button><label class="chip chip--sm">📄 E-factuur importeren (UBL/XML)<input type="file" id="accUbl" accept=".xml,application/xml,text/xml" hidden></label></div></div></div>`;
  }
  function accParseUbl(txt){   // v225: tolerate a BOM/blank before <?xml, credit notes, BaseQuantity, line discounts, missing VAT %, mixed VAT rates
    txt = String(txt || "").replace(/^[\s\uFEFF]+/, "");
    const doc = new DOMParser().parseFromString(txt, "application/xml"); if (doc.getElementsByTagName("parsererror").length) return null;
    const root = doc.documentElement, ln = (el, n) => Array.from(el.getElementsByTagNameNS("*", n)), first = (el, n) => { const r = ln(el, n)[0]; return r ? (r.textContent || "").trim() : ""; };
    if (/^creditnote$/i.test(root.localName)) return { credit:true, lines:[] };
    const nn = s2 => s2 === "" ? NaN : accNum(s2);   // an empty element is "unknown", not 0
    const direct = n => { const c = Array.from(root.children).find(e => e.localName === n); return c ? (c.textContent || "").trim() : ""; };
    const sup = ln(root, "AccountingSupplierParty")[0], party = sup ? (first(sup, "RegistrationName") || first(sup, "Name")) : "";
    const lines = ln(root, "InvoiceLine").map(l => { const nm = first(l, "Name") || first(l, "Description"), qty = nn(first(l, "InvoicedQuantity")), ext = nn(first(l, "LineExtensionAmount")), pr = nn(first(l, "PriceAmount")), bq = nn(first(l, "BaseQuantity")), ctc = ln(l, "ClassifiedTaxCategory")[0], vt = nn(ctc ? first(ctc, "Percent") : first(l, "Percent"));
      // unit price = what was really paid per piece (after line discounts); else the list price per BaseQuantity
      const price = (qty > 0 && Number.isFinite(ext) && ext >= 0) ? ext / qty : (Number.isFinite(pr) && pr >= 0 ? pr / (bq > 0 ? bq : 1) : 0);
      return { name:nm.slice(0, 140), qty:qty > 0 ? qty : 1, price:Math.round(price * 100) / 100, vat:Number.isFinite(vt) ? vt : null }; }).filter(l => l.name);
    const base = {}; lines.forEach(l => { if (l.vat !== null) base[l.vat] = (base[l.vat] || 0) + l.qty * l.price; });
    const rates = Object.keys(base).map(Number).sort((p, q) => base[q] - base[p]), vat = rates.length ? rates[0] : 21;
    const tot = nn(first(ln(root, "LegalMonetaryTotal")[0] || root, "TaxExclusiveAmount"));
    return { nr:direct("ID").slice(0, 40), date:direct("IssueDate"), party:party.slice(0, 100), vat, mixedVat: rates.length > 1 ? rates : null, excl:Number.isFinite(tot) ? tot : lines.reduce((s, l) => s + l.qty * l.price, 0), lines };
  }
  document.addEventListener("change", ev => {
    const el = ev.target; if (!el || (el.id !== "accUbl" && el.id !== "accUblTop") || !el.files || !el.files[0]) return; const f = el.files[0];
    f.text().then(txt => {
      const u = accParseUbl(txt); if (u && u.credit){ showToast("Dit is een creditnota, geen factuur. Die lees ik niet automatisch in: boek ze zelf."); return; }
      if (!u || !u.lines.length){ showToast("Dit bestand is geen e-factuur (UBL) met productregels."); return; }
      accSyncDocForm(); const P0 = ACC.docForm;
      const lines = u.lines.map(l => { const pid = accFindPid(l.name), iv = pid ? invData().p[pid] : null; return { pid, name:l.name, qty:l.qty, price:l.price, cat:(iv && iv.sell) ? "verkoop" : "cabine" }; });
      ACC.docForm = Object.assign({ id:"new", file:f, fileName:f.name, dir:"in", date:accToday(), party:"", nr:"", excl:"", vat:21, cat:"", note:"" }, P0 || {}, { id:(P0 && P0.id) || "new", dir:"in", date:accIsDate(u.date) ? u.date : (P0 && P0.date) || accToday(), party:u.party || (P0 && P0.party) || "", nr:u.nr || (P0 && P0.nr) || "", excl:Math.round(u.excl * 100) / 100, vat:u.vat, lines });
      if (!P0 || P0.id === "new") ACC.docForm.file = (P0 && P0.file) || f;
      showToast(lines.length + " regels ingelezen." + (u.mixedVat ? " Let op: meerdere btw-tarieven (" + u.mixedVat.join("%, ") + "%); controleer het btw-bedrag." : "") + " Controleer de soort per regel en bewaar."); accDocsRender();
    }).catch(() => showToast("Bestand kon niet gelezen worden."));
  });
  function accGauge(level, title, sub, idx){
    const cx = 70, cy = 68, r = 52, pt = (a, rr) => [cx + rr * Math.cos(a * Math.PI / 180), cy - rr * Math.sin(a * Math.PI / 180)];
    const arcs = [0, 1, 2, 3].map(i => { const a1 = 180 - i * 45, a2 = 180 - (i + 1) * 45, p1 = pt(a1, r), p2 = pt(a2, r); return `<path d="M${p1[0].toFixed(1)} ${p1[1].toFixed(1)} A${r} ${r} 0 0 1 ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}" fill="none" stroke="${RAYG[i]}" stroke-width="14"${level === i ? "" : ' opacity=".45"'}/>`; }).join("");
    const nd = level === null ? "" : (() => { const a = 180 - (level * 45 + 22.5), p = pt(a, 40); return `<line x1="${cx}" y1="${cy}" x2="${p[0].toFixed(1)}" y2="${p[1].toFixed(1)}" stroke="#3b2f26" stroke-width="3" stroke-linecap="round"/><circle cx="${cx}" cy="${cy}" r="5" fill="#3b2f26"/>`; })();
    return `<button type="button" class="gauge gauge--btn${String(ACC.gOpen) === String(idx) ? " is-open" : ""}" data-acc="gauge" data-v="${idx}"><svg viewBox="0 0 140 80" role="img" aria-label="${esc(title)}: ${level === null ? "geen gegevens" : RAYG_NL[level]}">${arcs}${nd}</svg><p class="gauge__t">${esc(title)}</p><p class="gauge__s">${esc(sub)}</p></button>`;
  }
  function accHealth(){
    const x = accLoad(), h = x.health, pop = popLoad().e.filter(e => e.c === "beh"), t0 = accToday(), d12 = new Date(Date.now() - 365 * 864e5).toISOString().slice(0, 10), d24 = new Date(Date.now() - 730 * 864e5).toISOString().slice(0, 10);
    const cnt = {}, prv = {}; pop.forEach(e => { if (e.d >= d12) cnt[e.k] = (cnt[e.k] || 0) + e.n; else if (e.d >= d24) prv[e.k] = (prv[e.k] || 0) + e.n; });
    const items = []; try { PRICE_LIST.forEach(s => s.items.forEach(i => { const p = hNum(i.price), nm = i.n.nl; if (p > 0) items.push({ k:nm, price:p, min:hMin(i.time), n:cnt[nm] || 0, prev:prv[nm] || 0 }); })); } catch(e){ /* ignore */ }
    const tcMap = {}; let tcAll = []; try { tcAll = accTreatCosts(); tcAll.forEach(q => { if (q.cost !== null) tcMap[sigNorm(q.name)] = q; }); } catch(e){ tcAll = []; console.warn("tc:" + (e && e.message)); }
    const seen = new Set(items.map(i => i.k)), sigB = items.find(i => i.k === SIG_BASE); SIG_VARIANTS.forEach(v => { if (sigB && !seen.has(v)){ items.push({ k:v, price:sigB.price, min:sigB.min, n:cnt[v] || 0, prev:prv[v] || 0 }); seen.add(v); } }); Object.keys(cnt).forEach(k => { if (!seen.has(k)) items.push({ k, price:0, min:0, n:cnt[k], prev:prv[k] || 0, generic:true }); });
    items.forEach(i => { i.rev = i.n * i.price; i.eh = i.min > 0 && i.price > 0 ? i.price / i.min * 60 : null; i.costAuto = h.cost[i.k] === undefined && tcMap[sigNorm(i.k)] ? tcMap[sigNorm(i.k)] : null; i.cost = h.cost[i.k] !== undefined ? h.cost[i.k] : (i.costAuto ? i.costAuto.cost : undefined); i.mg = (i.cost !== undefined && i.price > 0) ? (i.price - i.cost) / i.price * 100 : null;
      i.lv = { d:hLevelDemand(i.n, i.prev), h:i.eh === null ? null : hLevelHour(i.eh, h.target), m:i.mg === null ? null : hLevelMargin(i.mg) }; i.worst = Math.max(...Object.values(i.lv).filter(v => v !== null)); });
    const tot12 = items.reduce((s, i) => s + i.n, 0), totP = items.reduce((s, i) => s + i.prev, 0), rev12 = items.reduce((s, i) => s + i.rev, 0), noPrice = items.filter(i => !i.price).reduce((s, i) => s + i.n, 0), firstD = pop.reduce((m, e) => (!m || e.d < m) ? e.d : m, ""), partial = !firstD || firstD > d24;
    const wh = items.filter(i => i.eh !== null && i.n > 0), hrs = wh.reduce((s, i) => s + i.n * i.min / 60, 0), rv = wh.reduce((s, i) => s + i.n * i.price, 0), avgEh = hrs > 0 ? rv / hrs : null;
    const li = x.items, OV = h.ov || {}, buyA = li.filter(i => i.date >= d12).reduce((s, i) => s + accBase(i), 0), expA = li.reduce((s, i) => s + i.mv.filter(m => m.r === "vervallen" && m.d >= d12).reduce((a, m) => a + accUnit(i) * m.q, 0), 0), buy12 = OV.buy !== undefined ? OV.buy : buyA, exp12 = OV.exp !== undefined ? OV.exp : expA;
    const trend = totP >= 8 ? (tot12 - totP) / totP * 100 : null, lossPct = buy12 > 0 ? exp12 / buy12 * 100 : null, act12A = x.cash.filter(c => c.d >= d12).reduce((a, c) => a + c.cash + c.card, 0) + x.docIdx.filter(q => q.dir === "out" && q.d >= d12).reduce((a, q) => a + q.excl, 0), act12 = OV.rev !== undefined ? OV.rev : act12A, fixedA = x.costs.fixed.length ? accFixedYear(x).deduct : h.fixed, fixedU = OV.fixed !== undefined ? OV.fixed : fixedA, revBase = act12 > 0 ? act12 : rev12, margin = (revBase > 0 && buy12 > 0) ? (revBase - buy12 - fixedU) / revBase * 100 : null;
    const g = [
      { t:"Vraag", lv:trend === null ? null : (trend >= -5 ? 0 : trend >= -20 ? 1 : trend >= -40 ? 2 : 3), s:trend === null ? "te weinig geschiedenis" : (trend >= 0 ? "+" : "") + Math.round(trend) + "% t.o.v. vorige 12 mnd" + (partial ? " (vorig jaar onvolledig)" : "") },
      { t:"Omzet per uur", lv:avgEh === null ? null : hLevelHour(avgEh, h.target), s:avgEh === null ? "geen data" : accEur(avgEh) + " (doel " + accEur(h.target) + ")" },
      { t:"Voorraadverlies", lv:lossPct === null ? null : (lossPct <= 5 ? 0 : lossPct <= 10 ? 1 : lossPct <= 20 ? 2 : 3), s:lossPct === null ? "geen aankopen ingegeven" : Math.round(lossPct) + "% van de aankopen vervallen" },
      { t:"Marge (schatting)", lv:margin === null ? null : (margin >= 50 ? 0 : margin >= 30 ? 1 : margin >= 10 ? 2 : 3), s:margin === null ? "vul aankopen in" : Math.round(margin) + "% na aankopen en vaste kosten" }
    ];
    const known = g.filter(q => q.lv !== null).map(q => q.lv); return { items, g, overall: known.length ? Math.max(...known) : null, rev12, tot12, noPrice, act12, tcAll, h, det:{ buy12, buyA, exp12, expA, act12, act12A, fixedU, fixedA, revBase, avgEh, hrs, rv, trend, tot12, totP, lossPct, margin, d12 } };
  }
  function accHealthHtml(){
    const H = accHealth(), x = accLoad(), h = x.health, lvl = l => l === null ? "⚪" : ["🟢", "🟡", "🟠", "🔴"][l];
    const rows = H.items.filter(i => i.n > 0 || i.prev > 0 || i.lv.h !== null).sort((a, b) => b.worst - a.worst || a.n - b.n || a.k.localeCompare(b.k));
    const row = i => `<li class="pop-row"><div class="pop-row__top"><span class="pop-row__name">${lvl(i.worst)} ${esc(popLabel(i.k))}</span><b class="pop-row__n">${i.n}×</b></div>
      <div class="ingr-muted">Vraag ${lvl(i.lv.d)} ${i.n}× in 12 mnd${i.prev ? " (vorig jaar " + i.prev + "×)" : ""} · €/uur ${lvl(i.lv.h)} ${i.eh === null ? "onbekend" : esc(accEur(i.eh))} · marge ${lvl(i.lv.m)} ${i.mg === null ? "kost niet ingevuld" : Math.round(i.mg) + "%" + (i.costAuto ? " (kost ±" + esc(accEur(i.cost)) + " uit je facturen)" : "")}${i.rev ? " · omzet ± " + esc(accEur(i.rev)) : ""}</div>
      ${i.price ? `<div class="shop-actions"><label class="ingr-muted">Materiaalkost per behandeling (€) <input data-hc="${esc(i.k)}" inputmode="decimal" size="6" value="${i.cost === undefined ? "" : esc(String(i.cost).replace(".", ","))}"></label><button type="button" class="chip chip--sm" data-acc="hcost" data-k="${esc(i.k)}">Bewaren</button></div>` : ""}</li>`;
    return `<p class="ingr-muted">Zoals een kleurmeter (groen, geel, oranje, rood) voor je hele zaak en per behandeling. De cijfers zijn een <b>schatting</b>: de omzet is aantal × de prijs uit je prijslijst, niet je echte kassa of bank. Het is een hulpmiddel om na te denken, geen oordeel.</p>
      <div class="gauges">${accGauge(H.overall, "Algemeen", H.overall === null ? "nog te weinig gegevens" : "slechtste van de vier: " + RAYG_NL[H.overall], -1)}${H.g.map((q, i) => accGauge(q.lv, q.t, q.s, i)).join("")}</div>
      ${(ACC.gOpen === undefined || ACC.gOpen === "") ? `<p class="ingr-muted">👆 Tik op een meter om de cijfers erachter te zien en ze aan te passen aan de werkelijkheid.</p>` : accGaugeDetail(H, Number(ACC.gOpen))}
      ${H.act12 ? `<p class="ingr-muted">Werkelijke omzet laatste 12 maanden (kassa en verkoopfacturen, zonder btw): <b>${esc(accEur(H.act12))}</b>. De marge-meter gebruikt dit bedrag.</p>` : ""}<p class="ingr-muted">Omzet laatste 12 maanden (schatting): <b>${esc(accEur(H.rev12))}</b> uit ${H.tot12} behandelingen${H.noPrice ? ", waarvan " + H.noPrice + " “niet nader omschreven” (zonder prijs, dus niet meegeteld: de echte omzet ligt hoger)" : ""}.</p>
      <div class="shop-info"><p><b>Jouw doelen</b></p><label>Doel omzet per uur (€)<input id="accH_t" inputmode="decimal" value="${esc(String(h.target).replace(".", ","))}"></label> <label>Vaste kosten per jaar (€, bv. verzekering, software)<input id="accH_f" inputmode="decimal" value="${esc(String(h.fixed).replace(".", ","))}"></label> <button type="button" class="chip chip--sm" data-acc="hgoal">Bewaren</button></div>
      <p class="ingr-muted"><b>Regels</b> · Vraag: 6× of meer in 12 maanden groen, 3–5 geel, 1–2 oranje, 0 rood (een stap slechter als het minder dan de helft van vorig jaar is). Omzet per uur t.o.v. je doel: vanaf 100% groen, 80% geel, 60% oranje, daaronder rood. Marge: 70% of meer groen, 50% geel, 30% oranje. Voorraadverlies: tot 5% groen, 10% geel, 20% oranje. Algemeen = de slechtste meter.</p>
      ${H.tcAll.filter(q => q.cost !== null).length ? `<details class="ingr-more"><summary>Materiaalkost per behandeling uit je facturen (${H.tcAll.filter(q => q.cost !== null).length})</summary><ol class="pop-list">${H.tcAll.filter(q => q.cost !== null).sort((a, b) => b.cost - a.cost).slice(0, 25).map(q => `<li class="pop-row"><div class="pop-row__top"><span class="pop-row__name">${esc(q.name)}</span><b class="pop-row__n">± ${esc(accEur(q.cost))}</b></div><div class="ingr-muted">${q.found} van ${q.total} producten gevonden in je facturen; een schatting op basis van de verbruiksgegevens in Voorraad per product.</div></li>`).join("")}</ol></details>` : ""}
      <h4 class="pop-h">Per behandeling (slechtste eerst)</h4>${rows.length ? `<ol class="pop-list">${rows.slice(0, 15).map(row).join("")}</ol>${rows.length > 15 ? `<details class="ingr-more"><summary>Nog ${rows.length - 15} andere</summary><ol class="pop-list">${rows.slice(15).map(row).join("")}</ol></details>` : ""}` : `<p class="ingr-muted">Nog geen telgegevens. Open eerst Populariteit.</p>`}`;
  }
  document.addEventListener("click", ev => {
    const b = ev.target.closest && ev.target.closest("[data-acc]"); if (!b || !actSalon()) return; const a = b.dataset.acc, id = b.dataset.id, v = b.dataset.v;
    const rd = () => { if (ACC.tab === "docs") accDocsRender(); else accRender(); };
    if (a === "docyear"){ ACC.docYear = Number(v); return accDocsRender(); }
    if (a === "docdir"){ ACC.docDir = v; return accDocsRender(); }
    if (a === "docopen"){ ACC.docOpen = !ACC.docOpen; return accDocsRender(); }
    if (a === "docaddr"){ const el = $("#accAddr"), val = ((el || {}).value || "").trim(); if (val && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)){ showToast("Dat is geen geldig e-mailadres."); return; } try { if (val) localStorage.setItem(ACC_ADDR, val); else localStorage.removeItem(ACC_ADDR); showToast(val ? "Adres bewaard (enkel op dit toestel)." : "Adres gewist."); } catch(e){ showToast("Bewaren mislukt."); } return; }
    if (a === "doccancel"){ if (ACC.docForm){ drClear("doc:" + ACC.docForm.id); if (ACC.docForm.id === "new") docDel("draft-new").catch(() => {}); } ACC.docForm = null; return accDocsRender(); }
    if (a === "dladd"){ accSyncDocForm(); const P = ACC.docForm; if (!P) return; const nm = g2("accL_name"), q = accNum(g2("accL_qty")), pr = accNum(g2("accL_price"));
      if (!nm || !(q > 0) || !(pr >= 0)){ showToast("Vul een product, een aantal en een prijs in."); return; }
      P.lines = (P.lines || []).concat([{ pid:accFindPid(nm), name:nm.slice(0, 140), qty:q, price:Math.round(pr * 100) / 100, cat:g2("accL_cat") || "cabine" }]);
      if (!String(P.excl || "").trim()) P.excl = Math.round(P.lines.reduce((s, l) => s + l.qty * l.price, 0) * 100) / 100; return accDocsRender(); }
    if (a === "dlrem"){ accSyncDocForm(); const P = ACC.docForm; if (P && P.lines){ P.lines.splice(Number(v), 1); } return accDocsRender(); }
    if (a === "dexcopy"){ accSyncDocForm(); const P = ACC.docForm; if (!P) return; const ex = accNum(P.excl) || 0, vt = accNum(P.vat) || 0, tx = [P.dir === "out" ? "Verkoopfactuur" : "Aankoopfactuur", "Leverancier/klant: " + P.party, "Factuurnummer: " + P.nr, "Datum: " + accFmtD(P.date), "Bedrag excl. btw: " + accEur(ex), "Btw " + vt + "%: " + accEur(ex * vt / 100), "Totaal incl. btw: " + accEur(ex * (1 + vt / 100)), P.cat ? "Categorie: " + P.cat : ""].filter(Boolean).join("\n");
      try { navigator.clipboard.writeText(tx).then(() => showToast("Gekopieerd: plak het in Dexxter."), () => window.prompt("Kopieer dit:", tx)); } catch(e){ window.prompt("Kopieer dit:", tx); } return; }
    if (a === "docsave"){
      const P = ACC.docForm; if (!P) return; const g = k => (($("#accD_" + k) || {}).value || "").trim();
      const m = docMeta({ id:P.id === "new" ? "d" + Date.now().toString(36) + Math.random().toString(36).slice(2, 5) : P.id, dir:g("dir"), date:g("date"), party:g("party"), nr:g("nr"), excl:g("excl"), vat:g("vat"), cat:g("cat"), note:g("note"), mention:(($("#accD_mention") || {}).checked) ? 1 : 0 });
      if (!m.party){ showToast("Vul de leverancier of klant in."); return; }
      (async () => { try { if (P.id === "new"){ const f = P.file; await docPut(Object.assign(m, { name:f.name, type:f.type || "application/octet-stream", size:f.size, blob:f, sent:0, sentAt:"", added:accToday() })); } else { const old = await docGet(P.id); await docPut(Object.assign({}, old, m)); } accIndexDoc(m); if (m.dir === "in" && P.lines && P.lines.length){ const xs = accLoad(), iv = invData(); P.lines.forEach(l => { xs.items.push(accClean({ items:[{ id:"a" + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), name:l.name, cat:l.cat, supplier:m.party, inv:m.nr, date:m.date, qty:l.qty, unit:"stuk", cost:Math.round(l.qty * l.price * 100) / 100, vat:m.vat, pid:l.pid, doc:m.id, note:"uit factuur " + m.nr, mv:[] }] }).items[0]); if (l.pid){ const r = iv.p[l.pid] || (iv.p[l.pid] = { n:0, per:0, left:null, sold:0 }); r.n = (r.n || 0) + l.qty; r.buy = l.price; r.vat = m.vat; } }); accSave(); invSave(iv); showToast(P.lines.length + " regel(s) in je voorraad gezet" + (P.lines.some(l => l.pid) ? " en bij Ingrediënten → Voorraad bijgewerkt." : ".")); P.lines = []; }
      if (m.dir === "in" && m.vat === 0 && accLoad().settings.status !== "plichtig" && accAddRemind({ id:m.id, party:m.party, date:m.date })) showToast("Factuur zonder btw: herinnering gezet voor de bijzondere btw-aangifte (" + accFmtD(accQuarterDeadline(m.date)) + "). Zie Advies."); drClear("doc:" + P.id); if (P.id === "new") docDel("draft-new").catch(() => {}); ACC.docForm = null; showToast("Bewaard."); accDocsRender(); } catch(e){ showToast("Bewaren mislukt: opslagruimte vol of geblokkeerd."); } })(); return;
    }
    if (a === "docview"){ docGet(id).then(d => { if (d && !d.blob){ showToast("Bij deze factuur zit geen bestand (ingevoerd uit een lijst)."); return; } if (d){ const u = URL.createObjectURL(d.blob); window.open(u, "_blank", "noopener"); setTimeout(() => URL.revokeObjectURL(u), 60000); } }); return; }
    if (a === "docsend"){ accDocSend(id); return; }
    if (a === "docsent"){ docGet(id).then(async d => { if (!d) return; d.sent = d.sent ? 0 : 1; d.sentAt = d.sent ? accToday() : ""; await docPut(d); accDocsRender(); }); return; }
    if (a === "docedit"){ docGet(id).then(d => { if (!d) return; ACC.docForm = { lines:[], id:d.id, fileName:d.name, dir:d.dir, date:d.date, party:d.party, nr:d.nr, excl:d.excl, vat:d.vat, cat:d.cat, note:d.note }; accDocsRender(); }); return; }
    if (a === "docdel"){ docGet(id).then(d => { if (d && window.confirm("Dit stuk definitief verwijderen?\n" + d.party + " " + d.date)) docDel(id).then(() => { accIndexDoc({ id }, true); accDocsRender(); }); }); return; }
    if (a === "doczip"){ const xb = accLoad(); xb.lastBackup = accToday(); accSave(); accDocZip(ACC.docYear || Number(accToday().slice(0, 4))); return; }
    if (a === "hcost"){ const el = $(`[data-hc="${CSS.escape(b.dataset.k)}"]`), val = ((el || {}).value || "").trim(), x = accLoad(); if (val === "") delete x.health.cost[b.dataset.k]; else { const n = accNum(val); if (!(n >= 0)){ showToast("Vul een bedrag in."); return; } x.health.cost[b.dataset.k] = n; } accSave(); return accRender(); }
    if (a === "hgoal"){ const x = accLoad(), t = accNum(($("#accH_t") || {}).value), f = accNum(($("#accH_f") || {}).value); if (t > 0 && t <= 1000) x.health.target = t; if (f >= 0 && f <= 1e6) x.health.fixed = f; accSave(); return accRender(); }
  });


  /* ===== v210: autosave of half-finished forms (so an interruption never loses what was typed) ===== */
  const DR_KEY = "bc_drafts_v1";
  const drLoad = () => { try { return JSON.parse(localStorage.getItem(DR_KEY) || "{}") || {}; } catch(e){ return {}; } };
  const drSave = d => { try { localStorage.setItem(DR_KEY, JSON.stringify(d)); } catch(e){ /* storage full: ignore */ } };
  const drClear = key => { if (!key) return; const d = drLoad(); if (d[key]){ delete d[key]; drSave(d); } };
  const drStore = ev => {
    const el = ev.target, f = el && el.closest && el.closest("[data-draft]"); if (!f || !el.id) return; let ok = false; try { ok = actSalon(); } catch(e){ ok = false; } if (!ok) return;
    const d = drLoad(), k = f.dataset.draft, e = d[k] || (d[k] = { v:{}, t:"", label:f.dataset.label || k }); e.v[el.id] = String(el.value).slice(0, 2000); e.t = new Date().toISOString(); drSave(d);
  };
  document.addEventListener("input", drStore, true); document.addEventListener("change", drStore, true);
  function drRestoreAll(){
    const d = drLoad(); $$("[data-draft]:not([data-dr])").forEach(f => { f.dataset.dr = "1"; const e = d[f.dataset.draft]; if (!e) return; Object.keys(e.v).forEach(id => { const el = f.querySelector("#" + CSS.escape(id)); if (el && el.value !== e.v[id]) el.value = e.v[id]; }); });
  }
  try { new MutationObserver(drRestoreAll).observe(document.body, { childList:true, subtree:true }); } catch(e){ /* very old browser: no restore */ }
  function accDrafts(){
    const d = drLoad(), lim = Date.now() - 14 * 864e5; let ch = false; const out = [];
    Object.keys(d).forEach(k => { if (!d[k] || !d[k].t || new Date(d[k].t).getTime() < lim){ delete d[k]; ch = true; return; } if (Object.keys(d[k].v).some(i => String(d[k].v[i]).trim() !== "" && !/^(qty|vat|accM_q)$/.test(i))) out.push(Object.assign({ key:k }, d[k])); });
    if (ch) drSave(d); return out;
  }
  async function accResume(key){
    const m = String(key).match(/^([a-z-]+):(.*)$/); if (!m) return; const k = m[1], id = m[2];
    if (k === "shop-edit"){ shop.edit = id; goTo("shop"); return; }
    BH.view = "acc"; BH.edit = false;
    if (k === "acc-edit"){ ACC.tab = "stock"; ACC.edit = id; ACC.mv = ""; }
    else if (k === "acc-mv"){ ACC.tab = "stock"; ACC.mv = id; ACC.edit = ""; }
    else if (k === "kassa"){ ACC.tab = "kassa"; }
    else if (k === "doc"){ ACC.tab = "docs"; try { if (id === "new"){ const r = await docGet("draft-new"); if (!r){ drClear(key); showToast("De foto of het bestand van dit concept staat niet meer klaar."); } else ACC.docForm = { id:"new", file:new File([r.blob], r.name, { type:r.type }), fileName:r.name + " (" + Math.round(r.size / 1024) + " KB)", dir:"in", date:accToday(), party:"", nr:"", excl:"", vat:21, cat:"", note:"" }; } else { const r = await docGet(id); if (r) ACC.docForm = { id:r.id, fileName:r.name, dir:r.dir, date:r.date, party:r.party, nr:r.nr, excl:r.excl, vat:r.vat, cat:r.cat, note:r.note }; } } catch(e){ /* ignore */ } }
    goTo("pricelist");
  }


  /* ===== v211: soorten gescheiden, startscherm, A/B/D/E, verkoop- en aankoopfacturen, Dexxter-adres ===== */
  const ACC_CHECKS = [["verkoop", "Voorraad verkoop geteld en ingegeven"], ["cabine", "Voorraad cabine geteld en bijgewerkt"], ["vervallen", "Vervallen producten afgeboekt"], ["dexxter", "Begin- en eindvoorraad in Dexxter ingevuld"], ["aankoop", "Aankoopfacturen compleet en naar Dexxter"], ["verkoopfact", "Verkoopfacturen uit Dexxter hier opgeladen"], ["kassa", "Kassa en dagontvangsten vergeleken met Dexxter"], ["backup", "Back-up gemaakt (json en zip)"]];
  function accSoortCards(x, y, past){
    const val = n => String(Math.round(n * 100) / 100).replace(".", ","), tot = accSummary(x.items.filter(i => x.incl[i.cat]), y), kinds = Object.keys(ACC_CATS).filter(k => k === "verkoop" || k === "cabine" || x.items.some(i => i.cat === k));
    const card = k => { const s = accSummary(x.items.filter(i => i.cat === k), y); return `<div class="shop-info"><p><b>${esc(ACC_CATS[k])}</b> · voorraad voor ${y} <button type="button" class="chip chip--sm${x.incl[k] ? " is-on" : ""}" data-acc="incl" data-v="${k}">${x.incl[k] ? "✔ telt mee voor Dexxter" : "telt niet mee voor Dexxter"}</button></p>${x.incl[k] ? "" : `<p class="ingr-muted">Gebruiksgoederen of materiaal voor in de salon: niet om door te verkopen en niet meegeteld in de totalen voor Dexxter.</p>`}
      <p>Beginvoorraad (01-01): <b>${esc(accEur(s.b))}</b> <button type="button" class="chip chip--sm" data-acc="copy" data-v="${val(s.b)}">Kopieer</button></p>
      <p>Eindvoorraad (31-12): <b>${esc(accEur(s.e))}</b>${past ? "" : " (prognose, het jaar loopt nog)"} <button type="button" class="chip chip--sm" data-acc="copy" data-v="${val(s.e)}">Kopieer</button></p>
      <p class="ingr-muted">Aankopen ${esc(accEur(s.buy))} · verkocht (kostprijs) ${esc(accEur(s.soldCost))} · omzet ${esc(accEur(s.soldRev))} · vervallen ${esc(accEur(s.expCost))}${Math.abs(s.check) > 0.005 ? " · ⚠️ controle " + esc(accEur(s.check)) : ""}</p></div>`; };
    return kinds.map(card).join("") + `<p class="ingr-muted"><b>Voor Dexxter</b> (enkel meegeteld: ${esc(kinds.filter(k => x.incl[k]).map(k => ACC_CATS[k]).join(", ") || "niets")}): begin ${esc(accEur(tot.b))} · eind ${esc(accEur(tot.e))}. Wat niet meetelt is gebruiksmateriaal voor in de salon; zet het hierboven aan of uit per soort.<br>Waardering: <button type="button" class="chip chip--sm${x.vatIncl ? "" : " is-on"}" data-acc="vat" data-v="0">aankoopprijs excl. btw</button> <button type="button" class="chip chip--sm${x.vatIncl ? " is-on" : ""}" data-acc="vat" data-v="1">incl. btw</button><br>${x.settings.status === "vrijgesteld" ? "Je bent btw-vrijgesteld (kleine onderneming): de btw op aankopen kun je niet terugvorderen, dus rekenen met de prijs <b>inclusief btw</b> ligt dan voor de hand. Laat het bevestigen." : "Controleer met Dexxter of je boekhouder of je met of zonder btw waardeert."}</p>`;
  }
  function accExpiredHtml(x){
    const t0 = accToday(), list = x.items.filter(i => i.exp && i.exp <= t0 && accLeft(i, "9999-12-31") > 0); if (!list.length) return "";
    return `<div class="shop-info"><p><b>⚠️ Vervallen producten die nog op voorraad staan (${list.length})</b></p><ul>${list.map(i => `<li>${esc(i.name)} · THT ${esc(accFmtD(i.exp))} · nog ${esc(String(accLeft(i, "9999-12-31")).replace(".", ","))} <button type="button" class="chip chip--sm" data-acc="expire" data-id="${esc(i.id)}">Afboeken als vervallen</button></li>`).join("")}</ul><p class="ingr-muted">Zo daalt je eindvoorraad en komt het verlies in de meter Voorraadverlies.</p></div>`;
  }
  function accChecklistHtml(y){
    const x = accLoad(), chk = ACC_CHECKS.filter(([k]) => x.showSkip || !x.skip["chk|" + k]), done = ACC_CHECKS.filter(([k]) => x.checks[y + "|" + k] && !x.skip["chk|" + k]).length, tot = ACC_CHECKS.filter(([k]) => !x.skip["chk|" + k]).length;
    return `<div class="shop-info"><p><b>📋 Afsluiten ${y}</b> (${done} van ${tot})</p><ul class="acc-checks">${chk.map(([k, t]) => `<li><button type="button" class="chip chip--sm${x.checks[y + "|" + k] ? " is-on" : ""}" data-acc="check" data-v="${y}|${k}">${x.checks[y + "|" + k] ? "✓" : "○"}</button> ${esc(t)} <button type="button" class="chip chip--sm" data-acc="skip" data-k="chk|${k}">${x.skip["chk|" + k] ? "↺ Weer tonen" : "⏭️ Niet van toepassing"}</button></li>`).join("")}</ul><p class="ingr-muted">Dexxter herinnert je rond 20/12 aan je voorraad. Tel dan je producten, boek af wat vervallen is en maak een back-up.</p></div>`;
  }
  function accOfferPurchase(id){
    let ok = false; try { ok = actSalon(); } catch(e){ ok = false; } if (!ok) return; const x = accLoad(); if (!x.settings.askBuy) return;
    let p = SALON_PRODUCTS[id]; if (!p){ try { const f = ingrCatalog().find(([k]) => k === id); p = f && f[1]; } catch(e){ p = null; } } if (!p) return;
    if (!window.confirm("Aankoop toevoegen in de boekhouding?\n" + ingrName(p))) return;
    const r = invData().p[id], sell = !!(r && (r.sell || r.sold || r.price)), d = drLoad();
    d["acc-edit:new"] = { v:{ accE_name:ingrName(p), accE_cat:sell ? "verkoop" : "cabine", accE_date:accToday(), accE_qty:"1", accE_unit:"stuks" }, t:new Date().toISOString(), label:"Aankoop: " + ingrName(p) }; drSave(d);
    BH.view = "acc"; BH.edit = false; ACC.tab = "stock"; ACC.edit = "new"; ACC.mv = ""; goTo("pricelist");
  }
  function accIndexDoc(m, del){ const x = accLoad(); x.docIdx = x.docIdx.filter(q => q.id !== m.id); if (!del) x.docIdx.push({ id:m.id, dir:m.dir, d:m.date, party:m.party, nr:m.nr, excl:m.excl, vat:m.vat, mention:m.mention ? 1 : 0 }); if (!del) x.hasDocs = 1; accSave(); }
  /* the Dexxter address is personal: it is never in this code. An encrypted file (boekhouding-start.enc) can hand it to this phone. */
  async function accCfgSeed(askKey){
    let blob; try { const r = await fetch("boekhouding-start.enc?t=" + Date.now(), { cache:"no-store" }); if (!r.ok) return false; blob = JSON.parse(await r.text()); } catch(e){ return false; }
    let secret = new URLSearchParams(location.search).get("voorproef") || ""; try { secret = secret || sessionStorage.getItem("bc_pop_pk") || ""; } catch(e){ /* ignore */ }
    if (!secret && askKey) secret = window.prompt(t("pop_seed_prompt", state.lang)) || ""; if (!secret) return false;
    try { const j = await popDecrypt(blob, secret); try { sessionStorage.setItem("bc_pop_pk", String(secret).trim()); } catch(e){ /* ignore */ } if (j && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(j.dexxter || ""))){ localStorage.setItem(ACC_ADDR, String(j.dexxter)); return true; } } catch(e){ if (askKey) showToast(t("pop_seed_bad", state.lang)); }
    return false;
  }
  document.addEventListener("click", ev => {
    const b = ev.target.closest && ev.target.closest("[data-acc]"); if (!b || !actSalon()) return; const a = b.dataset.acc, id = b.dataset.id, v = b.dataset.v, x = accLoad();
    if (a === "expire"){ const i = x.items.find(q => q.id === id); if (!i) return; const left = accLeft(i, "9999-12-31"); if (left > 0){ i.mv.push({ d:i.exp || accToday(), q:left, r:"vervallen", p:null }); accSave(); } return accRender(); }
    if (a === "check"){ if (x.checks[v]) delete x.checks[v]; else x.checks[v] = 1; accSave(); accBanner(); return accRender(); }
    if (a === "soort"){ ACC.soort = v; return accRender(); }
    if (a === "askbuy"){ x.settings.askBuy = x.settings.askBuy ? 0 : 1; accSave(); return accRender(); }
    if (a === "getaddr"){ accCfgSeed(true).then(ok => { showToast(ok ? "Adres opgehaald en bewaard op dit toestel." : "Geen adres gevonden."); accDocsRender(); }); return; }
  });


  /* ===== v211b: kassa and double check with Dexxter, advice with sources, material cost per treatment ===== */
  const ACC_LINKS = [
    ["Intervat inloggen (btw-loket FOD Financiën: aangiftes, klantenlisting, omzetmelding)", "https://intervat.minfin.fgov.be"],
    ["Intervat: uitleg en hulp (FOD Financiën)", "https://finance.belgium.be/en/E-services/Intervat"],
    ["Klantenlisting indienen via Intervat (FOD Financiën)", "https://finance.belgium.be/en/E-services/Intervat/how-to-use-intervat/submit-customer-list"],
    ["Nihil klantenlisting als btw-vrijgestelde kleine onderneming (Accountable)", "https://www.accountable.eu/nl-be/help-center/hoe-dien-je-een-nihil-klantenlisting-in-via-intervat-als-btw-vrijgestelde-kleine-onderneming-vrijstellingsregeling/"],
    ["FOD Financiën (btw, Intervat, MyMinfin)", "https://financien.belgium.be"],
    ["Bijzondere btw-aangifte: uitleg van Dexxter", "https://intercom.help/dexxter-7ffe8eed3ba9/nl/articles/11501752-bijzondere-aangifte"],
    ["Bijzondere btw-aangifte indienen: filmpje van Dexxter", "https://player.vimeo.com/video/715711339"],
    ["Factuur aanmaken in het Craft-platform van Creative Shelter (filmpje)", "https://www.loom.com/share/38ebba6ff97a45b1a1f511e50e0d6c04"],
    ["Bijzondere btw-aangifte (formulier 629): uitleg Accountable", "https://www.accountable.eu/nl-be/help-center/hoe-dien-ik-een-bijzondere-btw-aangifte-of-een-aangifte-629-in/"],
    ["Aankopen in het buitenland en btw (SBB, voor kleine ondernemingen en vzw’s)", "https://www.sbb.be/nl/node/1601"],
    ["Betalingstermijn bijzondere btw-aangifte (SBB)", "https://www.sbb.be/nl/node/1619"],
    ["Btw-vrijstelling voor kleine ondernemingen (Securex)", "https://www.securex.be/nl/starten-als-zelfstandige/belasting-en-btw/btw-vrijstelling"],
    ["Wanneer word je btw-plichtig? Drempel van € 25.000 (Accountable)", "https://www.accountable.eu/nl-be/help-center/wanneer-wordt-een-zelfstandige-btw-plichtig-in-belgie-jouw-complete-gids-over-de-drempel-van-e25-000/"],
    ["Kosten vóór de start (Accountable)", "https://www.accountable.eu/nl-be/blog/kosten-voor-start/"],
    ["Wanneer is een kost aftrekbaar? (Unizo)", "https://www.unizo.be/ondernemersgids/financieel/fiscaliteit/beroepskosten-0"],
    ["Btw voor ondernemers (VLAIO)", "https://www.vlaio.be/en/node/474"]
  ];
  const accQuarterDeadline = d => { const y = Number(d.slice(0, 4)), m = Number(d.slice(5, 7)), qe = Math.ceil(m / 3) * 3, ny = qe === 12 ? y + 1 : y, nm = qe === 12 ? 1 : qe + 1; return ny + "-" + accPad(nm) + "-20"; };
  function accAddRemind(m){
    const x = accLoad(), key = "b629|" + m.id; if (x.dates.some(q => q.t.includes("[" + m.id + "]"))) return false;
    x.dates.push({ d:accQuarterDeadline(m.date), t:("Bijzondere btw-aangifte nakijken: factuur " + (m.party || "") + " met 0% btw [" + m.id + "]").slice(0, 120) }); accSave(); return true;
  }
  const accMonthTot = (x, y) => { const mo = {}; for (let k = 1; k <= 12; k++) mo[y + "-" + accPad(k)] = { cash:0, card:0, inv:0 };
    x.cash.forEach(c => { const k = c.d.slice(0, 7); if (mo[k]){ mo[k].cash += c.cash; mo[k].card += c.card; } });
    x.docIdx.forEach(q => { if (q.dir === "out"){ const k = q.d.slice(0, 7); if (mo[k]) mo[k].inv += q.excl; } }); return mo; };
  const accRevenue = (x, y) => Object.values(accMonthTot(x, y)).reduce((s, m) => s + m.cash + m.card + m.inv, 0);
  function accKassaHtml(){
    const x = accLoad(), t0 = accToday(), cy = Number(t0.slice(0, 4)), y = ACC.kYear || (ACC.kYear = cy), mo = accMonthTot(x, y), rev = accRevenue(x, y);
    const yrs = [...new Set(x.cash.map(c => Number(c.d.slice(0, 4))).concat([cy - 1, cy]))].sort();
    const chip = (v, lb, on, a) => `<button type="button" class="chip chip--sm${on ? " is-on" : ""}" data-acc="${a}" data-v="${esc(v)}">${lb}</button>`;
    const rows = Object.keys(mo).map(k => { const m = mo[k], tot = m.cash + m.card + m.inv, dx = x.dx[k], diff = dx === undefined ? null : Math.round((tot - dx) * 100) / 100, any = tot > 0 || dx !== undefined;
      if (!any) return ""; return `<div class="pop-row"><div class="pop-row__top"><span class="pop-row__name">${esc(k.slice(5, 7) + "/" + k.slice(0, 4))}</span><b class="pop-row__n">${esc(accEur(tot))}</b></div><div class="ingr-muted">contant ${esc(accEur(m.cash))} · elektronisch ${esc(accEur(m.card))} · facturen ${esc(accEur(m.inv))}</div><div class="shop-actions"><label class="ingr-muted">Dexxter € <input data-kdx="${k}" inputmode="decimal" size="8" value="${dx === undefined ? "" : esc(String(dx).replace(".", ","))}"></label><span>${diff === null ? "–" : (Math.abs(diff) < 1 ? "✅ gelijk" : "⚠️ verschil " + esc(accEur(diff)))}</span></div></div>`; }).join("");
    const pct = x.settings.status === "vrijgesteld" ? Math.round(rev / 25000 * 100) : null;
    return `<p class="ingr-muted">Geef je <b>contante betalingen en dagontvangsten</b> hier in. De app telt alles automatisch op per maand, voegt je <b>verkoopfacturen</b> (uit Dexxter) toe en zet de totalen naast wat <b>Dexxter</b> toont. Zo heb je een dubbele controle. Heb je voor dezelfde klant een verkoopfactuur én een kassabedrag, tel het dan maar één keer.</p>
      <div class="pop-chips">${yrs.map(k => chip(String(k), String(k), k === y, "kyear")).join("")}</div>
      <div class="shop-edit" data-draft="kassa:new" data-label="Dagontvangst"><label>Datum<input id="accK_d" type="date" value="${t0}"></label><label>Contant ontvangen (€)<input id="accK_cash" inputmode="decimal"></label><label>Elektronisch (Bancontact, Payconiq, overschrijving) (€)<input id="accK_card" inputmode="decimal"></label><label>Opmerking<input id="accK_note" maxlength="160"></label><div class="shop-actions"><button type="button" class="btn btn--primary btn--sm" data-acc="kadd">Dagontvangst toevoegen</button></div></div>
      <p class="ingr-muted">Omzet ${y} (kassa + verkoopfacturen, zonder btw): <b>${esc(accEur(rev))}</b>${pct === null ? "" : " · " + pct + "% van de drempel van € 25.000 voor de btw-vrijstelling"}</p>
      ${rows ? `<h4 class="pop-h">Per maand</h4>${rows}<div class="shop-actions"><button type="button" class="chip chip--sm" data-acc="kdxsave">Bewaar de Dexxter-cijfers</button></div><p class="ingr-muted">Vul bij “Dexxter” het omzettotaal van die maand uit Dexxter in. ✅ betekent dat het verschil kleiner is dan € 1.</p>` : `<p class="ingr-muted">Nog niets ingegeven voor ${y}.</p>`}
      <h4 class="pop-h">Laatste dagontvangsten</h4>${x.cash.filter(c => c.d.slice(0, 4) === String(y)).sort((a, b) => b.d.localeCompare(a.d)).slice(0, 12).map(c => `<div class="pop-row"><div class="pop-row__top"><span class="pop-row__name">${esc(accFmtD(c.d))}${c.note ? " · " + esc(c.note) : ""}</span><b class="pop-row__n">${esc(accEur(c.cash + c.card))}</b></div><div class="ingr-muted">contant ${esc(accEur(c.cash))} · elektronisch ${esc(accEur(c.card))} <button type="button" class="chip chip--sm" data-acc="kdel" data-id="${esc(c.id)}">Verwijderen</button></div></div>`).join("") || `<p class="ingr-muted">Geen.</p>`}`;
  }
  function accAdviceHtml(){
    const x = accLoad(), t0 = accToday(), cy = Number(t0.slice(0, 4)), st = x.settings, startD = new Date(st.start + "T12:00:00"), t3d = new Date(startD); t3d.setMonth(t3d.getMonth() - 3);
    const t3 = accIso(t3d), y0 = st.start.slice(0, 4) + "-01-01", lo = t3 < y0 ? t3 : y0;
    const buys = x.items.filter(i => i.date).map(i => ({ n:i.name, d:i.date, unit:accUnit(i), kind:"lijn" })).concat(x.docIdx.filter(q => q.dir === "in").map(q => ({ n:(q.party || "factuur") + (q.nr ? " " + q.nr : ""), d:q.d, unit:null, kind:"factuur" })));
    const mid = buys.filter(b => b.d < st.start && b.d >= lo), old = buys.filter(b => b.d < lo), zero = x.docIdx.filter(q => q.dir === "in" && q.vat === 0), noMention = x.docIdx.filter(q => q.dir === "out" && !q.mention), rev = accRevenue(x, cy);
    const li = a => a.slice(0, 8).map(b => `<li>${esc(b.n)} · ${esc(accFmtD(b.d))}${b.unit ? " · kostprijs per stuk " + esc(accEur(b.unit)) + " · bij 50% marge verkopen aan " + esc(accEur(b.unit / 0.5)) : ""}</li>`).join("");
    const lk = ACC_LINKS.map(([t, u]) => `<li><a href="${esc(u)}" target="_blank" rel="noopener noreferrer">${esc(t)}</a></li>`).join("");
    const c = ACC.calc || {};
    return `<p class="ingr-muted">Dit is geen boekhoudkundig advies van een erkende boekhouder: het zijn richtlijnen uit openbare bronnen, met de bron erbij. Laat belangrijke beslissingen bevestigen door Dexxter of je boekhouder.</p>
      <div class="shop-info"><p><b>Jouw situatie</b></p><label>Officiële startdatum als zelfstandige in bijberoep<input id="accS_start" type="date" value="${esc(st.start)}"></label>
        <label>Btw-statuut<select id="accS_status"><option value="vrijgesteld"${st.status === "vrijgesteld" ? " selected" : ""}>Vrijgesteld (kleine onderneming)</option><option value="plichtig"${st.status === "plichtig" ? " selected" : ""}>Btw-plichtig</option><option value="onbekend"${st.status === "onbekend" ? " selected" : ""}>Weet ik nog niet</option></select></label>
        <div class="shop-actions"><button type="button" class="chip chip--sm" data-acc="setsave">Bewaren</button></div>
        ${st.status === "vrijgesteld" ? `<p class="ingr-muted">Als kleine onderneming reken je geen btw aan (tot een omzet van € 25.000 per jaar) en trek je geen btw af op aankopen; op je verkoopfacturen hoort de vermelding van de vrijstellingsregeling te staan. Volgens de bronnen dien je ook een jaarlijkse klantenlisting in. Bronnen: Securex en Accountable (links onderaan).</p>` : ""}</div>
      ${st.status === "vrijgesteld" ? `<div class="shop-info"><p><b>Omzetdrempel € 25.000</b></p><p>Omzet ${cy}: <b>${esc(accEur(rev))}</b> (${Math.round(rev / 250) / 1}%)</p><p class="ingr-muted">${rev >= 25000 ? "🔴 Je zit aan of boven de drempel. Vraag aan je boekhouder vanaf wanneer je btw moet aanrekenen en je btw-nummer moet aanpassen." : rev >= 20000 ? "🟠 Je komt dicht bij de drempel. Bespreek het nu met je boekhouder." : "🟢 Je zit onder de drempel."} Hoe de drempel in je startjaar werkt, laat je best bevestigen.</p></div>` : ""}
      <div class="shop-info"><p><b>Aankopen van vóór je start (${esc(accFmtD(st.start))})</b></p>${(mid.length + old.length) ? `${mid.length ? `<p><b>🟡 Tussen ${esc(accFmtD(lo))} en je start (${mid.length})</b></p><ul>${li(mid)}</ul><p class="ingr-muted">Bronnen verschillen: Accountable zegt dat je kosten tot 3 maanden vóór de start kunt meenemen, Unizo spreekt van kosten in het jaar van de start. Vanaf ${esc(accFmtD(y0))} lijkt het volgens beide in orde, daarvoor enkel volgens de eerste bron.</p>` : ""}${old.length ? `<p><b>🔴 Ouder dan ${esc(accFmtD(lo))} (${old.length})</b></p><ul>${li(old)}</ul><p class="ingr-muted">Dit is waarschijnlijk te oud om gewoon in te geven. Bespreek met je boekhouder of de waarde van de nog aanwezige voorraad bij de start als beginvoorraad kan worden aangegeven. Zo niet, dan is dit een privé-aankoop. De kostprijs per stuk en een voorstel voor de verkoopprijs staan erbij.</p>` : ""}` : `<p class="ingr-muted">Geen aankopen van vóór je start gevonden.</p>`}</div>
      <div class="shop-info"><p><b>Facturen met 0% btw (${zero.length})</b></p>${zero.length ? `<ul>${zero.slice(0, 8).map(q => `<li>${esc(q.party)} ${esc(q.nr)} · ${esc(accFmtD(q.d))} <button type="button" class="chip chip--sm" data-acc="remind" data-id="${esc(q.id)}">Herinnering zetten</button></li>`).join("")}</ul>` : `<p class="ingr-muted">Geen.</p>`}
        <p class="ingr-muted">Een aankoop zonder btw bij een buitenlandse EU-leverancier kan een <b>bijzondere btw-aangifte (formulier 629)</b> vragen, ook als je vrijgesteld bent. Ze wordt per kwartaal ingediend via Intervat. Bronnen verschillen over de datum: SBB en de Vlaamse overheid noemen de 20ste van de maand na het kwartaal, Accountable de 25ste (met tolerantie). De app plant daarom de <b>20ste</b>. Een Belgische leverancier die zelf vrijgesteld is, factureert ook zonder btw: dan hoeft er niets, maar controleer het.</p></div>
      ${st.status === "vrijgesteld" && noMention.length ? `<div class="shop-info"><p><b>⚠️ Verkoopfacturen zonder vrijstellingsvermelding (${noMention.length})</b></p><p class="ingr-muted">Controleer in Dexxter of de vermelding op de factuur staat en vink ze aan bij het stuk.</p></div>` : ""}
      <div class="shop-info"><p><b>Prijsrekenaar</b></p><label>Product: kostprijs per stuk (€)<input id="accC_cost" inputmode="decimal" value="${esc(c.cost || "")}"></label><label>Gewenste marge (% van de verkoopprijs)<input id="accC_mg" inputmode="decimal" value="${esc(c.mg || "50")}"></label>
        <label>Dienst: materiaalkost (€)<input id="accC_mat" inputmode="decimal" value="${esc(c.mat || "")}"></label><label>Duur (minuten)<input id="accC_min" inputmode="decimal" value="${esc(c.min || "")}"></label><label>Uurtarief (€)<input id="accC_rate" inputmode="decimal" value="${esc(c.rate || String(x.health.target).replace(".", ","))}"></label>
        <div class="shop-actions"><button type="button" class="btn btn--primary btn--sm" data-acc="calc">Bereken</button></div>${c.out ? `<p><b>${esc(c.out)}</b></p>` : ""}<p class="ingr-muted">${st.status === "plichtig" ? "Je bent btw-plichtig: tel er 21% btw bij als dit een prijs voor klanten is." : "Als vrijgestelde onderneming reken je geen btw aan: de prijs hierboven is de prijs voor de klant."}</p></div>
      <div class="shop-info"><p><b>Nuttige websites</b></p><ul>${lk}</ul></div>
      <p class="ingr-muted"><b>Bewaren</b>: bewaar al je facturen en bonnen (aankoop en verkoop) zorgvuldig; volgens mijn algemene kennis is de termijn meestal 7 jaar voor de boekhouding en tot 10 jaar voor btw-stukken. Maak regelmatig een back-up en beveilig je e-mail en cloudopslag.</p>`;
  }
  const accVatApplies = () => { try { const s = accLoad(); return s.settings.status !== "plichtig" || !!s.vatIncl; } catch(e){ return true; } };
  function invCostPerUse(r, per){ return (r.buy * (1 + (accVatApplies() ? (r.vat != null ? r.vat : 21) / 100 : 0))) / Math.max(1, per || r.per || 1); }
  function accTreatCosts(){
    const x = accLoad(), out = [], inv = invData();
    const ids = []; ingrTreatments().filter(id => !ingrIsAdventUse(id)).forEach(id => { if (id === "signaturefacial") SIG_LINES.forEach(l => ids.push("signaturefacial:" + l.id)); else ids.push(id); });
    ids.forEach(id => { const ps = ingrProductsFor(id); if (!ps.length) return; let sum = 0, found = 0;
      ps.forEach(([pid, p]) => { const r0 = inv.p[pid]; if (r0 && r0.buy > 0){ const per0 = r0.per || invGuess(p, pid).per; if (per0 > 0){ sum += invCostPerUse(r0, per0); found++; return; } }   // v221: price, VAT and uses per pack entered on the product itself
        const nm = sigNorm(ingrName(p)); const hit = x.items.filter(i => i.date && i.qty > 0 && i.cost > 0 && nm.length >= 6 && (nm.includes(sigNorm(i.name)) || sigNorm(i.name).includes(nm)) && sigNorm(i.name).length >= 6).sort((a, b) => b.date.localeCompare(a.date))[0]; if (!hit) return;
        const r = inv.p[pid], per = (r && r.per) || invGuess(p, pid).per; if (!(per > 0)) return; sum += accUnit(hit) / per; found++; });
      out.push({ id, name:ingrTreatName(id), cost:found ? sum : null, found, total:ps.length }); });
    return out;
  }
  document.addEventListener("click", ev => {
    const b = ev.target.closest && ev.target.closest("[data-acc]"); if (!b || !actSalon()) return; const a = b.dataset.acc, id = b.dataset.id, v = b.dataset.v, x = accLoad();
    const g2 = k => (($("#" + k) || {}).value || "").trim();
    if (a === "sess"){
      const names = [], sel3 = [1, 2, 3].map(n => g2("accQ_t" + n)); let rev0 = 0, listMin = 0;
      try { PRICE_LIST.forEach(s => s.items.forEach(i => { if (sel3.includes(s.id + "|" + i.n.nl)){ rev0 += hNum(i.price); listMin += hMin(i.time); names.push(i.n.nl); } })); } catch(e){ /* ignore */ }
      if (!names.length){ showToast("Kies minstens één behandeling."); return; }
      const rt = g2("accQ_rate") === "" ? x.costs.rate : accNum(g2("accQ_rate")), bf0 = g2("accQ_buf") === "" ? x.costs.buf : accNum(g2("accQ_buf")), disc = g2("accQ_disc") === "" ? 0 : accNum(g2("accQ_disc"));
      if (!(rt > 0 && rt <= 100) || !(bf0 >= 0 && bf0 <= 240) || !(disc >= 0)){ showToast("Controleer het doel per minuut, de opruimtijd en de korting."); return; }
      x.costs.rate = rt; x.costs.buf = bf0; ACC.sessF = { t1:sel3[0], t2:sel3[1], t3:sel3[2], start:g2("accQ_start"), end:g2("accQ_end"), buf:bf0, disc:g2("accQ_disc") };
      const tm = s => { const m = /^(\d{1,2}):(\d{2})$/.exec(s); return m ? (+m[1]) * 60 + (+m[2]) : null; }, st = tm(g2("accQ_start")), en = tm(g2("accQ_end")), real = (st !== null && en !== null && en > st) ? en - st : null;
      const total = (real !== null ? real : listMin) + bf0, net = rev0 - disc, perMin = net / total, needed = rt * total, gap = needed - net, O2 = accOverhead(x), H2 = accHealth();
      const mins12 = H2.det.hrs * 60, fixedShare = mins12 > 0 ? O2.F.cabineD / mins12 * total : null, small = x.costs.small.reduce((s, q) => s + q.cost, 0);
      let prod = 0, known = 0; names.forEach(nm => { const hi = H2.items.find(i => i.k === nm); if (hi && hi.cost !== undefined){ prod += hi.cost; known++; } });
      const cost = (fixedShare || 0) + small + prod, e2 = n => accEur(n), hm = n => Math.floor(n / 60) + " u " + String(Math.round(n % 60)).padStart(2, "0");
      ACC.sessRes = `<div class="gauge-detail"><p><b>${esc(names.join(" + "))}</b></p>
        <p class="ingr-muted">Prijslijst samen ${e2(rev0)}${disc ? ", min " + e2(disc) + " korting of gratis extra = " + e2(net) : ""}. Tijd: ${real !== null ? "echt " + real + " min (" + esc(g2("accQ_start")) + " tot " + esc(g2("accQ_end")) + ")" : "uit de prijslijst " + listMin + " min"} + ${v2(bf0)} min opruimen = <b>${total} min</b> (${hm(total)}).</p>
        <p><b>Je rekende ${e2(perMin)} per minuut.</b> Doel ${e2(rt)} per minuut = ${e2(needed)} voor deze tijd. ${gap > 0.5 ? "Tekort: <b>" + e2(gap) + "</b>." : "Doel gehaald."}${listMin !== total - bf0 && real !== null && real > listMin ? " De echte tijd was " + (real - listMin) + " min langer dan de prijslijst (" + listMin + " min): plan zo'n combinatie met meer tijd of reken er een toeslag voor." : ""}</p>
        <p class="ingr-muted">Kosten in deze sessie (schatting): ${fixedShare !== null ? "vaste kosten cabine " + e2(fixedShare) + " · " : "vaste kosten nog niet berekend (vul bedragen in en tel behandelingen in Populariteit) · "}kleine materialen ${e2(small)} · producten ${known ? e2(prod) + (known < names.length ? " (bekend voor " + known + " van " + names.length + ")" : "") : "nog niet bekend (maak een recept en gebruik het als materiaalkost)"}. Dat is samen ${e2(cost)}; wat overblijft voor jou: <b>${e2(net - cost)}</b>.</p></div>`;
      accSave(); return accRender(); }
    if (a === "skip"){ const k = b.dataset.k; if (k){ if (x.skip[k]) delete x.skip[k]; else x.skip[k] = 1; accSave(); } return accRender(); }
    if (a === "showskip"){ x.showSkip = x.showSkip ? 0 : 1; accSave(); return accRender(); }
    if (a === "todoadd"){ const tt = (($("#accT_t") || {}).value || "").trim(), dd = (($("#accT_d") || {}).value || "").trim(); if (!tt){ showToast("Typ eerst de actie."); return; } x.todos.push({ id:"t" + Date.now().toString(36), t:tt.slice(0, 400), d:accIsDate(dd) ? dd : "", done:0, note:"" }); accSave(); return accRender(); }
    if (a === "tododone"){ const q = x.todos.find(z => z.id === id); if (q){ q.done = q.done ? 0 : 1; if (q.d){ if (q.done) x.done["todo|" + q.id] = 1; else delete x.done["todo|" + q.id]; } accSave(); } return accRender(); }
    if (a === "tododel"){ const q = x.todos.find(z => z.id === id); if (q && window.confirm("Deze actie verwijderen?\n" + q.t.slice(0, 90))){ x.todos = x.todos.filter(z => z.id !== id); accSave(); accRender(); } return; }
    if (a === "gauge"){ ACC.gOpen = String(ACC.gOpen) === String(v) ? "" : v; return accRender(); }
    if (a === "hgoal2"){ const t = accNum(($("#accG_t") || {}).value); if (t > 0 && t <= 1000){ accLoad().health.target = t; accSave(); } return accRender(); }
    if (a === "hov"){ const x2 = accLoad(); ["rev", "buy", "exp", "fixed"].forEach(k => { const el = $("#accO_" + k); if (!el) return; const val = el.value.trim(); if (val === "") delete x2.health.ov[k]; else { const n = accNum(val); if (n >= 0 && n <= 1e7) x2.health.ov[k] = n; } }); accSave(); showToast("Aangepast."); return accRender(); }
    if (a === "hovreset"){ accLoad().health.ov = {}; accSave(); return accRender(); }
    if (a === "fxadd"){ const am = accNum(g2("accF_amt")), pr = g2("accF_prof") === "" ? 100 : accNum(g2("accF_prof")); if (!g2("accF_name") || !(am >= 0) || !(pr >= 0 && pr <= 100)){ showToast("Vul een naam, een bedrag en een percentage tussen 0 en 100 in."); return; }
      x.costs.fixed.push({ id:"c" + Date.now().toString(36) + Math.random().toString(36).slice(2, 4), name:g2("accF_name"), amt:am, per:g2("accF_per") === "jaar" ? "jaar" : "maand", scope:["cabine", "verkoop", "gedeeld"].includes(g2("accF_scope")) ? g2("accF_scope") : "cabine", prof:pr, dex:g2("accF_dex") }); accSave(); return accRender(); }
    if (a === "fxdel"){ x.costs.fixed = x.costs.fixed.filter(f => f.id !== id); accSave(); return accRender(); }
    if (a === "shsave"){ const n = accNum(g2("accF_share")); if (n >= 0 && n <= 100){ x.costs.shareSale = n; accSave(); } return accRender(); }
    if (a === "smadd"){ const n = accNum(g2("accS2_cost")); if (!g2("accS2_name") || !(n >= 0)){ showToast("Vul een naam en een bedrag in."); return; } x.costs.small.push({ id:"c" + Date.now().toString(36) + Math.random().toString(36).slice(2, 4), name:g2("accS2_name"), cost:n }); accMemPut("sm", g2("accS2_name"), "", n); accSave(); return accRender(); }
    if (a === "smdel"){ x.costs.small = x.costs.small.filter(s => s.id !== id); accSave(); return accRender(); }
    if (a === "rcadd"){ const yy = g2("accR_yield") === "" ? 1 : accNum(g2("accR_yield")); if (!g2("accR_name") || !(yy > 0)){ showToast("Vul een naam in en een aantal groter dan 0."); return; } const nid = "c" + Date.now().toString(36) + Math.random().toString(36).slice(2, 4); x.costs.recipes.push({ id:nid, name:g2("accR_name"), kind:g2("accR_kind"), yield:yy, lines:[] }); ACC.rcOpen = ACC.rcOpen || {}; ACC.rcOpen[nid] = 1; accSave(); return accRender(); }
    if (a === "rcdel"){ const r = x.costs.recipes.find(q => q.id === id); if (r && window.confirm("Dit recept verwijderen?\n" + r.name)){ x.costs.recipes = x.costs.recipes.filter(q => q.id !== id); accSave(); accRender(); } return; }
    if (a === "rladd"){ const r = x.costs.recipes.find(q => q.id === id); if (!r) return; const q = accNum(g2("accRl_qty_" + id)), item = g2("accRl_item_" + id), nm = g2("accRl_name_" + id), pr = g2("accRl_price_" + id) === "" ? 0 : accNum(g2("accRl_price_" + id));
      if (!(q > 0) || !(item || nm) || !(pr >= 0)){ showToast("Kies een product of typ een naam, en vul een hoeveelheid in."); return; }
      if (!item && !(pr > 0)){ showToast("Bij een vrije regel hoort een prijs per eenheid."); return; }
      r.lines.push({ item, name:nm, qty:q, unit:g2("accRl_unit_" + id), price:pr }); if (!item && nm) accMemPut("rl", nm, g2("accRl_unit_" + id), pr); accSave(); return accRender(); }
    if (a === "memclear"){ if (window.confirm("Het geheugen met namen en prijzen wissen? Je recepten blijven staan.")){ try { localStorage.removeItem(ACC_MEM_KEY); } catch(e){ /* ignore */ } showToast("Geheugen gewist."); accRender(); } return; }
    if (a === "secfold"){ const k = b.dataset.k; ACC.secOpen = ACC.secOpen || {}; const open = !ACC.secOpen[k]; if (open) ACC.secOpen[k] = 1; else delete ACC.secOpen[k]; const body = b.nextElementSibling; if (body) body.hidden = !open; b.setAttribute("aria-expanded", String(open)); const ar = b.querySelector(".acc-rc-arrow"); if (ar) ar.textContent = open ? "▾" : "▸"; return; }
    if (a === "rcfold"){ ACC.rcOpen = ACC.rcOpen || {}; const open = !ACC.rcOpen[id]; if (open) ACC.rcOpen[id] = 1; else delete ACC.rcOpen[id]; const li = b.closest("li"), body = li && li.querySelector(".acc-rc-body"); if (body) body.hidden = !open; b.setAttribute("aria-expanded", String(open)); const ar = b.querySelector(".acc-rc-arrow"); if (ar) ar.textContent = open ? "▾" : "▸"; return; }
    if (a === "rcall"){ ACC.rcOpen = {}; if (v === "1") x.costs.recipes.forEach(q => { ACC.rcOpen[q.id] = 1; }); return accRender(); }
    if (a === "rldel"){ const r = x.costs.recipes.find(q => q.id === id); if (r){ r.lines.splice(Number(v), 1); accSave(); accRender(); } return; }
    if (a === "rcuse"){ const r = x.costs.recipes.find(q => q.id === id); if (r){ const k = accRecipeCost(x, r, accOverhead(x)); x.health.cost[r.name] = Math.round((k.matEach + k.small) * 100) / 100; accSave(); showToast("Materiaalkost bewaard voor “" + r.name + "”: " + accEur(x.health.cost[r.name]) + " (zonder aandeel vaste kosten). De naam moet gelijk zijn aan de behandeling in je prijslijst."); } return; }
    if (a === "kyear"){ ACC.kYear = Number(v); return accRender(); }
    if (a === "kadd"){ const g = k => (($("#accK_" + k) || {}).value || "").trim(), d = g("d"), cash = g("cash") === "" ? 0 : accNum(g("cash")), card = g("card") === "" ? 0 : accNum(g("card"));
      if (!accIsDate(d) || !(cash >= 0) || !(card >= 0) || cash + card <= 0){ showToast("Vul een datum en minstens één bedrag in."); return; }
      x.cash.push({ id:"k" + Date.now().toString(36) + Math.random().toString(36).slice(2, 4), d, cash, card, note:g("note").slice(0, 160) }); drClear("kassa:new"); accSave(); showToast("Toegevoegd."); return accRender(); }
    if (a === "kdel"){ const c = x.cash.find(q => q.id === id); if (c && window.confirm("Deze dagontvangst verwijderen?\n" + accFmtD(c.d))){ x.cash.splice(x.cash.indexOf(c), 1); accSave(); accRender(); } return; }
    if (a === "kdxsave"){ $$("[data-kdx]").forEach(el => { const k = el.dataset.kdx, val = el.value.trim(); if (val === "") delete x.dx[k]; else { const n = accNum(val); if (n >= 0 && n <= 1e7) x.dx[k] = n; } }); accSave(); showToast("Dexxter-cijfers bewaard."); return accRender(); }
    if (a === "setsave"){ const d = ($("#accS_start") || {}).value, s = ($("#accS_status") || {}).value; if (accIsDate(d)) x.settings.start = d; if (["vrijgesteld", "plichtig", "onbekend"].includes(s)) x.settings.status = s; accSave(); return accRender(); }
    if (a === "remind"){ const q = x.docIdx.find(z => z.id === id); if (q){ showToast(accAddRemind({ id:q.id, party:q.party, date:q.d }) ? "Herinnering gezet op " + accFmtD(accQuarterDeadline(q.d)) + "." : "Er staat al een herinnering."); accBanner(); } return; }
    if (a === "calc"){ const g = k => (($("#accC_" + k) || {}).value || "").trim(); ACC.calc = { cost:g("cost"), mg:g("mg"), mat:g("mat"), min:g("min"), rate:g("rate") }; const cost = accNum(g("cost")), mg = accNum(g("mg")), mat = accNum(g("mat")), mn = accNum(g("min")), rate = accNum(g("rate")), parts = [];
      if (cost > 0 && mg >= 0 && mg < 100) parts.push("Product: verkoopprijs " + accEur(cost / (1 - mg / 100)) + " voor " + mg + "% marge");
      if (mn > 0 && rate > 0) parts.push("Dienst: minimumprijs " + accEur((mat > 0 ? mat : 0) + mn / 60 * rate) + " (materiaal + tijd aan " + accEur(rate) + "/uur)");
      ACC.calc.out = parts.join(" · ") || "Vul een kostprijs of een duur en uurtarief in."; return accRender(); }
  });

  /* ===== v201: Verkoophoekje (shop corner) ===== */
  const SHOP_FILE = "verkoop.json", SHOP_DRAFT = "bc_shop_draft_v1", SHOP_CACHE = "bc_shop_cache_v1";
  const shop = { custom: { cats: [], skins: [] }, catOrder: null, skinOrder: null, pub: null, draft: null, filter: "all", edit: "", busy: false, photoFor: "", photoSlot: "main", ver: "", q: "", tag: "", skin: "", pmin: "", pmax: "" };
  const SHOP_PHOTOS = "bc_shop_photos_v1";
  const shopPhotoMap = () => { try { return JSON.parse(localStorage.getItem(SHOP_PHOTOS) || "{}") || {}; } catch(e){ return {}; } };
  const SHT = {
    nl:{ title:"Verkoophoekje", link:"Verkoophoekje", intro:"Handgemaakte zepen en verzorging, zolang de voorraad strekt.", how:"Bestellen: stuur me een WhatsApp-bericht met wat je wil, dan laat ik weten of het er nog is. Afhalen kan op een avond in overleg, in de Barbarastraat 25 in Mechelen. Betalen kan enkel ter plaatse.", wa:"Bestel via WhatsApp", gift:"Liever iets cadeau doen? Bekijk de cadeaubon.", soldout:"Uitverkocht", last:"Laatste stuk", left:"Nog {n} beschikbaar", empty:"Er is op dit moment niets te koop.", all:"Alles", zeep:"Zepen", janssen:"Verzorging", overig:"Overig", comp:"Samenstelling", msg:"Dag Sandra, ik wil graag bestellen: {p}. Wanneer kan ik het komen afhalen?", msgAll:"Dag Sandra, ik wil graag iets bestellen uit het verkoophoekje. Wanneer kan ik het komen afhalen?",
      add:"+ Product toevoegen", pub:"Publiceren", discard:"Wijzigingen weggooien", unsaved:"Er zijn wijzigingen die nog niet gepubliceerd zijn.", saved:"Alles is gepubliceerd.", edit:"Bewerken", save:"Bewaren", cancel:"Annuleren", del:"Verwijderen", delq:"Dit product verwijderen?", photo:"Foto wijzigen", sold:"Uitverkocht zetten", avail:"Weer beschikbaar", concept:"Concept (verborgen)", name:"Naam", price:"Prijs in euro", qty:"Aantal (leeg = onbekend)", status:"Status", cat:"Categorie", desc:"Uitleg", ingr:"Samenstelling (optioneel)", hidden:"Verborgen voor klanten", err:"Corrigeer eerst:", e_name:"naam ontbreekt", e_desc:"uitleg ontbreekt", e_price:"prijs ontbreekt of is 0", e_qty:"aantal moet een geheel getal zijn", e_qty0:"aantal is 0: zet op uitverkocht of vul een aantal in", pub_ok:"Gepubliceerd. Klanten zien het binnen een minuut.", pub_fail:"Publiceren mislukt ({e}). Je wijzigingen blijven bewaard.", nokey:"Geen GitHub-sleutel op dit toestel.", discq:"Alle niet-gepubliceerde wijzigingen weggooien?", newp:"Nieuw product", nophoto:"Geen foto", photo_err:"Foto kon niet gelezen worden." },
    en:{ title:"Shop corner", link:"Shop corner", intro:"Handmade soaps and skincare, while stocks last.", how:"To order: send me a WhatsApp message with what you'd like and I'll let you know if it's still available. Pick-up is possible on an evening by arrangement, at Barbarastraat 25 in Mechelen. Payment on the spot only.", wa:"Order via WhatsApp", gift:"Rather give a gift? See the gift card.", soldout:"Sold out", last:"Last one", left:"{n} left", empty:"Nothing is for sale right now.", all:"All", zeep:"Soaps", janssen:"Skincare", overig:"Other", comp:"Ingredients", msg:"Hi Sandra, I'd like to order: {p}. When can I pick it up?", msgAll:"Hi Sandra, I'd like to order something from the shop corner. When can I pick it up?" },
    fr:{ title:"Coin boutique", link:"Coin boutique", intro:"Savons faits main et soins, dans la limite des stocks.", how:"Pour commander : envoyez-moi un message WhatsApp avec ce que vous souhaitez et je vous dirai si c'est encore disponible. Le retrait est possible un soir sur rendez-vous, Barbarastraat 25 à Malines. Paiement uniquement sur place.", wa:"Commander via WhatsApp", gift:"Plutôt offrir un cadeau ? Voir le bon cadeau.", soldout:"Épuisé", last:"Dernier exemplaire", left:"Encore {n} disponible(s)", empty:"Rien n'est en vente pour le moment.", all:"Tout", zeep:"Savons", janssen:"Soins", overig:"Autre", comp:"Composition", msg:"Bonjour Sandra, je voudrais commander : {p}. Quand puis-je venir le chercher ?", msgAll:"Bonjour Sandra, je voudrais commander quelque chose dans le coin boutique. Quand puis-je venir le chercher ?" }
  };

  const SHOP_CATS = ["verzorging", "zepen", "boeketten", "overig"], SHOP_SKINS = ["anti-aging", "hydratatie", "vette-huid", "gevoelige-huid", "pigmentatie", "algemeen"], SHOP_TAGS = ["ampul", "serum", "40plus"];
  const shopSkinKey = s => "sk_" + String(s || "").replace(/-/g, "");
  Object.assign(SHT.nl, { verzorging:"Verzorging", zepen:"Zepen", boeketten:"Boeketten", sk_antiaging:"Anti-aging", sk_pigmentatie:"Pigmentatie", sk_algemeen:"Hele lichaam (geen huidtype)", sk_hydratatie:"Hydratatie", sk_vettehuid:"Vette huid", sk_gevoeligehuid:"Gevoelige huid", sk_:"Overige",
    tg_ampul:"Ampullen", tg_serum:"Serums", tg_40plus:"40+", q:"Zoek op naam of kenmerk…", skinAll:"Alle huidtypes", skinLab:"Huidtype", pFrom:"Van €", pTo:"Tot €", pr1:"t/m €15", pr2:"€15 – 30", pr3:"€30 – 50", pr4:"vanaf €50",
    clear:"Filters wissen", readmore:"Lees meer", readless:"Lees minder", none:"Geen producten gevonden met deze filters.", photo2:"+ Extra foto (zij- of achterkant)", close:"Sluiten", tapZoom:"Tik op de foto om in te zoomen", tagsLab:"Kenmerken", photoDel:"Foto verwijderen" });
  Object.assign(SHT.en, { verzorging:"Skincare", zepen:"Soaps", boeketten:"Bouquets", sk_antiaging:"Anti-ageing", sk_pigmentatie:"Pigmentation", sk_algemeen:"Whole body (no skin type)", sk_hydratatie:"Hydration", sk_vettehuid:"Oily skin", sk_gevoeligehuid:"Sensitive skin", sk_:"Other",
    tg_ampul:"Ampoules", tg_serum:"Serums", tg_40plus:"40+", q:"Search by name or feature…", skinAll:"All skin types", skinLab:"Skin type", pFrom:"From €", pTo:"To €", pr1:"up to €15", pr2:"€15 – 30", pr3:"€30 – 50", pr4:"from €50",
    clear:"Clear filters", readmore:"Read more", readless:"Read less", none:"No products found with these filters.", photo2:"+ Extra photo (side or back)", close:"Close", tapZoom:"Tap the photo to zoom in", tagsLab:"Features", photoDel:"Remove photo" });
  Object.assign(SHT.fr, { verzorging:"Soins", zepen:"Savons", boeketten:"Bouquets", sk_antiaging:"Anti-âge", sk_pigmentatie:"Pigmentation", sk_algemeen:"Tout le corps (pas un type de peau)", sk_hydratatie:"Hydratation", sk_vettehuid:"Peau grasse", sk_gevoeligehuid:"Peau sensible", sk_:"Autres",
    tg_ampul:"Ampoules", tg_serum:"Sérums", tg_40plus:"40+", q:"Rechercher par nom ou caractéristique…", skinAll:"Tous types de peau", skinLab:"Type de peau", pFrom:"De €", pTo:"À €", pr1:"jusqu’à 15 €", pr2:"15 – 30 €", pr3:"30 – 50 €", pr4:"dès 50 €",
    clear:"Effacer les filtres", readmore:"Lire la suite", readless:"Réduire", none:"Aucun produit trouvé avec ces filtres.", photo2:"+ Photo supplémentaire (côté ou dos)", close:"Fermer", tapZoom:"Touchez la photo pour zoomer", tagsLab:"Caractéristiques", photoDel:"Supprimer la photo" });
  const sh = k => ((SHT[state.lang] || {})[k]) || SHT.nl[k] || k;
  const SHOP_PHOTO_OK = /^(https:\/\/static\.wixstatic\.com\/|assets\/verkoop\/|data:image\/jpeg;base64,)/;
  function shopClean(arr){
    return (Array.isArray(arr) ? arr : []).slice(0, 300).map(i => {
      i = i || {};
      const price = Number(i.price), qty = (i.qty === null || i.qty === undefined || i.qty === "") ? null : Number(i.qty);
      return {
        id: String(i.id || "").replace(/[^a-z0-9-]/gi, "-").slice(0, 60),
        name: String(i.name || "").slice(0, 140), desc: String(i.desc || "").slice(0, 2000), ingr: String(i.ingr || "").slice(0, 1500),
        cat: (c0 => SHOP_CATS.includes(c0) ? c0 : "overig")(({ zeep:"zepen", janssen:"verzorging" })[i.cat] || i.cat),
        skin: SHOP_SKINS.includes(i.skin) ? i.skin : "", tags: (Array.isArray(i.tags) ? i.tags : []).filter(x => SHOP_TAGS.includes(x)),
        photos: (Array.isArray(i.photos) ? i.photos : []).filter(p => typeof p === "string" && SHOP_PHOTO_OK.test(p) && p.length < 700000).slice(0, 4),
        status: ["beschikbaar", "uitverkocht", "concept"].includes(i.status) ? i.status : "concept",
        price: (i.price === null || i.price === "" || i.price === undefined || !isFinite(price) || price < 0 || price > 9999) ? null : Math.round(price * 100) / 100,
        qty: (qty !== null && isFinite(qty) && qty >= 0 && qty <= 9999) ? Math.floor(qty) : null,
        photo: (typeof i.photo === "string" && SHOP_PHOTO_OK.test(i.photo) && i.photo.length < 700000) ? i.photo : ""
      };
    }).filter(i => i.id && i.name);
  }
  const shopSalon = () => { try { return actSalon(); } catch(e){ return false; } };
  function shopList(){ return (shopSalon() && shop.draft) ? shop.draft : (shop.pub || []); }
  function shopDraft(){ if (!shop.draft) shop.draft = JSON.parse(JSON.stringify(shop.pub || [])); return shop.draft; }
  function shopSaveDraft(){ try { localStorage.setItem(SHOP_DRAFT, JSON.stringify(shop.draft)); } catch(e){ showToast("⚠️ " + sh("photo_err")); } }
  const shopHasStock = () => (shop.pub || []).some(i => i.status === "beschikbaar");
  const shopMoney = n => "€ " + n.toFixed(2).replace(".", ",");
  function shopLinkBtn(row){ const on = shopHasStock() || shopSalon(); return row ? `<button type="button" class="btn btn--outline btn--wide welcome-shopbtn" data-action="open-shop"${on ? "" : " hidden"}>${esc(sh("link"))}</button>` : `<button type="button" class="btn btn--outline btn--sm" data-action="open-shop"${on ? "" : " hidden"}>🛍️ ${esc(sh("link"))}</button>`; }
  function shopSyncLinks(){ $$("[data-shop-slot]").forEach(el => { el.innerHTML = shopLinkBtn(el.dataset.shopSlot === "welcome"); }); }
  async function shopLoad(force){
    if (shop.pub && !force) return;
    const { owner, repo } = giftRepo(), tries = [];
    if (owner && repo) tries.push([`https://api.github.com/repos/${owner}/${repo}/contents/${SHOP_FILE}`, { headers:{ Accept:"application/vnd.github.raw+json" }, cache:"no-store" }]);
    tries.push([`${SHOP_FILE}?t=${Date.now()}`, { cache:"no-store" }]);
    for (const [u, o] of tries){
      try { const r = await fetch(u, o); if (!r.ok) continue; const j = JSON.parse(await r.text()); if (j && Array.isArray(j.items)){ shopApplyCustom(j.custom); try { localStorage.setItem(SHOP_CUSTOM_KEY, JSON.stringify(shop.custom)); } catch(e){ /* ignore */ } if (shopSalon() && shopLocalCustom()) shopApplyCustom(shopMergeCustom(j.custom, shopLocalCustom())); shop.catOrder = shopPerm(j.cats, SHOP_CATS); shop.skinOrder = shopPerm(j.skins, SHOP_SKINS); shop.pub = shopClean(j.items); shop.ver = String(j.u || "").replace(/[^0-9]/g, "").slice(0, 14); try { localStorage.setItem(SHOP_CACHE, JSON.stringify(shop.pub)); } catch(e){} break; } } catch(e){ /* next */ }
    }
    if (!shop.pub){ try { shop.pub = shopClean(JSON.parse(localStorage.getItem(SHOP_CACHE) || "[]")); } catch(e){ shop.pub = []; } }
    try { shop.draft = shopSalon() ? shopClean(JSON.parse(localStorage.getItem(SHOP_DRAFT) || "null")) : null; if (shop.draft && !shop.draft.length && !localStorage.getItem(SHOP_DRAFT)) shop.draft = null; } catch(e){ shop.draft = null; }
    if (shopSalon()){ try { const o = JSON.parse(localStorage.getItem(SHOP_ORDER_KEY) || "null"); if (o){ if (o.custom) shopApplyCustom(o.custom); shop.catOrder = shopPerm(o.cats, SHOP_CATS); shop.skinOrder = shopPerm(o.skins, SHOP_SKINS); } } catch(e){ /* ignore */ } }
    shopSyncLinks();
    if (document.body.dataset.step === "shop") renderShop();
  }
  function shopWa(text){ return `https://wa.me/${BOOKING_WHATSAPP}?text=${encodeURIComponent(text)}`; }
  const shopStrip = s => String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  function shopTagSet(i){   // explicit tags + automatic ones from the name/description
    const s = new Set(i.tags || []), tx = shopStrip(i.name + " " + i.desc);
    if (/ampul|ampoul/.test(tx)) s.add("ampul");
    if (/serum/.test(tx)) s.add("serum");
    if (i.skin === "anti-aging" || /40\+|vanaf 40|from 40|des 40/.test(tx)) s.add("40plus");
    return s;
  }
  function shopMatches(i){
    if (shop.q){ const hay = shopStrip(i.name + " " + i.desc + " " + i.ingr + " " + [...shopTagSet(i)].map(k => sh("tg_" + k)).join(" ") + " " + (i.skin ? shopSkinLabel(i.skin) : "")); if (!shop.q.split(/\s+/).filter(Boolean).every(w => hay.includes(shopStrip(w)))) return false; }
    if (shop.tag && !shopTagSet(i).has(shop.tag)) return false;
    if (shop.skin && i.skin !== shop.skin) return false;
    const lo = shop.pmin === "" ? null : Number(String(shop.pmin).replace(",", ".")), hi = shop.pmax === "" ? null : Number(String(shop.pmax).replace(",", "."));
    if ((lo !== null && isFinite(lo)) || (hi !== null && isFinite(hi))){
      if (!(i.price > 0)) return false;
      if (lo !== null && isFinite(lo) && i.price < lo) return false;
      if (hi !== null && isFinite(hi) && i.price > hi) return false;
    }
    return true;
  }
  function shopShort(d){
    d = String(d || "").trim(); if (d.length <= 110) return d;
    const m = d.slice(0, 130).match(/^(.{40,120}?[.!?])(\s|$)/);
    return m ? m[1] : d.slice(0, 110).replace(/\s+\S*$/, "") + "…";
  }
  const shopSrc = p => (p && p.indexOf("assets/") === 0 && shop.ver) ? p + "?v=" + shop.ver : p;
  function shopLightbox(id, idx){
    const it = shopList().find(x => x.id === id); if (!it) return;
    const ph = [it.photo].concat(it.photos || []).filter(Boolean); if (!ph.length) return;
    idx = Math.max(0, Math.min(Number(idx) || 0, ph.length - 1));
    let box = document.getElementById("shopLb"); if (!box){ box = document.createElement("div"); box.id = "shopLb"; box.className = "shop-lb"; document.body.appendChild(box); }
    box.innerHTML = `<button type="button" class="shop-lb__x" data-lb="close" aria-label="${esc(sh("close"))}">✕</button>
      <div class="shop-lb__stage"><img src="${esc(shopSrc(ph[idx]))}" alt="${esc(it.name)}" data-lb="zoom"></div>
      ${ph.length > 1 ? `<div class="shop-lb__thumbs">${ph.map((p, k) => `<button type="button" class="shop-lb__t${k === idx ? " is-on" : ""}" data-lb="go" data-id="${esc(id)}" data-n="${k}"><img src="${esc(shopSrc(p))}" alt=""></button>`).join("")}</div>` : ""}
      <p class="shop-lb__cap">${esc(it.name)} · ${esc(sh("tapZoom"))}</p>`;
    box.classList.add("is-open"); document.body.classList.add("shop-lb-open");
  }
  function shopLbClose(){ const b = document.getElementById("shopLb"); if (b){ b.classList.remove("is-open"); b.innerHTML = ""; } document.body.classList.remove("shop-lb-open"); }
  document.addEventListener("click", ev => {
    const z = ev.target.closest && ev.target.closest("[data-zoom]");
    if (z && !ev.target.closest("[data-sh]")){ shopLightbox(z.dataset.zoom, 0); return; }
    const b = ev.target.closest && ev.target.closest("[data-lb]"), box = document.getElementById("shopLb");
    if (!box || !box.classList.contains("is-open")) return;
    if (ev.target === box){ shopLbClose(); return; }
    if (!b) return;
    if (b.dataset.lb === "close") shopLbClose();
    else if (b.dataset.lb === "go") shopLightbox(b.dataset.id, b.dataset.n);
    else if (b.dataset.lb === "zoom") b.classList.toggle("is-zoom");
  });
  document.addEventListener("keydown", ev => {
    if (ev.key === "Escape") shopLbClose();
    if ((ev.key === "Enter" || ev.key === " ") && ev.target && ev.target.dataset && ev.target.dataset.zoom){ ev.preventDefault(); shopLightbox(ev.target.dataset.zoom, 0); }
  });
  document.addEventListener("toggle", ev => {   // "Lees meer" <-> "Lees minder"
    const d = ev.target; if (!d || !d.classList || !d.classList.contains("shop-more")) return;
    const s = d.querySelector("summary"), sp = s && s.querySelector("span"); if (sp) sp.textContent = d.open ? s.dataset.less : s.dataset.more;
  }, true);
  // v220: Sandra can change the order of categories, sub-groups and products (stored in verkoop.json as cats/skins + the item order)
  // v221: Sandra can add her own categories and sub-groups (stored in verkoop.json as custom.cats / custom.skins)
  const SHOP_CATS_BASE = SHOP_CATS.slice(), SHOP_SKINS_BASE = SHOP_SKINS.slice();
  const shopSlug = s => String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 24) || "x";
  function shopCustomClean(c){
    const out = { cats:[], skins:[] }, seen = new Set(SHOP_CATS_BASE.concat(SHOP_SKINS_BASE));
    [["cats", 12], ["skins", 20]].forEach(([k, max]) => (c && Array.isArray(c[k]) ? c[k] : []).slice(0, max).forEach(x => { const id = String((x && x.id) || "").replace(/[^a-z0-9-]/g, "").slice(0, 40), lb = String((x && x.label) || "").trim().slice(0, 40); if (id && lb && !seen.has(id)){ seen.add(id); out[k].push({ id, label:lb }); } }));
    return out;
  }
  function shopApplyCustom(c){
    shop.custom = shopCustomClean(c);
    SHOP_CATS.length = 0; SHOP_CATS_BASE.concat(shop.custom.cats.map(x => x.id)).forEach(x => SHOP_CATS.push(x));
    SHOP_SKINS.length = 0; SHOP_SKINS_BASE.concat(shop.custom.skins.map(x => x.id)).forEach(x => SHOP_SKINS.push(x));
  }
  function shopMergeCustom(a0, b0){ const x = shopCustomClean(a0), y = shopCustomClean(b0); ["cats", "skins"].forEach(k => y[k].forEach(q => { if (!x[k].some(z => z.id === q.id)) x[k].push(q); })); return x; }
  function shopLocalCustom(){ try { const o = JSON.parse(localStorage.getItem(SHOP_ORDER_KEY) || "null"); return o && o.custom ? o.custom : null; } catch(e){ return null; } }
  const shopCatLabel = id => { const c = shop.custom.cats.find(x => x.id === id); return c ? c.label : sh(id); };
  const shopSkinLabel = id => { const c = shop.custom.skins.find(x => x.id === id); return c ? c.label : sh(shopSkinKey(id)); };
  const SHOP_ORDER_KEY = "bc_shop_order_v1", SHOP_CUSTOM_KEY = "bc_shop_custom_v1";
  try { const c1 = JSON.parse(localStorage.getItem(SHOP_CUSTOM_KEY) || "null"), o1 = JSON.parse(localStorage.getItem(SHOP_ORDER_KEY) || "null"); if (o1 && o1.custom) shopApplyCustom(o1.custom); else if (c1) shopApplyCustom(c1); } catch(e){ /* ignore */ }
  function shopPerm(arr, base){ const out = []; (Array.isArray(arr) ? arr : []).forEach(x => { if (base.includes(x) && !out.includes(x)) out.push(x); }); base.forEach(x => { if (!out.includes(x)) out.push(x); }); return out; }
  function shopCatOrder(){ return shopPerm(shop.catOrder, SHOP_CATS); }
  function shopSkinOrder(){ return shopPerm(shop.skinOrder, SHOP_SKINS); }
  function shopSaveOrder(){ try { localStorage.setItem(SHOP_ORDER_KEY, JSON.stringify({ cats:shopCatOrder(), skins:shopSkinOrder(), custom:shop.custom })); } catch(e){ /* ignore */ } }
  function shopMove(list, id, dir){ const i = list.indexOf(id), j = i + dir; if (i < 0 || j < 0 || j >= list.length) return list; const o = list.slice(); o[i] = o[j]; o[j] = id; return o; }
  function shopOrderHtml(){
    const row = (k, lb, kind, own) => `<li class="pop-row"><span class="pop-row__name">${esc(lb)}${own ? " ⭐" : ""}</span> <button type="button" class="chip chip--sm" data-sh="${kind}up" data-id="${esc(k)}" aria-label="omhoog">▲</button> <button type="button" class="chip chip--sm" data-sh="${kind}down" data-id="${esc(k)}" aria-label="omlaag">▼</button>${own ? ` <button type="button" class="chip chip--sm" data-sh="${kind}del" data-id="${esc(k)}">✕ Verwijderen</button>` : ""}</li>`;
    return `<details class="shop-order"><summary>↕️ Volgorde aanpassen</summary>
      <p class="ingr-muted">Categorieën, onderverdelingen en producten staan in deze volgorde voor je klanten. Producten verplaats je met ▲ ▼ op de productkaart. Vergeet niet te publiceren.</p>
      <p><b>Categorieën</b></p><ol class="pop-list">${shopCatOrder().map(c => row(c, shopCatLabel(c), "cat", shop.custom.cats.some(x => x.id === c))).join("")}</ol>
      <p><b>Onderverdeling binnen Verzorging</b></p><ol class="pop-list">${shopSkinOrder().map(c => row(c, shopSkinLabel(c), "skin", shop.custom.skins.some(x => x.id === c))).join("")}</ol>
      <div class="shop-edit"><label>Eigen categorie toevoegen (bv. Cadeaus)<input id="shNewCat" maxlength="40"></label><label>Eigen onderverdeling in Verzorging toevoegen (bv. Rosacea)<input id="shNewSkin" maxlength="40"></label>
        <div class="shop-actions"><button type="button" class="chip chip--sm" data-sh="catadd">+ Categorie</button><button type="button" class="chip chip--sm" data-sh="skinadd">+ Onderverdeling</button></div></div>
      <div class="shop-actions"><button type="button" class="chip chip--sm" data-sh="az">Producten van A tot Z zetten</button></div></details>`;
  }
  function shopCard(i, salon){
    const stockTxt = i.status === "uitverkocht" ? sh("soldout") : (i.qty === 1 ? sh("last") : (i.qty > 1 ? sh("left").replace("{n}", i.qty) : ""));
    const priceTxt = i.price ? shopMoney(i.price) : "";
    const src = (i.photo && i.photo.indexOf("assets/") === 0 && shop.ver) ? i.photo + "?v=" + shop.ver : i.photo;   // new URL after every publish: no stale cached 404 from GitHub Pages
    const img = i.photo ? `<img src="${esc(src)}" data-p="${esc(i.photo)}" alt="${esc(i.name)}" loading="lazy" referrerpolicy="no-referrer">` : `<span class="shop-card__nophoto">${esc(sh("nophoto"))}</span>`;
    const order = (i.status === "beschikbaar") ? `<a class="btn btn--primary btn--sm" href="${esc(shopWa(sh("msg").replace("{p}", i.name + (priceTxt ? " (" + priceTxt + ")" : ""))))}" target="_blank" rel="noopener noreferrer">${esc(sh("wa"))}</a>` : "";
    let admin = "";
    if (salon){
      admin = shop.edit === i.id ? `<div class="shop-edit" data-draft="shop-edit:${esc(i.id)}" data-label="Verkoophoekje: ${esc(i.name)}">
        <label>${esc(sh("name"))}<input id="shE_name" value="${esc(i.name)}"></label>
        <label>${esc(sh("price"))}<input id="shE_price" inputmode="decimal" value="${i.price === null ? "" : esc(String(i.price).replace(".", ","))}"></label>
        <label>${esc(sh("qty"))}<input id="shE_qty" inputmode="numeric" value="${i.qty === null ? "" : i.qty}"></label>
        <label>${esc(sh("status"))}<select id="shE_status">${["beschikbaar", "uitverkocht", "concept"].map(s => `<option value="${s}"${i.status === s ? " selected" : ""}>${esc(s === "concept" ? sh("concept") : s === "uitverkocht" ? sh("soldout") : sh("avail").replace("Weer b", "B"))}</option>`).join("")}</select></label>
        <label>${esc(sh("cat"))}<select id="shE_cat">${SHOP_CATS.map(c => `<option value="${c}"${i.cat === c ? " selected" : ""}>${esc(shopCatLabel(c))}</option>`).join("")}</select></label>
        <label>${esc(sh("skinLab"))}<select id="shE_skin"><option value="">—</option>${SHOP_SKINS.map(c => `<option value="${c}"${i.skin === c ? " selected" : ""}>${esc(shopSkinLabel(c))}</option>`).join("")}</select></label>
        <div class="shop-tags"><span>${esc(sh("tagsLab"))}</span>${SHOP_TAGS.map(k => `<label class="shop-tags__l"><input type="checkbox" id="shE_t_${k}"${(i.tags || []).includes(k) ? " checked" : ""}> ${esc(sh("tg_" + k))}</label>`).join("")}</div>
        <div class="shop-xphotos">${(i.photos || []).map((p, k) => `<span class="shop-xphotos__i"><img src="${esc(shopSrc(p))}" alt=""><button type="button" class="chip chip--sm" data-sh="photodel" data-id="${esc(i.id)}" data-n="${k}">✕ ${esc(sh("photoDel"))}</button></span>`).join("")}${(i.photos || []).length < 4 ? `<button type="button" class="chip chip--sm" data-sh="photo2" data-id="${esc(i.id)}">${esc(sh("photo2"))}</button>` : ""}</div>
        <label>${esc(sh("desc"))}<textarea id="shE_desc" rows="4">${esc(i.desc)}</textarea></label>
        <label>${esc(sh("ingr"))}<textarea id="shE_ingr" rows="3">${esc(i.ingr)}</textarea></label>
        <div class="shop-actions"><button type="button" class="btn btn--primary btn--sm" data-sh="save" data-id="${esc(i.id)}">${esc(sh("save"))}</button><button type="button" class="btn btn--outline btn--sm" data-sh="cancel">${esc(sh("cancel"))}</button></div></div>`
        : `<div class="shop-actions"><button type="button" class="chip chip--sm" data-sh="mvup" data-id="${esc(i.id)}" aria-label="omhoog">▲</button><button type="button" class="chip chip--sm" data-sh="mvdown" data-id="${esc(i.id)}" aria-label="omlaag">▼</button><button type="button" class="chip chip--sm" data-sh="edit" data-id="${esc(i.id)}">${esc(sh("edit"))}</button><button type="button" class="chip chip--sm" data-sh="photo" data-id="${esc(i.id)}">${esc(sh("photo"))}</button><button type="button" class="chip chip--sm" data-sh="dec" data-id="${esc(i.id)}">−1</button><button type="button" class="chip chip--sm" data-sh="inc" data-id="${esc(i.id)}">+1</button><button type="button" class="chip chip--sm" data-sh="sold" data-id="${esc(i.id)}">${esc(i.status === "uitverkocht" ? sh("avail") : sh("sold"))}</button><button type="button" class="chip chip--sm" data-sh="del" data-id="${esc(i.id)}">${esc(sh("del"))}</button></div>`;
    }
    const more = i.photos && i.photos.length ? `<span class="shop-card__more" aria-hidden="true">📷 +${i.photos.length}</span>` : "";
    const sd = shopShort(i.desc), longTxt = i.desc !== sd || i.ingr;
    return `<article class="shop-card${i.status === "uitverkocht" ? " is-sold" : ""}${i.status === "concept" ? " is-concept" : ""}">
      <div class="shop-card__img"${i.photo ? ` data-zoom="${esc(i.id)}" role="button" tabindex="0" aria-label="${esc(i.name)}"` : ""}>${img}${more}</div>
      <div class="shop-card__main"><h3>${esc(i.name)}</h3>
      ${salon && i.status === "concept" ? `<p class="shop-card__badge">${esc(sh("hidden"))}</p>` : ""}
      <p class="shop-card__price">${esc(priceTxt)}${stockTxt ? ` <span class="shop-card__stock">${esc(stockTxt)}</span>` : ""}</p>
      ${sd ? `<p class="shop-card__short">${esc(sd)}</p>` : ""}
      ${longTxt ? `<details class="shop-more"><summary data-more="${esc(sh("readmore"))}" data-less="${esc(sh("readless"))}"><span>${esc(sh("readmore"))}</span></summary>${i.desc !== sd ? `<p>${esc(i.desc)}</p>` : ""}${i.ingr ? `<p><b>${esc(sh("comp"))}:</b> ${esc(i.ingr)}</p>` : ""}</details>` : ""}
      ${order}${admin}</div></article>`;
  }
  function shopFilterBar(vis){
    const f = shop.filter, cats = ["all"].concat(shopCatOrder().filter(c => c !== "overig" || vis.some(i => i.cat === c)));
    const chip = (on, data, label) => `<button type="button" class="chip chip--sm${on ? " is-on" : ""}" ${data}>${esc(label)}</button>`;
    const pre = [["", "15", "pr1"], ["15", "30", "pr2"], ["30", "50", "pr3"], ["50", "", "pr4"]];
    return `<div class="shop-filters">
      <input type="search" id="shQ" class="pm-input shop-q" value="${esc(shop.q)}" placeholder="${esc(sh("q"))}" autocomplete="off">
      <div class="pop-chips">${cats.map(c => chip(f === c, `data-sh="filter" data-id="${c}"`, shopCatLabel(c))).join("")}</div>
      <div class="pop-chips">${SHOP_TAGS.map(k => chip(shop.tag === k, `data-sh="tag" data-id="${k}"`, sh("tg_" + k))).join("")}</div>
      <label class="shop-sel">${esc(sh("skinLab"))} <select id="shSkin" class="pm-input"><option value="">${esc(sh("skinAll"))}</option>${SHOP_SKINS.filter(c => c !== "algemeen").map(c => `<option value="${c}"${shop.skin === c ? " selected" : ""}>${esc(shopSkinLabel(c))}</option>`).join("")}<option value="algemeen"${shop.skin === "algemeen" ? " selected" : ""}>${esc(sh("sk_algemeen"))}</option></select></label>
      <div class="shop-price"><label>${esc(sh("pFrom"))}<input type="text" inputmode="decimal" id="shMin" class="pm-input" size="4" value="${esc(shop.pmin)}"></label><label>${esc(sh("pTo"))}<input type="text" inputmode="decimal" id="shMax" class="pm-input" size="4" value="${esc(shop.pmax)}"></label></div>
      <div class="pop-chips">${pre.map(([lo, hi, k]) => chip(shop.pmin === lo && shop.pmax === hi && (lo || hi), `data-sh="preset" data-id="${lo}|${hi}"`, sh(k))).join("")}${(shop.q || shop.tag || shop.skin || shop.pmin || shop.pmax || f !== "all") ? chip(false, 'data-sh="reset"', sh("clear")) : ""}</div>
    </div>`;
  }
  function renderShopList(){
    const out = $("#shopList"); if (!out) return;
    const salon = shopSalon(), vis = shopList().filter(i => salon || i.status !== "concept");
    const ed = salon && shop.edit ? shopList().find(x => x.id === shop.edit) : null;   // v218: the product being edited is always shown first, whatever the filters
    const shown = vis.filter(i => !(ed && i.id === ed.id) && (shop.filter === "all" || i.cat === shop.filter) && shopMatches(i));   // manual order (array order), v220
    const hidden = vis.length - shown.length - (ed ? 1 : 0), edHtml = ed ? `<section class="shop-group"><h3 class="shop-group__t">✏️ Je bewerkt dit product</h3>${shopCard(ed, salon)}</section>` : "";
    const hint = (salon && hidden > 0 && (shop.q || shop.tag || shop.skin || shop.pmin || shop.pmax || shop.filter !== "all")) ? `<p class="step__hint">ℹ️ ${hidden} product(en) verborgen door de filters. Tik op “${esc(sh("clear"))}” om alles te zien.</p>` : "";
    if (!shown.length){ out.innerHTML = edHtml + hint + (ed ? "" : `<p class="step__hint">${esc(shop.filter !== "all" && !vis.some(i => i.cat === shop.filter) ? "Nog geen producten in deze categorie." : (vis.length ? sh("none") : sh("empty")))}</p>`); return; }
    out.innerHTML = edHtml + hint + shopCatOrder().map(c => {
      const items = shown.filter(i => i.cat === c); if (!items.length) return "";
      let body;
      if (c === "verzorging"){   // sub-division by skin function
        body = shopSkinOrder().concat([""]).map(s => { const g = items.filter(i => i.skin === s); return g.length ? `<h4 class="shop-sub">${esc(s ? shopSkinLabel(s) : sh("sk_"))}</h4>${g.map(i => shopCard(i, salon)).join("")}` : ""; }).join("");
      } else body = items.map(i => shopCard(i, salon)).join("");
      return `<section class="shop-group"><h3 class="shop-group__t">${esc(shopCatLabel(c))}<span>${items.length}</span></h3>${body}</section>`;
    }).join("");
  }
  function renderShop(){
    const box = $("#shopBody"); if (!box) return;
    const salon = shopSalon(), all = shopList(), vis = all.filter(i => salon || i.status !== "concept");
    const tt = $("#shopTitle"), ti = $("#shopIntro"); if (tt) tt.textContent = sh("title"); if (ti) ti.textContent = sh("intro");
    const dirty = salon && shop.draft && JSON.stringify(shop.draft) !== JSON.stringify(shop.pub || []);
    box.innerHTML = `
      <div class="shop-info"><p>${esc(sh("how"))}</p>
        <p><a class="btn btn--primary btn--sm" href="${esc(shopWa(sh("msgAll")))}" target="_blank" rel="noopener noreferrer">${esc(sh("wa"))}</a>
        <button type="button" class="btn btn--text btn--sm" data-action="open-giftcard">${esc(sh("gift"))}</button></p></div>
      ${salon ? `<div class="shop-admin"><p>${esc(dirty ? sh("unsaved") : sh("saved"))}</p><div class="shop-actions"><button type="button" class="btn btn--outline btn--sm" data-sh="add">${esc(sh("add"))}</button><button type="button" class="btn btn--primary btn--sm" data-sh="publish"${shop.busy ? " disabled" : ""}>${esc(sh("pub"))}</button>${dirty ? `<button type="button" class="btn btn--outline btn--sm" data-sh="discard">${esc(sh("discard"))}</button>` : ""}</div></div>` : ""}
      ${shopFilterBar(vis)}
      ${salon ? shopOrderHtml() : ""}
      <div id="shopList"></div>`;
    renderShopList();
  }
  // typing in the search / price boxes only refreshes the list (keeps the keyboard open)
  document.addEventListener("input", ev => {
    const el = ev.target; if (!el || !el.id) return;
    if (el.id === "shQ"){ shop.q = el.value.trim().slice(0, 60); renderShopList(); }
    else if (el.id === "shMin" || el.id === "shMax"){ shop[el.id === "shMin" ? "pmin" : "pmax"] = el.value.replace(/[^0-9.,]/g, "").slice(0, 7); renderShopList(); }
  });
  document.addEventListener("change", ev => { const el = ev.target; if (el && el.id === "shSkin"){ shop.skin = el.value; renderShop(); } });
  function shopErrors(items){
    const e = [];
    items.forEach(i => {
      if (i.status === "concept") return;
      const w = [];
      if (!i.name) w.push(sh("e_name")); if (!i.desc) w.push(sh("e_desc"));
      if (i.status === "beschikbaar" && !(i.price > 0)) w.push(sh("e_price"));
      if (i.status === "beschikbaar" && i.qty === 0) w.push(sh("e_qty0"));
      if (w.length) e.push((i.name || i.id) + ": " + w.join(", "));
    });
    return e;
  }
  async function shopPublish(){
    const L = state.lang; let tok = ""; try { tok = localStorage.getItem(GIFT_GH_KEY) || ""; } catch(e){}
    if (!tok){ showToast(sh("nokey")); return; }
    const { owner, repo } = giftRepo(); if (!owner || !repo){ showToast(t("gift_live_norepo", L)); return; }
    if (shop.busy) return;
    const items = JSON.parse(JSON.stringify(shopList())), errs = shopErrors(items);
    if (errs.length){ window.alert(sh("err") + "\n• " + errs.slice(0, 10).join("\n• ")); return; }
    shop.busy = true; renderShop();
    const H = { Authorization: "Bearer " + tok, Accept: "application/vnd.github+json" };
    const ghMsg = async r => { try { const j = await r.clone().json(); return String(j.message || "").replace(/\s+/g, " ").slice(0, 140); } catch(e){ return ""; } };
    const put = async (path, b64, msg) => {   // v221: look up the current sha, retry on 409/422/5xx (another tab or a commit in between), and show GitHub's own message
      const api = `https://api.github.com/repos/${owner}/${repo}/contents/${path}`; let last = "";
      for (let n = 0; n < 4; n++){
        let sha;
        const g = await fetch(api, { headers: H, cache:"no-store" });
        if (g.ok){ const gj = await g.json(); sha = Array.isArray(gj) ? undefined : gj.sha; } else if (g.status !== 404) throw new Error("GET " + g.status + " " + await ghMsg(g));
        const p = await fetch(api, { method:"PUT", headers: { ...H, "Content-Type":"application/json" }, body: JSON.stringify({ message: msg, content: b64, ...(sha ? { sha } : {}) }) });
        if (p.ok) return;
        last = "PUT " + p.status + " " + await ghMsg(p);
        if (![409, 422, 500, 502, 503].includes(p.status)) break;
        await new Promise(r => setTimeout(r, 800 * (n + 1)));
      }
      throw new Error(last);
    };
    try {
      for (const it of items){
        if (/^data:image\/jpeg;base64,/.test(it.photo)){ const path = `assets/verkoop/${it.id}-${Date.now().toString(36)}.jpg`; await put(path, it.photo.split(",")[1], "Productfoto (app)"); try { const m = shopPhotoMap(); m[path] = it.photo; const ks = Object.keys(m); while (ks.length > 12) delete m[ks.shift()]; localStorage.setItem(SHOP_PHOTOS, JSON.stringify(m)); } catch(e){ /* optional */ } it.photo = path; }
        if (Array.isArray(it.photos)) for (let k = 0; k < it.photos.length; k++){ const pp = it.photos[k]; if (/^data:image\/jpeg;base64,/.test(pp)){ const path = `assets/verkoop/${it.id}-x${k}-${Date.now().toString(36)}.jpg`; await put(path, pp.split(",")[1], "Productfoto (app)"); try { const m = shopPhotoMap(); m[path] = pp; const ks = Object.keys(m); while (ks.length > 12) delete m[ks.shift()]; localStorage.setItem(SHOP_PHOTOS, JSON.stringify(m)); } catch(e){ /* optional */ } it.photos[k] = path; } }
      }
      const out = { v:1, u: new Date().toISOString(), cats: shopCatOrder(), skins: shopSkinOrder(), custom: shop.custom, items };
      await put(SHOP_FILE, giftToken64(JSON.stringify(out, null, 1)), "Verkoophoekje bijgewerkt (app)");
      shop.pub = shopClean(items); shop.ver = out.u.replace(/[^0-9]/g, "").slice(0, 14); shop.draft = null;
      try { localStorage.removeItem(SHOP_DRAFT); localStorage.removeItem(SHOP_ORDER_KEY); localStorage.setItem(SHOP_CUSTOM_KEY, JSON.stringify(shop.custom)); localStorage.setItem(SHOP_CACHE, JSON.stringify(shop.pub)); } catch(e){}
      showToast(sh("pub_ok"));
    } catch(e){ showToast(sh("pub_fail").replace("{e}", String(e && e.message || e))); }
    shop.busy = false; renderShop(); shopSyncLinks();
  }
  function shopFromForm(i){
    const v = id => { const el = $("#" + id); return el ? el.value : ""; };
    const pr = v("shE_price").trim().replace(",", "."), q = v("shE_qty").trim();
    i.name = v("shE_name").trim(); i.desc = v("shE_desc").trim(); i.ingr = v("shE_ingr").trim();
    i.price = pr === "" ? null : Number(pr); i.qty = q === "" ? null : Number(q);
    i.status = v("shE_status"); i.cat = v("shE_cat"); i.skin = v("shE_skin"); i.tags = SHOP_TAGS.filter(k => { const el = $("#shE_t_" + k); return el && el.checked; });
    const c = shopClean([i])[0]; if (c) Object.assign(i, c);
  }
  document.addEventListener("click", ev => {
    const b = ev.target.closest && ev.target.closest("[data-sh]"); if (!b || !shopSalon() && !["filter", "tag", "preset", "reset"].includes(b.dataset.sh)) return;
    const a = b.dataset.sh, id = b.dataset.id, L = state.lang;
    if (a === "filter"){ shop.filter = id; return renderShop(); }
    if (a === "tag"){ shop.tag = shop.tag === id ? "" : id; return renderShop(); }
    if (a === "preset"){ const [lo, hi] = String(id).split("|"); const same = shop.pmin === lo && shop.pmax === hi; shop.pmin = same ? "" : lo; shop.pmax = same ? "" : hi; return renderShop(); }
    if (a === "reset"){ shop.q = ""; shop.tag = ""; shop.skin = ""; shop.pmin = ""; shop.pmax = ""; shop.filter = "all"; return renderShop(); }
    if (a === "publish") return void shopPublish();
    if (a === "discard"){ if (window.confirm(sh("discq"))){ shop.draft = null; try { localStorage.removeItem(SHOP_DRAFT); } catch(e){} shop.edit = ""; renderShop(); } return; }
    if (a === "add"){ const d = shopDraft(), nid = "nieuw-" + Date.now().toString(36); d.unshift({ id: nid, name: sh("newp"), desc: "", ingr: "", cat: shop.filter === "all" ? "verzorging" : shop.filter, skin: "", tags: [], photos: [], status: "concept", price: null, qty: null, photo: "" }); shop.edit = nid; shop.q = ""; shop.tag = ""; shop.skin = ""; shop.pmin = ""; shop.pmax = ""; shopSaveDraft(); renderShop(); const ec = $("#shopList"); if (ec && ec.scrollIntoView) ec.scrollIntoView({ block:"start" }); return; }
    if (a === "catup" || a === "catdown"){ shop.catOrder = shopMove(shopCatOrder(), id, a === "catup" ? -1 : 1); shopSaveOrder(); return renderShop(); }
    if (a === "skinup" || a === "skindown"){ shop.skinOrder = shopMove(shopSkinOrder(), id, a === "skinup" ? -1 : 1); shopSaveOrder(); return renderShop(); }
    if (a === "catadd" || a === "skinadd"){
      const el = $(a === "catadd" ? "#shNewCat" : "#shNewSkin"), lb = ((el || {}).value || "").trim().slice(0, 40); if (!lb){ showToast("Typ eerst een naam."); return; }
      const c0 = shopCustomClean(shop.custom), k = a === "catadd" ? "cats" : "skins", all = (k === "cats" ? SHOP_CATS : SHOP_SKINS);
      if (c0[k].length >= (k === "cats" ? 12 : 20)){ showToast("Je kan niet meer toevoegen."); return; }
      if ((k === "cats" ? SHOP_CATS : SHOP_SKINS).some(x => (k === "cats" ? shopCatLabel(x) : shopSkinLabel(x)).toLowerCase() === lb.toLowerCase())){ showToast("Die naam bestaat al."); return; }
      c0[k].push({ id:"c-" + shopSlug(lb) + "-" + Math.random().toString(36).slice(2, 5), label:lb }); shopApplyCustom(c0); shopSaveOrder(); return renderShop(); }
    if (a === "catdel" || a === "skindel"){
      const k = a === "catdel" ? "cats" : "skins", used = shopDraft().filter(i => (k === "cats" ? i.cat : i.skin) === id).length;
      if (used){ showToast("Er staan nog " + used + " product(en) in. Verplaats ze eerst naar een andere groep."); return; }
      if (!window.confirm("Deze groep verwijderen?")) return;
      const c0 = shopCustomClean(shop.custom); c0[k] = c0[k].filter(x => x.id !== id); shopApplyCustom(c0); shopSaveOrder(); return renderShop(); }
    if (a === "az"){ const d0 = shopDraft(); d0.sort((x, y) => x.name.localeCompare(y.name, "nl")); shopSaveDraft(); return renderShop(); }
    const d = shopDraft(), it = d.find(x => x.id === id);
    if (a === "mvup" || a === "mvdown"){ if (!it) return; const grp = d.filter(x => x.cat === it.cat && (it.cat !== "verzorging" || x.skin === it.skin)), gi = grp.indexOf(it), oth = grp[gi + (a === "mvup" ? -1 : 1)]; if (oth){ const p = d.indexOf(it), q = d.indexOf(oth); d[p] = oth; d[q] = it; shopSaveDraft(); } return renderShop(); }
    if (a === "cancel"){ drClear("shop-edit:" + shop.edit); shop.edit = ""; return renderShop(); }
    if (!it) return;
    if (a === "edit"){ shop.edit = id; return renderShop(); }
    if (a === "save"){ shopFromForm(it); drClear("shop-edit:" + id); shop.edit = ""; shopSaveDraft(); return renderShop(); }
    if (a === "inc"){ it.qty = (it.qty || 0) + 1; if (it.status === "uitverkocht") it.status = "beschikbaar"; }
    if (a === "dec"){ it.qty = Math.max(0, (it.qty || 0) - 1); if (it.qty === 0) it.status = "uitverkocht"; }
    if (a === "sold"){ it.status = it.status === "uitverkocht" ? "beschikbaar" : "uitverkocht"; if (it.status === "beschikbaar" && it.qty === 0) it.qty = null; }
    if (a === "del"){ if (!window.confirm(sh("delq") + "\n" + it.name)) return; d.splice(d.indexOf(it), 1); }
    if (a === "photo"){ shop.photoFor = id; shop.photoSlot = "main"; const fi = $("#shPhoto"); if (fi) fi.click(); return; }
    if (a === "photo2"){ if ((it.photos || []).length >= 4){ showToast(sh("photo_err")); return; } shop.photoFor = id; shop.photoSlot = "extra"; const fi = $("#shPhoto"); if (fi) fi.click(); return; }
    if (a === "photodel"){ const n = Number(b.dataset.n); if (Array.isArray(it.photos) && n >= 0 && n < it.photos.length) it.photos.splice(n, 1); }
    shopSaveDraft(); renderShop();
  });
  document.addEventListener("change", ev => {
    const fi = ev.target; if (!fi || fi.id !== "shPhoto" || !shopSalon() || !fi.files || !fi.files[0]) return;
    const f0 = fi.files[0], rd = new FileReader();
    rd.onload = () => { const im = new Image(); im.onload = () => {
      try {
        const sc = Math.min(1, 900 / Math.max(im.width, im.height)), c = document.createElement("canvas");
        c.width = Math.round(im.width * sc); c.height = Math.round(im.height * sc); c.getContext("2d").drawImage(im, 0, 0, c.width, c.height);
        let q = 0.82, du = c.toDataURL("image/jpeg", q); while (du.length > 330000 && q > 0.45){ q -= 0.1; du = c.toDataURL("image/jpeg", q); }   // keep each photo small
        if (!/^data:image\/jpeg/.test(du)) throw new Error("jpeg");
        const it = shopDraft().find(x => x.id === shop.photoFor); if (it){ if (shop.photoSlot === "extra") it.photos = (it.photos || []).concat(du).slice(0, 4); else it.photo = du; shopSaveDraft(); renderShop(); }
      } catch(e){ showToast(sh("photo_err")); } fi.value = "";
    }; im.onerror = () => { showToast(sh("photo_err")); fi.value = ""; }; im.src = String(rd.result); };
    rd.readAsDataURL(f0);
  });
  function shopPhotoProbe(sp, p, n){   // retry a repo photo a few times (GitHub Pages needs a minute to publish it)
    if (n >= 4){ sp.textContent = sh("nophoto"); return; }
    setTimeout(() => {
      const pr = new Image();
      pr.onload = () => { if (!sp.isConnected) return; const im = document.createElement("img"); im.src = pr.src; im.dataset.p = p; im.dataset.n = "9"; im.alt = ""; im.referrerPolicy = "no-referrer"; sp.replaceWith(im); };
      pr.onerror = () => shopPhotoProbe(sp, p, n + 1);
      pr.src = p + "?r=" + Date.now();
    }, n === 0 ? 3000 : 15000 * n);
  }
  document.addEventListener("error", ev => {   // v201b: a photo that does not load never shows a broken icon
    const im = ev.target; if (!im || im.tagName !== "IMG" || !im.closest || !im.closest("#shopBody")) return;
    const p = im.getAttribute("data-p") || "", local = p && shopPhotoMap()[p];
    if (local && im.src !== local){ im.src = local; return; }
    const sp = document.createElement("span"); sp.className = "shop-card__nophoto"; sp.textContent = p.indexOf("assets/") === 0 ? "…" : sh("nophoto");
    im.replaceWith(sp); if (p.indexOf("assets/") === 0) shopPhotoProbe(sp, p, 0);
  }, true);

  /* ===== v213: algemene zoekfunctie (verkoophoek, zepen, cadeaubon, nieuwsbrief, prijslijst, ingrediënten, …) ===== */
  const GS = {
    nl:{ title:"Zoeken", hint:"Zoek in de hele app: producten, cadeaubon, zepen, nieuwsbrief, prijzen, ingrediënten…", ph:"Wat zoek je?", none:"Niets gevonden. Probeer een ander woord.", shop:"Verkoophoekje", gift:"Cadeaubon", news:"Nieuwsbrief", soap:"Zepen", price:"Prijslijst", ingr:"Ingrediënten & allergieën", advent:"Adventskalender", stamp:"Stempelkaart", find:"Zo vind je me & parkeren", rules:"Huisregels", photo:"Fotomoment", prod:"Product", treat:"Behandeling", sec_static:"Snel naar", sec_shop:"In het verkoophoekje", sec_price:"In de prijslijst", sec_ingr:"Ingrediënten",
      d_shop:"Verzorging, zepen en boeketten, met filters.", d_gift:"Geef een behandeling cadeau.", d_news:"Schrijf je in voor nieuws en acties.", d_soap:"Handgemaakte zepen uit het verkoophoekje.", d_price:"Alle behandelingen en prijzen.", d_ingr:"Wat zit er in mijn product?", d_advent:"Elke dag een verrassing in december.", d_stamp:"Spaar stempels voor korting.", d_find:"Adres, route en parkeren.", d_rules:"Afspraken in de salon.", d_photo:"Deel een foto van je moment.",
      k_shop:"verkoophoek verkoophoekje webshop shop winkel producten product kopen bestellen boeket boeketten verzorging serum ampul", k_gift:"cadeaubon cadeau bon voucher gift kado geschenk", k_news:"nieuwsbrief newsletter mail inschrijven abonneren e-mail acties", k_soap:"zeep zepen handzeep soap savon handgemaakt", k_price:"prijs prijzen prijslijst tarief tarieven kost price prix behandelingen", k_ingr:"ingredient ingredienten ingrediënt ingrediënten allergie allergieen allergieën inci samenstelling allergen", k_advent:"advent adventskalender kalender calendar avent", k_stamp:"stempel stempelkaart loyaliteit spaarkaart stamp tampon", k_find:"locatie adres waar parkeren parking route vinden find adresse", k_rules:"huisregels regels afspraken rules reglement", k_photo:"foto fotomoment photo picture" },
    en:{ title:"Search", hint:"Search the whole app: products, gift card, soaps, newsletter, prices, ingredients…", ph:"What are you looking for?", none:"Nothing found. Try another word.", shop:"Shop corner", gift:"Gift card", news:"Newsletter", soap:"Soaps", price:"Price list", ingr:"Ingredients & allergies", advent:"Advent calendar", stamp:"Stamp card", find:"Find me & parking", rules:"House rules", photo:"Photo moment", prod:"Product", treat:"Treatment", sec_static:"Quick links", sec_shop:"In the shop corner", sec_price:"In the price list", sec_ingr:"Ingredients",
      d_shop:"Skincare, soaps and bouquets, with filters.", d_gift:"Give a treatment as a gift.", d_news:"Sign up for news and offers.", d_soap:"Handmade soaps from the shop corner.", d_price:"All treatments and prices.", d_ingr:"What is in my product?", d_advent:"A surprise every day in December.", d_stamp:"Collect stamps for a discount.", d_find:"Address, route and parking.", d_rules:"Agreements in the salon.", d_photo:"Share a photo of your moment." },
    fr:{ title:"Rechercher", hint:"Cherchez dans toute l’appli : produits, bon cadeau, savons, newsletter, prix, ingrédients…", ph:"Que cherchez-vous ?", none:"Rien trouvé. Essayez un autre mot.", shop:"Coin boutique", gift:"Bon cadeau", news:"Newsletter", soap:"Savons", price:"Liste de prix", ingr:"Ingrédients & allergies", advent:"Calendrier de l’Avent", stamp:"Carte de tampons", find:"Comment me trouver & parking", rules:"Règlement intérieur", photo:"Moment photo", prod:"Produit", treat:"Soin", sec_static:"Accès rapide", sec_shop:"Dans le coin boutique", sec_price:"Dans la liste de prix", sec_ingr:"Ingrédients",
      d_shop:"Soins, savons et bouquets, avec filtres.", d_gift:"Offrez un soin.", d_news:"Inscrivez-vous aux nouveautés et offres.", d_soap:"Savons faits main du coin boutique.", d_price:"Tous les soins et prix.", d_ingr:"Que contient mon produit ?", d_advent:"Une surprise chaque jour en décembre.", d_stamp:"Collectez des tampons pour une réduction.", d_find:"Adresse, itinéraire et parking.", d_rules:"Règles au salon.", d_photo:"Partagez une photo de votre moment." }
  };
  const gs = k => ((GS[state.lang] || {})[k]) || GS.nl[k] || k;
  const gsNorm = s => String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const gsName = x => (x && typeof x === "object") ? (x[state.lang] || x.nl || "") : String(x || "");
  function gsHit(words, text){ const t0 = gsNorm(text); return words.every(w => t0.includes(w)); }
  function gsOpen(kind, v){
    if (kind === "shop"){ shop.filter = "all"; shop.q = v || ""; shop.tag = ""; shop.skin = ""; shop.pmin = ""; shop.pmax = ""; return goTo("shop"); }
    if (kind === "soap"){ shop.filter = "zepen"; shop.q = ""; shop.tag = ""; shop.skin = ""; shop.pmin = ""; shop.pmax = ""; return goTo("shop"); }
    if (kind === "gift") return goTo("giftcard");
    if (kind === "advent") return goTo("advent");
    if (kind === "stamp") return goTo("stampcard");
    if (kind === "find") return goTo("findme");
    if (kind === "rules") return goTo("houserules");
    if (kind === "photo") return goTo("photomoment");
    if (kind === "price"){ goTo("pricelist"); const ps = $("#priceSearch"); if (ps){ ps.value = v || ""; renderPriceList(); } return; }
    if (kind === "ingr"){ if (typeof ingrAllowed === "function" && ingrAllowed()){ ingr.q = v || ""; goTo("ingredients"); } return; }
    if (kind === "news"){ goTo("welcome"); setTimeout(() => { const c = $("#newsletterCard"); if (c) c.scrollIntoView({ behavior:"smooth", block:"center" }); }, 250); }
  }
  function gsRender(){
    const out = $("#gsResults"); if (!out) return;
    const q = (($("#gsInput") || {}).value || "").trim(), words = gsNorm(q).split(/\s+/).filter(Boolean).slice(0, 5);
    const ttl = $("#gsTitle"), hint = $("#gsHint"), inp = $("#gsInput");
    if (ttl) ttl.textContent = gs("title"); if (hint) hint.textContent = gs("hint"); if (inp) inp.placeholder = gs("ph");
    if (!words.length){ out.innerHTML = ""; return; }
    const btn = (kind, v, icon, title, desc, tag) => `<button type="button" class="gs-hit" data-gs="${kind}" data-v="${esc(v || "")}"><span class="gs-hit__i">${icon}</span><span class="gs-hit__t"><b>${esc(title)}</b>${tag ? ` <em>${esc(tag)}</em>` : ""}<small>${esc(desc || "")}</small></span></button>`;
    const sect = (name, items) => items.length ? `<p class="gs-sec">${esc(name)}</p>${items.join("")}` : "";
    const stat = [["shop","🛍️"],["gift","🎁"],["news","☕"],["soap","🧼"],["price","💶"],["ingr","🧾"],["advent","🎄"],["stamp","☕"],["find","📍"],["rules","📋"],["photo","📸"]]
      .filter(([k]) => gsHit(words, [GS.nl["k_" + k], gs(k), gs("d_" + k), (GS.nl[k])].join(" ")) && (k !== "ingr" || (typeof ingrAllowed === "function" && ingrAllowed())))
      .map(([k, ic]) => btn(k, k === "shop" || k === "price" || k === "ingr" ? q : "", ic, gs(k), gs("d_" + k)));
    const shopHits = (shop.pub || []).filter(i => i.status !== "concept" && gsHit(words, i.name + " " + i.desc + " " + i.ingr)).slice(0, 8)
      .map(i => btn("shop", i.name, i.cat === "zepen" ? "🧼" : "🧴", i.name, i.price ? shopMoney(i.price) : "", i.status === "uitverkocht" ? sh("soldout") : ""));
    let priceHits = [];
    try { PRICE_LIST.forEach(sec => bhItemsFor(sec).forEach(it => { if (priceHits.length < 8 && gsHit(words, [it.n.nl, it.n.en, it.n.fr, it.d && it.d.nl].join(" "))) priceHits.push(btn("price", gsName(it.n), "💆", gsName(it.n), [it.price, it.time].filter(Boolean).join(" · "))); })); } catch(e){ /* ignore */ }
    let ingrHits = [];
    try { if (typeof ingrAllowed === "function" && ingrAllowed() && typeof SALON_PRODUCTS !== "undefined") Object.keys(SALON_PRODUCTS).forEach(id => { const p = SALON_PRODUCTS[id]; if (ingrHits.length < 6 && gsHit(words, gsName(p.name) + " " + (p.inci || ""))) ingrHits.push(btn("ingr", gsName(p.name), "🧾", gsName(p.name), "")); }); } catch(e){ /* ignore */ }
    const html = sect(gs("sec_static"), stat) + sect(gs("sec_shop"), shopHits) + sect(gs("sec_price"), priceHits) + sect(gs("sec_ingr"), ingrHits);
    out.innerHTML = html || `<p class="step__hint">${esc(gs("none"))}</p>`;
  }
  document.addEventListener("change", ev => { const el = ev.target; if (el && el.id === "accF_dex"){ const pc = accDexPct(el.value), pe = $("#accF_prof"); if (pc !== null && pe) pe.value = String(pc); } });
  document.addEventListener("input", ev => { if (ev.target && ev.target.id === "gsInput") gsRender(); });
  document.addEventListener("click", ev => {
    const b = ev.target.closest && ev.target.closest("[data-gs]"); if (!b) return;
    gsOpen(b.dataset.gs, b.dataset.v);
  });
  function gsStart(){ goTo("search"); Promise.resolve(shopLoad()).catch(() => {}).then(gsRender); gsRender(); setTimeout(() => { const i = $("#gsInput"); if (i) i.focus(); }, 150); }
  setTimeout(() => { shopLoad(); handleStampHash(); }, 0);

  document.addEventListener("click", popClick);
  document.addEventListener("change", ev => {   // v199: restore from a .txt/.json file (long backups are awkward to paste on a phone)
    const fi = ev.target; if (!fi || fi.id !== "popFile" || !actSalon() || !fi.files || !fi.files[0]) return;
    const rd = new FileReader(), L = state.lang, f0 = fi.files[0];
    if (f0.size > 2 * 1024 * 1024){ fi.value = ""; showToast(t("pop_restore_bad", L)); return; }   // v200: a backup is a few KB; refuse huge files
    rd.onload = () => { fi.value = "";   /* v200: allow picking the same file again */ try { const d = JSON.parse(String(rd.result || "")); if (!d || !Array.isArray(d.e)) throw new Error("x"); if (!window.confirm(t("pop_restore_ask2", L))) return; POP.data = popClean(d); popSave(); renderPriceList(); showToast(t("pop_restored", L)); } catch(e){ showToast(t("pop_restore_bad", L)); } };
    rd.readAsText(fi.files[0]);
  });
  document.addEventListener("change", bhChange);
  (async function bhLoadPublic(){
    try {
      BH.loc = bhLocal(); bhApplyTreatPrices();
      const res = await fetch(BH_FILE + "?t=" + Date.now(), { cache:"no-store" });
      if (res.ok){ const j = await res.json(); BH.pub = bhClean(j); try { localStorage.setItem(BH_CACHE, JSON.stringify(BH.pub)); } catch(e){ /* ignore */ } }
    } catch(e){ /* offline or no file yet */ }
    bhRefresh();
  })();

  /* the actions as ONE list (price list = home screen + the ones that are not active now, for Sandra) */
  /* v255: lange uitleg bij een prijslijn is in- en uitklapbaar ("Meer info"); korte teksten blijven gewoon zichtbaar */
  function priceMore(it, lang){
    const d = (it.d && it.d[lang]) || "", n = (it.note && it.note[lang]) || "";
    if (d.length + n.length <= 90) return `<div class="price-item__meta">${[it.time, d].filter(Boolean).join(" · ")}</div>${n ? `<div class="price-item__note">${n}</div>` : ""}`;
    const lab = { nl:"Meer info", en:"More info", fr:"Plus d'infos" }[lang] || "Meer info";
    return `<div class="price-item__meta">${it.time || ""}</div><details class="price-more"><summary>${lab}</summary>${d ? `<div class="price-item__meta">${d}</div>` : ""}${n ? `<div class="price-item__note">${n}</div>` : ""}</details>`;
  }
  function priceActionsHtml(today){
    const L = state.lang, hid = actHiddenSet();
    let offerTxt = ""; try { offerTxt = actOfferText(hid); } catch(e){}
    const row = (icon, name, text) => `<li class="price-item"><div class="price-item__main"><span class="price-item__name">${icon} ${name}</span></div>${text ? `<div class="price-item__note">${text}</div>` : ""}</li>`;
    const act = activeActionsNow(today).filter(a => !hid.has("a:" + a.id) && !(a.dupWith && offerTxt && a.dupWith.test(offerTxt)));
    const on = new Set(act.map(a => a.id)), rows = [];
    act.filter(a => a.yearly).forEach(a => rows.push(row(a.icon || "🎁", actionFill(a.title[L] || a.title.nl, a, L), actionFill(a.text[L] || a.text.nl, a, L))));
    try {
      (actJanOnly(today) ? [] : newsSplit().specials.filter(p => !hid.has("p:" + p.url))).forEach(p => {
        const safe = newsSafeUrl(p.url); if (!safe) return;
        const ln = newsOfferLine(p);
        rows.push(row("🍂", esc(newsShortTitle(p.title)), (ln.html ? ln.rest : esc(ln.rest)) + ` <a class="offer-line__more" href="${esc(safe)}" target="_blank" rel="noopener noreferrer">${t("specials_more", L)}</a>`));
      });
    } catch(e){ /* no news yet */ }
    act.filter(a => !a.yearly).forEach(a => rows.push(row(a.icon || "🎁", actionFill(a.title[L] || a.title.nl, a, L), actionFill(a.text[L] || a.text.nl, a, L))));
    bhActsActive(today).forEach(a => rows.push(row(a.icon, a.title.nl, a.text.nl)));
    let off = "";
    if (actSalon()){
      const names = [];
      (typeof CURRENT_ACTIONS === "undefined" ? [] : CURRENT_ACTIONS).filter(a => !a.soldOut && !on.has(a.id)).forEach(a => {
        const raw = String((a.title && (a.title[L] || a.title.nl)) || a.id), nm = /\{(value|treat2?)\}/.test(raw) ? raw.split(":")[0].trim() : raw;
        const w = actionWindow(a, today), why = hid.has("a:" + a.id) ? t("act_hidden", L) : (w && w.dealFrom ? t("bh_from", L) + " " + actionFmt(w.dealFrom, L) : t("act_off_season", L));
        names.push(`<li>${esc(nm)} <em>(${esc(why)})</em></li>`);
      });
      try { newsSplit().specials.filter(p => hid.has("p:" + p.url)).forEach(p => names.push(`<li>🍂 ${esc(newsPlainTitle(p.title))} <em>(${esc(t("act_hidden", L))})</em></li>`)); } catch(e){}
      if (names.length) off = `<p class="price-section__note">${t("bh_inactive", L)}</p><ul class="bh-off">${names.join("")}</ul>`;
    }
    if (!rows.length && !off) return "";
    return `<details class="price-section price-section--actions" data-sec="_actions" open>
        <summary><span class="price-section__icon" aria-hidden="true"></span><span class="price-section__title">${t("pricelist_actions", L)}</span><span class="price-section__count">${rows.length}</span></summary>
        <ul class="price-items">${rows.join("")}</ul>${off}
      </details>`;
  }

  /* ---------------- ACTIES BEHEREN (v194) ----------------
     Sandra can hide an action card (or a WordPress offer line) herself, in
     the app: salon mode (key or preview link) shows "⚙️ Acties beheren" under
     the action cards. The hidden list is published as acties-beheer.json in
     the site repo (same GitHub key as the gift vouchers), so every visitor
     sees the change. Keys: "a:<action id>" and "p:<WordPress post url>".
     Extra: an action with dupWith (data.js) disappears by itself when a
     WordPress offer line already says the same (no double €50 action). */
  var ACT_ST = { pub:null, loc:null, open:false, busy:false };   // var: safe if renderActions runs before this line
  const ACT_FILE = "acties-beheer.json", ACT_KEY = "bc_act_hide_v1";
  function actCleanList(v){ return (Array.isArray(v) ? v : []).filter(k => typeof k === "string" && /^[ap]:/.test(k) && k.length <= 400).slice(0, 60); }
  function actLocal(){ try { const v = JSON.parse(localStorage.getItem(ACT_KEY) || "null"); return v ? actCleanList(v) : null; } catch(e){ return null; } }
  function actSaveLocal(){ try { if (ACT_ST.loc) localStorage.setItem(ACT_KEY, JSON.stringify(ACT_ST.loc)); else localStorage.removeItem(ACT_KEY); } catch(e){ /* ignore */ } }
  function actHiddenList(){ try { return (ACT_ST && (ACT_ST.loc || ACT_ST.pub)) || []; } catch(e){ return []; } }
  function actHiddenSet(){ return new Set(actHiddenList()); }
  function actSalon(){ try { return !!(hasSalonKey() || ingrSandra()); } catch(e){ return false; } }
  (async function actLoadPublic(){
    try {
      ACT_ST.loc = actLocal();
      const res = await fetch(ACT_FILE + "?t=" + Date.now(), { cache:"no-store" });
      if (!res.ok) return;
      const j = await res.json();
      ACT_ST.pub = actCleanList(j && j.hide);
      renderActions();
    } catch(e){ /* offline or no file yet */ }
  })();
  async function actPublish(silent){
    const L = state.lang, tok = (() => { try { return localStorage.getItem(GIFT_GH_KEY) || ""; } catch(e){ return ""; } })();
    if (!tok){ showToast(t("act_pub_nokey", L)); return false; }
    const { owner, repo } = giftRepo();
    if (!owner || !repo){ if (!silent) showToast(t("gift_live_norepo", L)); return false; }
    if (ACT_ST.busy) return false;
    ACT_ST.busy = true;
    const list = actHiddenList().slice(), out = { v:1, u: new Date().toISOString(), hide: list };
    const api = `https://api.github.com/repos/${owner}/${repo}/contents/${ACT_FILE}`;
    const H = { Authorization: "Bearer " + tok, Accept: "application/vnd.github+json" };
    let ok = false, err = "";
    for (let attempt = 0; attempt < 2 && !ok; attempt++){
      try {
        let sha;
        const g = await fetch(api, { headers: H, cache:"no-store" });
        if (g.ok) sha = (await g.json()).sha; else if (g.status !== 404){ err = "GET " + g.status; continue; }
        const p = await fetch(api, { method:"PUT", headers: { ...H, "Content-Type":"application/json" },
          body: JSON.stringify({ message: "Acties beheerd (app)", content: giftToken64(JSON.stringify(out, null, 1)), ...(sha ? { sha } : {}) }) });
        if (p.ok) ok = true; else err = "PUT " + p.status;
      } catch(e){ err = String(e && e.message || e); }
    }
    ACT_ST.busy = false;
    if (ok){ ACT_ST.pub = list; ACT_ST.loc = null; actSaveLocal(); renderActions(); }
    showToast(t(ok ? "act_pub_ok" : "act_pub_fail", L).replace("{e}", err));
    return ok;
  }
  function actClick(e){
    const b = e.currentTarget, a = b.dataset.act;
    if (a === "panel"){ ACT_ST.open = !ACT_ST.open; renderActions(); return; }
    if (a === "toggle"){
      const key = b.dataset.key || ""; if (!/^[ap]:/.test(key)) return;
      const cur = new Set(actHiddenList());
      if (cur.has(key)) cur.delete(key); else cur.add(key);
      ACT_ST.loc = actCleanList([...cur]); actSaveLocal(); renderActions(); actPublish(true);
    }
  }
  // plain text of the WordPress offer lines that are visible now (to spot an action that is shown twice)
  function actOfferText(hid){
    try {
      if (typeof news === "undefined" || !news.posts) return "";
      return newsSplit().specials.filter(p => !hid.has("p:" + p.url)).map(p => newsPlainTitle(p.title) + " " + JSON.stringify(p.offer || {}) + " " + JSON.stringify(p.facts || {})).join(" ");
    } catch(e){ return ""; }
  }
  function actManageHtml(today){
    const L = state.lang, hid = actHiddenSet(), open = ACT_ST && ACT_ST.open;
    let html = `<div class="act-manage"><button type="button" class="btn btn--sm btn--outline" data-act="panel">⚙️ ${t("act_manage", L)}</button>`;
    if (open){
      const rows = [];
      (typeof CURRENT_ACTIONS === "undefined" ? [] : CURRENT_ACTIONS).filter(a => !a.soldOut).forEach(a => {
        const w = actionWindow(a, today), on = !!(w && (!w.from || today >= w.from) && (!w.until || today <= w.until));
        const raw = String((a.title && (a.title[L] || a.title.nl)) || a.id);
        const name = /\{(value|treat2?)\}/.test(raw) ? raw.split(":")[0].trim() : raw;   // e.g. "Vaderdagactie" instead of "Vaderdagactie: … korting op een … of …"
        rows.push({ key:"a:" + a.id, name, sub: on ? "" : t("act_off_season", L) });
      });
      try { newsSplit().specials.forEach(p => rows.push({ key:"p:" + p.url, name:"🍂 " + newsPlainTitle(p.title), sub:"" })); } catch(e){ /* no news yet */ }
      html += `<p class="ingr-muted">${t("act_manage_intro", L)}</p><ul class="act-list">` + rows.map(r => {
        const h = hid.has(r.key);
        return `<li class="act-row${h ? " is-hidden" : ""}"><span class="act-row__name">${esc(r.name)}${r.sub ? ` <em>(${esc(r.sub)})</em>` : ""}${h ? ` <b>— ${t("act_hidden", L)}</b>` : ""}</span>
          <button type="button" class="btn btn--sm ${h ? "btn--primary" : "btn--outline"}" data-act="toggle" data-key="${esc(r.key)}">${h ? t("act_show", L) : t("act_hide", L)}</button></li>`;
      }).join("") + `</ul>`;
    }
    return html + `</div>`;
  }

  /* Current actions (data.js → CURRENT_ACTIONS): date-windowed, bilingual */
  // Shown on the welcome screen (so everyone sees the promo before
  // starting) and again on the result screen, right before booking.
  function renderActions(){
    const wraps = [$("#actionsBlock"), $("#actionsBlockWelcome")].filter(Boolean);
    if (!wraps.length || typeof CURRENT_ACTIONS === "undefined") return;
    const wrap = { set innerHTML(html){ wraps.forEach(w => { w.innerHTML = html; w.hidden = !html.trim(); }); } };
    let today;
    try { today = seasonTodayKey(); } catch(e){ today = todayKey(); }   // preview: follows the chosen date
    const lang = state.lang;
    const hid = actHiddenSet();
    const offerTxt = actOfferText(hid);
    const active = activeActionsNow(today).filter(a => !hid.has("a:" + a.id) && !(a.dupWith && offerTxt && a.dupWith.test(offerTxt)));
    const fill = (txt, a) => actionFill(txt, a, lang);
    const card = a => `
      <div class="action-card${a.yearly ? " action-card--" + esc(a.id) : ""}">
        <span class="action-card__icon" aria-hidden="true">${a.icon || "🎁"}</span>
        <div class="action-card__body">
          <p class="action-card__title">${fill(a.title[lang] || a.title.nl, a)}</p>
          <p class="action-card__text">${fill(a.text[lang] || a.text.nl, a)}</p>
        </div>
      </div>`;
    let offers = "";
    try { offers = actJanOnly(today) ? "" : newsActionsCardHtml(); } catch(e){ offers = ""; }
    const inner = active.filter(a => a.yearly).map(card).join("") + offers + active.filter(a => !a.yearly).map(card).join("") + (actJanOnly(today) ? "" : bhActsActive(today).map(card).join(""));
    const manage = actSalon() ? actManageHtml(today) : "";
    wrap.innerHTML = (inner.trim() || manage) ? `<p class="actions-block__label">${t("actions_now_label", lang)}</p>` + inner + manage : "";
    wraps.forEach(w => w.querySelectorAll("[data-act]").forEach(b => b.addEventListener("click", actClick)));
    wraps.forEach(w => w.querySelectorAll("[data-offer-link]").forEach(x => x.addEventListener("click", () => trackEvent("offer-open"))));
    wraps.forEach(w => w.querySelectorAll("[data-offer-book]").forEach(x => x.addEventListener("click", () => trackEvent("offer-whatsapp"))));
  }
  // active actions today (yearly ones first); soldOut stops an action everywhere
  // v255: in januari 2027 zijn alle andere acties weg; enkel de voetobservatie (Podotracks) blijft
  function actJanOnly(today){ try { return typeof actionIsOn === "function" && actionIsOn("voetobs2027", today); } catch(e){ return false; } }
  function activeActionsNow(today){
    if (typeof CURRENT_ACTIONS === "undefined") return [];
    if (actJanOnly(today)) return CURRENT_ACTIONS.filter(a => a.id === "voetobs2027" && !a.soldOut);
    return CURRENT_ACTIONS.filter(a => !a.soldOut).map(a => actionWindow(a, today)).filter(a => a && (!a.from || today >= a.from) && (!a.until || today <= a.until))
      .sort((x, y) => (y.yearly ? 1 : 0) - (x.yearly ? 1 : 0));
  }
  function actionFill(txt, a, lang){
    return String(txt || "").replace(/\{value\}/g, lang === "fr" ? String(a.value || "").replace("%", " %") : (a.value || ""))
      .replace(/\{treat\}/g, a.treat ? esc(a.treat[lang] || a.treat.nl) : "")
      .replace(/\{treat2\}/g, a.treat2 ? esc(a.treat2[lang] || a.treat2.nl) : "")
      .replace(/\{from\}/g, actionFmt(a.dealFrom, lang)).replace(/\{until\}/g, actionFmt(a.until, lang));
  }
  // yearly actions (e.g. Valentine): work out this year's weekends
  function actionWindow(a, today){
    if (!a.yearly) return a;
    const y = a.yearly, base = Number(today.slice(0, 4));
    const key = dt => `${dt.getUTCFullYear()}-${String(dt.getUTCMonth()+1).padStart(2,"0")}-${String(dt.getUTCDate()).padStart(2,"0")}`;
    const anchorMD = year => y.anchor === "mothersday" ? actionNthSunday(year, 5, 2)
      : y.anchor === "fathersday" ? actionNthSunday(year, 6, 2) : y.anchorMD;
    const win = year => {
      const [m, d] = anchorMD(year).split("-").map(Number);
      const anchor = new Date(Date.UTC(year, m - 1, d));
      const sat0 = new Date(anchor.getTime() - ((anchor.getUTCDay() + 1) % 7) * 864e5);   // Saturday of the Valentine weekend
      const first = new Date(sat0.getTime() - 7 * (y.weekendsBefore || 0) * 864e5);
      const last = new Date(sat0.getTime() + (7 * (y.weekendsAfter || 0) + 1) * 864e5);   // a Sunday
      return { from: key(new Date(first.getTime() - (y.showDaysBefore || 0) * 864e5)), dealFrom: key(first), until: key(last) };
    };
    let w = win(base), yr = base;
    if (today > w.until){ w = win(base + 1); yr = base + 1; }
    return Object.assign({}, a, w, { treat: actionMassage(a, yr), treat2: actionExtra(a, yr) });
  }
  function actionNthSunday(year, month, n){            // e.g. 2nd Sunday of May → "05-09"
    const first = new Date(Date.UTC(year, month - 1, 1)).getUTCDay();
    const day = 1 + ((7 - first) % 7) + 7 * (n - 1);
    return `${String(month).padStart(2,"0")}-${String(day).padStart(2,"0")}`;
  }
  // the one massage of this action for this year (changes every year by itself)
  function actionMassage(a, year){
    if (!a.massage || typeof ADVENT !== "object" || !ADVENT.autoFill) return null;
    const list = ADVENT.autoFill.massages.filter(x => !BC_UNAVAILABLE.has(x.id));
    if (!list.length) return null;
    const own = a.massage.byYear && a.massage.byYear[year];
    const m = (own && list.find(x => x.id === own)) || list[((year + (a.massage.offset || 0)) % list.length + list.length) % list.length];
    return m ? { nl:m.nl, en:m.en, fr:m.fr, id:m.id } : null;
  }
  // the one other (non-massage) treatment of this action for this year
  function actionExtra(a, year){
    if (!a.extra || typeof ACTION_EXTRA_TREATMENTS === "undefined" || !ACTION_EXTRA_TREATMENTS.length) return null;
    const list = ACTION_EXTRA_TREATMENTS.filter(x => !BC_UNAVAILABLE.has(x.id));
    if (!list.length) return null;
    const own = a.extra.byYear && a.extra.byYear[year];
    const x = (own && list.find(e => e.id === own)) || list[((year + (a.extra.offset || 0)) % list.length + list.length) % list.length];
    return x ? { nl:x.nl, en:x.en, fr:x.fr, id:x.id } : null;
  }
  function actionFmt(k, lang, withYear){
    if (!k) return "";
    const [y, m, d] = k.split("-").map(Number);
    const o = { weekday:"long", day:"numeric", month:"long" };
    if (withYear) o.year = "numeric";
    try { return new Date(y, m - 1, d).toLocaleDateString(lang === "fr" ? "fr-BE" : lang === "en" ? "en-GB" : "nl-BE", o); }
    catch(e){ return `${d}/${m}`; }
  }

  function renderResultBlocks(){
    renderSkinFact();
    renderActions();
    renderUpsell();
    renderHouseRulesTeaser();
    const wrap = $("#resultBlocks");
    const m = state.match;
    if (!m) { wrap.innerHTML = ""; return; }
    const lang = state.lang;
    const homecare = resolveHomecareText(m.homecarePick, lang);
    const soapTip = resolveHomecareText(m.soapPick, lang);
    let homecareBody = homecare
      ? `<p class="result-block__product">${homecare.productName}</p><p>${homecare.usage}</p>`
      : `<p>${t("homecare_generic_tip", lang)}</p>`;
    if (soapTip){
      homecareBody += `<p class="result-block__soaptip"><span class="result-block__product">${t("homecare_soap_tip_label", lang)} ${soapTip.productName}</span><br>${soapTip.usage}</p>`;
    }

    // extra sun-care reinforcement specifically for hair-removal treatments
    let aftercareText = m.treatment.aftercare[lang];
    const HAIR_REMOVAL_IDS = ["oksel","been","rug","buik","borst"];
    if (HAIR_REMOVAL_IDS.includes(m.treatment.id)) {
      const sunTip = lang === "nl"
        ? "<br><br>⚠️ <strong>Zonadvies:</strong> vermijd directe zon of het solarium 24 uur na het ontharen, en gebruik nadien een hoge SPF om roodheid en pigmentvlekken te voorkomen."
        : lang === "fr"
        ? window.SUN_TIP_FR
        : "<br><br>⚠️ <strong>Sun advice:</strong> avoid direct sun or a sunbed for 24 hours after hair removal, and use a high SPF afterwards to prevent redness and pigmentation.";
      aftercareText += sunTip;
    }

    const priceRow = m.treatment.price
      ? `<div class="result-block">
          <div class="result-block__head"><span class="result-block__icon">💶</span><span class="result-block__title">${t("block_price", lang)}</span></div>
          <div class="result-block__body"><p class="result-block__product">${m.treatment.price}</p></div>
        </div>`
      : "";

    const cautionRow = m.treatment.caution
      ? `<div class="result-block result-block--caution">
          <div class="result-block__head"><span class="result-block__icon">⚠️</span><span class="result-block__title">${t("block_caution", lang)}</span></div>
          <div class="result-block__body"><p>${m.treatment.caution[lang]}</p></div>
        </div>`
      : "";

    wrap.innerHTML = `
      ${cautionRow}
      <div class="result-block">
        <div class="result-block__head"><span class="result-block__icon">🌟</span><span class="result-block__title">${t("block_benefits", lang)}</span></div>
        <div class="result-block__body"><p>${m.treatment.benefits[lang]}</p></div>
      </div>
      <div class="result-block">
        <div class="result-block__head"><span class="result-block__icon">💡</span><span class="result-block__title">${t("block_funfact", lang)}</span></div>
        <div class="result-block__body"><p>${m.treatment.funfact[lang]}</p></div>
      </div>
      <div class="result-block">
        <div class="result-block__head"><span class="result-block__icon">📋</span><span class="result-block__title">${t("block_aftercare", lang)}</span></div>
        <div class="result-block__body"><p>${aftercareText}</p></div>
      </div>
      <div class="result-block${m.homecare ? "" : " result-block--muted"}">
        <div class="result-block__head"><span class="result-block__icon">🛍️</span><span class="result-block__title">${t("block_homecare", lang)}</span></div>
        <div class="result-block__body">${homecareBody}${m.homecare ? `<p>${shopLinkBtn()}</p>` : ""}</div>
      </div>
      ${priceRow}`;
  }


  /* ---------------- canvas composite ---------------- */
  let logoImg = null;
  function loadLogo(){
    return new Promise(resolve => {
      if (logoImg) return resolve(logoImg);
      const img = new Image();
      img.onload = () => { logoImg = img; resolve(img); };
      img.src = "assets/logo-transparent.png";
    });
  }

  /* ---------------- manga filters (client-side only) ----------------
     "Manga" (black & white) and "Manga kleur" (colour). Both are computed
     in the browser: inked outlines, flat cel-shaded tones, dot screentone
     in the shadows, speed lines around the edges and a panel border.
     Nothing is uploaded. NB: a filter keeps the real face — it does not
     redraw it (no new anime eyes); that would need a generative AI model,
     i.e. an external, paid service. */
  function mangaBlur(input, w, h, sigma){
    const N = w * h, r = Math.max(1, Math.ceil(sigma * 2.5));
    const k = new Float32Array(2 * r + 1); let s = 0;
    for (let i = -r; i <= r; i++){ k[i + r] = Math.exp(-(i * i) / (2 * sigma * sigma)); s += k[i + r]; }
    for (let i = 0; i < k.length; i++) k[i] /= s;
    const tmp = new Float32Array(N), out = new Float32Array(N);
    for (let y = 0; y < h; y++){
      const row = y * w;
      for (let x = 0; x < w; x++){
        let v = 0;
        for (let i = -r; i <= r; i++){ const xx = x + i < 0 ? 0 : (x + i >= w ? w - 1 : x + i); v += input[row + xx] * k[i + r]; }
        tmp[row + x] = v;
      }
    }
    for (let y = 0; y < h; y++){
      for (let x = 0; x < w; x++){
        let v = 0;
        for (let i = -r; i <= r; i++){ const yy = y + i < 0 ? 0 : (y + i >= h ? h - 1 : y + i); v += tmp[yy * w + x] * k[i + r]; }
        out[y * w + x] = v;
      }
    }
    return out;
  }
  // box mean via an integral image: fast whatever the radius
  function mangaLocalMean(v, w, h, R){
    const integ = new Float64Array((w + 1) * (h + 1)), out = new Float32Array(w * h);
    for (let y = 0; y < h; y++){
      let rowSum = 0;
      for (let x = 0; x < w; x++){ rowSum += v[y * w + x]; integ[(y + 1) * (w + 1) + x + 1] = integ[y * (w + 1) + x + 1] + rowSum; }
    }
    for (let y = 0; y < h; y++){
      const y0 = Math.max(0, y - R), y1 = Math.min(h, y + R + 1);
      for (let x = 0; x < w; x++){
        const x0 = Math.max(0, x - R), x1 = Math.min(w, x + R + 1);
        out[y * w + x] = (integ[y1 * (w + 1) + x1] - integ[y0 * (w + 1) + x1] - integ[y1 * (w + 1) + x0] + integ[y0 * (w + 1) + x0]) / ((x1 - x0) * (y1 - y0));
      }
    }
    return out;
  }
  // shared analysis: luminance (auto-levelled), smoothed luminance, ink mask, local contrast
  function mangaAnalyse(src, w, h){
    const N = w * h, gray = new Float32Array(N);
    for (let i = 0, p = 0; p < N; i += 4, p++) gray[p] = (src[i] * 0.299 + src[i+1] * 0.587 + src[i+2] * 0.114) / 255;
    const hist = new Uint32Array(256);
    for (let p = 0; p < N; p++) hist[Math.min(255, (gray[p] * 255) | 0)]++;
    let lo = 0, hi = 255, acc = 0;
    for (let v = 0; v < 256; v++){ acc += hist[v]; if (acc > N * 0.01){ lo = v; break; } }
    acc = 0;
    for (let v = 255; v >= 0; v--){ acc += hist[v]; if (acc > N * 0.01){ hi = v; break; } }
    const range = Math.max(1, hi - lo) / 255, low = lo / 255;
    for (let p = 0; p < N; p++) gray[p] = Math.min(1, Math.max(0, (gray[p] - low) / range));
    const unit = Math.max(w, h) / 720;
    const smooth = mangaBlur(gray, w, h, 1.2 * unit);
    const g1 = mangaBlur(gray, w, h, 0.9 * unit), g2 = mangaBlur(gray, w, h, 1.44 * unit);
    const ink = new Uint8Array(N);
    for (let p = 0; p < N; p++) ink[p] = (g1[p] - 0.985 * g2[p]) < -0.009 ? 1 : 0;
    const local = mangaLocalMean(smooth, w, h, Math.round(22 * unit));
    const sorted = Float32Array.from(smooth).sort();
    return { gray, smooth, ink, local, unit, tBlack: sorted[Math.floor(N * 0.17)] };
  }
  // speed lines + panel border: returns true where the pixel must be ink-black
  function mangaDecorator(w, h, unit){
    const cx = w / 2, cy = h / 2, BUCKETS = 220, lines = [];
    let seed = 7;
    const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    for (let b = 0; b < BUCKETS; b++){
      lines.push(rnd() < 0.55 ? { a:(b + rnd()) / BUCKETS * Math.PI * 2, w:0.0025 + rnd() * 0.006, r:0.78 + rnd() * 0.22 } : null);
    }
    const border = Math.max(3, Math.round(5 * unit)), margin = Math.max(3, Math.round(6 * unit));
    return function(x, y){
      const edge = Math.min(x, y, w - 1 - x, h - 1 - y);
      if (edge < margin) return "paper";
      if (edge < margin + border) return "ink";
      const nx = (x - cx) / cx, ny = (y - cy) / cy, rho = Math.sqrt(nx * nx + ny * ny);
      if (rho > 0.78){
        let ang = Math.atan2(ny, nx); if (ang < 0) ang += Math.PI * 2;
        const b = Math.floor(ang / (Math.PI * 2) * BUCKETS) % BUCKETS;
        for (let o = -1; o <= 1; o++){
          const L = lines[(b + o + BUCKETS) % BUCKETS];
          if (!L || rho <= L.r) continue;
          let da = Math.abs(ang - L.a); if (da > Math.PI) da = Math.PI * 2 - da;
          if (da < L.w * Math.min(1, (rho - L.r) / 0.35)) return "ink";
        }
      }
      return null;
    };
  }
  function screentoneDot(x, y, cell, radius){
    const c = Math.SQRT1_2, u = (x + y) * c / cell, t = (y - x) * c / cell;
    const du = u - Math.round(u), dt = t - Math.round(t);
    return Math.sqrt(du * du + dt * dt) < radius;
  }

  // black & white manga
  function mangaPixels(src, w, h){
    const A = mangaAnalyse(src, w, h), N = w * h, out = new Uint8ClampedArray(N * 4);
    const cell = Math.max(3, Math.round(4 * A.unit)), deco = mangaDecorator(w, h, A.unit);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++){
      const p = y * w + x, v = A.smooth[p], dv = v - A.local[p];
      let black;
      if (A.ink[p] || v < A.tBlack) black = true;
      else if (dv > -0.035) black = false;
      else black = screentoneDot(x, y, cell, dv < -0.13 ? 0.52 : (dv < -0.07 ? 0.38 : 0.24));
      const d = deco(x, y);
      if (d === "ink") black = true; else if (d === "paper") black = false;
      const i = p * 4;
      out[i] = black ? 20 : 250; out[i+1] = black ? 20 : 250; out[i+2] = black ? 22 : 246; out[i+3] = 255;
    }
    return out;
  }

  // colour manga / anime look: flat cel-shaded colours + ink + screentone shadows
  function mangaColorPixels(src, w, h){
    const A = mangaAnalyse(src, w, h), N = w * h, out = new Uint8ClampedArray(N * 4);
    const cell = Math.max(3, Math.round(4 * A.unit)), deco = mangaDecorator(w, h, A.unit);
    // smooth each colour channel so skin and sky become flat areas
    const ch = [new Float32Array(N), new Float32Array(N), new Float32Array(N)];
    for (let p = 0, i = 0; p < N; p++, i += 4){ ch[0][p] = src[i]; ch[1][p] = src[i+1]; ch[2][p] = src[i+2]; }
    const sm = ch.map(c => mangaBlur(c, w, h, 2.4 * A.unit));
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++){
      const p = y * w + x, i = p * 4, v = A.smooth[p], dv = v - A.local[p];
      let r = sm[0][p], g = sm[1][p], b = sm[2][p];
      // clean, slightly brighter colours (anime look), gentle saturation boost
      const L = r * 0.299 + g * 0.587 + b * 0.114;
      r = L + (r - L) * 1.18; g = L + (g - L) * 1.18; b = L + (b - L) * 1.18;
      const lift = Math.pow(Math.max(0.02, L / 255), 0.78) / Math.max(0.02, L / 255);
      r *= lift; g *= lift; b *= lift;
      // flat colour areas: snap every channel to 10 steps
      r = Math.round(r / 25.5) * 25.5; g = Math.round(g / 25.5) * 25.5; b = Math.round(b / 25.5) * 25.5;
      // cel shadow: only where it is clearly darker than its surroundings
      if (dv < -0.05){ r *= 0.8; g *= 0.78; b *= 0.84; }
      // deepest shadows / hair → near-black ink with a hint of the colour
      if (v < A.tBlack * 0.8){ r = r * 0.15 + 14; g = g * 0.15 + 12; b = b * 0.15 + 16; }
      // screentone dots in the darker cast shadows
      else if (dv < -0.1 && screentoneDot(x, y, cell, dv < -0.16 ? 0.42 : 0.3)){ r *= 0.62; g *= 0.62; b *= 0.66; }
      let ink = A.ink[p] === 1;
      const d = deco(x, y);
      if (d === "ink") ink = true;
      if (d === "paper"){ out[i] = 250; out[i+1] = 250; out[i+2] = 246; out[i+3] = 255; continue; }
      if (ink){ r = 22; g = 18; b = 24; }
      out[i] = r; out[i+1] = g; out[i+2] = b; out[i+3] = 255;
    }
    return out;
  }

  // "cartoon" is the old id of the black & white manga filter (label "Manga");
  // "mangacolor" is the colour version (label "Manga kleur").
  function isMangaFilter(id){ return id === "cartoon" || id === "mangacolor"; }
  function mangaLiveCss(id){
    return id === "mangacolor" ? "saturate(1.3) contrast(1.25) brightness(1.05)" : "grayscale(1) contrast(1.7) brightness(1.05)";
  }
  function applyCartoonEffect(img, filterId){
    const MAX_DIM = 900;
    const scale = Math.min(1, MAX_DIM / Math.max(img.width, img.height));
    const w = Math.round(img.width * scale), h = Math.round(img.height * scale);
    const c = document.createElement("canvas");
    c.width = w; c.height = h;
    const ctx = c.getContext("2d");
    ctx.drawImage(img, 0, 0, w, h);
    const data = ctx.getImageData(0, 0, w, h).data;
    const isColor = filterId === "mangacolor";
    const px = isColor ? mangaColorPixels(data, w, h) : mangaPixels(data, w, h);
    ctx.putImageData(new ImageData(px, w, h), 0, 0);
    return isColor ? c.toDataURL("image/jpeg", 0.92) : c.toDataURL("image/png");
  }

  function getCartoonDataUrl(){
    return new Promise(resolve => {
      if (!state.photoDataUrl || !isMangaFilter(state.filter)){ resolve(null); return; }
      const filterId = state.filter, src = state.photoDataUrl;
      if (cartoonCache.sourceUrl === src && cartoonCache.filterId === filterId){ resolve(cartoonCache.resultUrl); return; }
      const img = new Image();
      img.onload = () => {
        // let the browser paint first, then do the heavy pixel work
        setTimeout(() => {
          const result = applyCartoonEffect(img, filterId);
          cartoonCache.sourceUrl = src; cartoonCache.filterId = filterId; cartoonCache.resultUrl = result;
          resolve(result);
        }, 30);
      };
      img.src = src;
    });
  }

  function roundRect(ctx, x, y, w, h, r){
    ctx.beginPath();
    ctx.moveTo(x+r, y);
    ctx.arcTo(x+w, y, x+w, y+h, r);
    ctx.arcTo(x+w, y+h, x, y+h, r);
    ctx.arcTo(x, y+h, x, y, r);
    ctx.arcTo(x, y, x+w, y, r);
    ctx.closePath();
  }

  function wrapText(ctx, text, x, y, maxWidth, lineHeight){
    const words = text.split(" ");
    let line = "";
    let lines = [];
    words.forEach(w => {
      const test = line ? line + " " + w : w;
      if (ctx.measureText(test).width > maxWidth && line){
        lines.push(line); line = w;
      } else line = test;
    });
    if (line) lines.push(line);
    lines.forEach((l,i) => ctx.fillText(l, x, y + i*lineHeight));
    return lines.length;
  }

  // No selfie? Then the photo of the matched drink becomes the background.
  function drawDrinkBackground(ctx, W, H){
    const m = state.match;
    if (!m || m.isKid || (!m.drink && !m.drinkPhoto)) return Promise.resolve(false);
    const photo = drinkPhotoFor(m);
    if (!photo) return Promise.resolve(false);
    return new Promise(res => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.max(W/img.width, H/img.height);
        const dw = img.width*scale, dh = img.height*scale;
        ctx.drawImage(img, (W-dw)/2, (H-dh)/2, dw, dh);
        res(true);
      };
      img.onerror = () => res(false);
      img.src = photo;
    });
  }

  async function drawResultCanvas(){
    // 1080 x 1920 = 9:16, the exact size of an Instagram/Facebook/WhatsApp story
    const out = state.quickPhoto ? $("#quickCanvas") : $("#resultCanvas");
    const W = 1080, H = 1920;
    const TOP = 150, BOTTOM = 210;   // Instagram story safe zones (profile bar on top, reply bar below)
    out.width = W; out.height = H;
    const ctx = out.getContext("2d");

    if (state.photoDataUrl){
      const isCartoon = isMangaFilter(state.filter);
      const sourceUrl = isCartoon ? (await getCartoonDataUrl()) || state.photoDataUrl : state.photoDataUrl;
      await new Promise(res => {
        const img = new Image();
        img.onload = () => {
          // 1) background: the same photo, cover-scaled and softly blurred
          //    (tiny canvas scaled up = blur that works in every browser)
          const cover = Math.max(W/img.width, H/img.height);
          const tiny = document.createElement("canvas"); tiny.width = 27; tiny.height = 48;
          const tctx = tiny.getContext("2d");
          tctx.drawImage(img, (27 - img.width*cover*27/W)/2, (48 - img.height*cover*48/H)/2, img.width*cover*27/W, img.height*cover*48/H);
          // scale up in two smooth steps so it looks blurred, not blocky
          const mid = document.createElement("canvas"); mid.width = 216; mid.height = 384;
          const mctx = mid.getContext("2d"); mctx.imageSmoothingEnabled = true; mctx.imageSmoothingQuality = "high";
          mctx.drawImage(tiny, 0, 0, 216, 384);
          ctx.save(); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = "high";
          ctx.drawImage(mid, 0, 0, W, H);
          ctx.fillStyle = "rgba(20,14,10,0.25)"; ctx.fillRect(0, 0, W, H);
          // 2) the whole photo on top: no hard zoom/crop of the face
          const fit = Math.min(W/img.width, (H*0.82)/img.height);
          const dw = img.width*fit, dh = img.height*fit;
          if (!isCartoon && FILTERS[state.filter]){ ctx.filter = FILTERS[state.filter]; }
          ctx.drawImage(img, (W-dw)/2, Math.max(0, (H-dh)/2 - H*0.06), dw, dh);
          ctx.restore();
          res();
        };
        img.src = sourceUrl;
      });
    } else if (await drawDrinkBackground(ctx, W, H)){
      // the drink's own photo fills the card (no selfie taken)
    } else {
      const grad = ctx.createLinearGradient(0,0,0,H);
      grad.addColorStop(0,"#D8CEC0"); grad.addColorStop(1,"#C7BAA6");
      ctx.fillStyle = grad; ctx.fillRect(0,0,W,H);
      // decorative bean pattern for the "saved for later" tile
      ctx.save();
      ctx.globalAlpha = 0.12;
      for (let i=0;i<10;i++){
        ctx.save();
        ctx.translate(90 + (i%4)*280, 220 + Math.floor(i/4)*380);
        ctx.rotate(0.35);
        ctx.fillStyle = "#241A14";
        ctx.beginPath();
        ctx.ellipse(0,0,55,80,0,0,Math.PI*2);
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();
    }

    // dark fade at the bottom, strong enough to read white text on any photo
    const scrim = ctx.createLinearGradient(0,H*0.45,0,H);
    scrim.addColorStop(0,"rgba(20,14,10,0)");
    scrim.addColorStop(0.35,"rgba(20,14,10,0.72)");
    scrim.addColorStop(1,"rgba(20,14,10,0.92)");
    ctx.fillStyle = scrim; ctx.fillRect(0,H*0.45,W,H*0.55);

    // soft dark band behind the logo, so it stays readable on a bright photo
    const topScrim = ctx.createLinearGradient(0, 0, 0, TOP + 220);
    topScrim.addColorStop(0, "rgba(20,14,10,0.55)");
    topScrim.addColorStop(1, "rgba(20,14,10,0)");
    ctx.fillStyle = topScrim; ctx.fillRect(0, 0, W, TOP + 220);
    const logo = await loadLogo();
    const logoSize = 96;
    ctx.save();
    ctx.globalAlpha = 0.92;
    ctx.drawImage(logo, 40, TOP, logoSize, logoSize);
    ctx.restore();
    ctx.fillStyle = "#F6F0E6";
    ctx.font = "600 34px 'Playfair Display', Georgia, serif";
    ctx.textBaseline = "middle";
    ctx.fillText("Beauty & Coffee", 40+logoSize+18, TOP+logoSize/2-10);
    ctx.font = "italic 20px 'Playfair Display', Georgia, serif";
    ctx.fillStyle = "rgba(246,240,230,0.85)";
    ctx.fillText(t("overlay_tagline", state.lang) + " · Mechelen", 40+logoSize+18, TOP+logoSize/2+22);

    const m = state.match;
    if (m){
      const ql = m.quick ? quickLabels(m) : null;
      const drinkFull = ql ? ql.drink : m.isKid
        ? (KIDS_DRINKS.find(d => d.id === m.drinkId) || KIDS_DRINKS[0]).name[state.lang]
        : (!m.drink ? "" : trName(m.drink.name, state.lang));
      const pad = 44;
      let y = H - BOTTOM - 300;

      ctx.textBaseline = "alphabetic";
      ctx.fillStyle = "#D9AE6C";
      ctx.font = "600 30px 'Playfair Display', Georgia, serif";
      ctx.fillText(t(m.quick ? "overlay_moment_title" : "overlay_title", state.lang), pad, y);
      y += 52;

      ctx.fillStyle = "#F6F0E6";
      ctx.font = "500 30px Jost, Arial, sans-serif";
      if (drinkFull){
        const drinkLine = t("overlay_drink_prefix", state.lang) + drinkFull;
        y += (wrapText(ctx, drinkLine, pad, y, W-pad*2, 38) -1) * 38;
        y += 50;
      }

      ctx.font = "500 30px Jost, Arial, sans-serif";
       const treatName = ql ? ql.treat : typeof m.treatment.name === "object" 
  ? (m.treatment.name[state.lang] || m.treatment.name.nl) 
  : trName(m.treatment.name, state.lang);
       const treatLine = t("overlay_treatment_prefix", state.lang) + treatName;
       wrapText(ctx, treatLine, pad, y, W-pad*2, 38);
    }

    // thin, stylish gold frame
    ctx.save();
    ctx.strokeStyle = "rgba(217,174,108,0.85)"; ctx.lineWidth = 4;
    roundRect(ctx, 18, 18, W - 36, H - 36, 28); ctx.stroke();
    ctx.restore();
    ctx.fillStyle = "rgba(246,240,230,0.7)";
    ctx.font = "italic 21px 'Playfair Display', Georgia, serif";
    ctx.fillText("Where Beauty Meets Coffee", 44, H - BOTTOM - 72);
    // Instagram handle on the image itself: Instagram (story/post) ignores any
    // caption sent along via the share menu, so the tag must be in the picture.
    const igHandle = socialHandle();
    if (igHandle){
      ctx.save();
      ctx.textAlign = "right"; ctx.textBaseline = "alphabetic";
      ctx.fillStyle = "rgba(246,240,230,0.92)";
      ctx.font = "600 22px Jost, Arial, sans-serif";
      ctx.fillText("📸 " + igHandle, W - 44, H - BOTTOM - 72);
      ctx.restore();
    }

    // Site link — drawn in its own high-contrast pill so it always survives
    // sharing (WhatsApp and friends often strip any caption text you send).
    ctx.font = "600 24px Jost, Arial, sans-serif";
    const linkText = "🔗 " + SITE_URL_DISPLAY;
    const linkWidth = ctx.measureText(linkText).width;
    const pillPadX = 20, pillH = 44, pillY = H - BOTTOM - 56;
    roundRect(ctx, 44, pillY, linkWidth + pillPadX*2, pillH, pillH/2);
    ctx.fillStyle = "#D9AE6C";
    ctx.fill();
    ctx.fillStyle = "#241A14";
    ctx.textBaseline = "middle";
    ctx.fillText(linkText, 44 + pillPadX, pillY + pillH/2 + 1);
  }

  /* ---------------- share / download ---------------- */
  const SITE_URL = window.location.origin + window.location.pathname;
  const SITE_URL_DISPLAY = (window.location.hostname + window.location.pathname).replace(/\/index\.html$/, "").replace(/\/$/, "");

  function canvasToBlob(){
    return new Promise(res => (state.quickPhoto ? $("#quickCanvas") : $("#resultCanvas")).toBlob(res, "image/jpeg", 0.95));
  }

  async function downloadImage(){
    const blob = await canvasToBlob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = "beauty-and-coffee-match.jpg";
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);   // revoking at once can break the download on some phones
    showToast(t("toast_downloaded", state.lang));
    trackEvent("download");
  }

  async function shareImage(){
    const blob = await canvasToBlob();
    const file = new File([blob], "beauty-and-coffee-match.jpg", { type:"image/jpeg" });
    // The site link is drawn onto the image itself (see drawResultCanvas) because
    // several share targets, WhatsApp included, drop accompanying text when an
    // image file is shared — the caption text/url below is a bonus for apps that
    // do keep it (Telegram, Signal, Mail, ...), not the only way the link travels.
    const handle = socialHandle();
    const shareText = t("share_text", state.lang) + (handle ? ` ${handle} #beautyandcoffeemechelen` : "") + " " + SITE_URL;
    if (navigator.canShare && navigator.canShare({ files:[file] })){
      try { await navigator.share({ files:[file], title:"Beauty & Coffee", text: shareText, url: SITE_URL }); }
      catch(err){ /* user cancelled */ }
      trackEvent("share");
    } else if (navigator.share){
      try { await navigator.share({ title:"Beauty & Coffee", text: shareText, url: SITE_URL }); }
      catch(err){ /* user cancelled */ }
      trackEvent("share");
    } else {
      showToast(t("toast_share_unsupported", state.lang));
      downloadImage();
    }
  }

  /* ---------------- "Installeer als app" banner ---------------- */
  let deferredInstallPrompt = null;
  function isStandalone(){
    return window.matchMedia && window.matchMedia("(display-mode: standalone)").matches
      || window.navigator.standalone === true; // legacy iOS Safari flag
  }
  function daysSince(iso){
    if (!iso) return Infinity;
    return (Date.now() - new Date(iso).getTime()) / 86400000;
  }
  function maybeShowInstallBanner(){
    if (isStandalone()) return; // already installed / running as an app
    const isIos = /iphone|ipad|ipod/i.test(navigator.userAgent) && !window.MSStream;
    if (deferredInstallPrompt){
      if (daysSince(localData.installDismissedAt) < 14) return;
      const el = $("#installBanner");
      if (el) el.hidden = false;
    } else if (isIos){
      // iOS never fires beforeinstallprompt — show manual "Add to Home Screen" instructions instead.
      if (daysSince(localData.installIosDismissedAt) < 14) return;
      const el = $("#installBannerIOS");
      if (el) el.hidden = false;
    }
  }
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferredInstallPrompt = e;
    maybeShowInstallBanner();
  });
  window.addEventListener("appinstalled", () => {
    trackEvent("app-installed");
    const el = $("#installBanner"); if (el) el.hidden = true;
  });
  async function installApp(){
    const el = $("#installBanner");
    if (!deferredInstallPrompt){ if (el) el.hidden = true; return; }
    if (el) el.hidden = true;
    deferredInstallPrompt.prompt();
    try {
      const choice = await deferredInstallPrompt.userChoice;
      trackEvent(choice.outcome === "accepted" ? "install-accepted" : "install-dismissed");
    } catch(e){ /* ignore */ }
    deferredInstallPrompt = null;
  }
  function dismissInstallBanner(){
    localData.installDismissedAt = new Date().toISOString();
    saveLocalData();
    const el = $("#installBanner"); if (el) el.hidden = true;
  }
  function dismissInstallBannerIOS(){
    localData.installIosDismissedAt = new Date().toISOString();
    saveLocalData();
    const el = $("#installBannerIOS"); if (el) el.hidden = true;
  }

  /* ---------------- upsell card (result screen) ---------------- */
  function renderUpsell(){
    const wrap = $("#upsellCard");
    if (!wrap) return;
    const m = state.match;
    const sug = (m && !m.isKid && typeof UPSELL_SUGGESTIONS !== "undefined") ? UPSELL_SUGGESTIONS[m.treatment.id] : null;
    if (!sug){ wrap.innerHTML = ""; return; }
    const lang = state.lang;
    wrap.innerHTML = `
      <span class="upsell-card__icon" aria-hidden="true">✨</span>
      <span class="upsell-card__text">${sug[lang] || sug.nl}</span>
      ${sug.price ? `<span class="upsell-card__price">${sug.price}</span>` : ""}`;
  }

  /* ---------------- newsletter signup ----------------
     With NEWSLETTER_URL (data.js) filled in, the card shows one button to
     the WordPress newsletter page (proper list, double opt-in, unsubscribe
     link). Without it, the old ready-made-email fallback stays. */
  function setupNewsletterCard(){
    const url = (typeof NEWSLETTER_URL === "string") ? NEWSLETTER_URL.trim() : "";
    const link = $("#newsletterWebLink"), form = $("#newsletterForm");
    const note = document.querySelector('.newsletter-card__note');
    if (!url || !link) return;
    link.href = url; link.hidden = false;
    if (form) form.hidden = true;
    if (note) note.setAttribute("data-i18n", "newsletter_web_note");
    link.addEventListener("click", () => trackEvent("newsletter-web"));
  }
  /* ---------------- news card (latest WordPress posts) ----------------
     Reads the public WordPress.com REST API straight from the browser
     (no backend, no key). The last result is kept in localStorage so the
     card still shows something offline. Any error → card stays hidden. */
  const NEWS_CACHE_KEY = "bc_news_cache_v3";
  const news = { posts: null, offline: false };

  function newsText(html){
    // titles/excerpts come as HTML: turn them into plain text (no markup is ever injected)
    const doc = new DOMParser().parseFromString(String(html || ""), "text/html");
    return (doc.body.textContent || "").replace(/\s+/g, " ").trim();
  }
  function newsShorten(txt, max){
    if (txt.length <= max) return txt;
    const cut = txt.slice(0, max);
    return cut.slice(0, Math.max(cut.lastIndexOf(" "), max - 20)).replace(/[\s,.;:–-]+$/, "") + "…";
  }
  function newsSafeUrl(u){
    try { const url = new URL(u); return url.protocol === "https:" ? url.href : ""; } catch(e){ return ""; }
  }
  /* ---------------- Google reviews ("Wat klanten zeggen") ---------------- */
  function renderProfCard(){
    const c = $("#profCard"); if (!c) return;
    c.hidden = !(PROF_CARD_LIVE === true || accPrevOk());
    const box = $("#profCreds"); if (!box || c.hidden || typeof PROF_CREDS === "undefined") return;
    const L = state.lang === "en" ? "en" : "nl";
    box.innerHTML = PROF_CREDS.map((g, i) => `<details${i === 0 ? " open" : ""}><summary>${esc(g.t[L])}</summary><ul>${g.items.map(it => `<li><b>${it.url ? `<a href="${esc(it.url)}" target="_blank" rel="noopener noreferrer">${esc(it.n[L])}</a>` : esc(it.n[L])}</b><br>${esc(it.w[L])}</li>`).join("")}</ul></details>`).join("");
  }

  function renderReviewsCard(){
    const card = $("#reviewsCard"), body = $("#reviewsBody");
    if (!card || !body || typeof GOOGLE_REVIEWS === "undefined" || !GOOGLE_REVIEWS.items.length){ if (card) card.hidden = true; return; }
    const lang = state.lang;
    const rotate = typeof GOOGLE_REVIEWS_ALL !== "undefined" && (GOOGLE_REVIEWS_ROTATE_LIVE === true || accPrevOk());
    let G = GOOGLE_REVIEWS;
    if (rotate){
      if (!state.reviewPick){
        const pool = GOOGLE_REVIEWS_ALL.items.slice();
        for (let i = pool.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
        state.reviewPick = pool.slice(0, 3);
      }
      G = Object.assign({}, GOOGLE_REVIEWS, { rating: GOOGLE_REVIEWS_ALL.rating, count: GOOGLE_REVIEWS_ALL.count, items: state.reviewPick });
    }
    const esc = s => String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/\n/g, "<br>");
    const stars = n => "★★★★★".slice(0, n) + "☆☆☆☆☆".slice(0, 5 - n);
    const rating = lang === "en" ? G.rating.toFixed(1) : G.rating.toFixed(1).replace(".", ",");
    body.innerHTML = `
      <p class="reviews-card__summary"><span class="reviews-card__stars" aria-hidden="true">${stars(Math.round(G.rating))}</span>
        ${t("reviews_summary", lang).replace("{rating}", rating).replace("{count}", G.count)}</p>
      <div class="reviews-card__list">
        ${G.items.map(r => `
          <figure class="review-quote">
            <div class="review-quote__stars" aria-label="${r.stars}/5">${stars(r.stars)}</div>
            ${r.text ? `<blockquote>“${rotate ? esc(r.text) : r.text}”</blockquote>` : ""}
            <figcaption>— ${r.name}${r.topic ? ` · <span>${r.topic}</span>` : ""}${r.lang === "en" ? " · <span>English</span>" : ""}</figcaption>
          </figure>`).join("")}
      </div>
      <p class="reviews-card__note">${t("reviews_selection", lang)}${lang !== "nl" ? " " + t("reviews_original_lang", lang) : ""}</p>
      <div class="reviews-card__buttons">
        <a class="btn btn--outline" href="${G.allUrl}" target="_blank" rel="noopener noreferrer" data-review="all">${t("reviews_all", lang)}</a>
        <a class="btn btn--primary" href="${GOOGLE_REVIEW_URL}" target="_blank" rel="noopener noreferrer" data-review="write">${t("reviews_write", lang)}</a>
      </div>`;
    card.hidden = false;
    body.querySelectorAll("[data-review]").forEach(a => a.addEventListener("click", () => trackEvent("reviews-" + a.dataset.review)));
  }

  /* ---- actions & specials from WordPress (since v93) ----
     Every post is classified once when it is loaded: an "action" (category
     or tag from NEWS_FEED.specials, or action words in the title/intro) and
     recent enough → shown at the top of the start screen with badges
     (discount, price, how many left, "Op = Op") and a clear booking button.
     Everything else → "Leestips & blog" at the bottom. */
  function newsCfg(){ return (typeof NEWS_FEED === "object" && NEWS_FEED) ? NEWS_FEED : {}; }
  function newsFacts(p){
    const text = [p.title, p.excerpt, p.body].join(" ");
    const f = {};
    const pct = text.match(/(\d{1,2})\s?%/); if (pct) f.pct = Number(pct[1]);
    const prices = [];
    const re = /€\s?(\d{1,4}(?:[.,]\d{2})?)|(\d{1,4}(?:[.,]\d{2})?)\s?€/g; let m;
    while ((m = re.exec(text)) && prices.length < 6){
      const v = parseFloat(String(m[1] || m[2]).replace(",", "."));
      if (v > 0 && !prices.includes(v)) prices.push(v);
    }
    if (prices.length){
      // "€65 → €58,50" when one price is the other minus the discount
      let pair = null;
      if (f.pct) for (const hi of prices) for (const lo of prices)
        if (lo < hi && Math.abs(hi * (1 - f.pct / 100) - lo) < 0.06) pair = [hi, lo];
      f.prices = pair || [Math.min(...prices)];
      f.pricePair = !!pair;
      f.manyPrices = !pair && prices.length > 1;
    }
    const left = text.match(/(?:nog|exact|laatste|slechts|maar|only|encore|derniers?)\s*:?\s*(\d{1,3})\b/i)
      || text.match(/\b(\d{1,3})\s+(?:plekjes|plaatsen|beschikbaar|spots|places)\b/i);
    if (left && Number(left[1]) > 0 && Number(left[1]) < 200) f.left = Number(left[1]);
    if (/op\s*=\s*op/i.test(text)) f.opop = true;
    return f;
  }
  function newsIsAction(p){
    const sp = newsCfg().specials || {};
    const cats = (sp.categories || []).map(c => String(c).toLowerCase());
    const labels = (p.labels || []).map(c => String(c).toLowerCase());
    if (labels.some(l => cats.includes(l))) return true;
    const words = sp.words instanceof RegExp ? sp.words : /\b(actie|aanbod|korting)\b|\d{1,2}\s?%|op\s*=\s*op/i;
    return words.test(String(p.title || "") + " " + String(p.excerpt || ""));
  }
  function newsSplit(){
    const sp = newsCfg().specials || {}, maxAge = (sp.maxAgeDays || 45) * 86400000;
    let now; try { now = new Date(seasonTodayKey() + "T12:00:00").getTime(); } catch(e){ now = Date.now(); }
    const posts = news.posts || [], specials = [], blog = [];
    posts.forEach(p => {
      const age = now - new Date(p.date).getTime();
      if (p.action && !(age > maxAge) && specials.length < (sp.max || 3)) specials.push(p); else blog.push(p);
    });
    return { specials, blog: blog.slice(0, Math.min(5, Math.max(1, parseInt(newsCfg().count, 10) || 3))) };
  }
  const newsPlainTitle = tt => String(tt || "").replace(/^[\p{Extended_Pictographic}️‍\s]+/u, "").trim();
  function newsDate(p){
    const d = new Date(p.date); if (isNaN(d)) return "";
    const locale = { nl:"nl-BE", en:"en-GB", fr:"fr-BE" }[state.lang] || "nl-BE";
    return d.toLocaleDateString(locale, { day:"numeric", month:"long", year:"numeric" });
  }
  /* One short line per action for the "Lopende acties" card:
     - your own WordPress "Samenvatting" (excerpt) if it is short (≤ 140
       characters) and has a price → shown exactly as you wrote it;
     - otherwise lines like "Hydraterende Herfstboost – € 69" in the post,
       or "Normale prijs: € 65" + "Actieprijs: € 58,50" → "€58,50 i.p.v. €65". */
  function newsOffer(html, excerptText, title){
    const o = { items:[], oldP:null, newP:null, own:"" };
    const ex = String(excerptText || "").trim();
    if (ex && ex.length <= 140 && /€|\d\s?€/.test(ex)) o.own = ex;
    let lines = [];
    try {
      const doc = new DOMParser().parseFromString(String(html || ""), "text/html");
      lines = [...doc.querySelectorAll("p, li, h2, h3, h4")].map(e => (e.textContent || "").replace(/\s+/g, " ").trim()).filter(Boolean);
    } catch(e){}
    const num = v => parseFloat(String(v).replace(",", "."));
    lines.forEach(l => {
      const m = l.match(/^(.{3,70}?)\s*[–—:\-]\s*€\s?(\d{1,4}(?:[.,]\d{2})?)/) || l.match(/^(.{3,70}?)\s*[–—:\-]\s*(\d{1,4}(?:[.,]\d{2})?)\s?€/);
      if (!m) return;
      const label = m[1].replace(/[\p{Extended_Pictographic}️‍]/gu, "").replace(/^[\s•·\-–\d.]+/, "").trim();
      const v = num(m[2]);
      if (/^(normale|gewone|oude|reguliere)\s+prijs|^prijs\b|^normal price|^prix normal/i.test(label)) o.oldP = v;
      else if (/actieprijs|promoprijs|nu\b|action price|prix promo/i.test(label)) o.newP = v;
      else if (o.items.length < 4 && !o.items.some(x => x.n === label)) o.items.push({ n: label.replace(/\s*\(.*\)\s*$/, ""), p: v });
    });
    return o;
  }
  function newsShortTitle(tt){
    let x = newsPlainTitle(tt);
    x = x.replace(/^[^:]{2,28}:\s*/, "");            // "Eenmalig aanbod: …" → "…"
    x = x.replace(/\s*\([^)]*\)\s*!?$/, "");          // drop "(met 10% korting!)"
    x = x.replace(/^(laatste|nog|de laatste)\s+\d*\s*/i, "").replace(/\s+(behandelingen|behandeling)$/i, "");
    return x.trim();
  }
  function newsEur(v){
    const L = state.lang, n = Number.isInteger(v) ? String(v) : v.toFixed(2).replace(".", L === "en" ? "." : ",");
    return L === "fr" ? n + " €" : "€" + n;
  }
  function newsOfferLine(p){
    const L = state.lang, o = p.offer || {}, f = p.facts || {};
    if (o.own) return { name:"", rest: o.own };
    const extra = [];
    if (f.left) extra.push(t("specials_left_short", L).replace("{n}", f.left));
    if (f.opop && !f.left) extra.push("Op = Op");
    if (o.items && o.items.length){
      return { name:"", rest: o.items.map(x => `<b>${esc(x.n)}</b> ${newsEur(x.p)}`).join(" · ") + (extra.length ? " · " + extra.join(" · ") : ""), html:true };
    }
    let price = "";
    if (o.newP && o.oldP) price = t("specials_instead", L).replace("{new}", newsEur(o.newP)).replace("{old}", newsEur(o.oldP));
    else if (f.pricePair) price = t("specials_instead", L).replace("{new}", newsEur(f.prices[1])).replace("{old}", newsEur(f.prices[0]));
    else if (f.prices) price = f.manyPrices ? t("specials_from", L).replace("{p}", newsEur(f.prices[0])) : newsEur(f.prices[0]);
    else if (f.pct) price = "−" + f.pct + (L === "fr" ? " %" : "%");
    return { name: newsShortTitle(p.title), rest: [price].concat(extra).filter(Boolean).join(" · ") };
  }
  // the card itself (HTML), shown with the other action cards (welcome + result)
  function newsActionsCardHtml(){
    if (typeof news === "undefined" || !news.posts) return "";
    const hidP = actHiddenSet();
    const specials = newsSplit().specials.filter(p => !hidP.has("p:" + p.url));
    if (!specials.length) return "";
    const L = state.lang;
    const rows = specials.map(p => {
      const safe = newsSafeUrl(p.url); if (!safe) return "";
      const ln = newsOfferLine(p);
      const body = ln.html ? ln.rest : esc(ln.rest);
      return `<li class="offer-line">${ln.name ? `<b>${esc(ln.name)}</b>${body ? " — " : ""}` : ""}${body}
        <a class="offer-line__more" href="${esc(safe)}" target="_blank" rel="noopener noreferrer" data-offer-link>${t("specials_more", L)}</a></li>`;
    }).join("");
    if (!rows) return "";
    const wa = `https://wa.me/${BOOKING_WHATSAPP}?text=${encodeURIComponent(t("specials_wa_text_any", L))}`;
    return `
      <div class="action-card action-card--offers">
        <span class="action-card__icon" aria-hidden="true">🍂</span>
        <div class="action-card__body">
          <p class="action-card__title">${t("specials_title", L)}</p>
          <ul class="offer-lines">${rows}</ul>
          ${typeof ONLINE_BOOKING_URL !== "undefined" && ONLINE_BOOKING_URL ? `<a class="offer-book" href="${esc(ONLINE_BOOKING_URL)}" target="_blank" rel="noopener noreferrer" data-action="online-book" data-online-src="offers">${t("specials_book_online", L)}</a> · ` : ""}<a class="offer-book" href="${wa}" target="_blank" rel="noopener noreferrer" data-offer-book>${t("specials_book", L)}</a>
        </div>
      </div>`;
  }
  function renderNewsCard(){
    const { blog } = newsSplit();
    renderActions();   // the short "Lopende acties" summary lives with the other action cards
    try { if (typeof renderPriceList === "function" && document.querySelector("#priceListBody")) renderPriceList(); } catch(e){}   // price list shows the same offers (v196)
    const card = $("#newsCard"), list = $("#newsList");
    if (!card || !list) return;
    if (!blog.length){ card.hidden = true; return; }
    list.textContent = "";
    blog.forEach(p => {
      const a = document.createElement("a");
      const safe = newsSafeUrl(p.url); if (!safe) return;
      a.className = "news-item"; a.href = safe; a.target = "_blank"; a.rel = "noopener noreferrer";
      a.addEventListener("click", () => trackEvent("news-open"));
      if (p.img){
        const img = document.createElement("img");
        img.className = "news-item__img"; img.src = newsSafeUrl(p.img); img.alt = ""; img.loading = "lazy";
        img.addEventListener("error", () => img.remove());
        a.appendChild(img);
      }
      const body = document.createElement("div"); body.className = "news-item__body";
      const date = newsDate(p);
      if (date){ const d = document.createElement("p"); d.className = "news-item__date"; d.textContent = date; body.appendChild(d); }
      const title = document.createElement("p"); title.className = "news-item__title"; title.textContent = p.title;
      body.appendChild(title);
      if (p.excerpt){
        const ex = document.createElement("p"); ex.className = "news-item__excerpt"; ex.textContent = newsShorten(p.excerpt, 140);
        body.appendChild(ex);
      }
      const more = document.createElement("span"); more.className = "news-item__more";
      more.textContent = (t("news_read_more", state.lang) || "Lees meer") + " →";
      body.appendChild(more);
      a.appendChild(body);
      list.appendChild(a);
    });
    if (news.offline){
      const n = document.createElement("p"); n.className = "news-card__note";
      n.textContent = t("news_offline", state.lang) || "";
      list.appendChild(n);
    }
    card.hidden = false;
  }
  function setupNewsCard(){
    const cfg = newsCfg();
    if (!cfg || !cfg.site || !$("#newsCard")) return;
    const site = String(cfg.site).replace(/^https?:\/\//, "").replace(/\/+$/, "");
    const count = Math.min(20, Math.max(3, parseInt(cfg.fetch, 10) || 12));
    const all = $("#newsAllLink");
    if (all){
      const own = newsSafeUrl(cfg.allUrl || "");
      all.href = own || ("https://" + site + "/" + (cfg.category ? "category/" + encodeURIComponent(cfg.category) + "/" : ""));
      all.addEventListener("click", () => trackEvent("news-all"));
    }
    try {
      const cached = JSON.parse(localStorage.getItem(NEWS_CACHE_KEY) || "null");
      if (cached && Array.isArray(cached.posts)) { news.posts = cached.posts; renderNewsCard(); }
    } catch(e){}
    // Two routes to the same posts: if a browser/ad blocker stops the first,
    // the second (the site's own address) usually still gets through.
    const cat = cfg.category ? encodeURIComponent(cfg.category) : "";
    const names = o => o && typeof o === "object" ? Object.keys(o).concat(Object.values(o).map(v => v && v.slug).filter(Boolean)) : [];
    const routes = [
      { name: "wpcom-v1.1",
        url: "https://public-api.wordpress.com/rest/v1.1/sites/" + encodeURIComponent(site) +
             "/posts/?number=" + count + (cat ? "&category=" + cat : "") +
             "&fields=ID,title,URL,date,excerpt,content,featured_image,categories,tags",
        parse: data => (data && Array.isArray(data.posts) ? data.posts : []).map(p => ({
          title: p.title, url: p.URL, date: p.date, excerpt: p.excerpt, body: p.content, img: p.featured_image,
          labels: names(p.categories).concat(names(p.tags)) })) },
      { name: "site-wp-v2",
        url: "https://" + site + "/wp-json/wp/v2/posts?per_page=" + count +
             "&_fields=title,link,date,excerpt,content,jetpack_featured_media_url",
        parse: data => (Array.isArray(data) ? data : []).map(p => ({
          title: p.title && p.title.rendered, url: p.link, date: p.date,
          excerpt: p.excerpt && p.excerpt.rendered, body: p.content && p.content.rendered,
          img: p.jetpack_featured_media_url, labels: [] })) }
    ];
    if (cat) routes.pop();   // the second route can't filter by category name: then only use the first
    const errors = [];
    const tryRoute = i => {
      if (i >= routes.length) return Promise.reject(new Error(errors.join(" | ")));
      const r = routes[i];
      return fetch(r.url, { cache:"no-cache" })
        .then(res => { if (!res.ok) throw new Error("HTTP " + res.status); return res.json(); })
        .then(data => {
          const list = r.parse(data);
          if (!list.length) throw new Error("0 posts");
          return list;
        })
        .catch(err => { errors.push(r.name + ": " + (err && err.message || err)); return tryRoute(i + 1); });
    };
    tryRoute(0)
      .then(list => {
        const posts = list.map(p => {
          const img = newsSafeUrl(p.img);
          const q = {
            title: newsText(p.title),
            url: newsSafeUrl(p.url),
            date: p.date || "",
            excerpt: newsShorten(newsText(p.excerpt), 220),
            img: img ? img.split("?")[0] + "?w=400&h=400&crop=1" : "",
            labels: (p.labels || []).map(x => newsText(x)).slice(0, 40)
          };
          q.action = newsIsAction(q);
          if (q.action){
            q.facts = newsFacts({ title:q.title, excerpt:q.excerpt, body: newsShorten(newsText(p.body), 4000) });
            q.offer = newsOffer(p.body, newsText(p.excerpt), q.title);
          }
          return q;
        }).filter(p => p.title && p.url);
        const same = ((typeof UX_STABLE_LIVE !== "undefined" && UX_STABLE_LIVE === true) || accPrevOk()) && news.posts && JSON.stringify(news.posts) === JSON.stringify(posts) && !news.offline;
        news.posts = posts; news.offline = false;
        try { localStorage.setItem(NEWS_CACHE_KEY, JSON.stringify({ savedAt: Date.now(), posts })); } catch(e){}
        if (!same) renderNewsCard();   // v263: geen herteken (en dus geen verspringen) als er niets nieuws is
      })
      .catch(err => {
        if (news.posts && news.posts.length){ news.offline = !navigator.onLine; renderNewsCard(); }
        // Diagnose: open the app with #newsdebug at the end of the address
        // to see why the posts could not be loaded.
        if (/newsdebug/.test(location.hash)){
          const card = $("#newsCard"), list = $("#newsList");
          if (card && list){
            const p = document.createElement("p"); p.className = "news-card__note";
            p.textContent = "News debug — " + (err && err.message || err);
            list.appendChild(p); card.hidden = false;
          }
        }
      });
  }

  /* ---------------- newsletter signup (mailto — no backend) ---------------- */
  function submitNewsletter(e){
    e.preventDefault();
    const input = $("#newsletterEmail");
    const email = (input && input.value || "").trim();
    if (!email) return;
    const lang = state.lang;
    const subject = t("newsletter_mail_subject", lang);
    const body = t("newsletter_mail_body", lang).replace("{email}", email);
    window.location.href = `mailto:${BOOKING_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    localData.newsletterSentAt = new Date().toISOString();
    saveLocalData();
    showToast(t("newsletter_sent_toast", lang));
    trackEvent("newsletter-signup");
    if (input) input.value = "";
  }

  /* ---------------- analytics (optional, privacy-friendly) ----------------
     No-ops until a GoatCounter (or similar) script is added in index.html —
     see the comment there for setup instructions. Nothing is tracked without it. */
  function trackEvent(name){
    try {
      if (window.goatcounter && typeof window.goatcounter.count === "function"){
        window.goatcounter.count({ path: name, event: true });
      }
    } catch(e){ /* analytics should never break the app */ }
  }

  /* ---------------- reset ---------------- */
  /* ---------------- social links + version ---------------- */
  // "@beauty_and_coffee_mechelen", taken from the Instagram link in data.js
  function socialHandle(){
    const m = (SOCIAL_LINKS.instagram || "").match(/instagram\.com\/([^/?#]+)/i);
    return m ? "@" + m[1] : "";
  }
  function renderSocialLinks(){
    const links = [];
    if (SOCIAL_LINKS.instagram) links.push(`<a class="social-link social-link--ig" href="${SOCIAL_LINKS.instagram}" target="_blank" rel="noopener noreferrer">📷 Instagram</a>`);
    if (SOCIAL_LINKS.facebook)  links.push(`<a class="social-link social-link--fb" href="${SOCIAL_LINKS.facebook}" target="_blank" rel="noopener noreferrer">👍 Facebook</a>`);
    const html = links.length ? `<p class="social-links__title">${t("social_follow", state.lang)}</p><div class="social-links__row">${links.join("")}</div>` : "";
    const foot = $("#socialLinks"); if (foot) foot.innerHTML = html;
    const res = $("#socialLinksResult");
    if (res){
      const h = socialHandle();
      res.innerHTML = html + (h ? `<p class="social-links__tag">${t("social_tag_hint", state.lang).replace("{handle}", `<strong>${h}</strong>`)}</p>` : "");
    }
    // the version is only shown on Sandra's phone (salon key) or with her private preview link
    const v = $("#appVersion");
    if (v){
      let own = false;
      try { const k = new URLSearchParams(location.search).get("voorproef"); own = hasSalonKey() || (!!k && ((typeof ADVENT === "object" && previewMatch(k, ADVENT.previewKey)) || (typeof INGREDIENTS_LIVE === "object" && previewMatch(k, INGREDIENTS_LIVE.previewKey)))); } catch(e){ own = false; }
      v.hidden = !own; v.textContent = own ? `${t("app_version_label", state.lang)} ${APP_VERSION}` : "";
    }
  }

  function resetApp(){
    stopCamera();
    cameraFacing = "user";
    state.profile = null; state.ageBracket = null; state.sunExposed = null; state.kidsDrink = null;
    state.healthFlags = { phlebitis:false, contactLenses:false, menstruation:false, pregnant:false, pregStage:null, musclePain:false, roaccutane:false, dietExercise:false, sport:false, diet:false };
    state.mood = null; state.focus = null; state.allergies = []; state.category = null; state.temperature = null; state.caffeine = null; state.complaintText = "";
    const complaintEl = $("#complaintInput"); if (complaintEl) complaintEl.value = "";
    state.milk = "none"; state.extras = []; state.context = null;
    state.photoDataUrl = null; state.filter = "none"; state.match = null; state.slots = []; state.skinFact = null; state.sunFact = null;
    retakePhoto();
    history = ["welcome"];
    applyI18n();
    showStep("welcome");
  }

  /* ---------------- wire up ---------------- */
  /* ---------------- local memory (localStorage) ----------------
     Everything below stays on this device only — no account, no
     server, nothing ever sent to Beauty & Coffee. A stamp is only
     added after scanning the rotating QR code in the salon (see
     "stamp card via QR" below). */
  const LOCAL_KEY = "beautyCoffeeLocal_v1";
  const localData = { version:1, stamps:0, discoveredTreatments:[], discoveredDrinks:[], favorites:[], lastMatchAt:null, reviewPromptShownFor:null, savedProfile:null, savedAgeBracket:null, installDismissedAt:null, installIosDismissedAt:null, newsletterSentAt:null, lastStampDay:null, cardFullAt:null, rewardsRedeemed:[], lastMoment:null, appointment:null, appointments:[], advent:null };

  function loadLocalData(){
    try {
      const saved = localStorage.getItem(LOCAL_KEY);
      if (saved){
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === "object") Object.assign(localData, parsed);
      }
    } catch(e){ /* private browsing or storage disabled — app still works without memory */ }
    // No automatic reset any more (v154): stamps, appointments and favourites
    // of real clients must never disappear by an update. Only the client herself
    // can wipe her data (button "reset", with a confirmation).
    // Ask the browser to keep this storage (Safari/Chrome may otherwise clear
    // it after a while when space runs low or the site is not opened).
    try { if (navigator.storage && navigator.storage.persist) navigator.storage.persisted().then(p => { if (!p) navigator.storage.persist(); }).catch(() => {}); } catch(e){}
    // treatments that were taken off the menu (e.g. acne facial, v91) no longer count
    try {
      const known = new Set(TREATMENTS_CATALOG.map(x => x.id).concat(["kindermanicure"]));
      const kept = (localData.discoveredTreatments || []).filter(id => known.has(id));
      if (kept.length !== (localData.discoveredTreatments || []).length){ localData.discoveredTreatments = kept; saveLocalData(); }
      if (localData.lastMoment && !known.has(localData.lastMoment.treatmentId)){ localData.lastMoment = null; saveLocalData(); }
    } catch(e){ /* ignore */ }
  }
  // Everything a client collected in the app (not the language or profile)
  function wipeLocalData(){
    Object.assign(localData, { stamps:0, discoveredTreatments:[], discoveredDrinks:[], favorites:[], lastMatchAt:null,
      reviewPromptShownFor:null, lastStampDay:null, cardFullAt:null, rewardsRedeemed:[], lastMoment:null, appointment:null, appointments:[] });
  }

  /* ---------------- moving to the new address ----------------
     The old address (sbw888.github.io/beauty_and_coffee_mechelen) now only
     redirects here. Browser storage belongs to one address, so the old page
     reads the client's stamp card etc. and passes it along once as
     ?migrate=…; here we merge it in (never lowering anything) and remove it
     from the address bar. */
  function importMigratedData(){
    try {
      const params = new URLSearchParams(location.search);
      const raw = params.get("migrate");
      if (!raw) return;
      params.delete("migrate");
      const rest = params.toString();
      window.history.replaceState(null, "", location.pathname + (rest ? "?" + rest : "") + location.hash);
      const json = decodeURIComponent(escape(atob(raw.replace(/-/g, "+").replace(/_/g, "/"))));
      const old = JSON.parse(json);
      if (!old || typeof old !== "object") return;
      // Only accept data handed over by the old address itself (its redirect
      // page), not from a link someone made up to get free stamps.
      if (!/^https:\/\/sbw888\.github\.io\//.test(document.referrer || "") || localData.migratedAt) return;
      localData.migratedAt = new Date().toISOString();
      const strs = a => (Array.isArray(a) ? a : []).filter(x => typeof x === "string").map(x => cleanStr(x, 80)).slice(0, 300);
      const union = (a, b) => Array.from(new Set([...strs(a), ...strs(b)]));
      const before = localData.stamps;
      localData.stamps = Math.max(Number(localData.stamps) || 0, Math.min(Math.floor(Number(old.stamps)) || 0, 10));
      localData.discoveredTreatments = union(localData.discoveredTreatments, old.discoveredTreatments);
      localData.discoveredDrinks = union(localData.discoveredDrinks, old.discoveredDrinks);
      if (Array.isArray(old.favorites)){
        const keys = new Set(localData.favorites.map(f => f && f.key));
        old.favorites.slice(0, 50).forEach(f => {
          if (!f || typeof f.key !== "string" || keys.has(f.key)) return;
          localData.favorites.push({ key:cleanStr(f.key, 200), tname:cleanStr(f.tname), drink:cleanStr(f.drink), at:cleanStr(f.at, 40) });
        });
      }
      ["savedProfile","savedAgeBracket","lastMatchAt","lastStampDay","newsletterSentAt"].forEach(k => {
        if (!localData[k] && old[k] && (typeof old[k] === "string" || typeof old[k] === "number")) localData[k] = typeof old[k] === "string" ? cleanStr(old[k], 40) : old[k];
      });
      saveLocalData();
      if (localData.stamps > before) setTimeout(() => showToast(t("migrate_done", state.lang)), 1200);
    } catch(e){ /* a broken link should never break the app */ }
  }

  function saveLocalData(){
    try { localStorage.setItem(LOCAL_KEY, JSON.stringify(localData)); }
    catch(e){ /* storage full/unavailable — fail silently, this is a non-critical extra */ }
  }

  function getAllDrinkNames(){
    const names = new Set();
    BEVERAGES.coffee.caff.forEach(b => names.add(b.name));
    BEVERAGES.coffee.decaf.forEach(b => names.add(b.name));
    BEVERAGES.coffeeIced.caff.forEach(b => names.add(b.name));
    BEVERAGES.coffeeIced.decaf.forEach(b => names.add(b.name));
    TEAS_CAFF.forEach(n => names.add(n));
    TEAS_DECAF.forEach(n => names.add(n));
    HOT_EXTRAS_DECAF.forEach(n => names.add(n));
    ["Matcha Latte","Matcha Latte met witte choco","Iced Matcha Latte"].forEach(n => names.add(n));
    KIDS_DRINKS.forEach(d => names.add(d.name.nl));
    return names;
  }

  /* What a full card gives, and — once full — the voucher. The voucher is
     handed in by scanning the salon's "Beloning inwisselen" code, which
     takes 10 stamps off: it can never be used twice. */
  function rewardExpiry(){
    if (!localData.cardFullAt || typeof STAMP_REWARD === "undefined") return null;
    const d = new Date(localData.cardFullAt);
    d.setMonth(d.getMonth() + (STAMP_REWARD.validMonths || 3));
    return d;
  }
  function rewardHtml(){
    if (typeof STAMP_REWARD === "undefined") return "";
    const lang = state.lang, text = STAMP_REWARD[lang] || STAMP_REWARD.nl;
    if (localData.stamps < 10){
      return `<p class="reward-teaser">🎁 ${t("reward_teaser", lang).replace("{reward}", text).replace("{months}", STAMP_REWARD.validMonths || 3)}</p>`;
    }
    if (!localData.cardFullAt){ localData.cardFullAt = new Date().toISOString(); saveLocalData(); }
    const exp = rewardExpiry(), expired = exp && exp < new Date();
    const dateStr = exp ? exp.toLocaleDateString(lang === "en" ? "en-GB" : (lang === "fr" ? "fr-BE" : "nl-BE"), { day:"numeric", month:"long", year:"numeric" }) : "";
    return `<div class="reward-voucher${expired ? " is-expired" : ""}">
        <p class="reward-voucher__title">🎉 ${t("reward_voucher_title", lang)}</p>
        <p class="reward-voucher__text">${text}</p>
        <p class="reward-voucher__date">${t(expired ? "reward_expired" : "reward_valid_until", lang).replace("{date}", dateStr)}</p>
        <p class="reward-voucher__how">${t("reward_how", lang)}</p>
        ${expired ? "" : `<div class="reward-code"><p class="reward-voucher__how">${t("reward_code_intro", lang)}</p><p class="reward-code__c"><b data-reward-code>…</b></p><canvas class="reward-code__qr" data-reward-qr width="360" height="360" hidden></canvas><p><button type="button" class="chip chip--sm" data-action="reward-copy">${t("reward_code_copy", lang)}</button> <a class="chip chip--sm" id="rewardWa" href="#" target="_blank" rel="noopener noreferrer">WhatsApp</a></p></div>`}
        <p class="reward-restart"><button type="button" class="btn btn--outline btn--sm" data-action="reward-restart">${t("reward_restart_btn", lang)}</button></p>
      </div>${(setTimeout(fillRewardCodes, 40), "")}`;
  }

  /* "Mijn ontdekkingen": which treatments and drinks were matched before
     (names in the client's language), shown as a fold-out list. */
  function discoveredTreatmentNames(){
    const lang = state.lang;
    return localData.discoveredTreatments.map(id => {
      if (id === "kindermanicure") return trName("Kindermanicure", lang);
      const tr = TREATMENTS_CATALOG.find(x => x.id === id);
      return tr ? trName(tr.name, lang) : null;
    }).filter(Boolean).sort((a, b) => a.localeCompare(b, lang));
  }
  function discoveredDrinkNames(){
    const lang = state.lang;
    return localData.discoveredDrinks.map(name => {
      const kid = KIDS_DRINKS.find(d => d.name && d.name.nl === name);
      if (kid) return kid.name[lang] || kid.name.nl;
      return trName(name, lang);
    }).sort((a, b) => a.localeCompare(b, lang));
  }
  function discoveryListHtml(names){
    if (!names.length) return `<p class="collection-card__empty">${t("collection_none", state.lang)}</p>`;
    return `<details class="collection-card__list">
        <summary>${t("collection_show", state.lang)} (${names.length})</summary>
        <ul>${names.map(n => `<li>${n}</li>`).join("")}</ul>
      </details>`;
  }

  function recordDiscovery(){
    if (!state.match) return false;
    let changed = false;
    const tid = state.match.isKid ? "kindermanicure" : state.match.treatment.id;
    if (tid && !localData.discoveredTreatments.includes(tid)){
      localData.discoveredTreatments.push(tid);
      changed = true;
    }
    const dname = state.match.isKid
      ? (KIDS_DRINKS.find(d => d.id === state.match.drinkId) || KIDS_DRINKS[0]).name.nl
      : state.match.drink.name;
    if (dname && !localData.discoveredDrinks.includes(dname)){
      localData.discoveredDrinks.push(dname);
      changed = true;
    }
    localData.lastMatchAt = new Date().toISOString();
    // remember the whole match so "Herhaal mijn laatste moment" can show it
    // again (and book it) without the questionnaire
    if (!state.match.isKid){
      const m = state.match;
      localData.lastMoment = { treatmentId: m.treatment.id, drink: m.drink, milkId: m.milkId, extrasIds: m.extrasIds,
        homecarePick: m.homecarePick, soapPick: m.soapPick, why: m.why || null, context: state.context || null };
    }
    saveLocalData();
    return changed;
  }

  /* ---------------- Google review prompt ----------------
     Shown on the welcome screen a few days after someone's last
     generated match — a reasonable proxy for "had their treatment
     by now" without any real appointment data. Shown once per visit
     cycle (never repeats for the same lastMatchAt timestamp). */
  const REVIEW_PROMPT_DELAY_DAYS = 3;
  const GOOGLE_REVIEW_URL = "https://g.page/r/CWswrSNuP25zEAE/review";

  function shouldShowReviewPrompt(){
    if (!localData.lastMatchAt) return false;
    if (localData.reviewPromptShownFor === localData.lastMatchAt) return false;
    const daysSince = (Date.now() - new Date(localData.lastMatchAt).getTime()) / 86400000;
    return daysSince >= REVIEW_PROMPT_DELAY_DAYS;
  }

  function dismissReviewPrompt(){
    localData.reviewPromptShownFor = localData.lastMatchAt;
    saveLocalData();
    renderReturningUserBlock();
  }

  /* "Herhaal mijn laatste Beauty & Coffee moment": straight back to the
     last match (with booking buttons and time slots), no questions. */
  function lastMomentButtonHtml(){
    const lm = localData.lastMoment;
    if (!lm) return "";
    const tr = TREATMENTS_CATALOG.find(x => x.id === lm.treatmentId);
    if (!tr || !lm.drink) return "";
    if (BC_UNAVAILABLE.has(tr.id)) return `<p class="repeat-last repeat-last--gone">⛔ ${trName(tr.name, state.lang)}: ${t("bh_gone", state.lang)}<span class="repeat-last__sub">${t("bh_gone_hint", state.lang)}</span></p>`;
    const drink = lm.drink.origin ? trName(lm.drink.name, state.lang) : trName(lm.drink.name, state.lang);
    return `<button type="button" class="btn btn--primary btn--wide repeat-last" data-action="repeat-last">
        🔁 ${t("repeat_last_button", state.lang)}
        <span class="repeat-last__sub">${trName(tr.name, state.lang)} + ${drink}</span>
      </button>`;
  }
  async function repeatLastMoment(){
    const lm = localData.lastMoment;
    const tr = lm && TREATMENTS_CATALOG.find(x => x.id === lm.treatmentId);
    if (!tr) return;
    if (BC_UNAVAILABLE.has(tr.id)){ showToast(t("bh_gone", state.lang)); return; }
    state.match = { isKid:false, treatment: tr, drink: lm.drink, milkId: lm.milkId || "none", extrasIds: lm.extrasIds || [],
      homecarePick: lm.homecarePick || pickHomecareProduct(tr.homecare.category, tr.homecare.soapHint, state.profile),
      soapPick: lm.soapPick || null, why: lm.why || null };
    if (lm.context) state.context = lm.context;
    if (lm.why && lm.why.temperature) state.temperature = lm.why.temperature;
    state.quickPhoto = false;
    state.skinFact = chooseSkinFact();
    await drawResultCanvas();
    renderResultDetails();
    renderResultBlocks();
    renderMatchTools();
    renderSlotPicker();
    renderLoyaltyBlock();
    goTo("result");
    trackEvent("repeat-last");
  }

  /* ---------------- "Mijn afspraken" ----------------
     Clients who booked by phone/WhatsApp enter their appointments here
     (as many as they like). They show on the start screen with one-tap
     buttons for Google Agenda and Outlook, an .ics file for other calendars
     (Apple, Infomaniak, Telenet…), and the route. After a visit the app
     invites them to the photo moment, prefilled. */
  /* ---- online booking → "Mijn afspraak" without double work ----
     Google's booking page sends nothing back to the app (and the app has no
     server, on purpose). So: when a client taps "book online" we remember the
     treatment; when she comes back, one tap opens "Mijn afspraak" with the
     treatment already filled in. She only copies day and time from Google's
     confirmation. That appointment is already in her calendar (Google's
     invitation), so the app doesn't offer to add it a second time. */
  const ONLINE_PENDING_HOURS = 72;
  function onlinePending(){
    const p = localData.pendingOnline;
    if (!p || !p.at) return null;
    if (Date.now() - p.at > ONLINE_PENDING_HOURS * 3600000){ localData.pendingOnline = null; saveLocalData(); return null; }
    return p;
  }
  function onlineBookClicked(src){
    let tid = null, ttext = "";
    if (src === "result" && state.match && state.match.treatment && !state.match.isKid){
      tid = state.match.treatment.id; ttext = trName(state.match.treatment.name, state.lang);
    } else if (src === "result" && state.match && state.match.isKid){ tid = "kindermanicure"; ttext = trName(state.match.treatment.name, state.lang); }
    if (!tid && src === "welcome"){ const lm = localData.lastMoment, at = localData.lastMatchAt; if (lm && lm.treatmentId && at && Date.now() - new Date(at).getTime() < 60 * 86400000) tid = lm.treatmentId; }   // v199: last match from the start screen
    if (tid) trackEvent("boek-" + String(tid).replace(/[^a-z0-9-]/gi, "-").slice(0, 60));   // anonymous: only the treatment id, no person
    let tcat = tid ? (Object.keys(AVOID_GROUPS).find(g => AVOID_GROUPS[g].includes(tid)) || null) : null;
    if (!tcat && tid === "kindermanicure") tcat = "hands";
    localData.pendingOnline = { at: Date.now(), tcat, ttext: String(ttext || "").slice(0, 40) };
    saveLocalData(); trackEvent("online-book-" + (src || "x"));
    setTimeout(renderOnlineTake, 400);
  }
  function applyOnlineLinks(){
    const u = (typeof ONLINE_BOOKING_URL !== "undefined" && ONLINE_BOOKING_URL) || "";
    document.querySelectorAll('[data-action="online-book"]').forEach(a => {
      a.hidden = !u || (a.id === "apptBookOnline" && !!state.apptFromOnline);
      if (u) a.href = u;
    });
    const alt = $("#bookAlt"); if (alt && !u) alt.open = true;
    document.querySelectorAll(".online-gmail-hint").forEach(h => { h.hidden = !u; });   // no booking page: WhatsApp/e-mail is the only way
    renderCopyName();
  }
  /* v160: clients forget the exact treatment name after the match. A copy
     button puts the name on the clipboard so they can paste it in the
     Google booking form ("result" = current match, "last" = last match on
     the start screen, only for 60 days). */
  function copyNameText(src){
    if (src === "result"){ const m = state.match; if (!(m && m.treatment)) return ""; const sc = scentLabel(m, state.lang); return trName(m.treatment.name, state.lang) + (sc ? " · " + t("book_scent_line", state.lang).replace("{s}", sc).replace(/\.$/, "") : ""); }
    const lm = localData.lastMoment, at = localData.lastMatchAt;
    if (!lm || !lm.treatmentId || !at || (Date.now() - new Date(at).getTime()) > 60 * 86400000) return "";
    const tr = TREATMENTS_CATALOG.find(x => x.id === lm.treatmentId);
    return tr && !BC_UNAVAILABLE.has(tr.id) ? trName(tr.name, state.lang) : "";
  }
  function renderCopyName(){
    document.querySelectorAll(".copy-name").forEach(b => {
      const txt = copyNameText(b.dataset.copySrc);
      b.dataset.text = txt; b.hidden = !txt;
      const s = b.querySelector(".copy-name__text"); if (s) s.textContent = txt;
    });
  }
  function copyName(el){
    const box = el.closest(".copy-name"), txt = box && box.dataset.text;
    if (!txt) return;
    const done = () => showToast(t("copy_name_toast", state.lang));
    try { navigator.clipboard.writeText(txt).then(done, () => window.prompt(t("copy_name_btn", state.lang), txt)); }
    catch(e){ window.prompt(t("copy_name_btn", state.lang), txt); }
  }
  function renderOnlineTake(){
    applyOnlineLinks();
    const on = !!onlinePending();
    document.querySelectorAll(".online-take").forEach(b => { b.hidden = !on; });
    renderApptCard();
  }
  function onlineTake(){
    const p = onlinePending();
    openMyAppt(null);
    if (!p) return;
    state.apptFromOnline = true;
    state.apptPick = { tcat: p.tcat || null };
    const tt = $("#apptTreatText"); if (tt) tt.value = p.ttext || "";
    const h = $("#apptOnlineHint"); if (h) h.hidden = false;
    { const g = $('section.step[data-step="myappt"] .step__hint'); if (g) g.style.display = "none"; }
    { const a = $("#apptBookOnline"); if (a) a.hidden = true; }
    renderApptForm();
    const d = $("#apptDate"); if (d) setTimeout(() => { try { d.focus(); } catch(e){} }, 300);
  }
  function onlineDismiss(){ localData.pendingOnline = null; saveLocalData(); renderOnlineTake(); }
  function apptList(){
    if (!Array.isArray(localData.appointments)) localData.appointments = [];
    if (localData.appointment){ localData.appointments.push(localData.appointment); localData.appointment = null; saveLocalData(); }
    return localData.appointments;
  }
  function apptStart(a){ return a && a.date ? new Date(`${a.date}T${a.time || "10:00"}:00`) : null; }
  function apptTreatLabel(a){
    if (!a) return "";
    const cat = a.tcat ? t("avoid." + a.tcat, state.lang) : "";
    const txt = a.ttext ? esc(a.ttext) : "";
    return txt ? (cat ? `${cat} – ${txt}` : txt) : cat;
  }
  function apptTitle(a){ return `Beauty & Coffee — ${apptTreatLabel(a) || t("appt_title", state.lang)}`; }
  const APPT_LOCATION = "Beauty & Coffee, Barbarastraat, Mechelen";
  function apptGoogleUrl(a){
    const s = apptStart(a), e = new Date(s.getTime() + 3600000);
    const f = d => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
    return "https://calendar.google.com/calendar/render?action=TEMPLATE" +
      `&text=${encodeURIComponent(apptTitle(a))}&dates=${f(s)}/${f(e)}` +
      `&location=${encodeURIComponent(APPT_LOCATION)}&details=${encodeURIComponent(SITE_URL)}`;
  }
  function apptOutlookUrl(a){
    const s = apptStart(a), e = new Date(s.getTime() + 3600000);
    return "https://outlook.live.com/calendar/0/deeplink/compose?path=%2Fcalendar%2Faction%2Fcompose&rru=addevent" +
      `&subject=${encodeURIComponent(apptTitle(a))}&startdt=${encodeURIComponent(s.toISOString())}&enddt=${encodeURIComponent(e.toISOString())}` +
      `&location=${encodeURIComponent(APPT_LOCATION)}`;
  }
  // review reminder the day after a saved appointment (once per appointment)
  function apptReviewKey(a){ return String(a.date || "") + "T" + String(a.time || ""); }
  function apptReviewHtml(x, now, L){
    const h = (typeof APPT_REVIEW_AFTER_HOURS !== "undefined") ? APPT_REVIEW_AFTER_HOURS : 20;
    if (!x || now - x.s.getTime() < h * 3600000) return "";
    const done = localData.apptReviewDone || [];
    if (done.includes(apptReviewKey(x.a))) return "";
    const tl = apptTreatLabel(x.a) || ({ nl:"behandeling", en:"treatment", fr:"soin" }[L] || "behandeling");
    return `<div class="review-prompt appt-review">
        <p>${t("appt_review_text", L).replace("{t}", tl)}</p>
        <a class="btn btn--primary" href="${GOOGLE_REVIEW_URL}" target="_blank" rel="noopener noreferrer" data-action="appt-review-done" data-appt-key="${esc(apptReviewKey(x.a))}">${t("review_prompt_button", L)}</a>
        <button type="button" class="btn btn--text" data-action="appt-review-done" data-appt-key="${esc(apptReviewKey(x.a))}">${t("appt_review_later", L)}</button>
      </div>`;
  }
  function apptReviewDone(key){
    if (!key) return;
    localData.apptReviewDone = (localData.apptReviewDone || []).filter(k => k !== key).concat([key]).slice(-30);
    saveLocalData(); renderApptCard();
  }
  function apptPrepHtml(a, L){
    if (typeof APPT_PREP === "undefined" || !a) return "";
    const cats = new Set(); if (a.tcat) cats.add(a.tcat);
    const txt = String(a.ttext || "").toLowerCase();
    if (txt) Object.entries(APPT_PREP_WORDS).forEach(([c, ws]) => { if (ws.some(w => txt.includes(w))) cats.add(c); });
    const tips = [...cats].flatMap(c => APPT_PREP[c] || []).concat(APPT_PREP.all || []);
    return `<div class="appt-prep"><p class="appt-prep__title">💡 ${t("appt_prep_title", L)}</p><ul>${tips.map(x => `<li>${esc(x[L] || x.nl)}</li>`).join("")}</ul></div>`;
  }
  function renderApptCard(){
    const card = $("#apptCard");
    if (!card || typeof localData === "undefined") return;
    const L = state.lang, loc = L === "en" ? "en-GB" : (L === "fr" ? "fr-BE" : "nl-BE");
    const now = Date.now();
    const list = apptList().map((a, i) => ({ a, i, s: apptStart(a) })).filter(x => x.s && !isNaN(x.s));
    const upcoming = list.filter(x => x.s.getTime() + 2*3600000 >= now).sort((x, y) => x.s - y.s);
    const recentPast = list.filter(x => x.s.getTime() + 2*3600000 < now && now - x.s.getTime() < 14*86400000).sort((x, y) => y.s - x.s)[0];
    const pend = onlinePending();
    if (!upcoming.length && !recentPast && !pend){ card.hidden = true; return; }
    const when = s => s.toLocaleDateString(loc, { weekday:"long", day:"numeric", month:"long" }) + " · " + s.toLocaleTimeString(loc, { hour:"2-digit", minute:"2-digit" });
    let html = "";
    if (pend) html += `
      <div class="appt-item appt-item--online">
        <p class="appt-card__title">📅 ${t("online_take_q", L)}</p>
        <div class="appt-card__buttons">
          <button type="button" class="btn btn--primary" data-action="online-take">${t("online_take_btn", L)}</button>
          <button type="button" class="btn btn--text" data-action="online-dismiss">${t("online_take_no", L)}</button>
        </div>
      </div>`;
    if (recentPast) html += `
      <div class="appt-item appt-item--past">
        <p class="appt-card__title">✨ ${t("appt_after_title", L)}</p>
        <p class="appt-card__text">${apptTreatLabel(recentPast.a)}</p>
        <div class="appt-card__buttons"><button type="button" class="btn btn--primary" data-action="open-photomoment">${t("pm_button", L)}</button></div>
        ${apptReviewHtml(recentPast, now, L)}
        ${upcoming.length ? "" : reminderChipsHtml(recentPast.a.tcat || null, recentPast.a.ttext || (recentPast.a.tcat ? t("avoid." + recentPast.a.tcat, L) : ""))}
      </div>`;
    if (upcoming.length) html += `<p class="appt-card__title">📅 ${t(upcoming.length > 1 ? "appt_card_title_many" : "appt_card_title", L)}</p>`;
    upcoming.forEach(x => {
      html += `
      <div class="appt-item">
        <p class="appt-card__when">${when(x.s)}</p>
        <p class="appt-card__text">${apptTreatLabel(x.a)}</p>
        ${apptPrepHtml(x.a, L)}
        ${x.a.src === "online" ? `<p class="appt-card__label">✓ ${t("appt_online_incal", L)}</p>` : `<p class="appt-card__label">${t("appt_add_to", L)}</p>
        <div class="appt-card__buttons">
          <a class="btn btn--outline" href="${apptGoogleUrl(x.a)}" target="_blank" rel="noopener noreferrer" data-cal="google">Google</a>
          <a class="btn btn--outline" href="${apptOutlookUrl(x.a)}" target="_blank" rel="noopener noreferrer" data-cal="outlook">Outlook</a>
          <button type="button" class="btn btn--outline" data-action="appt-ics" data-appt-index="${x.i}">${t("appt_other_calendar", L)}</button>
        </div>`}
        <div class="appt-card__buttons appt-card__buttons--small">
          <button type="button" class="btn btn--text" data-action="open-findme">📍 ${t("appt_route", L)}</button>
          <button type="button" class="btn btn--text" data-action="edit-appt" data-appt-index="${x.i}">✏️ ${t("appt_edit", L)}</button>
        </div>
      </div>`;
    });
    html += `<button type="button" class="btn btn--text appt-add-more" data-action="new-appt">＋ ${t("appt_add_more", L)}</button>`;
    card.innerHTML = html;
    card.hidden = false;
    card.querySelectorAll("[data-cal]").forEach(el => el.addEventListener("click", () => trackEvent("appointment-" + el.dataset.cal)));
  }
  function renderApptForm(){
    state.apptPick = state.apptPick || { tcat:null };
    const tw = $("#apptTreatCats"); if (!tw) return;
    tw.innerHTML = Object.keys(AVOID_GROUPS).map(g =>
      `<button type="button" class="chip${state.apptPick.tcat === g ? " is-selected" : ""}" data-appt-t="${g}">${AVOID_ICONS[g]} ${t("avoid." + g, state.lang)}</button>`).join("");
    tw.querySelectorAll("[data-appt-t]").forEach(c => c.addEventListener("click", () => { state.apptPick.tcat = c.dataset.apptT; renderApptForm(); }));
    const tt = $("#apptTreatText"); if (tt) tt.placeholder = t("pm_text_placeholder_t", state.lang);
    const del = $("#apptDeleteBtn"); if (del) del.hidden = state.apptIndex == null;
  }
  function openMyAppt(index){
    const list = apptList();
    state.apptIndex = (index != null && list[index]) ? index : null;
    const a = state.apptIndex != null ? list[state.apptIndex] : {};
    state.apptPick = { tcat: a.tcat || null };
    state.apptFromOnline = !!a.src && a.src === "online";
    applyOnlineLinks();
    { const h = $("#apptOnlineHint"); if (h) h.hidden = !state.apptFromOnline; const g = $('section.step[data-step="myappt"] .step__hint'); if (g) g.style.display = state.apptFromOnline ? "none" : ""; }
    const d = $("#apptDate"), tm = $("#apptTime"), tt = $("#apptTreatText");
    if (d){ d.value = a.date || ""; d.min = todayKey(); }
    if (tm) tm.value = a.time || "";
    if (tt) tt.value = a.ttext || "";
    renderApptForm();
    goTo("myappt");
  }
  function saveAppt(){
    const date = ($("#apptDate") || {}).value, time = ($("#apptTime") || {}).value;
    const ttext = (($("#apptTreatText") || {}).value || "").trim();
    if (!date || !time){ showToast(t("appt_need_datetime", state.lang)); return; }
    const appt = { date, time, tcat: state.apptPick && state.apptPick.tcat || null, ttext };
    if (state.apptFromOnline){ appt.src = "online"; localData.pendingOnline = null; state.apptFromOnline = false; document.querySelectorAll(".online-take").forEach(b => { b.hidden = true; }); }
    const list = apptList();
    if (state.apptIndex != null && list[state.apptIndex]) list[state.apptIndex] = appt; else list.push(appt);
    // keep the list tidy: drop appointments older than 30 days
    localData.appointments = list.filter(a => { const s = apptStart(a); return s && Date.now() - s.getTime() < 30*86400000; });
    saveLocalData();
    renderApptCard();
    trackEvent("appointment-saved");
    showToast(t("appt_saved_toast", state.lang));
    goTo("welcome");
  }
  function deleteAppt(){
    const list = apptList();
    if (state.apptIndex != null) list.splice(state.apptIndex, 1);
    saveLocalData(); renderApptCard();
    showToast(t("appt_deleted_toast", state.lang)); goTo("welcome");
  }
  function apptToCalendar(index){
    const a = apptList()[index], start = apptStart(a);
    if (!start) return;
    const end = new Date(start.getTime() + 60*60*1000);
    const fmt = d => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
    const ics = ["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//Beauty & Coffee//Match app//NL","BEGIN:VEVENT",
      `UID:${a.date}-${a.time}-${Math.random().toString(36).slice(2)}@beauty-coffee`, `DTSTAMP:${fmt(new Date())}`, `DTSTART:${fmt(start)}`, `DTEND:${fmt(end)}`,
      `SUMMARY:${apptTitle(a)}`, "LOCATION:Beauty & Coffee\\, Barbarastraat\\, Mechelen",
      "BEGIN:VALARM","TRIGGER:-PT2H","ACTION:DISPLAY","DESCRIPTION:Beauty & Coffee","END:VALARM",
      "END:VEVENT","END:VCALENDAR"].join("\r\n");
    const url = URL.createObjectURL(new Blob([ics], { type:"text/calendar;charset=utf-8" }));
    const link = document.createElement("a"); link.href = url; link.download = `beauty-coffee-afspraak-${a.date}.ics`;
    document.body.appendChild(link); link.click(); link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    showToast(t("appt_ics_toast", state.lang));
    trackEvent("appointment-ics");
  }

  function renderReturningUserBlock(){
    const block = $("#returningUserBlock");
    if (!block) return;
    const changeLink = $("#changeProfileLink");
    if (changeLink) changeLink.hidden = !localData.savedProfile;
    const favs = localData.favorites || [];
    const hasHistory = localData.stamps > 0 || localData.discoveredTreatments.length > 0 || favs.length > 0;
    const showReview = shouldShowReviewPrompt();
    block.hidden = !hasHistory && !showReview;
    if (!hasHistory && !showReview) return;
    const totalTreatments = TREATMENTS_CATALOG.filter(x => !BC_UNAVAILABLE.has(x.id)).length;
    const totalDrinks = getAllDrinkNames().size;
    const reviewHtml = showReview ? `
      <div class="review-prompt">
        <p>${t("review_prompt_text", state.lang)}</p>
        <a class="btn btn--primary" href="${GOOGLE_REVIEW_URL}" target="_blank" rel="noopener noreferrer" data-action="dismiss-review">${t("review_prompt_button", state.lang)}</a>
        <button type="button" class="btn btn--text" data-action="dismiss-review">${t("review_prompt_dismiss", state.lang)}</button>
      </div>` : "";
    block.innerHTML = reviewHtml + (hasHistory ? `
      <p class="returning-user__title">${t("welcome_back_title", state.lang)}</p>
      <div class="returning-user__stats">
        <span>☕ ${Math.min(localData.stamps,10)}/10 ${t("stamps_label", state.lang)}</span>
        <span>✨ ${localData.discoveredTreatments.filter(i => !BC_UNAVAILABLE.has(i)).length}/${totalTreatments} ${t("treatments_discovered_label", state.lang)}</span>
        <span>🍵 ${localData.discoveredDrinks.length}/${totalDrinks} ${t("drinks_discovered_label", state.lang)}</span>
      </div>
      ${lastMomentButtonHtml()}
      ${favs.length ? `
      <p class="returning-user__title returning-user__title--fav">${t("fav_title", state.lang)}</p>
      <ul class="fav-list">
        ${favs.map((f, i) => { const gone = BC_UNAVAILABLE.has(String(f.key || "").split("|")[0]); return `<li class="fav-item${gone ? " fav-item--gone" : ""}">
          <div class="fav-item__text"><strong>${esc(trName(f.tname, state.lang))}</strong><span>☕ ${esc(f.drink)}</span>${gone ? `<span class="fav-item__gone">⛔ ${t("bh_gone", state.lang)}</span>` : ""}</div>
          <div class="fav-item__actions">
            ${gone ? "" : `<a class="fav-item__book" href="${favBookHref(f)}" target="_blank" rel="noopener noreferrer">${t("fav_book", state.lang)}</a>`}
            <button type="button" class="fav-item__remove" data-action="remove-fav" data-fav-index="${i}">${t("fav_remove", state.lang)}</button>
          </div>
        </li>`; }).join("")}
      </ul>` : ""}` : "");
    /* v238: de tellers staan ook onder de rij "Meer" van de nieuwe startpagina */
    const ms = $("#moreStats");
    if (ms) ms.innerHTML = hasHistory ? `<p class="returning-user__title">${t("welcome_back_title", state.lang)}</p><div class="returning-user__stats"><span>☕ ${Math.min(localData.stamps,10)}/10 ${t("stamps_label", state.lang)}</span><span>✨ ${localData.discoveredTreatments.filter(i => !BC_UNAVAILABLE.has(i)).length}/${totalTreatments} ${t("treatments_discovered_label", state.lang)}</span><span>🍵 ${localData.discoveredDrinks.length}/${totalDrinks} ${t("drinks_discovered_label", state.lang)}</span></div>` : "";
  }

  // Rendered in two places: on the result screen and on the stand-alone
  // "Mijn stempelkaart" screen (welcome screen button / #stempelkaart link),
  // so a client never has to redo the questions just to scan a stamp.
  function renderLoyaltyBlock(){
    const blocks = [$("#loyaltyBlock"), $("#loyaltyBlockStandalone")].filter(Boolean);
    if (!blocks.length) return;
    const block = { set innerHTML(html){ blocks.forEach(b => { b.innerHTML = html; }); } };
    const totalTreatments = TREATMENTS_CATALOG.filter(x => !BC_UNAVAILABLE.has(x.id)).length;
    const totalDrinks = getAllDrinkNames().size;
    const stampsCapped = Math.min(localData.stamps, 10);
    const tPct = Math.round(localData.discoveredTreatments.length / totalTreatments * 100);
    const dPct = Math.round(localData.discoveredDrinks.length / totalDrinks * 100);
    block.innerHTML = `
      <div class="loyalty-card">
        <p class="loyalty-card__title">☕ ${t("stamp_card_title", state.lang)}</p>
        <div class="loyalty-card__stamps">
          ${Array.from({length:10}, (_,i) => `<span class="stamp${i < stampsCapped ? " is-filled" : ""}"></span>`).join("")}
        </div>
        ${rewardHtml()}
        <p class="loyalty-card__hint">${t("stamp_card_hint", state.lang)}</p>
        <button type="button" class="btn btn--outline" data-action="add-stamp">${t("stamp_card_button", state.lang)}</button>
        <details class="loyalty-mail"><summary>📧 ${t("stamp_mail_title", state.lang)}</summary><p class="loyalty-card__small">${t("stamp_mail_hint", state.lang)}</p><input class="pm-input" data-mail-input autocomplete="off" placeholder="${esc(t("stamp_mail_ph", state.lang))}"> <button type="button" class="btn btn--outline btn--sm" data-action="stamp-mail-submit">${t("stamp_mail_btn", state.lang)}</button></details>
        <p class="loyalty-card__small">${t("stamp_correct_hint", state.lang)}</p>
      </div>
      <div class="collection-card">
        <p class="collection-card__title">✨ ${t("collection_title", state.lang)}</p>
        <div class="collection-card__row"><span>${t("treatments_discovered_label", state.lang)}</span><span>${localData.discoveredTreatments.filter(i => !BC_UNAVAILABLE.has(i)).length}/${totalTreatments}</span></div>
        <div class="collection-card__bar"><div class="collection-card__fill" style="width:${tPct}%"></div></div>
        ${discoveryListHtml(discoveredTreatmentNames())}
        <div class="collection-card__row"><span>${t("drinks_discovered_label", state.lang)}</span><span>${localData.discoveredDrinks.length}/${totalDrinks}</span></div>
        <div class="collection-card__bar"><div class="collection-card__fill" style="width:${dPct}%"></div></div>
        ${discoveryListHtml(discoveredDrinkNames())}
      </div>
      <p class="loyalty-privacy">🔒 ${t("loyalty_privacy_note", state.lang)} ${t("stamp_backup_tip", state.lang)}</p>`;
  }

  /* ---------------- stamp card via QR (salon mode) ----------------
     Sandra opens the app with #salon on her own phone ("salon mode").
     It shows a QR code that changes every 30 seconds, digitally SIGNED
     with the salon's private key (only on Sandra's phone). The client's
     app checks the signature with the public key in data.js; only a
     fresh, genuine code gives a stamp. A photo of an old code is useless
     a minute later. Max 1 stamp per day. 100% client-side and free:
     Web Crypto (built into the browser), a bundled QR encoder
     (assets/lib/qr-encoder.js) and for scanning the browser's own
     BarcodeDetector or else the open-source jsQR. */
  const STAMP_STEP_SECONDS = 30;
  const STAMP_QR_PREFIX = "BCSTAMP:";
  const JSQR_SOURCES = ["assets/lib/jsQR.js"];

  function todayKey(){
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
  }

  /* Salon codes are signed with ECDSA (P-256). The PRIVATE key lives only
     on Sandra's phone (installed once via her secret #salonkey= link);
     data.js holds only the PUBLIC key, which can check a code but cannot
     make one. So nobody can produce a stamp code at home by reading the
     source. QR payload: "BCS1:" + kind letter + counter (base 36) + "." + signature. */
  const SALON_CODE_KINDS = ["STAMP","EXTRA","REDEEM","UNDO"];
  const SALON_KIND_LETTER = { STAMP:"S", EXTRA:"X", REDEEM:"R", UNDO:"U" };
  let lastSalonCounter = null;   // counter of the last valid scanned code (EXTRA: each code only once)
  const SALON_KEY_STORE = "bc_salon_key_v1";
  const b64u = bytes => btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  const unb64u = str => { const s2 = str.replace(/-/g, "+").replace(/_/g, "/"); const bin = atob(s2 + "===".slice((s2.length + 3) % 4)); return Uint8Array.from(bin, c => c.charCodeAt(0)); };
  const ECDSA = { name:"ECDSA", namedCurve:"P-256" }, ECDSA_SIGN = { name:"ECDSA", hash:"SHA-256" };
  let salonPubKeyPromise = null, salonPrivKeyPromise = null;
  function getSalonPubKey(){
    if (!salonPubKeyPromise){
      const k = SALON_PUBLIC_KEY;
      salonPubKeyPromise = crypto.subtle.importKey("jwk", { kty:"EC", crv:"P-256", x:k.x, y:k.y, ext:true }, ECDSA, false, ["verify"]);
    }
    return salonPubKeyPromise;
  }
  function salonKeyD(){ try { const d = localStorage.getItem(SALON_KEY_STORE); return d && /^[A-Za-z0-9_-]{43}$/.test(d) ? d : null; } catch(e){ return null; } }
  function hasSalonKey(){ return !!salonKeyD(); }
  function getSalonPrivKey(){
    const d = salonKeyD();
    if (!d) return Promise.reject(new Error("no salon key"));
    if (!salonPrivKeyPromise){
      const k = SALON_PUBLIC_KEY;
      salonPrivKeyPromise = crypto.subtle.importKey("jwk", { kty:"EC", crv:"P-256", x:k.x, y:k.y, d, ext:false }, ECDSA, false, ["sign"]);
    }
    return salonPrivKeyPromise;
  }
  // #salonkey=<d> : check that the key belongs to SALON_PUBLIC_KEY, then keep it on this phone
  async function installSalonKey(d){
    try {
      if (!/^[A-Za-z0-9_-]{43}$/.test(d)) return false;
      const k = SALON_PUBLIC_KEY;
      const priv = await crypto.subtle.importKey("jwk", { kty:"EC", crv:"P-256", x:k.x, y:k.y, d, ext:false }, ECDSA, false, ["sign"]);
      const msg = new TextEncoder().encode("BC-KEYCHECK");
      const sig = await crypto.subtle.sign(ECDSA_SIGN, priv, msg);
      if (!(await crypto.subtle.verify(ECDSA_SIGN, await getSalonPubKey(), sig, msg))) return false;
      localStorage.setItem(SALON_KEY_STORE, d);
      salonPrivKeyPromise = null;
      return true;
    } catch(e){ return false; }
  }
  function stampCounterNow(){ return Math.floor(Date.now() / 1000 / STAMP_STEP_SECONDS); }
  async function stampCodeFor(counter, kind){
    const sig = await crypto.subtle.sign(ECDSA_SIGN, await getSalonPrivKey(), new TextEncoder().encode("BC-" + kind + "|" + counter));
    return "BCS1:" + SALON_KIND_LETTER[kind] + counter.toString(36) + "." + b64u(sig);
  }
  function stampCryptoAvailable(){
    return !!(window.crypto && crypto.subtle && typeof SALON_PUBLIC_KEY === "object" && SALON_PUBLIC_KEY && SALON_PUBLIC_KEY.x);
  }
  // Accepts the current code and the previous ~90 s (clock differences,
  // slow scanning) plus one step ahead (a phone clock running slow).
  async function resolveSalonCode(raw){
    const m = String(raw || "").trim().match(/^BCS1:([SXRUM])([0-9a-z]{1,10})\.([A-Za-z0-9_-]{80,90})$/);
    if (!m) return null;
    const mail = m[1] === "M", kind = mail ? "MAIL" : SALON_CODE_KINDS.find(k => SALON_KIND_LETTER[k] === m[1]);
    const counter = parseInt(m[2], 36), now = stampCounterNow();
    if (mail){ const ns = Math.floor(Date.now() / 1000); if (!(counter >= ns - 45 * 86400 && counter <= ns + 300)) return null; }   // v222: code by e-mail, valid 45 days, works once
    else if (!(counter >= now - 3 && counter <= now + 1)) return null;
    try {
      const ok = await crypto.subtle.verify(ECDSA_SIGN, await getSalonPubKey(), unb64u(m[3]), new TextEncoder().encode("BC-" + kind + "|" + counter));
      if (ok) lastSalonCounter = counter;
      return ok ? kind : null;
    } catch(e){ return null; }
  }
  // advent vouchers: HMAC check digits (see ADVENT_CODE_SECRET in data.js)
  let advKeyPromise = null;
  function getAdvKey(){
    if (!advKeyPromise){
      advKeyPromise = crypto.subtle.importKey("raw", new TextEncoder().encode(ADVENT_CODE_SECRET),
        { name:"HMAC", hash:"SHA-256" }, false, ["sign"]);
    }
    return advKeyPromise;
  }

  // ===== v222: stamp code by e-mail (one-time, 45 days) + discount code for a full card =====
  async function mailStampCode(){
    const c = Math.floor(Date.now() / 1000), sig = await crypto.subtle.sign(ECDSA_SIGN, await getSalonPrivKey(), new TextEncoder().encode("BC-MAIL|" + c));
    return "BCS1:M" + c.toString(36) + "." + b64u(sig);
  }
  async function submitMailCode(raw){
    raw = String(raw || "").trim(); const l = raw.match(/stempelcode=([^&\s]+)/i); if (l){ try { raw = decodeURIComponent(l[1]); } catch(e){ raw = l[1]; } }
    if (!/^BCS1:M/.test(raw) || (await resolveSalonCode(raw)) !== "MAIL"){ showToast(t("stamp_mail_invalid", state.lang)); return false; }
    await submitStampCode(raw, "manual"); return true;
  }
  const REWARD_ALPHA = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const rewardDay = iso => Math.max(0, Math.min(1023, Math.floor((new Date(iso).getTime() - new Date("2026-01-01T00:00:00Z").getTime()) / 864e5)));
  async function rewardChk(id, nonce, dd){
    const mac = new Uint8Array(await crypto.subtle.sign("HMAC", await getAdvKey(), new TextEncoder().encode("BC-REWARD|" + id + "|" + nonce + "|" + dd)));
    return Array.from(mac.slice(0, 5)).map(b => REWARD_ALPHA[b % 32]).join("");
  }
  async function rewardCodeText(){
    if (!(localData.stamps >= 10)) return "";
    if (!localData.rewardNonce){ localData.rewardNonce = Array.from(crypto.getRandomValues(new Uint8Array(4))).map(b => REWARD_ALPHA[b % 32]).join(""); saveLocalData(); }
    const id = advDeviceId(), d = rewardDay(localData.cardFullAt || new Date().toISOString()), dd = REWARD_ALPHA[(d >> 5) & 31] + REWARD_ALPHA[d & 31];
    return "KS-" + id + "-" + localData.rewardNonce + "-" + dd + "-" + await rewardChk(id, localData.rewardNonce, dd);
  }
  async function rewardParse(raw){
    const m = String(raw || "").toUpperCase().replace(/[^A-Z0-9]/g, "").match(/^KS([A-Z2-9]{5})([A-Z2-9]{4})([A-Z2-9]{2})([A-Z2-9]{5})$/);
    if (!m || !m.slice(1).join("").split("").every(ch => REWARD_ALPHA.includes(ch))) return null;
    if (m[4] !== await rewardChk(m[1], m[2], m[3])) return null;
    const d = (REWARD_ALPHA.indexOf(m[3][0]) << 5) + REWARD_ALPHA.indexOf(m[3][1]);
    return { id:m[1], nonce:m[2], key:m[1] + m[2] + m[3], full:new Date(new Date("2026-01-01T00:00:00Z").getTime() + d * 864e5) };
  }
  async function fillRewardCodes(){
    const els = Array.from(document.querySelectorAll("[data-reward-code]")); if (!els.length) return;
    const c = await rewardCodeText(); els.forEach(el => { el.textContent = c; el.dataset.code = c; });
    /* v249: ook de kortingscode van de volle stempelkaart als scanbare QR (enkel voorproef tot goedkeuring) */
    try { if (c && typeof bdxAllowed === "function" && bdxAllowed() && await loadFirstScript(["assets/lib/qr-encoder.js"], () => !!window.BCQRCode)) document.querySelectorAll("[data-reward-qr]").forEach(cv => { cv.hidden = false; drawQrToCanvas(cv, c); }); } catch(e){ /* QR is een extra */ } const wa = document.getElementById("rewardWa"); if (wa && c) wa.href = shopWa("Mijn stempelkaart is vol. Mijn kortingscode: " + c);
  }
  // v223: the customer starts a new card after Sandra applied the discount (nonce cleared = new code for the next card)
  function rewardRestart(){
    if (!(localData.stamps >= 10)) return;
    const exp = rewardExpiry(), expired = !!(exp && exp < new Date());
    if (!confirm(t(expired ? "reward_restart_confirm_expired" : "reward_restart_confirm", state.lang))) return;
    const now = new Date().toISOString();
    localData.stamps -= 10;                                   // extra stamps beyond 10 stay on the new card
    localData.rewardNonce = null;
    localData.cardFullAt = localData.stamps >= 10 ? now : null;
    localData.rewardsRedeemed = (localData.rewardsRedeemed || []).concat([now]);
    saveLocalData(); renderLoyaltyBlock(); renderReturningUserBlock();
    showToast(t("reward_restart_toast", state.lang)); trackEvent("reward-restart");
  }
  function handleStampHash(){
    const m = String(location.hash || "").match(/^#stempelcode=(.+)$/i); if (!m) return;
    try { history.replaceState(null, "", location.pathname + location.search); } catch(e){ /* ignore */ }
    try { goTo("stampcard"); } catch(e){ /* ignore */ }
    submitMailCode(decodeURIComponent(m[1]));
  }
  // Sandra: check a customer code (advent voucher or discount code of a full stamp card) and send one-time stamp codes
  const SALON_REWARDS_KEY = "bc_salon_rewards_v1";
  const salonRewardsLoad = () => { try { return JSON.parse(localStorage.getItem(SALON_REWARDS_KEY) || "{}") || {}; } catch(e){ return {}; } };
  function openSalonRemote(){
    let box = document.getElementById("salonRemote"); if (!box){ box = document.createElement("div"); box.id = "salonRemote"; box.className = "salon-remote"; document.body.appendChild(box); }
    box.innerHTML = `<div class="salon-remote__panel"><button type="button" class="shop-lb__x" data-srm="close" aria-label="Sluiten">✕</button>
      <h3>🔑 Klantcodes</h3>
      <p><b>Code van een klant controleren</b></p><p class="ingr-muted">De klant geeft je een code door: een code van de adventskalender, de kortingscode van een volle stempelkaart of een verjaardagscode (begint met BD-). Scannen kan ook: tik op 📷 Scan code. Je ziet meteen waarover het gaat.</p>
      <input id="srmCode" class="pm-input" placeholder="bv. T08-…, KS-… of BD-…" autocomplete="off" autocapitalize="characters"><div class="shop-actions"><button type="button" class="btn btn--primary btn--sm" data-bdx="scan">📷 Scan code</button><button type="button" class="btn btn--outline btn--sm" data-srm="check">Controleren</button></div><div id="srmResult"></div>
      <hr><p><b>📧 Stempelcode voor een klant op afstand</b></p><p class="ingr-muted">Elke code is anders, geldt 45 dagen en werkt één keer. De klant vult hem in bij de stempelkaart, ook op de pc, of opent de link. Je stuurt het bericht zelf.</p>
      <div class="shop-actions"><button type="button" class="btn btn--primary btn--sm" data-srm="mail">Nieuwe stempelcode maken</button></div><div id="srmMail"></div></div>`;
    box.classList.add("is-open");
  }
  document.addEventListener("click", async ev => {
    const b = ev.target.closest && ev.target.closest("[data-srm]"); if (!b) return;
    const box = document.getElementById("salonRemote"), k = b.dataset.srm, $$ = s => box.querySelector(s);
    if (k === "close"){ box.classList.remove("is-open"); box.innerHTML = ""; return; }
    if (k === "check"){
      const raw = ($$("#srmCode").value || "").trim(), out = $$("#srmResult"); if (!raw){ out.innerHTML = ""; return; }
      const rw = await rewardParse(raw);
      if (rw){
        const led = salonRewardsLoad(), used = led[rw.key], until = new Date(rw.full.getTime()); until.setMonth(until.getMonth() + 3);
        const fmt = d => d.toLocaleDateString("nl-BE", { day:"2-digit", month:"2-digit", year:"numeric" }), late = new Date() > until;   // v224: 08/12/2026 like advent
        out.innerHTML = `<div class="gauge-detail"><p><b>🎁 Stempelkaart vol: ${esc(STAMP_REWARD.nl)}</b></p>
          <p class="ingr-muted">Kaart vol sinds ongeveer ${esc(fmt(rw.full))}. Geldig tot ongeveer ${esc(fmt(until))}${late ? " (verlopen)" : ""}.</p>
          ${used ? `<p>⚠️ Al gebruikt op ${esc(fmt(new Date(used)))}.</p>` : `<div class="shop-actions"><button type="button" class="chip chip--sm" data-srm="use" data-key="${esc(rw.key)}">✓ Korting toegepast: markeer als gebruikt</button></div>`}</div>`;
        return;
      }
      if (/^[A-Z]\d{2}-/i.test(raw) || /^A\d{2}/i.test(raw) || /^T\d{2}/i.test(raw)){ box.classList.remove("is-open"); box.innerHTML = ""; submitAdventCode(raw, "manual"); return; }
      out.innerHTML = `<p>❌ Code niet herkend. Controleer of alles juist is overgenomen.</p>`; return;
    }
    if (k === "use"){ const led = salonRewardsLoad(); led[b.dataset.key] = new Date().toISOString(); try { localStorage.setItem(SALON_REWARDS_KEY, JSON.stringify(led)); } catch(e){ /* ignore */ } $$("#srmResult").innerHTML = `<p>✅ Gemarkeerd als gebruikt.</p>`; return; }
    if (k === "mail"){
      let code = ""; try { code = await mailStampCode(); } catch(e){ /* ignore */ }
      if (!code){ $$("#srmMail").innerHTML = `<p>De salonsleutel staat niet op dit toestel; open de salonmodus eerst.</p>`; return; }
      const link = location.origin + location.pathname + "#stempelcode=" + code, msg = "Hier is je extra stempel voor de stempelkaart van Beauty & Coffee. Open deze link, of vul de code in bij de stempelkaart: " + link;
      $$("#srmMail").innerHTML = `<p class="ingr-muted">Code (werkt 1 keer):</p><textarea class="pm-input" rows="4" readonly id="srmMailCode">${esc(code)}</textarea>
        <div class="shop-actions"><button type="button" class="chip chip--sm" data-srm="copycode">Kopieer code</button><button type="button" class="chip chip--sm" data-srm="copylink">Kopieer link</button><a class="chip chip--sm" href="https://wa.me/?text=${encodeURIComponent(msg)}" target="_blank" rel="noopener noreferrer">WhatsApp</a><a class="chip chip--sm" href="mailto:?subject=${encodeURIComponent("Je extra stempel")}&body=${encodeURIComponent(msg)}">E-mail</a></div>`; return;
    }
    if (k === "copycode" || k === "copylink"){
      const code = ($$("#srmMailCode") || {}).value || "", txt = k === "copycode" ? code : location.origin + location.pathname + "#stempelcode=" + code;
      try { navigator.clipboard.writeText(txt).then(() => showToast("Gekopieerd."), () => window.prompt("Kopieer dit:", txt)); } catch(e){ window.prompt("Kopieer dit:", txt); } return;
    }
  });
  document.addEventListener("click", ev => {
    const b = ev.target.closest && ev.target.closest("[data-action]"); if (!b) return;
    if (b.dataset.action === "open-salon-remote") openSalonRemote();
    if (b.dataset.action === "stamp-mail-submit"){ const el = b.closest(".loyalty-mail") && b.closest(".loyalty-mail").querySelector("input"); if (el){ submitMailCode(el.value).then(okk => { if (okk) el.value = ""; }); } }
    if (b.dataset.action === "reward-restart") rewardRestart();
    if (b.dataset.action === "reward-copy"){ const c = (document.querySelector("[data-reward-code]") || {}).dataset; const txt = c && c.code || ""; try { navigator.clipboard.writeText(txt).then(() => showToast("Gekopieerd."), () => window.prompt("Kopieer dit:", txt)); } catch(e){ window.prompt("Kopieer dit:", txt); } }
  });
  window.addEventListener("hashchange", handleStampHash);
  function loadScript(src){
    return new Promise((resolve, reject) => {
      const el = document.createElement("script");
      el.src = src; el.async = true;
      el.onload = () => resolve(); el.onerror = () => { el.remove(); reject(new Error(src)); };
      document.head.appendChild(el);
    });
  }
  async function loadFirstScript(sources, isReady){
    if (isReady()) return true;
    for (const src of sources){
      try { await loadScript(src); if (isReady()) return true; } catch(e){ /* try the next source */ }
    }
    return false;
  }

  /* ---- client side: scan the QR (or type the 6 digits) ---- */
  const stampScan = { stream:null, timer:null, busy:false, detector:null, lastInvalidAt:0, mode:"stamp" };

  function addStamp(){
    if (!stampCryptoAvailable()){ showToast(t("stamp_unsupported", state.lang)); return; }
    // Always open the scanner: the same scanner also handles "take a stamp
    // back" and "redeem reward" codes. The 1-stamp-per-day rule is checked
    // when a STAMP code is scanned.
    openStampScanner();
  }

  function openStampScanner(mode){
    closeStampScanner();
    const isAdv = mode === "advent";
    stampScan.mode = isAdv ? "advent" : "stamp";
    const ov = document.createElement("div");
    ov.className = "stamp-overlay"; ov.id = "stampScanOverlay";
    ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true");
    ov.innerHTML = `
      <div class="stamp-overlay__panel">
        <button type="button" class="stamp-overlay__close" data-stamp="close" aria-label="${t("stamp_close", state.lang)}">✕</button>
        <p class="stamp-overlay__title">${isAdv ? "🎄 " + t("adv_scan_title", state.lang) : "☕ " + t("stamp_scan_title", state.lang)}</p>
        <p class="stamp-overlay__hint" id="stampScanStatus">${t(isAdv ? "adv_scan_hint" : "stamp_scan_hint", state.lang)}</p>
        <div class="stamp-scan__viewport">
          <video id="stampScanVideo" playsinline autoplay muted></video>
          <span class="stamp-scan__frame" aria-hidden="true"></span>
        </div>
        ${isAdv ? `<label class="stamp-scan__label" for="stampCodeInput">${t("adv_manual_label", state.lang)}</label>
        <div class="stamp-scan__manual stamp-scan__manual--adv">
          <input id="stampCodeInput" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="20" placeholder="A07-XXXXX-XXXX">
          <button type="button" class="btn btn--primary btn--sm" data-stamp="manual">${t("stamp_manual_button", state.lang)}</button>
        </div>` : `<p class="stamp-scan__label">${t("stamp_qr_only", state.lang)}</p>`}
      </div>`;
    document.body.appendChild(ov);
    ov.addEventListener("click", e => {
      const a = e.target.closest("[data-stamp]");
      if (e.target === ov || (a && a.dataset.stamp === "close")) closeStampScanner();
      else if (a && a.dataset.stamp === "manual") submitScannedCode($("#stampCodeInput").value, "manual");
    });
    const ci = $("#stampCodeInput"); if (ci) ci.addEventListener("keydown", e => { if (e.key === "Enter") submitScannedCode(e.target.value, "manual"); });
    startStampCamera();
  }

  function setStampStatus(key, isError){
    const el = $("#stampScanStatus");
    if (!el) return;
    el.textContent = t(key, state.lang);
    el.classList.toggle("is-error", !!isError);
  }

  async function startStampCamera(){
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw new Error("no camera API");
      stampScan.stream = await navigator.mediaDevices.getUserMedia({ video:{ facingMode:{ ideal:"environment" } }, audio:false });
      const v = $("#stampScanVideo");
      if (!v){ stopStampCamera(); return; }   // overlay closed meanwhile
      v.srcObject = stampScan.stream;
      await v.play().catch(()=>{});
    } catch(e){
      setStampStatus("stamp_camera_error", true);
      const vp = document.querySelector(".stamp-scan__viewport"); if (vp) vp.hidden = true;
      return;
    }
    // Prefer the browser's built-in QR reader; otherwise load jsQR.
    try {
      if ("BarcodeDetector" in window){
        const formats = await BarcodeDetector.getSupportedFormats();
        if (formats.includes("qr_code")) stampScan.detector = new BarcodeDetector({ formats:["qr_code"] });
      }
    } catch(e){ stampScan.detector = null; }
    if (!stampScan.detector){
      const ok = await loadFirstScript(JSQR_SOURCES, () => typeof window.jsQR === "function");
      if (!ok){ setStampStatus("stamp_camera_error", true); return; }
    }
    stampScan.timer = setInterval(scanStampFrame, 180);
  }

  const stampScanCanvas = document.createElement("canvas");
  async function scanStampFrame(){
    const v = $("#stampScanVideo");
    if (!v || stampScan.busy || v.readyState < 2 || !v.videoWidth) return;
    stampScan.busy = true;
    try {
      let text = null;
      if (stampScan.detector){
        const codes = await stampScan.detector.detect(v);
        if (codes && codes.length) text = codes[0].rawValue;
      } else {
        const scale = Math.min(1, 640 / Math.max(v.videoWidth, v.videoHeight));
        const w = Math.round(v.videoWidth * scale), h = Math.round(v.videoHeight * scale);
        stampScanCanvas.width = w; stampScanCanvas.height = h;
        const ctx = stampScanCanvas.getContext("2d", { willReadFrequently:true });
        ctx.drawImage(v, 0, 0, w, h);
        const res = window.jsQR(ctx.getImageData(0, 0, w, h).data, w, h, { inversionAttempts:"dontInvert" });
        if (res) text = res.data;
      }
      if (text) await submitScannedCode(text, "scan");
    } catch(e){ /* a bad frame — just try the next one */ }
    stampScan.busy = false;
  }

  function submitScannedCode(raw, source){
    return stampScan.mode === "advent" ? submitAdventCode(raw, source) : submitStampCode(raw, source);
  }
  async function submitStampCode(raw, source){
    if (/^BCR1:/.test(String(raw || "").trim())) return advAcceptReplacement(raw);
    const kind = await resolveSalonCode(raw);
    if (kind === "STAMP"){
      if (localData.lastStampDay === todayKey()){ closeStampScanner(); showToast(t("stamp_already_today", state.lang)); return; }
      localData.stamps++;
      localData.lastStampDay = todayKey();
      if (localData.stamps >= 10 && !localData.cardFullAt) localData.cardFullAt = new Date().toISOString();
      finishSalonCode(localData.stamps === 10 ? "stamp_card_full_toast" : "stamp_added_toast", "stamp-added");
      return;
    }
    if (kind === "EXTRA"){
      // v177: a missed or lost stamp (e.g. browser data wiped), given by Sandra on top of
      // today's stamp. Not bound to the 1-per-day rule, but every code works only once.
      if (localData.lastExtraCounter != null && lastSalonCounter <= localData.lastExtraCounter){ closeStampScanner(); showToast(t("stamp_extra_used", state.lang)); return; }
      localData.lastExtraCounter = lastSalonCounter;
      localData.stamps++;
      if (localData.stamps >= 10 && !localData.cardFullAt) localData.cardFullAt = new Date().toISOString();
      finishSalonCode(localData.stamps === 10 ? "stamp_card_full_toast" : "stamp_extra_toast", "stamp-extra");
      return;
    }
    if (kind === "MAIL"){   // v222: one-time code sent by e-mail (also usable on a pc)
      const used = Array.isArray(localData.mailUsed) ? localData.mailUsed : (localData.mailUsed = []);
      if (used.includes(lastSalonCounter)){ closeStampScanner(); showToast(t("stamp_mail_used", state.lang)); return; }
      used.push(lastSalonCounter); if (used.length > 60) used.shift();
      localData.stamps++;
      if (localData.stamps >= 10 && !localData.cardFullAt) localData.cardFullAt = new Date().toISOString();
      finishSalonCode(localData.stamps === 10 ? "stamp_card_full_toast" : "stamp_extra_toast", "stamp-mail");
      return;
    }
    if (kind === "UNDO"){
      if (localData.stamps > 0){
        localData.stamps--;
        localData.lastStampDay = null;           // the correct stamp can be given again today
        if (localData.stamps < 10) localData.cardFullAt = null;
        finishSalonCode("stamp_undone_toast", "stamp-undone");
      } else { closeStampScanner(); showToast(t("stamp_nothing_to_undo", state.lang)); }
      return;
    }
    if (kind === "REDEEM"){
      if (localData.stamps >= 10){
        localData.stamps -= 10;                  // the reward can only be handed in once
        localData.cardFullAt = localData.stamps >= 10 ? new Date().toISOString() : null;
        localData.rewardsRedeemed = (localData.rewardsRedeemed || []).concat([new Date().toISOString()]);
        finishSalonCode("reward_redeemed_toast", "reward-redeemed");
      } else { closeStampScanner(); showToast(t("reward_not_full", state.lang)); }
      return;
    }
    // Invalid: say so (not on every video frame), keep scanning.
    if (source === "manual" || Date.now() - stampScan.lastInvalidAt > 2500){
      stampScan.lastInvalidAt = Date.now();
      setStampStatus("stamp_invalid", true);
    }
  }
  function finishSalonCode(toastKey, eventName){
    saveLocalData();
    closeStampScanner();
    renderLoyaltyBlock();
    renderReturningUserBlock();
    if (navigator.vibrate) navigator.vibrate(60);
    showToast(t(toastKey, state.lang));
    trackEvent(eventName);
  }

  function stopStampCamera(){
    clearInterval(stampScan.timer); stampScan.timer = null;
    if (stampScan.stream){ stampScan.stream.getTracks().forEach(tr => tr.stop()); stampScan.stream = null; }
    stampScan.detector = null; stampScan.busy = false;
  }
  function closeStampScanner(){
    stopStampCamera();
    const ov = $("#stampScanOverlay"); if (ov) ov.remove();
  }

  /* ---- salon side: show the rotating QR code (open the app with #salon) ---- */
  const salonMode = { timer:null, counter:null, wakeLock:null, kind:"STAMP" };

  async function openSalonMode(){
    if (!stampCryptoAvailable()){ showToast(t("stamp_unsupported", state.lang)); return; }
    if (typeof SALON_MODE_PIN === "string" && SALON_MODE_PIN){
      const entered = prompt(t("salon_pin_prompt", state.lang));
      if (entered === null || entered.trim() !== SALON_MODE_PIN){
        if (entered !== null) showToast(t("salon_pin_wrong", state.lang));
        return;
      }
    }
    const ok = await loadFirstScript(["assets/lib/qr-encoder.js"], () => !!window.BCQRCode);
    if (!ok){ showToast(t("stamp_unsupported", state.lang)); return; }
    if (!hasSalonKey()){ showSalonNoKey(); return; }
    closeSalonMode();
    const ov = document.createElement("div");
    ov.className = "stamp-overlay stamp-overlay--salon"; ov.id = "salonOverlay";
    ov.innerHTML = `
      <div class="stamp-overlay__panel">
        <button type="button" class="stamp-overlay__close" data-salon="close" aria-label="${t("stamp_close", state.lang)}">✕</button>
        <p class="stamp-overlay__title">${t("salon_title", state.lang)}</p>
        <div class="salon-modes" role="tablist">
          ${SALON_CODE_KINDS.concat(advVisible() ? ["ADVENT"] : []).concat(stockItems().length ? ["STOCK"] : []).map(k => `<button type="button" class="salon-mode${k === "ADVENT" || k === "STOCK" ? " salon-mode--advent" : ""}${k === salonMode.kind ? " is-active" : ""}" data-salon-kind="${k}">${t("salon_mode_" + k.toLowerCase(), state.lang)}</button>`).join("")}
        </div>
        <p class="salon-mode-hint" id="salonModeHint">${t("salon_mode_hint_" + salonMode.kind.toLowerCase(), state.lang)}</p>
        <canvas id="salonQr" class="salon-qr salon-qr--${salonMode.kind.toLowerCase()}" width="600" height="600"></canvas>
        <p class="salon-code" id="salonCode" hidden></p>
        <div class="salon-timer"><div class="salon-timer__fill" id="salonTimerFill"></div></div>
        <p class="stamp-overlay__hint" id="salonHint">${t("salon_hint", state.lang)}</p>
        <div class="salon-adv" id="salonAdvent" hidden></div>
        <div class="salon-adv salon-stock" id="salonStock" hidden></div>
        <button type="button" class="btn btn--primary btn--sm salon-ingr salon-tht" data-salon-gift="1">🎁 ${t("gift_salon_btn", state.lang)}</button>
        <button type="button" class="btn btn--primary btn--sm salon-ingr salon-tht" data-salon-ingr="stock">📦 ${t("inv_btn", state.lang)}</button>
        <button type="button" class="btn btn--primary btn--sm salon-ingr salon-tht" data-salon-ingr="open">⏰ ${t("tht_btn", state.lang)}</button>
        <button type="button" class="btn btn--text btn--sm salon-ingr" data-salon-ingr="1">${t("ingr_open_btn", state.lang)}</button>
      </div>`;
    document.body.appendChild(ov);
    ov.addEventListener("click", e => {
      const k = e.target.closest("[data-salon-kind]");
      if (k){
        salonMode.kind = k.dataset.salonKind; salonMode.counter = null;
        ov.querySelectorAll("[data-salon-kind]").forEach(b => b.classList.toggle("is-active", b === k));
        applySalonKindUi();
        tickSalonMode();
        return;
      }
      const sk = e.target.closest("[data-salon-stock]");
      if (sk){
        const a = sk.dataset.salonStock;
        if (a === "use") stockAdjust(sk.dataset.item, -1, "manual");
        if (a === "add") stockAdjust(sk.dataset.item, +1, "manual");
        if (a === "hooktest"){ const first = stockItems()[0]; showToast(first && stockWebhook(first[0], "test", true) ? t("stock_hook_tested", state.lang) : t("stock_hook_off", state.lang)); }
        if (a === "hookdel"){ try { localStorage.removeItem(STOCK_HOOK_KEY); } catch(err){ /* ignore */ } renderSalonStock(); }
        return;
      }
      if (e.target.closest("[data-salon-gift]")){ closeSalonMode(); goTo("giftcard"); return; }
      const si = e.target.closest("[data-salon-ingr]");
      if (si){ ingr.unlocked = true; if (si.dataset.salonIngr === "open" || si.dataset.salonIngr === "stock") ingr.tab = si.dataset.salonIngr; closeSalonMode(); goTo("ingredients"); return; }
      const adv = e.target.closest("[data-salon-adv]");
      if (adv){
        if (adv.dataset.salonAdv === "scan") openStampScanner("advent");
        if (adv.dataset.salonAdv === "reset") resetAdventLedger();
        if (adv.dataset.salonAdv === "open") advOpenFromList(adv.dataset.code);
        return;
      }
      const a = e.target.closest("[data-salon]"); if (a) closeSalonMode();
    });
    applySalonKindUi();
    try { if (navigator.wakeLock) salonMode.wakeLock = await navigator.wakeLock.request("screen"); } catch(e){ /* optional */ }
    salonMode.counter = null;
    await tickSalonMode();
    salonMode.timer = setInterval(tickSalonMode, 1000);
  }

  // Advent tab: no rotating code, but a scanner for the clients' vouchers
  function applySalonKindUi(){
    const isStock = salonMode.kind === "STOCK";
    const isAdv = salonMode.kind === "ADVENT" || isStock;
    const hint = $("#salonModeHint"); if (hint) hint.textContent = t("salon_mode_hint_" + salonMode.kind.toLowerCase(), state.lang);
    const qr = $("#salonQr"); if (qr){ qr.className = "salon-qr salon-qr--" + salonMode.kind.toLowerCase(); qr.hidden = isAdv; }
    const hintEl = $("#salonHint"); if (hintEl) hintEl.hidden = isAdv;
    const timer = $("#salonOverlay .salon-timer"); if (timer) timer.hidden = isAdv;
    const box = $("#salonAdvent"); if (box){ box.hidden = !isAdv || isStock; if (isAdv && !isStock) renderSalonAdvent(); }
    const sb = $("#salonStock"); if (sb){ sb.hidden = !isStock; if (isStock) renderSalonStock(); }
  }

  // salon mode on a phone without the private key: explain, show nothing usable
  function showSalonNoKey(){
    closeSalonMode();
    const ov = document.createElement("div");
    ov.className = "stamp-overlay stamp-overlay--salon"; ov.id = "salonOverlay";
    ov.innerHTML = `<div class="stamp-overlay__panel">
        <button type="button" class="stamp-overlay__close" data-salon="close" aria-label="${t("stamp_close", state.lang)}">✕</button>
        <p class="stamp-overlay__title">🔒 ${t("salon_nokey_title", state.lang)}</p>
        <p class="stamp-overlay__hint">${t("salon_nokey_text", state.lang)}</p>
        <label class="stamp-scan__label" for="salonKeyInput">${t("salon_key_paste", state.lang)}</label>
        <div class="stamp-scan__manual stamp-scan__manual--adv">
          <input id="salonKeyInput" type="password" autocomplete="off" spellcheck="false" maxlength="200">
          <button type="button" class="btn btn--primary btn--sm" data-salonkey="save">OK</button>
        </div>
      </div>`;
    document.body.appendChild(ov);
    ov.addEventListener("click", async e => {
      if (e.target.closest('[data-salonkey="save"]')){
        const v = ($("#salonKeyInput").value || "").trim().replace(/^.*#salonkey=/, "");
        const ok = await installSalonKey(v);
        showToast(t(ok ? "salon_key_ok" : "salon_key_bad", state.lang));
        if (ok) openSalonMode();
        return;
      }
      if (e.target === ov || e.target.closest("[data-salon]")) closeSalonMode();
    });
  }

  async function tickSalonMode(){
    if (salonMode.kind === "ADVENT" || salonMode.kind === "STOCK") return;
    const counter = stampCounterNow();
    const secs = Date.now() / 1000;
    const left = STAMP_STEP_SECONDS - (secs % STAMP_STEP_SECONDS);
    const fill = $("#salonTimerFill");
    if (fill) fill.style.width = `${(left / STAMP_STEP_SECONDS) * 100}%`;
    if (counter === salonMode.counter) return;
    salonMode.counter = counter;
    const kind = salonMode.kind;
    const code = await stampCodeFor(counter, kind);
    if (kind !== salonMode.kind || kind === "ADVENT" || kind === "STOCK") return;            // mode switched while computing
    drawQrToCanvas($("#salonQr"), code);
  }

  function drawQrToCanvas(canvas, text){
    if (!canvas || !window.BCQRCode) return;
    const { QRCode, ECL } = window.BCQRCode;
    const qr = new QRCode(-1, ECL.M);
    qr.addData(text); qr.make();
    const n = qr.getModuleCount(), quiet = 4;
    const size = canvas.width, cellPx = Math.floor(size / (n + quiet * 2));
    const offset = Math.floor((size - cellPx * n) / 2);
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, size, size);
    ctx.fillStyle = "#000000";
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++){
      if (qr.isDark(r, c)) ctx.fillRect(offset + c * cellPx, offset + r * cellPx, cellPx, cellPx);
    }
  }

  function closeSalonMode(){
    clearInterval(salonMode.timer); salonMode.timer = null;
    if (salonMode.wakeLock){ salonMode.wakeLock.release().catch(()=>{}); salonMode.wakeLock = null; }
    const ov = $("#salonOverlay"); if (ov) ov.remove();
    if (location.hash === "#salon") window.history.replaceState(null, "", location.pathname + location.search);
  }
  document.addEventListener("click", e => {
    const r = e.target.closest(".route-map, .practical-info__route");
    if (r) trackEvent("route-maps");
  });
  function checkSalonHash(){
    const mk = location.hash.match(/^#salonkey=([A-Za-z0-9_-]{43})$/);
    if (mk){
      window.history.replaceState(null, "", location.pathname + location.search);   // don't leave the key in the address bar
      installSalonKey(mk[1]).then(ok => {
        showToast(t(ok ? "salon_key_ok" : "salon_key_bad", state.lang));
        if (ok) openSalonMode();
      });
      return;
    }
    const mh = location.hash.match(/^#voorraadalarm=([a-z0-9]{20,40})$/);
    if (mh){
      window.history.replaceState(null, "", location.pathname + location.search);   // don't leave it in the address bar
      showToast(t(installStockHook(mh[1]) ? "stock_hook_installed" : "stock_hook_bad", state.lang));
      return;
    }
    if (location.hash === "#salon") openSalonMode();
    // Sandra's direct link to the shelf-life list (works only on her phone, with the salon key)
    else if (location.hash === "#houdbaarheid" && ingrSandra()){
      window.history.replaceState(null, "", location.pathname + location.search);
      ingr.tab = "open"; goTo("ingredients");
    }
    else if (location.hash === "#voorraad" && ingrSandra()){
      window.history.replaceState(null, "", location.pathname + location.search);
      ingr.tab = "stock"; goTo("ingredients");
    }
    // direct link to the stamp card, e.g. a QR poster in the salon:
    // https://beautyandcoffeemechelen.github.io/#stempelkaart
    else if (location.hash === "#route" || location.hash === "#parkeren"){
      window.history.replaceState(null, "", location.pathname + location.search);
      goTo("findme");
    }
    else if (location.hash === "#advent" || location.hash === "#adventskalender"){
      window.history.replaceState(null, "", location.pathname + location.search);
      if (advVisible()) goTo("advent");
    }
    else if (/^#(ingredienten|ingrediënten|ingredients|allergie|allergieen|allergies)$/i.test(decodeURIComponent(location.hash))){
      window.history.replaceState(null, "", location.pathname + location.search);
      ingrOpen();
    }
    else if (/^#(prijslijst|prijzen|prices|tarifs|boeken|book|afspraak)$/i.test(location.hash)){
      window.history.replaceState(null, "", location.pathname + location.search);
      goTo("pricelist");
    }
    else if (/^#(huisregels|rules|regles)$/i.test(location.hash)){
      window.history.replaceState(null, "", location.pathname + location.search);
      goTo("houserules");
    }
    else if (/^#(contact|stem|voice)$/i.test(location.hash)){
      window.history.replaceState(null, "", location.pathname + location.search);
      goTo("findme");
    }
    else if (/^#bon=BCG2\./.test(location.hash)){
      const tok = location.hash.slice(5);
      window.history.replaceState(null, "", location.pathname + location.search);
      giftFromHash(tok);
    }
    else if (/^#(cadeaubon|cadeaubonnen|giftcard|bon)$/i.test(location.hash)){
      window.history.replaceState(null, "", location.pathname + location.search);
      goTo("giftcard");
    }
    else if (location.hash === "#stempelkaart" || location.hash === "#stamps"){
      window.history.replaceState(null, "", location.pathname + location.search);
      goTo("stampcard");
    }
  }

  /* ---------------- gift cards (v183, live saldo v184) ----------------
     Sandra keeps the register on her phone (salon key). Every voucher has
     a random secret; the voucher link/QR she gives (…/#bon=BCG2.<payload>.<sig>)
     is signed with the salon key, so nobody can make or raise a voucher.
     Live balance: after every change her phone publishes cadeaubonnen.json
     to the GitHub repo of this site (token only on her phone, never in the
     code). The file holds no numbers or names, only SHA-256(number|secret)
     → amount/balance/valid, so only someone with the voucher link can look
     up a balance. payload = number~secret~amountCents~balanceCents~validUntil~issued~rev~standDate */
  const GIFT_REG_KEY = "bc_gift_reg_v1", GIFT_MINE_KEY = "bc_gift_mine_v1", GIFT_BACKUP_KEY = "bc_gift_backup_v1", GIFT_GH_KEY = "bc_gift_gh_v1", GIFT_PUB_KEY = "bc_gift_pub_v1";
  const GIFT = (typeof GIFT_CARDS === "object" && GIFT_CARDS) ? GIFT_CARDS : { validityMonths:12, amounts:[25,50,75,100], minAmount:10, seed:[] };
  const gift = { open:"", buyAmount:0, buyPay:"transfer", live:null, liveAt:0, liveBusy:null, publishing:false };
  const giftEuro = c => { const v = (Number(c) || 0) / 100; return "€" + (Number.isInteger(v) ? String(v) : v.toFixed(2).replace(".", ",")); };
  const giftCents = s => { const m = String(s || "").replace(/[€\s]/g, "").replace(",", ".").match(/^\d+(\.\d{1,2})?$/); return m ? Math.round(parseFloat(m[0]) * 100) : NaN; };
  function giftAddMonths(key, months){
    const [y, m, d] = key.split("-").map(Number);
    const dt = new Date(y, m - 1 + months, d);
    if (dt.getDate() !== d) dt.setDate(0);   // 31/01 + 1 month → end of February
    return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}-${String(dt.getDate()).padStart(2, "0")}`;
  }
  // validity: GIFT.validityMonths, or longer from a given date (Belgium: 2 years for vouchers sold from 1/4/2027)
  function giftMonthsFor(issued){
    let m = GIFT.validityMonths || 12;
    (GIFT.validityRules || []).forEach(r => { if (issued >= r.from && r.months > m) m = r.months; });
    return m;
  }
  function giftLoad(k, def){ try { const v = JSON.parse(localStorage.getItem(k) || "null"); return v && typeof v === "object" ? v : def; } catch(e){ return def; } }
  function giftSave(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch(e){ return false; } }
  function giftSecret(){ const a = "abcdefghjkmnpqrstuvwxyz23456789", r = crypto.getRandomValues(new Uint8Array(10)); return Array.from(r, x => a[x % a.length]).join(""); }
  async function giftHash(n, s){
    const h = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode("BCG|" + n + "|" + s)));
    return Array.from(h.slice(0, 12), x => x.toString(16).padStart(2, "0")).join("");
  }

  /* ---- Sandra's register ---- */
  function giftReg(){
    const r = giftLoad(GIFT_REG_KEY, { v:{} });
    if (!r.v) r.v = {};
    let ch = false;
    if (!r.seeded){   // the paper vouchers sold before the app (data.js), added once
      (GIFT.seed || []).forEach(s => { if (!r.v[s.n]) r.v[s.n] = { a: Math.round(s.a * 100), issued: s.issued, valid: s.valid, paper: !!s.paper, buyer:"", to:"", pay: s.pay || "", note:"", rev:1, uses:[] }; });
      r.seeded = 1; ch = true;
    }
    if ((r.seedRev || 1) < (GIFT.seedRev || 1)){   // data.js changed the paper vouchers (e.g. validity 1 → 2 years)
      (GIFT.seed || []).forEach(s => { const v = r.v[s.n]; if (v && s.valid > v.valid){ v.valid = s.valid; v.rev = (v.rev || 1) + 1; } });
      r.seedRev = GIFT.seedRev; ch = true;
    }
    Object.values(r.v).forEach(v => { if (!v.s){ v.s = giftSecret(); ch = true; } });
    if (ch) giftSave(GIFT_REG_KEY, r);
    return r;
  }
  const giftBal = v => v.a - (v.uses || []).reduce((s, u) => s + (u.c || 0), 0);
  function giftStatus(v, bal){
    if (bal <= 0) return "used";
    if (v.valid < todayKey()) return "expired";
    return "open";
  }
  function giftNextNumber(r){
    const y = todayKey().slice(0, 4);
    const nums = Object.keys(r.v).filter(n => n.startsWith(y)).map(n => parseInt(n.slice(4), 10)).filter(Number.isFinite);
    return y + String((nums.length ? Math.max(...nums) : 0) + 1).padStart(2, "0");
  }
  async function giftToken(n, v){
    const p = [n, v.s, v.a, Math.max(0, giftBal(v)), v.valid, v.issued, v.rev || 1, todayKey()].join("~");
    const sig = await crypto.subtle.sign(ECDSA_SIGN, await getSalonPrivKey(), new TextEncoder().encode("BC-GIFT|" + p));
    return "BCG2." + b64u(new TextEncoder().encode(p)) + "." + b64u(sig);
  }
  const giftLink = tok => location.origin + location.pathname + "#bon=" + tok;
  async function giftVerify(tok){
    const m = String(tok || "").trim().match(/(?:#bon=)?(BCG2\.([A-Za-z0-9_-]{8,240})\.([A-Za-z0-9_-]{80,90}))\s*$/);
    if (!m) return null;
    try {
      const p = new TextDecoder().decode(unb64u(m[2]));
      const ok = await crypto.subtle.verify(ECDSA_SIGN, await getSalonPubKey(), unb64u(m[3]), new TextEncoder().encode("BC-GIFT|" + p));
      if (!ok) return null;
      const [n, s, a, b, valid, issued, rev, stand] = p.split("~");
      if (!/^\d{4,10}$/.test(n) || !/^[a-z0-9]{6,20}$/.test(s)) return null;
      return { n, s, a:+a, b:+b, valid, issued, rev:+rev || 1, stand, tok:m[1] };
    } catch(e){ return null; }
  }

  /* ---- live balances (GitHub) ---- */
  function giftRepo(){
    const L = GIFT.live || {}, host = location.hostname || "";
    const owner = L.owner || (/\.github\.io$/.test(host) ? host.split(".")[0] : "");
    const repo = L.repo || (/\.github\.io$/.test(host) ? host : "");
    return { owner, repo, file: L.file || "cadeaubonnen.json" };
  }
  async function giftLiveFetch(force){
    if (!force && gift.live && Date.now() - gift.liveAt < 60000) return gift.live;
    if (gift.liveBusy) return gift.liveBusy;
    const { owner, repo, file } = giftRepo();
    gift.liveBusy = (async () => {
      const tries = [];
      if (owner && repo) tries.push([`https://api.github.com/repos/${owner}/${repo}/contents/${file}`, { headers:{ Accept:"application/vnd.github.raw+json" }, cache:"no-store" }]);
      tries.push([`${file}?t=${Date.now()}`, { cache:"no-store" }]);
      for (const [u, o] of tries){
        try {
          const res = await fetch(u, o);
          if (!res.ok) continue;
          const j = JSON.parse(await res.text());
          if (j && j.b){ gift.live = j; gift.liveAt = Date.now(); return j; }
        } catch(e){ /* next */ }
      }
      return null;
    })();
    try { return await gift.liveBusy; } finally { gift.liveBusy = null; }
  }
  function giftToken64(str){ return btoa(unescape(encodeURIComponent(str))); }
  async function giftPublish(silent){
    const L = state.lang, tok = (() => { try { return localStorage.getItem(GIFT_GH_KEY) || ""; } catch(e){ return ""; } })();
    if (!tok) return false;
    const { owner, repo, file } = giftRepo();
    if (!owner || !repo){ if (!silent) showToast(t("gift_live_norepo", L)); return false; }
    if (gift.publishing) return false;
    gift.publishing = true;
    const r = giftReg(), out = { v:1, u: new Date().toISOString(), b:{} };
    for (const [n, v] of Object.entries(r.v)) out.b[await giftHash(n, v.s)] = { a: v.a, b: Math.max(0, giftBal(v)), valid: v.valid, rev: v.rev || 1, ...(v.note ? { m: String(v.note).slice(0, 200) } : {}) };
    const api = `https://api.github.com/repos/${owner}/${repo}/contents/${file}`;
    const H = { Authorization: "Bearer " + tok, Accept: "application/vnd.github+json" };
    let ok = false, err = "";
    for (let attempt = 0; attempt < 2 && !ok; attempt++){
      try {
        let sha;
        const g = await fetch(api, { headers: H, cache:"no-store" });
        if (g.ok) sha = (await g.json()).sha; else if (g.status !== 404){ err = "GET " + g.status; continue; }
        const p = await fetch(api, { method:"PUT", headers: { ...H, "Content-Type":"application/json" },
          body: JSON.stringify({ message: "Cadeaubonnen bijgewerkt (app)", content: giftToken64(JSON.stringify(out)), ...(sha ? { sha } : {}) }) });
        if (p.ok) ok = true; else err = "PUT " + p.status;
      } catch(e){ err = String(e && e.message || e); }
    }
    gift.publishing = false;
    giftSave(GIFT_PUB_KEY, { d: new Date().toISOString(), ok, err });
    if (ok){ gift.live = out; gift.liveAt = Date.now(); }
    if (!silent || !ok) showToast(t(ok ? "gift_live_ok" : "gift_live_fail", L).replace("{e}", err));
    return ok;
  }

  // client: keep the newest signed state of every voucher on this phone
  function giftMine(){ return giftLoad(GIFT_MINE_KEY, {}); }
  function giftKeep(g){
    const mine = giftMine(), old = mine[g.n];
    if (old && old.rev > g.rev) return "older";
    mine[g.n] = { s:g.s, a:g.a, b:g.b, valid:g.valid, issued:g.issued, rev:g.rev, stand:g.stand, tok:g.tok, ...(old && old.m ? { m:old.m } : {}) };
    giftSave(GIFT_MINE_KEY, mine);
    return old ? "updated" : "added";
  }
  async function giftFromHash(tok){
    const g = await giftVerify(tok);
    if (!g){ showToast(t("gift_bad_code", state.lang)); return; }
    const r = giftKeep(g);
    showToast(t(r === "older" ? "gift_older" : "gift_saved", state.lang));
    goTo("giftcard");
  }
  // live state for the vouchers on this phone (newer than the link → shown and kept)
  async function giftApplyLive(){
    const mine = giftMine(), nums = Object.keys(mine).filter(n => mine[n].s);
    if (!nums.length) return false;
    const live = await giftLiveFetch();
    if (!live) return false;
    let ch = false;
    for (const n of nums){
      const x = mine[n], rec = live.b[await giftHash(n, x.s)];
      if (rec && (rec.rev || 0) >= (x.rev || 0)){ Object.assign(x, { a:rec.a, b:rec.b, valid:rec.valid, rev:rec.rev, stand:todayKey(), live:true, m:String(rec.m || "").slice(0, 200) }); ch = true; }
      else if (!rec && x.live){ x.live = false; ch = true; }
    }
    if (ch) giftSave(GIFT_MINE_KEY, mine);
    return ch;
  }

  function giftCardHtml(n, x, L){
    const st = x.b <= 0 ? "used" : (x.valid < todayKey() ? "expired" : "open");
    return `<div class="gift-card gift-card--${st}">
        <div class="gift-card__top"><span class="gift-card__brand">BEAUTY &amp; COFFEE</span><span class="gift-card__nr">${t("gift_nr", L)} ${esc(n)}</span></div>
        <p class="gift-card__label">${t("gift_balance", L)}</p>
        <p class="gift-card__amount">${giftEuro(x.b)}</p>
        <p class="gift-card__of">${t("gift_of", L).replace("{a}", giftEuro(x.a))}</p>
        <p class="gift-card__valid">${st === "used" ? t("gift_st_used", L) : st === "expired" ? t("gift_st_expired", L).replace("{d}", advFmt(x.valid)) : t("gift_valid_until", L).replace("{d}", advFmt(x.valid))}</p>
        <p class="gift-card__stand">${x.live ? `<span class="gift-live-dot"></span> ${t("gift_live", L)}` : t("gift_stand", L).replace("{d}", advFmt(x.stand || todayKey()))}</p>
        ${x.m && (GIFT_NOTE_LIVE === true || accPrevOk()) ? `<p class="gift-card__msg"><b>${t("gift_card_msg", L)}:</b> <i>${esc(x.m)}</i></p>` : ""}
        <p class="gift-card__terms">${t("gift_terms", L)}</p>
        <div class="gift-card__foot">Beauty &amp; Coffee · Barbarastraat 25, 2800 Mechelen · 0499 22 19 01 · ${esc(BOOKING_EMAIL)}</div>
      </div>
      <div class="gift-card__actions">
        ${st === "open" && typeof ONLINE_BOOKING_URL !== "undefined" && ONLINE_BOOKING_URL ? `<a class="btn btn--outline btn--sm" href="${esc(ONLINE_BOOKING_URL)}" target="_blank" rel="noopener noreferrer" data-action="online-book" data-online-src="gift">📅 ${t("gift_book_online", L)}</a>` : ""}
        <a class="btn btn--text btn--sm" target="_blank" rel="noopener noreferrer" href="https://wa.me/${BOOKING_WHATSAPP}?text=${encodeURIComponent(t("gift_ask_text", L).replace("{n}", n))}">💬 ${t("gift_ask_btn", L)}</a>
      </div>`;
  }

  function renderGiftCard(){
    const L = state.lang, body = $("#giftBody"); if (!body) return;
    const mine = giftMine(), nums = Object.keys(mine).sort();
    const months = giftMonthsFor(todayKey());
    const amounts = (GIFT.amounts || [25, 50, 75, 100]).map(a => `<button type="button" class="chip${gift.buyAmount === a * 100 ? " is-selected" : ""}" data-gift-amt="${a}">€${a}</button>`).join("");
    const iban = GIFT.iban ? `<div class="gift-bank"><p><b>${t("gift_bank_title", L)}</b></p>
          <p>${t("gift_bank_to", L)} <b>${esc(GIFT.beneficiary || "Beauty & Coffee")}</b></p>
          <p>IBAN <b class="gift-copy" data-gift-copy="${esc(GIFT.iban.replace(/\s/g, ""))}">${esc(GIFT.iban)}</b> <span class="ingr-muted">(${t("gift_tap_copy", L)})</span></p>
          <p>${t("gift_bank_amount", L)} <b id="giftAmtRef">…</b></p>
          <p>${t("gift_bank_msg", L)} <b id="giftMsgRef"></b></p>
          <canvas id="giftEpc" class="gift-qr" width="420" height="420" hidden></canvas>
          <p class="ingr-muted" id="giftEpcHint" hidden>${t("gift_epc_hint", L)}</p></div>` : `<p class="ingr-muted">${t("gift_bank_ask", L)}</p>`;
    let html = "";
    if (hasSalonKey()) html += `<div class="gift-salon" id="giftSalon">${giftSalonHtml()}</div>`;
    html += `<div class="gift-block">
        <p class="gift-block__title">🎁 ${t("gift_mine_title", L)}</p>
        ${nums.length ? nums.map(n => giftCardHtml(n, mine[n], L)).join("") : `<p class="ingr-muted">${t("gift_mine_none", L)}</p>`}
        <label class="pm-label" for="giftCodeIn">${t("gift_code_label", L)}</label>
        <input type="text" id="giftCodeIn" class="pm-input" autocomplete="off" placeholder="${t("gift_code_ph", L)}">
        <button type="button" class="btn btn--outline btn--sm" data-action="gift-check">${t("gift_check_btn", L)}</button>
        <p class="ingr-muted" id="giftCheckOut"></p>
      </div>
      <div class="gift-block">
        <p class="gift-block__title">💝 ${t("gift_buy_title", L)}</p>
        <p class="ingr-note">${t("gift_buy_intro", L).replace("{m}", months)}</p>
        <p class="gift-terms">${t("gift_terms_full", L)}</p>
        <div class="ingr-chips">${amounts}</div>
        <input type="text" inputmode="decimal" id="giftOwnAmt" class="pm-input" placeholder="${t("gift_own_amount", L).replace("{min}", GIFT.minAmount || 10)}">
        <input type="text" id="giftFor" class="pm-input" maxlength="40" placeholder="${t("gift_for_ph", L)}">
        <input type="text" id="giftFrom" class="pm-input" maxlength="40" placeholder="${t("gift_from_ph", L)}">
        <input type="text" id="giftNote" class="pm-input" maxlength="140" placeholder="${t("gift_note_ph", L)}">
        <div class="ingr-chips">
          <button type="button" class="chip${gift.buyPay === "transfer" ? " is-selected" : ""}" data-gift-pay="transfer">🏦 ${t("gift_pay_transfer", L)}</button>
          <button type="button" class="chip${gift.buyPay === "salon" ? " is-selected" : ""}" data-gift-pay="salon">💳 ${t("gift_pay_salon", L)}</button>
        </div>
        <div id="giftPayInfo">${gift.buyPay === "transfer" ? iban : `<p class="ingr-muted">${t("gift_pay_salon_info", L)}</p>`}</div>
        <a class="btn btn--primary btn--wide" id="giftWa" target="_blank" rel="noopener noreferrer" href="#">💬 ${t("gift_send_wa", L)}</a>
        <a class="btn btn--text btn--sm" id="giftMail" href="#">✉️ ${t("gift_send_mail", L)}</a>
        <p class="ingr-muted">${t("gift_how", L)}</p>
      </div>`;
    body.innerHTML = html;
    giftBuyUpdate();
    if (hasSalonKey()) giftSalonAfter();
    // live balances: update the cards once the file is in
    if (nums.some(n => mine[n].s)) giftApplyLive().then(ch => { if (ch && $('section.step[data-step="giftcard"]').classList.contains("is-active")) giftRerenderMine(); });
  }
  function giftRerenderMine(){
    const L = state.lang, mine = giftMine(), blk = $("#giftBody .gift-block"); if (!blk) return;
    $$("#giftBody .gift-block .gift-card, #giftBody .gift-block .gift-card__actions").forEach(e => e.remove());
    const title = blk.querySelector(".gift-block__title");
    const none = blk.querySelector(".gift-block__title + .ingr-muted"); if (none) none.remove();
    title.insertAdjacentHTML("afterend", Object.keys(mine).sort().map(n => giftCardHtml(n, mine[n], L)).join(""));
  }
  function giftEpcText(cents, ref){
    const ib = String(GIFT.iban || "").replace(/\s/g, "");
    return ["BCD", "002", "1", "SCT", GIFT.bic || "", (GIFT.beneficiary || "Beauty & Coffee").slice(0, 70), ib, "EUR" + (cents / 100).toFixed(2), "", "", ref.slice(0, 140), ""].join("\n");
  }
  function giftBuyUpdate(){
    const L = state.lang;
    const own = giftCents(($("#giftOwnAmt") || {}).value);
    const amt = Number.isFinite(own) && own > 0 ? own : gift.buyAmount;
    const forN = (($("#giftFor") || {}).value || "").trim(), fromN = (($("#giftFrom") || {}).value || "").trim(), note = (($("#giftNote") || {}).value || "").trim();
    const ref = (t("gift_ref", L) + (forN ? " " + forN : "") + (fromN ? " – " + fromN : "")).slice(0, 140);
    const okAmt = amt >= (GIFT.minAmount || 10) * 100;
    const r = $("#giftMsgRef"); if (r) r.textContent = ref;
    const ar = $("#giftAmtRef"); if (ar) ar.textContent = okAmt ? giftEuro(amt) : "…";
    const cv = $("#giftEpc"), hint = $("#giftEpcHint");
    if (cv){
      cv.hidden = !okAmt; if (hint) hint.hidden = !okAmt;
      if (okAmt) loadFirstScript(["assets/lib/qr-encoder.js"], () => !!window.BCQRCode).then(ok => { if (ok) drawQrToCanvas(cv, giftEpcText(amt, ref)); });
    }
    const text = t("gift_wa_text", L).replace("{a}", okAmt ? giftEuro(amt) : "…").replace("{for}", forN || "…").replace("{from}", fromN || "…")
      .replace("{pay}", t(gift.buyPay === "transfer" ? "gift_pay_transfer" : "gift_pay_salon", L)) + (note ? "\n" + t("gift_note_line", L) + " " + note : "");
    const wa = $("#giftWa"), ml = $("#giftMail");
    if (wa){ wa.href = `https://wa.me/${BOOKING_WHATSAPP}?text=${encodeURIComponent(text)}`; wa.classList.toggle("is-disabled", !okAmt); }
    if (ml) ml.href = `mailto:${BOOKING_EMAIL}?subject=${encodeURIComponent(t("gift_mail_subject", L))}&body=${encodeURIComponent(text)}`;
  }
  async function giftCheck(){
    const L = state.lang, v = (($("#giftCodeIn") || {}).value || "").trim(), out = $("#giftCheckOut");
    if (!v) return;
    const g = await giftVerify(v);
    if (g){ const r = giftKeep(g); showToast(t(r === "older" ? "gift_older" : "gift_saved", L)); renderGiftCard(); return; }
    const nr = v.replace(/\D/g, "");
    if (out) out.innerHTML = /^\d{4,10}$/.test(nr)
      ? `${t("gift_paper_info", L).replace("{n}", esc(nr))} <a target="_blank" rel="noopener noreferrer" href="https://wa.me/${BOOKING_WHATSAPP}?text=${encodeURIComponent(t("gift_ask_text", L).replace("{n}", nr))}">💬 ${t("gift_ask_btn", L)}</a>`
      : t("gift_bad_code", L);
  }

  /* ---- salon side ---- */
  function giftHasToken(){ try { return !!localStorage.getItem(GIFT_GH_KEY); } catch(e){ return false; } }
  function giftSalonHtml(){
    const L = state.lang, r = giftReg(), today = todayKey();
    const rows = Object.entries(r.v).map(([n, v]) => ({ n, v, bal: giftBal(v) })).map(x => ({ ...x, st: giftStatus(x.v, x.bal) }));
    const open = rows.filter(x => x.st === "open"), totalOpen = open.reduce((s, x) => s + x.bal, 0);
    const soon = open.filter(x => x.v.valid <= giftAddMonths(today, 1));
    const order = { open:0, expired:1, used:2 };
    rows.sort((a, b) => order[a.st] - order[b.st] || a.n.localeCompare(b.n));
    const bk = giftLoad(GIFT_BACKUP_KEY, {}).d || "";
    const bkOld = !bk || (new Date(today) - new Date(bk)) / 86400000 > 14;
    const pub = giftLoad(GIFT_PUB_KEY, {});
    const liveHtml = giftHasToken()
      ? `<p class="gift-live-status${pub.ok === false ? " is-bad" : ""}">${pub.ok === false ? "⚠️ " + t("gift_live_last_fail", L).replace("{e}", esc(pub.err || "")) : pub.d ? `<span class="gift-live-dot"></span> ${t("gift_live_last", L).replace("{d}", new Date(pub.d).toLocaleString(L === "en" ? "en-GB" : L === "fr" ? "fr-BE" : "nl-BE", { dateStyle:"short", timeStyle:"short" }))}` : t("gift_live_never", L)}</p>
         <button type="button" class="btn btn--outline btn--sm" data-action="gift-publish">🔄 ${t("gift_live_publish", L)}</button>
         <button type="button" class="btn btn--text btn--sm" data-action="gift-token-del">${t("gift_live_token_del", L)}</button>`
      : `<p class="gift-warn">🌐 ${t("gift_live_off", L)}</p>
         <button type="button" class="btn btn--outline btn--sm" data-action="gift-token">🔑 ${t("gift_live_token_btn", L)}</button>`;
    const list = rows.map(x => `<li class="gift-row gift-row--${x.st}${gift.open === x.n ? " is-open" : ""}">
        <button type="button" class="gift-row__head" data-gift-open="${esc(x.n)}">
          <span><b>${esc(x.n)}</b>${x.v.paper ? " 📄" : ""}${x.v.to ? " · " + esc(x.v.to) : ""}</span>
          <span>${giftEuro(x.bal)} / ${giftEuro(x.v.a)} · ${t("gift_st_" + x.st + "_short", L)} ${x.st === "used" ? "" : advFmt(x.v.valid)}</span>
        </button>
        ${gift.open === x.n ? giftDetailHtml(x.n, x.v, x.bal, x.st) : ""}
      </li>`).join("");
    return `<p class="gift-block__title">🔒 ${t("gift_salon_title", L)}</p>
      <p class="ingr-note">${t("gift_salon_sum", L).replace("{n}", open.length).replace("{t}", giftEuro(totalOpen))}${soon.length ? ` · ⚠️ ${t("gift_salon_soon", L).replace("{n}", soon.length)}` : ""}</p>
      <div class="gift-live">${liveHtml}</div>
      ${bkOld ? `<p class="gift-warn">💾 ${t(bk ? "gift_backup_old" : "gift_backup_never", L).replace("{d}", bk ? advFmt(bk) : "")}</p>` : ""}
      <input type="search" id="giftFind" class="price-search" placeholder="🔎 ${t("gift_find_ph", L)}" autocomplete="off">
      <ul class="gift-list">${list}</ul>
      <details class="gift-new"${Object.keys(r.v).length ? "" : " open"}><summary>➕ ${t("gift_new_title", L)}</summary>
        <label class="pm-label">${t("gift_new_nr", L)}</label><input type="text" id="giftNewNr" class="pm-input" value="${giftNextNumber(r)}" inputmode="numeric">
        <label class="pm-label">${t("gift_new_amt", L)}</label><input type="text" id="giftNewAmt" class="pm-input" inputmode="decimal" placeholder="100">
        <label class="pm-label">${t("gift_new_date", L).replace("{m}", giftMonthsFor(today))}</label><input type="date" id="giftNewDate" class="pm-input" value="${today}">
        <input type="text" id="giftNewBuyer" class="pm-input" maxlength="80" placeholder="${t("gift_new_buyer", L)}">
        <input type="text" id="giftNewTo" class="pm-input" maxlength="40" placeholder="${t("gift_new_to", L)}">
        <textarea id="giftNewNote" class="pm-input" maxlength="200" rows="3" placeholder="${t("gift_new_note", L)}"></textarea>
        <select id="giftNewPay" class="pm-input">${["transfer", "cash", "payconiq", "card"].map(p => `<option value="${p}">${t("gift_paid_" + p, L)}</option>`).join("")}</select>
        <label class="chip chip--check"><input type="checkbox" id="giftNewPaper"> ${t("gift_new_paper", L)}</label>
        <button type="button" class="btn btn--primary btn--sm" data-action="gift-create">${t("gift_new_save", L)}</button>
      </details>
      <div class="gift-backup">
        <button type="button" class="btn btn--outline btn--sm" data-action="gift-backup">💾 ${t("gift_backup_btn", L)}</button>
        <label class="btn btn--text btn--sm">📂 ${t("gift_restore_btn", L)}<input type="file" id="giftRestore" accept="application/json,.json" hidden></label>
      </div>`;
  }
  function giftDetailHtml(n, v, bal, st){
    const L = state.lang;
    const uses = (v.uses || []).map((u, i) => `<li>${advFmt(u.d)} · −${giftEuro(u.c)}${u.w ? " · " + esc(u.w) : ""} <button type="button" class="btn btn--text btn--sm" data-gift-undo="${i}">↩︎</button></li>`).join("");
    return `<div class="gift-detail">
        <p>${t("gift_d_issued", L)} ${advFmt(v.issued)} · ${t("gift_d_valid", L)} ${advFmt(v.valid)}${v.pay ? " · " + t("gift_paid_" + v.pay, L) : ""}</p>
        ${v.buyer ? `<p>${t("gift_d_buyer", L)} ${esc(v.buyer)}</p>` : ""}
        ${v.to ? `<p>${t("gift_d_to", L)} ${esc(v.to)}</p>` : ""}
        <button type="button" class="btn btn--primary btn--sm" data-action="gift-pdf">${t("gift_print_btn", L)}</button>
        ${v.note ? `<p>${t("gift_d_note", L)} <i>${esc(v.note)}</i></p>` : ""}
        <button type="button" class="btn btn--text btn--sm" data-action="gift-note">${t("gift_note_edit_btn", L)}</button>
        ${uses ? `<ul class="gift-uses">${uses}</ul>` : `<p class="ingr-muted">${t("gift_d_nouse", L)}</p>`}
        ${st === "open" ? `<div class="gift-use">
          <input type="text" inputmode="decimal" id="giftUseAmt" class="pm-input" placeholder="${t("gift_use_amt", L).replace("{b}", giftEuro(bal))}">
          <input type="text" id="giftUseWhat" class="pm-input" maxlength="60" placeholder="${t("gift_use_what", L)}">
          <button type="button" class="btn btn--primary btn--sm" data-action="gift-use">${t("gift_use_btn", L)}</button></div>` : ""}
        ${st === "expired" ? `<p class="gift-warn">${t("gift_d_expired_note", L)}</p>
          <button type="button" class="btn btn--outline btn--sm" data-action="gift-extend">${t("gift_extend_btn", L)}</button>` : ""}
        <div class="gift-share">
          <button type="button" class="btn btn--outline btn--sm" data-action="gift-share">📲 ${t("gift_share_btn", L)}</button>
          <canvas id="giftQr" class="gift-qr" width="480" height="480" hidden></canvas>
          <p class="ingr-muted" id="giftShareOut"></p>
        </div>
        <button type="button" class="btn btn--text btn--sm gift-del" data-action="gift-delete">🗑 ${t("gift_delete_btn", L)}</button>
      </div>`;
  }
  function giftSalonRefresh(){ const s = $("#giftSalon"); if (s){ s.innerHTML = giftSalonHtml(); giftSalonAfter(); } }
  function giftSalonAfter(){
    const f = $("#giftFind");
    if (f) f.addEventListener("input", () => {
      const q = f.value.trim().toLowerCase();
      $$(".gift-row").forEach(li => { li.hidden = !!q && !li.textContent.toLowerCase().includes(q); });
    });
    const rs = $("#giftRestore");
    if (rs) rs.addEventListener("change", () => {
      const file = rs.files && rs.files[0]; if (!file) return;
      file.text().then(txt => {
        const d = JSON.parse(txt);
        if (!d || !d.v) throw new Error("bad");
        const r = giftReg(); let n = 0;
        Object.entries(d.v).forEach(([k, v]) => { if (!r.v[k] || (v.rev || 0) >= (r.v[k].rev || 0)){ r.v[k] = v; n++; } });
        giftSave(GIFT_REG_KEY, r); showToast(t("gift_restored", state.lang).replace("{n}", n)); giftSalonRefresh(); giftPublish(true);
      }).catch(() => showToast(t("gift_restore_bad", state.lang)));
    });
  }
  // every change: save, refresh, publish the live balances (silent unless it fails)
  function giftCommit(r){ giftSave(GIFT_REG_KEY, r); giftSalonRefresh(); giftPublish(true).then(() => giftSalonRefresh()); }
  function giftChange(fn){ const r = giftReg(), v = r.v[gift.open]; if (!v) return; fn(v, r); v.rev = (v.rev || 1) + 1; giftCommit(r); }
  function giftCreate(){
    const L = state.lang, r = giftReg();
    const n = (($("#giftNewNr") || {}).value || "").replace(/\D/g, ""), a = giftCents(($("#giftNewAmt") || {}).value), d = ($("#giftNewDate") || {}).value || todayKey();
    if (!/^\d{4,10}$/.test(n)){ showToast(t("gift_err_nr", L)); return; }
    if (r.v[n]){ showToast(t("gift_err_exists", L).replace("{n}", n)); return; }
    if (!(a > 0)){ showToast(t("gift_err_amt", L)); return; }
    r.v[n] = { a, issued:d, valid: giftAddMonths(d, giftMonthsFor(d)), paper: !!($("#giftNewPaper") || {}).checked, s: giftSecret(),
      buyer: (($("#giftNewBuyer") || {}).value || "").trim(), to: (($("#giftNewTo") || {}).value || "").trim(), pay: ($("#giftNewPay") || {}).value || "", note: (($("#giftNewNote") || {}).value || "").trim().slice(0, 200), rev:1, uses:[] };
    gift.open = n; showToast(t("gift_created", L).replace("{n}", n)); giftCommit(r);
  }
  function giftUse(){
    const L = state.lang, c = giftCents(($("#giftUseAmt") || {}).value), w = (($("#giftUseWhat") || {}).value || "").trim();
    const r = giftReg(), v = r.v[gift.open]; if (!v) return;
    const bal = giftBal(v);
    if (!(c > 0)){ showToast(t("gift_err_amt", L)); return; }
    if (c > bal){ showToast(t("gift_err_over", L).replace("{b}", giftEuro(bal))); return; }
    if (!confirm(t("gift_use_confirm", L).replace("{a}", giftEuro(c)).replace("{n}", gift.open).replace("{b}", giftEuro(bal - c)))) return;
    giftChange(v2 => { v2.uses = (v2.uses || []).concat([{ d: todayKey(), c, w }]); });
    showToast(t("gift_used_ok", L).replace("{b}", giftEuro(bal - c)));
  }
  async function giftShare(){
    const L = state.lang, r = giftReg(), v = r.v[gift.open]; if (!v) return;
    let tok;
    try { tok = await giftToken(gift.open, v); } catch(e){ showToast(t("stamp_unsupported", L)); return; }
    const link = giftLink(tok), out = $("#giftShareOut"), cv = $("#giftQr");
    const msg = t("gift_share_text", L).replace("{n}", gift.open).replace("{b}", giftEuro(giftBal(v))).replace("{d}", advFmt(v.valid)) + "\n" + link;
    if (await loadFirstScript(["assets/lib/qr-encoder.js"], () => !!window.BCQRCode) && cv){ cv.hidden = false; drawQrToCanvas(cv, link); }
    if (out) out.innerHTML = `${t("gift_share_hint", L)}<br>
      <a class="btn btn--primary btn--sm" target="_blank" rel="noopener noreferrer" href="https://wa.me/?text=${encodeURIComponent(msg)}">💬 WhatsApp</a>
      <a class="btn btn--outline btn--sm" href="mailto:?subject=${encodeURIComponent(t("gift_mail_subject_salon", L).replace("{n}", gift.open))}&body=${encodeURIComponent(msg)}">✉️ E-mail</a>
      <button type="button" class="btn btn--text btn--sm" data-gift-copy="${esc(link)}">📋 ${t("gift_copy_link", L)}</button>`;
  }

  /* v268: cadeaubon als pdf (A6 liggend, voorkant + achterkant) in Sandra's lay-out, met de QR-code van de bon. Enkel in de salonmodus. */
  function giftLoadImg(src){ return new Promise(res => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = src; }); }
  function giftWrap(ctx, text, maxW){
    const out = [];
    String(text).split("\n").forEach(par => {
      let line = "";
      par.split(/\s+/).filter(Boolean).forEach(w => { const tst = line ? line + " " + w : w; if (line && ctx.measureText(tst).width > maxW){ out.push(line); line = w; } else line = tst; });
      out.push(line);
    });
    return out;
  }
  async function giftCardCanvases(n, v, link){
    const W = 1748, H = 1240, FONT = '"Montserrat","Arial Black",Arial,sans-serif';
    const logo = await giftLoadImg("assets/logo-transparent.png");
    const mk = () => { const c = document.createElement("canvas"); c.width = W; c.height = H; const x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, W, H); x.lineCap = "butt"; return [c, x]; };
    const diag = x => { x.strokeStyle = "#000"; x.lineWidth = 30; x.beginPath(); x.moveTo(1240, -20); x.lineTo(490, 1260); x.stroke(); };
    const drawLogo = (x, cx, cy, d) => { if (!logo) return; x.save(); x.beginPath(); x.arc(cx, cy, d / 2, 0, Math.PI * 2); x.closePath(); x.clip(); x.fillStyle = "#fff"; x.fillRect(cx - d / 2, cy - d / 2, d, d); x.drawImage(logo, cx - d / 2, cy - d / 2, d, d); x.restore(); };
    // ---- voorkant
    const [c1, x] = mk(); diag(x);
    x.fillStyle = "#fff"; x.strokeStyle = "#000"; x.lineWidth = 18; x.fillRect(580, 320, 590, 570); x.strokeRect(580, 320, 590, 570);
    const amt = "€ " + (v.a % 100 ? (v.a / 100).toFixed(2).replace(".", ",") : String(v.a / 100));
    x.fillStyle = "#000"; x.textAlign = "center"; x.textBaseline = "middle";
    let fs = 230; do { x.font = `800 ${fs}px ${FONT}`; fs -= 6; } while (x.measureText(amt).width > 520 && fs > 60);
    x.fillText(amt, 875, 610);
    if (await loadFirstScript(["assets/lib/qr-encoder.js"], () => !!window.BCQRCode)){
      const { QRCode, ECL } = window.BCQRCode, qr = new QRCode(-1, ECL.M); qr.addData(link); qr.make();
      const m = qr.getModuleCount(), cell = Math.floor(420 / (m + 4)), size = cell * (m + 4), ox = 1385 - size / 2, oy = 610 - size / 2;
      x.fillStyle = "#fff"; x.fillRect(ox, oy, size, size); x.fillStyle = "#000";
      for (let r = 0; r < m; r++) for (let q = 0; q < m; q++) if (qr.isDark(r, q)) x.fillRect(ox + (q + 2) * cell, oy + (r + 2) * cell, cell, cell);
    }
    drawLogo(x, 1580, 150, 200);
    // linker tekst (leest van onder naar boven)
    const left = ["BEAUTY & COFFEE", "CADEAUBON" + (v.buyer ? " VAN " + v.buyer.toUpperCase() : "")];
    if (v.to) left.push("VOOR " + v.to.toUpperCase());
    if (v.note) left.push("BOODSCHAP:", v.note.toUpperCase());
    let f2 = 40, lines, lh;
    do { x.font = `800 ${f2}px ${FONT}`; lines = []; left.forEach((p, i) => lines.push(...giftWrap(x, p, 800))); lh = f2 * 1.32; f2 -= 2; } while (lines.length * lh > 470 && f2 > 20);
    x.save(); x.translate(290, 620); x.rotate(-Math.PI / 2); x.fillStyle = "#000"; x.textAlign = "center"; x.textBaseline = "middle";
    lines.forEach((ln, i) => x.fillText(ln, 0, (i - (lines.length - 1) / 2) * lh)); x.restore();
    // rechter tekst (leest van boven naar onder)
    x.save(); x.translate(1668, 640); x.rotate(Math.PI / 2); x.font = `800 40px ${FONT}`; x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = "#000";
    x.fillText("GELDIG TOT: " + advFmt(v.valid), 0, -30); x.fillText("CODE NR: " + n, 0, 30); x.restore();
    // ---- achterkant
    const [c2, y] = mk(); diag(y);
    y.fillStyle = "#fff"; y.strokeStyle = "#000"; y.lineWidth = 18; y.fillRect(100, 124, 1550, 986); y.strokeRect(100, 124, 1550, 986);
    y.fillStyle = "#000"; y.textAlign = "center"; y.textBaseline = "middle";
    if ("letterSpacing" in y) y.letterSpacing = "6px";
    y.font = `800 42px ${FONT}`; y.fillText("A L G E M E N E   V O O R W A A R D E N:", 875, 300);
    y.font = `700 34px ${FONT}`;
    const terms = ["Deze voucher is niet inwisselbaar voor contant geld. Geen teruggave van wisselgeld.", "Niet combineerbaar met andere acties, kortingen of promoties.", "Als een voucher wordt verloren, gestolen, vernietigd of gebruikt zonder toestemming wordt geen vervanging aangeboden.", "Geldig op vertoon van deze originele voucher of via de QR in de app en op afspraak.", "https://beautyandcoffeemechelen.github.io\nBeauty & Coffee | Mechelen |"];
    let yy = 385; terms.forEach(p => { giftWrap(y, p, 1400).forEach(ln => { y.fillText(ln, 875, yy); yy += 52; }); yy += 40; });
    drawLogo(y, 1660, 1150, 130);
    return [c1, c2];
  }
  async function giftPdfBlob(cs){
    const jp = await Promise.all(cs.map(c => new Promise(r => c.toBlob(b => b.arrayBuffer().then(a => r(new Uint8Array(a))), "image/jpeg", 0.93))));
    const enc = new TextEncoder(), parts = [], offs = []; let len = 0;
    const push = z => { const u = typeof z === "string" ? enc.encode(z) : z; parts.push(u); len += u.length; };
    const obj = (id, body) => { offs[id] = len; push(id + " 0 obj\n"); if (Array.isArray(body)) body.forEach(push); else push(body); push("\nendobj\n"); };
    const N = cs.length; push("%PDF-1.4\n");
    obj(1, "<< /Type /Catalog /Pages 2 0 R >>");
    obj(2, "<< /Type /Pages /Count " + N + " /Kids [" + cs.map((_, i) => (3 + 3 * i) + " 0 R").join(" ") + "] >>");
    cs.forEach((c, i) => {
      const p = 3 + 3 * i, ct = "q 419.53 0 0 297.64 0 0 cm /Im0 Do Q";
      obj(p, "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 419.53 297.64] /Resources << /XObject << /Im0 " + (p + 2) + " 0 R >> >> /Contents " + (p + 1) + " 0 R >>");
      obj(p + 1, "<< /Length " + ct.length + " >>\nstream\n" + ct + "\nendstream");
      obj(p + 2, ["<< /Type /XObject /Subtype /Image /Width " + c.width + " /Height " + c.height + " /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length " + jp[i].length + " >>\nstream\n", jp[i], "\nendstream"]);
    });
    const xr = len, total = 3 + 3 * N; push("xref\n0 " + total + "\n0000000000 65535 f \n");
    for (let i = 1; i < total; i++) push(String(offs[i]).padStart(10, "0") + " 00000 n \n");
    push("trailer\n<< /Size " + total + " /Root 1 0 R >>\nstartxref\n" + xr + "\n%%EOF");
    return new Blob(parts, { type:"application/pdf" });
  }
  async function giftPdf(){
    const L = state.lang, v = giftReg().v[gift.open]; if (!v) return;
    showToast(t("gift_print_busy", L));
    try {
      const link = giftLink(await giftToken(gift.open, v));
      const blob = await giftPdfBlob(await giftCardCanvases(gift.open, v, link)), name = "Cadeaubon-" + gift.open + ".pdf";
      const file = new File([blob], name, { type:"application/pdf" });
      if (navigator.canShare && navigator.canShare({ files:[file] })){ try { await navigator.share({ files:[file], title:name }); return; } catch(e){ if (e && e.name === "AbortError") return; } }
      const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
    } catch(e){ showToast(t("gift_print_fail", L)); }
  }
  function giftBackup(){
    const r = giftReg(), blob = new Blob([JSON.stringify(r, null, 1)], { type:"application/json" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = `cadeaubonnen-${todayKey()}.json`;
    document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
    giftSave(GIFT_BACKUP_KEY, { d: todayKey() }); giftSalonRefresh();
  }
  function giftBind(){
    const body = $("#giftBody"); if (!body || body.dataset.giftBound) return;
    body.dataset.giftBound = "1";
    body.addEventListener("input", e => { if (e.target.closest("#giftOwnAmt, #giftFor, #giftFrom, #giftNote")){ if (e.target.id === "giftOwnAmt" && e.target.value){ gift.buyAmount = 0; $$("[data-gift-amt]").forEach(b => b.classList.remove("is-selected")); } giftBuyUpdate(); } });
    body.addEventListener("click", e => {
      const L = state.lang;
      const am = e.target.closest("[data-gift-amt]");
      if (am){ gift.buyAmount = Number(am.dataset.giftAmt) * 100; const o = $("#giftOwnAmt"); if (o) o.value = ""; $$("[data-gift-amt]").forEach(b => b.classList.toggle("is-selected", b === am)); giftBuyUpdate(); return; }
      const pay = e.target.closest("[data-gift-pay]");
      if (pay){ const keep = ["giftOwnAmt", "giftFor", "giftFrom", "giftNote"].map(id => (($("#" + id) || {}).value || "")); gift.buyPay = pay.dataset.giftPay; renderGiftCard();
        ["giftOwnAmt", "giftFor", "giftFrom", "giftNote"].forEach((id, i) => { const x = $("#" + id); if (x) x.value = keep[i]; }); giftBuyUpdate(); return; }
      const wa = e.target.closest("#giftWa");
      if (wa && wa.classList.contains("is-disabled")){ e.preventDefault(); showToast(t("gift_err_min", L).replace("{min}", GIFT.minAmount || 10)); return; }
      const cp = e.target.closest("[data-gift-copy]");
      if (cp){ const c = cp.dataset.giftCopy; try { navigator.clipboard.writeText(c).then(() => showToast(t("gift_copied", L)), () => showToast(c)); } catch(err){ showToast(c); } return; }
      const op = e.target.closest("[data-gift-open]");
      if (op){ gift.open = gift.open === op.dataset.giftOpen ? "" : op.dataset.giftOpen; giftSalonRefresh(); return; }
      const un = e.target.closest("[data-gift-undo]");
      if (un){ if (confirm(t("gift_undo_confirm", L))) giftChange(v => { v.uses.splice(Number(un.dataset.giftUndo), 1); }); return; }
      const act = e.target.closest("[data-action]"); if (!act) return;
      const a = act.dataset.action;
      if (a === "gift-check") giftCheck();
      if (a === "gift-create") giftCreate();
      if (a === "gift-use") giftUse();
      if (a === "gift-share") giftShare();
      if (a === "gift-pdf") giftPdf();
      if (a === "gift-backup") giftBackup();
      if (a === "gift-publish") giftPublish(false).then(() => giftSalonRefresh());
      if (a === "gift-token"){
        const k = (prompt(t("gift_live_token_prompt", L)) || "").trim();
        if (k){ if (!/^(github_pat_|ghp_)[A-Za-z0-9_]{20,}$/.test(k)){ showToast(t("gift_live_token_bad", L)); return; }
          try { localStorage.setItem(GIFT_GH_KEY, k); } catch(err){ /* ignore */ }
          giftPublish(false).then(() => giftSalonRefresh()); }
      }
      if (a === "gift-token-del"){ if (confirm(t("gift_live_token_del_confirm", L))){ try { localStorage.removeItem(GIFT_GH_KEY); } catch(err){ /* ignore */ } giftSalonRefresh(); } }
      if (a === "gift-note"){ const cur = (giftReg().v[gift.open] || {}).note || ""; const nn = prompt(t("gift_note_prompt", L), cur); if (nn !== null) giftChange(v => { v.note = nn.trim().slice(0, 200); }); }
      if (a === "gift-extend"){ const nd = prompt(t("gift_extend_prompt", L), giftAddMonths(todayKey(), 1)); if (nd && /^\d{4}-\d{2}-\d{2}$/.test(nd)) giftChange(v => { v.valid = nd; }); }
      if (a === "gift-delete"){ if (confirm(t("gift_delete_confirm", L).replace("{n}", gift.open))){ const r = giftReg(); delete r.v[gift.open]; gift.open = ""; giftCommit(r); } }
    });
  }

  /* ---------------- own products (v186) ----------------
     Sandra adds a product she bought in the app itself (name, INCI,
     treatments, best-before, months after opening, date of first use).
     Kept on her phone (bc_own_products_v1) and — with the GitHub key of the
     gift vouchers — published as producten-eigen.json in the site repo, so
     every visitor's allergy search includes it. Merged into SALON_PRODUCTS. */
  const OWN_KEY = "bc_own_products_v1", OWN_FILE = "producten-eigen.json";
  const own = { edit:"", publishing:false };
  function ownLocal(){ try { const v = JSON.parse(localStorage.getItem(OWN_KEY) || "{}"); return v && typeof v === "object" ? v : {}; } catch(e){ return {}; } }
  function ownSaveLocal(v){ try { localStorage.setItem(OWN_KEY, JSON.stringify(v)); } catch(e){ /* ignore */ } }
  function ownClean(p){
    const s = x => String(x == null ? "" : x).slice(0, 4000);
    const nm = s(p.name && (p.name.nl || p.name) || "").slice(0, 120);
    return { name:{ nl:nm, en:nm, fr:nm }, usedIn: (Array.isArray(p.usedIn) ? p.usedIn : []).filter(x => /^[a-z0-9-]{2,40}$/.test(x)).slice(0, 80),
      slot: /^[a-z]{2,30}$/.test(p.slot || "") ? p.slot : "own", inci: s(p.inci),
      note:{ nl:s(p.note && p.note.nl), en:s(p.note && p.note.nl), fr:s(p.note && p.note.nl) },
      sandraNote: p.sandraNote && p.sandraNote.nl ? { nl:s(p.sandraNote.nl), en:s(p.sandraNote.nl), fr:s(p.sandraNote.nl) } : undefined,
      own:true, u: s(p.u).slice(0, 30) };
  }
  function ownMerge(list){
    if (typeof SALON_PRODUCTS !== "object") return;
    Object.entries(list || {}).forEach(([id, p]) => {
      if (!/^own_[a-z0-9_]{2,60}$/.test(id)) return;
      if (p === null){ delete SALON_PRODUCTS[id]; return; }
      SALON_PRODUCTS[id] = ownClean(p);
    });
  }
  // public list first, then this phone's own edits on top
  ownMerge(ownLocal());
  (async function ownLoadPublic(){
    try {
      const res = await fetch(OWN_FILE + "?t=" + Date.now(), { cache:"no-store" });
      if (!res.ok) return;
      const j = await res.json();
      if (!j || !j.p) return;
      const loc = ownLocal();
      ownMerge(Object.fromEntries(Object.entries(j.p).filter(([id]) => !(id in loc))));
      const sec = $('section.step[data-step="ingredients"]');
      if (sec && sec.classList.contains("is-active")) renderIngredients();
    } catch(e){ /* offline or no file yet */ }
  })();
  async function ownPublish(silent){
    const L = state.lang, tok = (() => { try { return localStorage.getItem(GIFT_GH_KEY) || ""; } catch(e){ return ""; } })();
    if (!tok){ if (!silent) showToast(t("own_pub_nokey", L)); return false; }
    const { owner, repo } = giftRepo();
    if (!owner || !repo){ if (!silent) showToast(t("gift_live_norepo", L)); return false; }
    if (own.publishing) return false;
    own.publishing = true;
    const all = {};
    Object.entries(SALON_PRODUCTS).forEach(([id, p]) => { if (p && p.own) all[id] = ownClean(p); });
    Object.entries(ownLocal()).forEach(([id, p]) => { if (p === null) delete all[id]; });
    const out = { v:1, u: new Date().toISOString(), p: all };
    const api = `https://api.github.com/repos/${owner}/${repo}/contents/${OWN_FILE}`;
    const H = { Authorization: "Bearer " + tok, Accept: "application/vnd.github+json" };
    let ok = false, err = "";
    for (let attempt = 0; attempt < 2 && !ok; attempt++){
      try {
        let sha;
        const g = await fetch(api, { headers: H, cache:"no-store" });
        if (g.ok) sha = (await g.json()).sha; else if (g.status !== 404){ err = "GET " + g.status; continue; }
        const p = await fetch(api, { method:"PUT", headers: { ...H, "Content-Type":"application/json" },
          body: JSON.stringify({ message: "Eigen producten bijgewerkt (app)", content: giftToken64(JSON.stringify(out, null, 1)), ...(sha ? { sha } : {}) }) });
        if (p.ok) ok = true; else err = "PUT " + p.status;
      } catch(e){ err = String(e && e.message || e); }
    }
    own.publishing = false;
    if (!silent || !ok) showToast(t(ok ? "own_pub_ok" : "own_pub_fail", L).replace("{e}", err));
    return ok;
  }
  function ownSlots(){ return [...new Set(Object.values(SALON_PRODUCTS).map(p => p && p.slot).filter(Boolean))].sort(); }
  function ownHtml(){
    const L = state.lang, cats = openCats();
    const p = own.edit ? SALON_PRODUCTS[own.edit] : null;
    const rec = own.edit ? (openAll()[own.edit] || {}) : {};
    const used = new Set(p ? p.usedIn || [] : []);
    const groups = Object.keys(cats).map(g => {
      const on = cats[g].length && cats[g].every(x => used.has(x));
      return `<label class="chip chip--check"><input type="checkbox" data-own-group="${g}"${on ? " checked" : ""}> ${AVOID_ICONS[g] || ""} ${t("avoid." + g, L)}</label>`;
    }).join("");
    const treats = ingrTreatments().filter(id => !ingrIsAdventUse(id)).map(id => [id, ingrTreatName(id)]).sort((a, b) => a[1].localeCompare(b[1]));
    const mine = Object.entries(SALON_PRODUCTS).filter(([, x]) => x && x.own).sort((a, b) => ingrName(a[1]).localeCompare(ingrName(b[1])));
    return `<p class="ingr-note">${t("own_intro", L)}</p>
      <div class="own-form">
        <p class="gift-block__title">${own.edit ? "✏️ " + t("own_edit_title", L) : "➕ " + t("own_new_title", L)}</p>
        <label class="pm-label" for="ownName">${t("own_name", L)}</label>
        <input type="text" id="ownName" class="pm-input" maxlength="120" placeholder="${t("own_name_ph", L)}" value="${esc(p ? ingrName(p) : "")}">
        <label class="pm-label" for="ownInci">${t("own_inci", L)}</label>
        <textarea id="ownInci" class="pm-input own-inci" rows="5" placeholder="${t("own_inci_ph", L)}">${esc(p ? p.inci || "" : "")}</textarea>
        <p class="pm-label">${t("own_groups", L)}</p>
        <div class="ingr-chips">${groups}</div>
        <label class="pm-label" for="ownTreats">${t("own_treats", L)}</label>
        <select id="ownTreats" class="pm-input own-treats" multiple size="6">${treats.map(([id, n]) => `<option value="${esc(id)}"${used.has(id) ? " selected" : ""}>${esc(n)}</option>`).join("")}</select>
        <label class="pm-label" for="ownSlot">${t("own_slot", L)}</label>
        <select id="ownSlot" class="pm-input"><option value="own">—</option>${ownSlots().filter(s => s !== "own").map(s => `<option value="${s}"${p && p.slot === s ? " selected" : ""}>${s}</option>`).join("")}</select>
        <div class="own-dates">
          <label class="pm-label">${t("own_tht", L)}<input type="date" id="ownTht" class="pm-input" value="${esc(rec.t || "")}"></label>
          <label class="pm-label">${t("own_pao", L)}<input type="number" id="ownPao" class="pm-input" min="0" max="60" step="1" placeholder="12" value="${rec.m != null && rec.m !== "" ? esc(rec.m) : ""}"></label>
          <label class="pm-label">${t("own_opened", L)}<input type="date" id="ownOpened" class="pm-input" value="${esc(rec.d || "")}"></label>
        </div>
        <label class="pm-label" for="ownNote">${t("own_note", L)}</label>
        <input type="text" id="ownNote" class="pm-input" maxlength="300" placeholder="${t("own_note_ph", L)}" value="${esc(p && p.note ? p.note.nl || "" : "")}">
        <label class="pm-label" for="ownPriv">🔒 ${t("own_priv", L)}</label>
        <input type="text" id="ownPriv" class="pm-input" maxlength="300" value="${esc(p && p.sandraNote ? p.sandraNote.nl || "" : "")}">
        <button type="button" class="btn btn--primary btn--sm" data-own="save">💾 ${t("own_save", L)}</button>
        ${own.edit ? `<button type="button" class="btn btn--text btn--sm" data-own="cancel">${t("own_cancel", L)}</button>` : ""}
        <p class="ingr-muted">${t(giftHasToken() ? "own_pub_auto" : "own_pub_local", L)}</p>
      </div>
      <h3 class="ingr-h">${t("own_list", L)} (${mine.length})</h3>
      <ul class="own-list">${mine.map(([id, x]) => `<li><b>${esc(ingrName(x))}</b><br><span class="ingr-muted">${esc((x.usedIn || []).map(ingrTreatName).slice(0, 6).join(", ") || "—")}</span>
        <span class="own-acts"><button type="button" class="btn btn--text btn--sm" data-own="edit" data-id="${id}">✏️</button><button type="button" class="btn btn--text btn--sm" data-own="del" data-id="${id}">🗑</button></span></li>`).join("") || `<li class="ingr-muted">${t("own_none", L)}</li>`}</ul>
      ${mine.length && giftHasToken() ? `<button type="button" class="btn btn--outline btn--sm" data-own="publish">🔄 ${t("own_publish", L)}</button>` : ""}`;
  }
  function ownBind(){
    const body = $("#ingrBody") || document;
    $$("[data-own-group]").forEach(cb => cb.addEventListener("change", () => {
      const ids = openCats()[cb.dataset.ownGroup] || [], sel = $("#ownTreats");
      if (sel) [...sel.options].forEach(o => { if (ids.includes(o.value)) o.selected = cb.checked; });
    }));
    $$("[data-own]").forEach(b => b.addEventListener("click", () => {
      const L = state.lang, a = b.dataset.own;
      if (a === "cancel"){ own.edit = ""; renderIngredients(); return; }
      if (a === "edit"){ own.edit = b.dataset.id; renderIngredients(); window.scrollTo(0, 0); return; }
      if (a === "publish"){ ownPublish(false); return; }
      if (a === "del"){
        if (!confirm(t("own_del_confirm", L).replace("{p}", ingrName(SALON_PRODUCTS[b.dataset.id] || { name:"" })))) return;
        const loc = ownLocal(); loc[b.dataset.id] = null; ownSaveLocal(loc); delete SALON_PRODUCTS[b.dataset.id];
        openSave(b.dataset.id, null); own.edit = ""; renderIngredients(); ownPublish(true); return;
      }
      if (a === "save"){
        const name = ($("#ownName").value || "").trim();
        if (name.length < 2){ showToast(t("own_err_name", L)); return; }
        const usedIn = [...$("#ownTreats").selectedOptions].map(o => o.value);
        const inci = ($("#ownInci").value || "").replace(/\s+/g, " ").replace(/^\s*(ingredi[eë]nts?|inci)\s*:\s*/i, "").trim();
        const id = own.edit || ("own_" + name.toLowerCase().normalize("NFD").replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "").slice(0, 30) + "_" + Math.random().toString(36).slice(2, 6));
        const p = { name:{ nl:name }, usedIn, slot: $("#ownSlot").value, inci, note:{ nl:($("#ownNote").value || "").trim() },
          sandraNote: ($("#ownPriv").value || "").trim() ? { nl: "Alleen voor jou: " + $("#ownPriv").value.trim().replace(/^Alleen voor jou:\s*/i, "") } : undefined, u: todayKey() };
        const loc = ownLocal(); loc[id] = ownClean(p); ownSaveLocal(loc); SALON_PRODUCTS[id] = ownClean(p);
        const tht = $("#ownTht").value, m = $("#ownPao").value, d = $("#ownOpened").value;
        if (tht || m || d) openSave(id, { t: tht || "", m: m === "" ? "" : Number(m), d: d || "" });
        own.edit = ""; showToast(t("own_saved", L).replace("{p}", name)); renderIngredients(); ownPublish(true);
      }
    }));
  }

  /* ---------------- ingredients & allergies (ingredients.js) ----------------
     Search an allergy → which products contain it, in which treatments,
     what to skip or swap. Also: full lists per treatment, and what is still
     missing. Opened via #ingredienten, a button in salon mode, and (if
     live, see INGREDIENTS_LIVE) a link on the house-rules screen.
     Test phase: before liveFrom only Sandra (private link or salon mode). */
  const ingr = { tab:"search", q:"", treat:"", unlocked:false };
  function ingrIsLive(){
    const L = typeof INGREDIENTS_LIVE === "object" && INGREDIENTS_LIVE;
    return !L || !L.liveFrom || ((advPreview && advTest) ? advTest : todayKey()) >= L.liveFrom;
  }
  const ingrPreview = (() => {
    try {
      const k = new URLSearchParams(location.search).get("voorproef");
      return !!(k && typeof INGREDIENTS_LIVE === "object" && INGREDIENTS_LIVE.previewKey && previewMatch(k, INGREDIENTS_LIVE.previewKey));
    } catch(e){ return false; }
  })();
  // may this phone see the screen? (live, private link, or opened from salon mode)
  function ingrAllowed(){ return ingrIsLive() || ingrPreview || ingr.unlocked; }
  function ingrOpen(){ if (ingrAllowed()) goTo("ingredients"); }
  const ingrName = p => p.name && typeof p.name === "object" ? (p.name[state.lang] || p.name.nl) : (p.name || "");
  function ingrHasConfig(){ return typeof SALON_PRODUCTS === "object" && SALON_PRODUCTS && typeof ALLERGEN_GROUPS !== "undefined"; }
  const ingrNorm = s => String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  function ingrStrip(s){ return String(s || "").replace(/<[^>]*>/g, "").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim(); }
  // full INCI text of a product (own list, or taken from the advent item)
  function ingrInci(p){
    if (p.fromAdvent && typeof ADVENT === "object" && ADVENT.items && ADVENT.items[p.fromAdvent]){
      const v = ADVENT.items[p.fromAdvent].ingredients;
      return ingrStrip(v && typeof v === "object" ? (v.nl || v.en || "") : v);
    }
    return ingrStrip(p.inci);
  }
  // one ingredient per piece, without "Poeder (Lavender)" style headers
  function ingrParts(txt){ return txt.split(/,(?!\d)|[;·—:]/).map(x => x.replace(/\*/g, "").trim()).filter(Boolean); }
  function ingrHit(part, keys){
    const n = " " + ingrNorm(part) + " ";
    // "=word" = the whole ingredient must be that word (e.g. "=alcohol", not "Cetyl Alcohol")
    return keys.some(k => { if (k[0] === "=") return n.trim() === ingrNorm(k.slice(1)); if (k[0] === "*") return n.includes(ingrNorm(k.slice(1))); const kk = ingrNorm(k); const i = n.indexOf(kk); return i > 0 && !/[a-z0-9]/.test(n[i - 1]); });
  }
  function ingrTreatName(id){
    const L = state.lang;
    if (id === "advent") return t("ingr_use_advent", L);
    if (id === "extra-facial") return t("ingr_use_extra_facial", L);
    if (String(id).startsWith("signaturefacial:")){ const ln = SIG_LINES.find(l => l.id === String(id).slice(16)); const bt = (typeof TREATMENTS_CATALOG !== "undefined") && TREATMENTS_CATALOG.find(x => x.id === "signaturefacial"); return (bt ? bt.name : "Signature") + " · " + (ln ? ln.e + " " + ln.nl : id); }
    const tr = (typeof TREATMENTS_CATALOG !== "undefined") && TREATMENTS_CATALOG.find(x => x.id === id);
    if (tr) return tr.name;
    const a = typeof ADVENT === "object" && ADVENT.items && ADVENT.items[id];
    if (a) return (a[L] || a.nl) + " (" + t("ingr_extra_short", L) + ")";
    return id;
  }
  function ingrTreatments(){
    const ids = (typeof TREATMENTS_CATALOG !== "undefined" ? TREATMENTS_CATALOG : []).map(x => x.id)
      .filter(id => !(typeof INGREDIENTS_SKIP_TREATMENTS !== "undefined" && INGREDIENTS_SKIP_TREATMENTS.includes(id)));
    ingrCatalog().forEach(([, p]) => (p.usedIn || []).forEach(id => { if (!ids.includes(id)) ids.push(id); }));
    return ids;
  }
  const ingrProductsFor = id => String(id).startsWith("signaturefacial:") ? sigProducts(String(id).slice(16)) : ingrCatalog().filter(([, p]) => (p.usedIn || []).includes(id));
  /* Sandra = private link, opened from salon mode, or a phone with the salon key */
  function ingrSandra(){ try { return ingrPreview || ingr.unlocked || hasSalonKey(); } catch(e){ return ingrPreview || ingr.unlocked; } }
  /* finished products ("op"): PRODUCTS_OP in ingredients.js + marked on this phone */
  const PROD_OP_KEY = "bc_prod_op_v1";
  function ingrOpLocal(){ try { return JSON.parse(localStorage.getItem(PROD_OP_KEY) || "[]") || []; } catch(e){ return []; } }
  function ingrOpSet(){ return new Set([...(typeof PRODUCTS_OP !== "undefined" ? PRODUCTS_OP : []), ...ingrOpLocal(), ...bhEff().op]); }
  function ingrToggleOp(id){
    if (typeof PRODUCTS_OP !== "undefined" && PRODUCTS_OP.includes(id)){ showToast(t("ingr_op_in_file", state.lang)); return; }
    const l = ingrOpLocal(), i = l.indexOf(id), e2 = bhCopy(), bi = e2.op.indexOf(id);
    if (i >= 0 || bi >= 0){ if (i >= 0) l.splice(i, 1); if (bi >= 0) e2.op.splice(bi, 1); }
    else e2.op.push(id);
    try { localStorage.setItem(PROD_OP_KEY, JSON.stringify(l)); } catch(e){ /* ignore */ }
    bhCommit(e2);   // saves, re-renders and publishes (beheer.json) so the product is gone for everyone
  }
  // advent usages stay hidden for clients (otherwise the surprise is gone)
  function ingrIsAdventUse(u){ return u === "advent" || /^extra-/.test(u) || !!(typeof ADVENT === "object" && ADVENT.items && ADVENT.items[u]); }
  // the products this phone may see: without finished ones; clients without advent usages
  function ingrCatalog(){
    const op = ingrOpSet(), sandra = ingrSandra(), un = bhEff().unused || {};
    return Object.entries(SALON_PRODUCTS).filter(([id]) => !op.has(id)).map(([id, p0]) => {
      // v197: "gebruik ik hier niet" → the product is not counted for that treatment
      let p = p0;
      if ((p0.usedIn || []).some(u => un[u] && un[u].includes(id))) p = Object.assign({}, p0, { usedIn: p0.usedIn.filter(u => !(un[u] && un[u].includes(id))), _unusedSome: true });
      if (sandra) return [id, p];
      const used = (p.usedIn || []).filter(u => !ingrIsAdventUse(u));
      return used.length ? [id, Object.assign({}, p, { usedIn: used })] : null;   // not linked yet → only Sandra sees it
    }).filter(Boolean);
  }
  // which allergy groups does the query point to? → INCI keys to look for
  function ingrLev(x, y){
    const m = x.length, n = y.length; if (!m) return n; if (!n) return m;
    let prev = Array.from({ length: n + 1 }, (_, j) => j);
    for (let i = 1; i <= m; i++){
      const cur = [i];
      for (let j = 1; j <= n; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (x[i - 1] === y[j - 1] ? 0 : 1));
      prev = cur;
    }
    return prev[n];
  }
  // typo / singular-plural tolerant: "parabeen" → Parabenen
  function ingrFuzzyGroups(nq){
    if (nq.length < 5) return [];
    let best = 9, out = [];
    ALLERGEN_GROUPS.forEach(g => {
      let dist = 9;
      [g.id].concat(g.terms, Object.values(g.label)).map(ingrNorm).forEach(w => { if (Math.abs(w.length - nq.length) <= 2) dist = Math.min(dist, ingrLev(w, nq)); });
      if (dist < best){ best = dist; out = [g]; } else if (dist === best) out.push(g);
    });
    return best <= (nq.length >= 8 ? 2 : 1) ? out : [];
  }
  // which allergy groups does the query point to? → INCI keys to look for
  function ingrQuery(q){
    const nq = ingrNorm(q).trim();
    if (nq.length < 2) return null;
    const byLabel = ALLERGEN_GROUPS.filter(g => Object.values(g.label).some(l => ingrNorm(l) === nq));
    let groups = byLabel.length ? byLabel : ALLERGEN_GROUPS.filter(g => g.id === nq || g.terms.some(tm => { const nt = ingrNorm(tm); return nt === nq || (nq.length >= 3 && (nt.startsWith(nq) || nq.startsWith(nt) && nt.length >= 4)); }));
    let fuzzy = false;
    if (!groups.length){ groups = ingrFuzzyGroups(nq); fuzzy = groups.length > 0; }
    const keys = groups.length ? [...new Set(groups.flatMap(g => g.match))] : (nq.length >= 3 ? ["*" + nq] : [nq]);
    return { groups, keys, fuzzy };
  }
  function renderIngredients(){
    const body = $("#ingrBody");
    if (!body) return;
    const L = state.lang;
    if (!ingrHasConfig()){ body.innerHTML = `<p class="ingr-note">${t("ingr_none_config", L)}</p>`; return; }
    if (!ingrAllowed()){ body.innerHTML = `<p class="ingr-note">${t("ingr_not_yet", L)}</p>`; return; }
    const sandra = ingrSandra();
    if (!sandra && (ingr.tab === "todo" || ingr.tab === "order" || ingr.tab === "open" || ingr.tab === "useup" || ingr.tab === "stock" || ingr.tab === "protocol" || ingr.tab === "own")) ingr.tab = "search";
    const tabs = (sandra ? ["search", "treat", "own", "stock", "protocol", "order", "open", "useup", "todo"] : ["search", "treat"]).map(k => `<button type="button" class="chip${ingr.tab === k ? " is-selected" : ""}" data-action="ingr-tab" data-tab="${k}" aria-pressed="${ingr.tab === k}">${t("ingr_tab_" + k, L)}</button>`).join("");
    let html = ingrIsLive() ? "" : `<div class="advent-preview ingr-preview"><p>🧪 <b>${t("ingr_pv_title", L)}</b> — ${t("ingr_pv_text", L).replace("{d}", advFmt(INGREDIENTS_LIVE.liveFrom))}</p></div>`;
    html += `<div class="ingr-tabs" role="tablist">${tabs}</div>`;
    if (ingr.tab === "search"){
      html += `<label class="ingr-label" for="ingrSearch">${t("ingr_search_label", L)}</label>
        <input type="search" id="ingrSearch" class="price-search" autocomplete="off" value="${esc(ingr.q)}" placeholder="${esc(t("ingr_search_ph", L))}">
        <div id="ingrResults" aria-live="polite"></div>
        <details class="ingr-more ingr-chipsbox"${ingr.q.trim() ? "" : " open"}><summary>${t("ingr_pick_list", L).replace("{n}", ALLERGEN_GROUPS.length)}</summary>
          <div class="ingr-chips">${ALLERGEN_GROUPS.map(g => `<button type="button" class="chip chip--sm" data-action="ingr-chip" data-group="${esc(g.id)}">${esc(g.label[L] || g.label.nl)}</button>`).join("")}</div></details>`;
    } else if (ingr.tab === "treat"){
      const opts = ingrTreatments().filter(id => !BC_UNAVAILABLE.has(id)).map(id => [id, ingrTreatName(id)]).sort((a, b) => a[1].localeCompare(b[1]));
      html += `<label class="ingr-label" for="ingrTreat">${t("ingr_choose_treat", L)}</label>
        <select id="ingrTreat" class="ingr-select"><option value="">—</option>${opts.map(o => `<option value="${esc(o[0])}"${o[0] === ingr.treat ? " selected" : ""}>${esc(o[1])}</option>`).join("")}</select>
        <div id="ingrTreatBody"></div>`;
    } else if (ingr.tab === "order"){
      html += ingrOrderHtml();
    } else if (ingr.tab === "open"){
      html += ingrOpenHtml();
    } else if (ingr.tab === "stock"){
      html += invHtml();
    } else if (ingr.tab === "protocol"){
      html += protoHtml();
    } else if (ingr.tab === "own"){
      html += ownHtml();
    } else if (ingr.tab === "useup"){
      html += useupHtml();
    } else {
      const noInci = ingrCatalog().map(([, p]) => p).filter(p => !ingrInci(p));
      const noProd = ingrTreatments().filter(id => !ingrProductsFor(id).length);
      const unlinked = ingrCatalog().filter(([, p]) => !(p.usedIn || []).length && !p._unusedSome).map(([, p]) => p);
      html += `<p class="ingr-note">${t("ingr_todo_intro", L)}</p>
        ${unlinked.length ? `<h3 class="ingr-h">${t("ingr_todo_unlinked", L)} (${unlinked.length})</h3><ul class="ingr-list">${unlinked.map(p => `<li>${esc(ingrName(p))}</li>`).join("")}</ul>` : ""}
        <h3 class="ingr-h">${t("ingr_todo_noinci", L)} (${noInci.length})</h3>
        <ul class="ingr-list">${noInci.map(p => `<li>${esc(ingrName(p))} — <span class="ingr-muted">${esc((p.usedIn || []).map(ingrTreatName).join(", "))}</span></li>`).join("") || `<li>✓</li>`}</ul>
        <h3 class="ingr-h">${t("ingr_todo_noprod", L)} (${noProd.length})</h3>
        <ul class="ingr-list ingr-list--cols">${noProd.map(id => `<li>${esc(ingrTreatName(id))}</li>`).join("") || `<li>✓</li>`}</ul>`;
    }
    html += `<p class="ingr-disclaimer">${t("ingr_disclaimer", L)}</p>`;
    body.innerHTML = html;
    if (ingr.tab === "search"){
      const inp = $("#ingrSearch");
      inp.addEventListener("input", () => { ingr.q = inp.value; renderIngrResults(); });
      renderIngrResults();
    }
    if (ingr.tab === "open") ingrOpenBind();
    if (ingr.tab === "stock") invBind();
    if (ingr.tab === "protocol") protoBind();
    if (ingr.tab === "own") ownBind();
    if (ingr.tab === "treat"){
      const sel = $("#ingrTreat");
      sel.addEventListener("change", () => { ingr.treat = sel.value; renderIngrTreat(); });
      renderIngrTreat();
    }
  }
  /* tab "Openingsdata" (only Sandra, since v97): when was a jar/tube opened?
     The app adds the period after opening (the open-jar symbol, e.g. 6M)
     and warns 7 days before. Stored on Sandra's phone (bc_prod_open_v1);
     copy the line to Claude to keep it in ingredients.js (PRODUCTS_OPENED).
     "Agenda" makes an all-day event in Google Calendar on the day of the
     warning, so her own calendar notifies/mails her. */
  const PROD_OPEN_KEY = "bc_prod_open_v1";
  function openLocal(){ try { const x = JSON.parse(localStorage.getItem(PROD_OPEN_KEY) || "{}"); return x && typeof x === "object" ? x : {}; } catch(e){ return {}; } }
  function openAll(){ return Object.assign({}, typeof PRODUCTS_OPENED === "object" && PRODUCTS_OPENED ? PRODUCTS_OPENED : {}, openLocal()); }
  function openSave(id, rec){
    const x = openLocal();
    if (rec) x[id] = rec; else x[id] = null;   // null = cleared on this phone (also hides a value from the file)
    try { localStorage.setItem(PROD_OPEN_KEY, JSON.stringify(x)); } catch(e){}
  }
  // period after opening, only when the label says so ("na openen X maanden"); no guessing
  function openPao(p){
    const m = String(p && p.note && p.note.nl || "").match(/na openen (\d{1,2}) maand/i);
    return m ? Number(m[1]) : 0;
  }
  function openThtOnly(id){ return typeof PRODUCTS_THT_ONLY !== "undefined" && PRODUCTS_THT_ONLY.includes(id); }
  const okDate = v => typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v);
  // expiry = the earliest of: best-before date (THT) and opened + months after opening
  function openInfo(id){
    const r = openAll()[id];
    if (!r) return null;
    const cands = [];
    if (okDate(r.t)){ const [y, mo, d] = r.t.split("-").map(Number); cands.push({ exp:new Date(y, mo - 1, d), by:"tht" }); }
    const months = r.m === undefined || r.m === null || r.m === "" ? openPao(SALON_PRODUCTS[id]) : Number(r.m);
    if (!openThtOnly(id) && okDate(r.d) && months > 0){ const [y, mo, d] = r.d.split("-").map(Number); cands.push({ exp:new Date(y, mo - 1 + months, d), by:"pao" }); }
    if (!cands.length) return okDate(r.d) && !openThtOnly(id) ? { incomplete:true } : null;
    const best = cands.sort((x, y) => x.exp - y.exp)[0];
    const today = new Date(todayKey() + "T00:00:00");
    const key = dt => `${dt.getFullYear()}-${String(dt.getMonth()+1).padStart(2,"0")}-${String(dt.getDate()).padStart(2,"0")}`;
    return { opened: okDate(r.d) ? r.d : "", months, tht: okDate(r.t) ? r.t : "", by: best.by, exp: best.exp, expKey: key(best.exp), days: Math.round((best.exp - today) / 86400000) };
  }
  function openDue(){ return ingrCatalog().filter(([id]) => { const i = openInfo(id); return i && !i.incomplete && i.days <= 7; }); }
  function openCalUrl(id, info){
    const L = state.lang, name = ingrName(SALON_PRODUCTS[id]);
    const warn = new Date(info.exp.getTime() - 7 * 86400000), next = new Date(warn.getTime() + 86400000);
    const f = dt => `${dt.getFullYear()}${String(dt.getMonth()+1).padStart(2,"0")}${String(dt.getDate()).padStart(2,"0")}`;
    const title = t("ingr_open_cal_title", L).replace("{p}", name).replace("{d}", advFmt(info.expKey));
    const det = info.by === "tht" ? t("ingr_open_cal_text_tht", L).replace("{t}", advFmt(info.tht))
      : t("ingr_open_cal_text", L).replace("{o}", advFmt(info.opened)).replace("{m}", info.months);
    return "https://calendar.google.com/calendar/render?action=TEMPLATE" +
      `&text=${encodeURIComponent(title)}&dates=${f(warn)}/${f(next)}&details=${encodeURIComponent(det)}`;
  }
  function ingrOpenHtml(){
    const L = state.lang, all = openAll(), months = [3, 6, 9, 12, 18, 24, 36];
    const rows = ingrCatalog().map(([id, p]) => ({ id, p, info: openInfo(id) }));
    const rank = i => !i ? 2 : (i.incomplete ? 1 : 0);
    rows.sort((a, b) => rank(a.info) - rank(b.info) || (rank(a.info) === 0 ? a.info.days - b.info.days : ingrName(a.p).localeCompare(ingrName(b.p))));
    const cats = openCats();
    const catsOf = p => { if (DIY_SLOTS.includes(p.slot)) return ["diy"]; const u = p.usedIn || []; const c = Object.keys(cats).filter(g => u.some(x => cats[g].includes(x) || (g === "face" && /^extra-facial/.test(x)))); return c.length ? c : ["other"]; };
    const chips = ["all"].concat(Object.keys(cats), ["diy", "other", "filled"]).map(g => `<button type="button" class="chip${(ingr.openCat || "all") === g ? " is-selected" : ""}" data-open-cat="${g}">${g === "all" ? t("tht_all", L) : g === "other" ? t("tht_other", L) : g === "diy" ? "🧼 " + t("tht_diy", L) : g === "filled" ? "📅 " + t("tht_filled", L) : (AVOID_ICONS[g] || "") + " " + t("avoid." + g, L)}</button>`).join("");
    let html = `<p class="ingr-note">${t("ingr_open_intro", L)}</p>
      <div class="open-filter">
        <input type="search" id="openSearch" class="price-search" placeholder="🔎 ${t("tht_search", L)}" value="${esc(ingr.openQ || "")}" autocomplete="off">
        <div class="ingr-chips open-chips">${chips}</div>
        <p class="ingr-muted" id="openCount"></p>
      </div><ul class="open-list">`;
    rows.forEach(({ id, p, info }) => {
      const rec = all[id] || {}, thtOnly = openThtOnly(id);
      const m = rec.m === undefined || rec.m === null || rec.m === "" ? openPao(p) : Number(rec.m);
      let status = `<span class="ingr-muted">${t("ingr_open_none", L)}</span>`, cls = "";
      if (info && info.incomplete) status = `<span class="ingr-muted">${t("ingr_open_incomplete", L)}</span>`;
      else if (info){
        const how = info.by === "tht" ? t("ingr_open_by_tht", L) : t("ingr_open_by_pao", L);
        if (info.days < 0){ status = t("ingr_open_expired", L).replace("{d}", advFmt(info.expKey)); cls = " is-expired";
          const ru = p.reuse || ((typeof EXPIRED_REUSE !== "undefined") ? (EXPIRED_REUSE[p.slot] || EXPIRED_REUSE.default) : null);
          if (ru) status += `<span class="open-row__reuse">♻️ ${esc(t("ingr_open_reuse", L))} ${esc(ru[L] || ru.nl)}</span>`; }
        else if (info.days <= 7){ status = t("ingr_open_soon", L).replace("{n}", info.days).replace("{d}", advFmt(info.expKey)); cls = " is-soon"; }
        else status = t("ingr_open_left", L).replace("{n}", info.days).replace("{d}", advFmt(info.expKey));
        status += ` <span class="ingr-muted">(${how})</span>`;
      }
      const opt = n => `<option value="${n}"${n === m ? " selected" : ""}>${n ? t("ingr_open_m", L).replace("{n}", n) : "—"}</option>`;
      html += `<li class="open-row${cls}" data-cats="${catsOf(p).join(" ")}" data-filled="${info ? 1 : 0}" data-name="${esc(ingrNorm(ingrName(p) + " " + id))}">
          <p class="open-row__name">${esc(ingrName(p))}</p>
          ${thtOnly ? `<p class="ingr-muted open-row__hint">${t("ingr_open_tht_only", L)}</p>` : ""}
          <div class="open-row__fields">
            <label>${t("ingr_open_tht", L)} <input type="date" class="pm-input open-tht" data-open-id="${esc(id)}" value="${esc(rec.t || "")}"></label>
            ${thtOnly ? "" : `<label>${t("ingr_open_date", L)} <input type="date" class="pm-input open-date" data-open-id="${esc(id)}" value="${esc(rec.d || "")}" max="${todayKey()}"></label>
            <label>${t("ingr_open_months", L)} <select class="ingr-select open-months" data-open-id="${esc(id)}">${[0].concat(months, months.includes(m) || !m ? [] : [m]).sort((a, b) => a - b).map(opt).join("")}</select></label>`}
          </div>
          <p class="open-row__status">${status}</p>
          ${info && !info.incomplete ? `<div class="open-row__btns"><a class="btn btn--sm btn--outline" href="${esc(openCalUrl(id, info))}" target="_blank" rel="noopener noreferrer">${t("ingr_open_cal", L)}</a>
            <button type="button" class="btn btn--sm btn--text" data-action="open-clear" data-id="${esc(id)}">${t("ingr_open_clear", L)}</button></div>` : ""}
        </li>`;
    });
    html += `</ul>`;
    if (Object.keys(openLocal()).length){
      const merged = {};
      Object.entries(openAll()).forEach(([id, r]) => {
        if (!r) return;
        const o = {};
        if (okDate(r.d) && !openThtOnly(id)) o.d = r.d;
        if (r.m !== undefined && r.m !== null && r.m !== "" && !openThtOnly(id)) o.m = Number(r.m);
        if (okDate(r.t)) o.t = r.t;
        if (Object.keys(o).length) merged[id] = o;
      });
      const code = `const PRODUCTS_OPENED = ${JSON.stringify(merged)};`;
      html += `<div class="ingr-oppending"><p>📌 ${t("ingr_open_pending", L)}</p><code>${esc(code)}</code>
        <button type="button" class="btn btn--sm btn--ghost" data-action="ingr-op-copy" data-code="${esc(code)}">📋 ${t("ingr_op_copy", L)}</button></div>`;
    }
    return html;
  }
  // v182: soap / homemade-cosmetics raw materials get their own filter chip
  const DIY_SLOTS = ["diy","plantoil","fragranceoil"];
  function openCats(){
    const g = typeof AVOID_GROUPS !== "undefined" ? AVOID_GROUPS : {};
    const order = ["face","hands","feet","massage","waxing","browlash","makeup"];
    const out = {}; order.forEach(k => { if (g[k]) out[k] = g[k]; }); return out;
  }
  function openFilter(){
    const q = ingrNorm(ingr.openQ || "").trim(), cat = ingr.openCat || "all";
    let n = 0, total = 0;
    $$(".open-list .open-row").forEach(li => {
      total++;
      const okQ = !q || li.dataset.name.includes(q);
      const okC = cat === "all" || (cat === "filled" ? li.dataset.filled === "1" : li.dataset.cats.split(" ").includes(cat));
      li.hidden = !(okQ && okC); if (!li.hidden) n++;
    });
    const c = $("#openCount"); if (c) c.textContent = t("tht_count", state.lang).replace("{n}", n).replace("{t}", total);
  }
  function ingrOpenBind(){
    const s = $("#openSearch");
    if (s) s.addEventListener("input", () => { ingr.openQ = s.value; openFilter(); });
    $$("[data-open-cat]").forEach(b => b.addEventListener("click", () => {
      ingr.openCat = b.dataset.openCat;
      $$("[data-open-cat]").forEach(x => x.classList.toggle("is-selected", x === b));
      openFilter();
    }));
    openFilter();
    $$(".open-date, .open-months, .open-tht").forEach(el => el.addEventListener("change", () => {
      const id = el.dataset.openId;
      const d = ($(`.open-date[data-open-id="${id}"]`) || {}).value || "";
      const mEl = $(`.open-months[data-open-id="${id}"]`);
      const tt = ($(`.open-tht[data-open-id="${id}"]`) || {}).value || "";
      const rec = {};
      if (d) rec.d = d;
      if (mEl) rec.m = Number(mEl.value) || 0;
      if (tt) rec.t = tt;
      openSave(id, (d || tt) ? rec : null);
      renderIngredients();
    }));
  }
  /* ---------------- VOORRAAD & VERKOOP (v156) ----------------
     Only on Sandra's phone. Per product: unopened packages (n), uses per
     package (per, a guess from the name until she changes it), uses left in
     the open package (left), sale price and number sold. "−1 gebruikt"
     counts down; at ±3 uses left it warns: start the next package, or order.
     Stored in this phone's browser (bc_inv_v1) — hence the back-up button. */
  const INV_KEY = "bc_inv_v1", INV_WARN = 3;
  // ml (or g) per use: face products from Sandra's course (les 2: cleanser 5, tonic 5, peeling 10,
  // mask 10, massage cream 10, serum 3, eye cream 2, day cream 3); powder masks 30 g (protocols)
  const INV_DOSE = { facecleanse:5, facetoner:5, facemassage:10, facescrub:10, mask:10, daycream:3, nightcream:3, serum:3, eyeserum:2, eyecleanse:3, spf:2, lipbalm:0.2, tint:0.5, oxidant:0.3,
    bodyscrub:30, bodylotion:15, bodyfirming:5, massageoil:20, essentialoil:0.3, handcream:3, footcream:4, footscrub:10, footmask:15, handscrub:10, handmask:10,
    waxpost:10, waxpre:5, waxsoothe:5, cuticle:1, nailoil:0.5, cuticleoil:0.5, gelcolour:0.3, nailpolish:0.3, topcoat:0.3, basecoat:0.3, foundation:0.5, powder:0.5, concealer:0.3 };
  function invData(){
    try { const x = JSON.parse(localStorage.getItem(INV_KEY) || "null"); if (x && x.p) return Object.assign({ log:[], sets:{} }, x); } catch(e){ /* ignore */ }
    return { p:{}, log:[], sets:{} };
  }
  function invSave(x){ try { localStorage.setItem(INV_KEY, JSON.stringify(x)); return true; } catch(e){ showToast(t("inv_toast_nosave", state.lang)); return false; } }
  const INV_DOSE_ID = { renaudhydra:30, renaudiris:30, renaudcamomile:4, s4ychamomile:30, s4ygold:30, janssenacerola:30, janssenaloe:30, janssendeadsea:30 };
  function invGuess(p, id){
    const n = String((p.name && (p.name.nl || p.name)) || "") + " " + String((p.note && p.note.nl) || "");
    let m = n.match(/doos (\d+) stuks/i) || n.match(/(\d+) doekjes/i) || n.match(/(\d+)\s*[×x]\s*\d/);
    if (m) return { per: Number(m[1]), guess: false };
    if (/per stuk/i.test(n)) return { per: 1, guess: false };
    // the package = the biggest amount on the label (not the 30 g per mask)
    const all = [...n.matchAll(/(\d+(?:[.,]\d+)?)\s*(ml|g)\b/gi)].map(x => [Number(x[1].replace(",", ".")), x[2]]).sort((a, b) => b[0] - a[0]);
    m = all.length ? [null, String(all[0][0]), all[0][1]] : null;
    if (m){ const v = Number(m[1]), d = INV_DOSE_ID[id] || INV_DOSE[p.slot] || 3; return { per: Math.max(1, Math.round(v / d)), guess: true, dose: d, unit: m[2].toLowerCase() }; }
    return { per: 0, guess: true };
  }
  function invRec(x, id){ return x.p[id] || null; }
  function invState(r){
    if (!r || !r.per) return "untracked";
    const left = r.left == null ? 0 : r.left;
    if ((r.n || 0) <= 0 && left <= INV_WARN) return "order";
    if (r.left != null && r.left <= INV_WARN) return "low";
    return "ok";
  }
  function invLog(x, id, k, q, price){
    x.log.push({ d: todayKey(), id, k, q: q || 1, p: price || null });
    if (x.log.length > 3000) x.log = x.log.slice(-3000);
  }
  function invUse(id, silent){
    const x = invData(), r = x.p[id];
    if (!r || !r.per){ if (!silent) showToast(t("inv_toast_setup", state.lang)); return false; }
    if (r.left == null || r.left <= 0){
      if ((r.n || 0) > 0){ r.n -= 1; r.left = r.per; }
      else { if (!silent) showToast(t("inv_toast_empty", state.lang).replace("{p}", ingrName(SALON_PRODUCTS[id]))); return false; }
    }
    r.left -= 1; invLog(x, id, "use", 1); invSave(x);
    if (r.left <= INV_WARN){
      const msg = t((r.n || 0) > 0 ? "inv_toast_low_next" : "inv_toast_low_order", state.lang).replace("{p}", ingrName(SALON_PRODUCTS[id])).replace("{n}", r.left);
      if (silent) return msg; showToast(msg);
    }
    return true;
  }
  function invSell(id){
    const x = invData(), r = x.p[id];
    if (!r || (r.n || 0) <= 0){ showToast(t("inv_toast_nosale", state.lang)); return; }
    r.n -= 1; r.sold = (r.sold || 0) + 1; invLog(x, id, "sale", 1, r.price || null); invSave(x);
    showToast(t("inv_toast_sold", state.lang).replace("{p}", ingrName(SALON_PRODUCTS[id])));
    if (invState(r) === "order") setTimeout(() => showToast(t("inv_toast_low_order", state.lang).replace("{p}", ingrName(SALON_PRODUCTS[id])).replace("{n}", r.left || 0)), 2600);
  }
  function invIn(id){
    const x = invData(), g = invGuess(SALON_PRODUCTS[id], id);
    const r = x.p[id] || (x.p[id] = { n:0, per:g.per || 1, left:null, sold:0 });
    r.n = (r.n || 0) + 1; invLog(x, id, "in", 1); invSave(x);
  }
  function invPrice(v){ const n = Number(String(v || "").replace(",", ".").replace(/[^\d.]/g, "")); return isFinite(n) && n > 0 ? n : null; }
  function invHtml(){
    const L = state.lang, x = invData();
    const rows = ingrCatalog().map(([id, p]) => ({ id, p, r: x.p[id] || null, st: invState(x.p[id]) }));
    const rank = { order:0, low:1, ok:2, untracked:3 };
    rows.sort((a, b) => rank[a.st] - rank[b.st] || ingrName(a.p).localeCompare(ingrName(b.p)));
    const order = rows.filter(r => r.st === "order"), low = rows.filter(r => r.st === "low");
    const ym = todayKey().slice(0, 7);
    const sales = x.log.filter(l => l.k === "sale" && String(l.d).slice(0, 7) === ym);
    const total = sales.reduce((s, l) => s + (l.p || 0), 0);
    const nm = id => esc(ingrName(SALON_PRODUCTS[id] || { name:id }));
    const cats = openCats();
    const catsOf = p => { if (DIY_SLOTS.includes(p.slot)) return ["diy"]; const u = p.usedIn || []; const c = Object.keys(cats).filter(g => u.some(v => cats[g].includes(v))); return c.length ? c : ["other"]; };
    const chips = ["all"].concat(Object.keys(cats), ["diy", "other", "tracked"]).map(g => `<button type="button" class="chip${(ingr.invCat || "all") === g ? " is-selected" : ""}" data-inv-cat="${g}">${g === "all" ? t("tht_all", L) : g === "other" ? t("tht_other", L) : g === "diy" ? "🧼 " + t("tht_diy", L) : g === "tracked" ? t("inv_tracked", L) : t("avoid." + g, L)}</button>`).join("");
    const treats = ingrTreatments().filter(id => !ingrIsAdventUse(id)).flatMap(id => id === "signaturefacial" ? SIG_LINES.map(l => ["signaturefacial:" + l.id, ingrTreatName("signaturefacial:" + l.id)]) : [[id, ingrTreatName(id)]]).sort((a, b) => a[1].localeCompare(b[1]));   // v209: Signature split per colour line
    // use-up actions: are their products finished? (then switch the action off)
    const actWarn = (typeof CURRENT_ACTIONS !== "undefined" ? CURRENT_ACTIONS : []).filter(a => a.products && !a.soldOut).map(a => {
      const tag = String(a.products).replace(/^usedIn:/, "");
      const ids = Object.keys(SALON_PRODUCTS).filter(id => (SALON_PRODUCTS[id].usedIn || []).includes(tag) && !/^Janssen/i.test(ingrName(SALON_PRODUCTS[id])));
      const tracked = ids.filter(id => x.p[id] && x.p[id].per);
      const empty = tracked.filter(id => invState(x.p[id]) === "order");
      if (!tracked.length) return "";
      const all = empty.length === tracked.length;
      return `<div class="inv-action${all ? " inv-action--done" : ""}"><p class="inv-summary__title">${all ? "🛑" : "🌿"} ${esc(a.title[L] || a.title.nl)}</p><p>${t(all ? "inv_action_done" : "inv_action_count", L).replace("{n}", empty.length).replace("{m}", tracked.length)}</p></div>`;
    }).join("");
    let html = `<p class="ingr-note">${t("inv_intro", L)}</p>${actWarn}
      <div class="inv-summary">
        <p class="inv-summary__title">🛒 ${t("inv_reorder_title", L)} (${order.length})</p>
        ${order.length ? `<ul class="inv-list">${order.map(r => `<li>${nm(r.id)}</li>`).join("")}</ul>` : `<p class="ingr-muted">✓ ${t("inv_nothing", L)}</p>`}
        <p class="inv-summary__title">⚠️ ${t("inv_low_title", L)} (${low.length})</p>
        ${low.length ? `<ul class="inv-list">${low.map(r => `<li>${nm(r.id)} — ${t("inv_left_short", L).replace("{n}", r.r.left).replace("{u}", r.r.n || 0)}</li>`).join("")}</ul>` : `<p class="ingr-muted">✓ ${t("inv_nothing", L)}</p>`}
        ${sales.length ? `<p class="inv-summary__title">💶 ${t("inv_sales_title", L)}</p>
        <p>${t("inv_sales_line", L).replace("{n}", sales.length).replace("{e}", total.toFixed(2).replace(".", ","))}</p>` : ""}
        ${sales.length ? `<ul class="inv-list">${sales.slice(-10).reverse().map(l => `<li>${advFmt(l.d)} · ${nm(l.id)}${l.p ? " · €" + l.p.toFixed(2).replace(".", ",") : ""}</li>`).join("")}</ul>` : ""}
      </div>
      <div class="inv-quick">
        <p class="inv-summary__title">✅ ${t("inv_quick_title", L)}</p>
        <select id="invTreat" class="ingr-select"><option value="">${t("inv_quick_choose", L)}</option>${treats.map(([id, n]) => `<option value="${esc(id)}"${ingr.invTreat === id ? " selected" : ""}>${esc(n)}</option>`).join("")}</select>
        <div id="invQuickList"></div>
      </div>
      <div class="open-filter">
        <input type="search" id="invSearch" class="price-search" placeholder="🔎 ${t("tht_search", L)}" value="${esc(ingr.invQ || "")}" autocomplete="off">
        <div class="ingr-chips open-chips">${chips}</div>
        <p class="ingr-muted" id="invCount"></p>
      </div><ul class="open-list inv-rows">`;
    rows.forEach(({ id, p, r, st }) => {
      const g = invGuess(p, id);
      const status = !r || !r.per ? `<span class="ingr-muted">${t("inv_untracked", L)}</span>`
        : t("inv_status", L).replace("{u}", r.n || 0).replace("{l}", r.left == null ? "—" : r.left).replace("{p}", r.per) + (r.sold ? ` · ${t("inv_sold_n", L).replace("{n}", r.sold)}` : "");
      const cls = st === "order" ? " is-expired" : st === "low" ? " is-soon" : "";
      const sellOn = !!(r && (r.sell || r.sold || r.price));   // v194: cabine products have no sale button or price
      html += `<li class="open-row inv-row${cls}" data-cats="${catsOf(p).join(" ")}" data-tracked="${r && r.per ? 1 : 0}" data-name="${esc(ingrNorm(ingrName(p) + " " + id))}">
          <p class="open-row__name">${esc(ingrName(p))}</p>
          <p class="open-row__status">${status}</p>
          <div class="open-row__btns">
            <button type="button" class="btn btn--sm btn--primary" data-inv="use" data-id="${esc(id)}">−1 ${t("inv_use", L)}</button>
            ${sellOn ? `<button type="button" class="btn btn--sm btn--outline" data-inv="sale" data-id="${esc(id)}">💶 ${t("inv_sale", L)}</button>` : ""}
            <button type="button" class="btn btn--sm btn--outline" data-inv="in" data-id="${esc(id)}">＋1 ${t("inv_in", L)}</button>
          </div>
          <details class="inv-edit"${ingr.invOpen === id ? " open" : ""}><summary>⚙️ ${t("inv_edit", L)}</summary>
            <div class="open-row__fields">
              <label>${t("inv_n", L)} <input type="number" min="0" step="1" class="pm-input inv-f" data-f="n" data-id="${esc(id)}" value="${r ? (r.n || 0) : 0}"></label>
              <label>${t("inv_per", L)} <input type="number" min="1" step="1" class="pm-input inv-f" data-f="per" data-id="${esc(id)}" value="${r && r.per ? r.per : (g.per || "")}"></label>
              <label>Aankoopprijs per verpakking (€, zonder btw) <input type="text" inputmode="decimal" class="pm-input inv-f" data-f="buy" data-id="${esc(id)}" value="${r && r.buy ? String(r.buy).replace(".", ",") : ""}" placeholder="€"></label>
              <label>Btw % op de aankoop <input type="text" inputmode="decimal" class="pm-input inv-f" data-f="vat" data-id="${esc(id)}" value="${r && r.vat != null ? String(r.vat).replace(".", ",") : "21"}"></label>
              ${r && r.buy > 0 && r.per > 0 ? `<p class="ingr-muted">Kost per keer: ${esc(accEur(invCostPerUse(r)))} (${accVatApplies() ? "incl. btw" : "excl. btw"})</p>` : ""}
              <label>${t("inv_left", L)} <input type="number" min="0" step="1" class="pm-input inv-f" data-f="left" data-id="${esc(id)}" value="${r && r.left != null ? r.left : ""}" placeholder="—"></label>
              ${sellOn ? `<label>${t("inv_price", L)} <input type="text" inputmode="decimal" class="pm-input inv-f" data-f="price" data-id="${esc(id)}" value="${r && r.price ? String(r.price).replace(".", ",") : ""}" placeholder="€"></label>` : ""}
            </div>
            <label class="chip chip--check"><input type="checkbox" class="inv-f" data-f="sell" data-id="${esc(id)}"${sellOn ? " checked" : ""}> ${t("inv_sell_flag", L)}</label>
            ${g.guess && g.per && !(r && r.per) ? `<p class="ingr-muted">${t("inv_guess", L).replace("{n}", g.per).replace("{d}", String(g.dose).replace(".", ",") + " " + (g.unit || "ml"))}</p>` : ""}
            <button type="button" class="btn btn--sm btn--primary" data-inv="save" data-id="${esc(id)}">${t("inv_save", L)}</button>
          </details>
        </li>`;
    });
    html += `</ul>
      <div class="inv-backup">
        <p class="ingr-muted">${t("inv_backup_hint", L)}</p>
        <button type="button" class="btn btn--sm btn--outline" data-inv="backup">💾 ${t("inv_backup", L)}</button>
        ${actSalon() ? `<button type="button" class="btn btn--sm btn--outline" data-action="open-acc">📒 Naar boekhouding</button>` : ""}
        <label class="btn btn--sm btn--ghost inv-restore">↩️ ${t("inv_restore", L)}<input type="file" accept="application/json,.json" id="invRestore" hidden></label>
        ${actSalon() ? `<label class="btn btn--sm btn--outline inv-restore">💶 Aankoopprijzen toevoegen<input type="file" accept="application/json,.json" id="invPrices" hidden></label><p class="ingr-muted">Voegt aankoopprijzen (excl. btw) en gebruiken per verpakking toe uit een bestand van Claude. Niets wordt overschreven wat je al zelf invulde.</p>` : ""}
      </div>`;
    return html;
  }
  function invQuickRender(){
    const wrap = $("#invQuickList"); if (!wrap) return;
    const tid = ingr.invTreat, L = state.lang;
    if (!tid){ wrap.innerHTML = ""; return; }
    const x = invData(), prev = x.sets[tid] || [];
    const list = ingrProductsFor(tid).sort((a, b) => ingrName(a[1]).localeCompare(ingrName(b[1])));
    if (!list.length){ wrap.innerHTML = `<p class="ingr-muted">Voor deze lijn zijn nog geen producten gekoppeld. Geef me de producten door, dan vul ik ze aan.</p>`; return; }
    wrap.innerHTML = `<p class="ingr-muted">${t("inv_quick_hint", L)}</p>
      <div class="inv-checks">${list.map(([id, p]) => `<label class="inv-check"><input type="checkbox" value="${esc(id)}"${prev.includes(id) ? " checked" : ""}> ${esc(ingrName(p))}${x.p[id] && x.p[id].per ? "" : ` <span class="ingr-muted">(${t("inv_untracked_short", L)})</span>`}</label>`).join("")}</div>
      <button type="button" class="btn btn--sm btn--primary" data-inv="quick">${t("inv_quick_btn", L)}</button>`;
  }
  function invFilter(){
    const q = ingrNorm(ingr.invQ || "").trim(), cat = ingr.invCat || "all";
    let n = 0, total = 0;
    $$(".inv-rows .inv-row").forEach(li => {
      total++;
      const okQ = !q || li.dataset.name.includes(q);
      const okC = cat === "all" || (cat === "tracked" ? li.dataset.tracked === "1" : li.dataset.cats.split(" ").includes(cat));
      li.hidden = !(okQ && okC); if (!li.hidden) n++;
    });
    const c = $("#invCount"); if (c) c.textContent = t("tht_count", state.lang).replace("{n}", n).replace("{t}", total);
  }
  function invBind(){
    const body = $("#ingrBody");
    if (body && !body.dataset.invBound){ body.dataset.invBound = "1"; body.addEventListener("click", e => { const el = e.target.closest("[data-inv]"); if (el && ingr.tab === "stock") invAction(el); }); }
    const s = $("#invSearch");
    if (s) s.addEventListener("input", () => { ingr.invQ = s.value; invFilter(); });
    $$("[data-inv-cat]").forEach(b => b.addEventListener("click", () => {
      ingr.invCat = b.dataset.invCat; $$("[data-inv-cat]").forEach(x => x.classList.toggle("is-selected", x === b)); invFilter();
    }));
    invFilter();
    const sel = $("#invTreat"); if (sel) sel.addEventListener("change", () => { ingr.invTreat = sel.value; invQuickRender(); });
    invQuickRender();
    const pf = $("#invPrices"); if (pf) pf.addEventListener("change", () => {   // v265: prijzen samenvoegen zonder iets te overschrijven
      const f = pf.files && pf.files[0]; if (!f) return;
      const rd = new FileReader();
      rd.onload = () => {
        try {
          const b = JSON.parse(rd.result);
          if (!b || b.app !== "beauty-coffee-prices" || !b.inv) throw new Error("bad");
          const x = invData(); let added = 0, kept = 0, per = 0;
          Object.keys(b.inv).forEach(id => {
            if (!SALON_PRODUCTS[id]) return;
            const s = b.inv[id], r = x.p[id] || (x.p[id] = { n:0, per:1, left:null, sold:0 });
            if (!(r.buy > 0) && s.buy > 0){ r.buy = Number(s.buy); r.vat = s.vat != null ? Number(s.vat) : 21; added++; } else if (r.buy > 0) kept++;
            if (s.per >= 1 && !(r.per > 1)){ r.per = Math.round(s.per); per++; }
          });
          invSave(x);
          let hc = 0;
          if (b.hcost){ const ax = accLoad(); Object.keys(b.hcost).forEach(k => { if (ax.health.cost[k] === undefined && b.hcost[k] >= 0){ ax.health.cost[k] = Number(b.hcost[k]); hc++; } }); if (hc) accSave(); }
          showToast(added + " prijzen toegevoegd, " + kept + " eigen prijzen behouden, " + per + "× gebruiken per verpakking" + (hc ? ", " + hc + " materiaalkosten" : "") + ".");
          renderIngredients();
        } catch(e){ showToast("Dit bestand past niet (verwacht: aankoopprijzen van Claude)."); }
      };
      rd.readAsText(f);
    });
    const rf = $("#invRestore"); if (rf) rf.addEventListener("change", () => {
      const f = rf.files && rf.files[0]; if (!f) return;
      const rd = new FileReader();
      rd.onload = () => {
        try {
          const b = JSON.parse(rd.result);
          if (!b || b.app !== "beauty-coffee") throw new Error("bad");
          if (b.inv && b.inv.p) localStorage.setItem(INV_KEY, JSON.stringify(b.inv));
          if (b.open) localStorage.setItem(PROD_OPEN_KEY, JSON.stringify(b.open));
          if (b.op) localStorage.setItem(PROD_OP_KEY, JSON.stringify(b.op));
          showToast(t("inv_restored", state.lang)); renderIngredients();
        } catch(e){ showToast(t("inv_bad", state.lang)); }
      };
      rd.readAsText(f);
    });
  }
  function invAction(el){
    const a = el.dataset.inv, id = el.dataset.id;
    if (a === "use"){ invUse(id); renderIngredients(); return; }
    if (a === "sale"){ invSell(id); renderIngredients(); return; }
    if (a === "in"){ invIn(id); showToast(t("inv_toast_in", state.lang).replace("{p}", ingrName(SALON_PRODUCTS[id]))); renderIngredients(); try { accOfferPurchase(id); } catch(e){ /* optional */ } return; }
    if (a === "save"){
      const x = invData(), r = x.p[id] || (x.p[id] = { n:0, per:1, left:null, sold:0 });
      const v = f => (($(`.inv-f[data-f="${f}"][data-id="${id}"]`) || {}).value || "").trim();
      r.n = Math.max(0, parseInt(v("n"), 10) || 0);
      r.per = Math.max(1, parseInt(v("per"), 10) || 1);
      r.left = v("left") === "" ? null : Math.max(0, parseInt(v("left"), 10) || 0);
      const pe = $(`.inv-f[data-f="price"][data-id="${id}"]`); if (pe) r.price = invPrice(v("price"));
      r.buy = invPrice(v("buy")) || 0; { const vv = accNum(v("vat")); r.vat = (vv >= 0 && vv <= 100) ? vv : 21; }
      const se = $(`.inv-f[data-f="sell"][data-id="${id}"]`); if (se) r.sell = !!se.checked;
      invSave(x); ingr.invOpen = null; showToast(t("inv_toast_saved", state.lang)); renderIngredients(); return;
    }
    if (a === "quick"){
      const tid = ingr.invTreat; if (!tid) return;
      const ids = $$("#invQuickList input:checked").map(c => c.value);
      const x = invData(); x.sets[tid] = ids; invSave(x);
      const warns = []; let done = 0;
      ids.forEach(pid => { const r = invUse(pid, true); if (r) done++; if (typeof r === "string") warns.push(r); });
      showToast(t("inv_quick_done", state.lang).replace("{n}", done));
      warns.forEach((w, i) => setTimeout(() => showToast(w), 2600 * (i + 1)));
      renderIngredients(); return;
    }
    if (a === "backup"){
      let open = {}, op = [];
      try { open = JSON.parse(localStorage.getItem(PROD_OPEN_KEY) || "{}"); op = JSON.parse(localStorage.getItem(PROD_OP_KEY) || "[]"); } catch(e){ /* ignore */ }
      const blob = new Blob([JSON.stringify({ app:"beauty-coffee", made: new Date().toISOString(), inv: invData(), open, op }, null, 1)], { type:"application/json" });
      const aEl = document.createElement("a"); aEl.href = URL.createObjectURL(blob); aEl.download = `beauty-coffee-voorraad-${todayKey()}.json`;
      document.body.appendChild(aEl); aEl.click(); setTimeout(() => { URL.revokeObjectURL(aEl.href); aEl.remove(); }, 1000);
      return;
    }
  }
  // once a day on Sandra's phone: how many products to order
  function invDailyNote(){
    try {
      if (!ingrSandra() || !ingrHasConfig()) return;
      const k = "bc_inv_note_day"; if (localStorage.getItem(k) === todayKey()) return;
      const x = invData(), n = Object.keys(x.p).filter(id => SALON_PRODUCTS[id] && invState(x.p[id]) === "order").length;
      if (!n) return;
      localStorage.setItem(k, todayKey());
      setTimeout(() => showToast(t("inv_daily", state.lang).replace("{n}", n)), 6000);
    } catch(e){ /* ignore */ }
  }

  /* ---------------- PROTOCOLLEN (v156, protocols.js) — only on Sandra's phone ---------------- */
  function protoList(){ return typeof PROTOCOLS !== "undefined" && Array.isArray(PROTOCOLS) ? PROTOCOLS : []; }
  function protoHtml(){
    const L = state.lang, list = protoList();
    if (!ingr.proto && list.length) ingr.proto = list[0].id;
    const pr = list.find(x => x.id === ingr.proto);
    let html = `<p class="ingr-note">${t("proto_intro", L)}</p>
      <select id="protoSel" class="ingr-select">${list.map(x => `<option value="${esc(x.id)}"${x.id === ingr.proto ? " selected" : ""}>${esc(x.title)}</option>`).join("")}</select>`;
    if (!pr) return html;
    html += `<p class="ingr-muted">${pr.treat.length ? t("proto_for", L) + " " + esc(pr.treat.map(ingrTreatName).join(", ")) : t("proto_unlinked", L)}</p>`;
    if (pr.intro.length) html += `<div class="proto-intro">${pr.intro.map(x => `<p>${esc(x)}</p>`).join("")}</div>`;
    html += `<ol class="proto-steps">${pr.rows.map(r => `<li><p class="proto-step">${esc(r[0])}</p>${r[1] ? `<p class="proto-prod">🧴 ${esc(r[1])}</p>` : ""}${r[2] ? `<p class="proto-mat">🧰 ${esc(r[2])}</p>` : ""}</li>`).join("")}</ol>`;
    return html;
  }
  function protoBind(){ const sel = $("#protoSel"); if (sel) sel.addEventListener("change", () => { ingr.proto = sel.value; renderIngredients(); }); }
  function protoLinksHtml(tid, L){
    const list = protoList().filter(x => x.treat.includes(tid));
    if (!list.length) return "";
    return `<div class="proto-links"><p class="match-why__title">📋 ${t("proto_result_title", L)}</p>${list.map(x => `<button type="button" class="btn btn--sm btn--outline" data-action="open-proto" data-proto="${esc(x.id)}">${esc(x.title)}</button>`).join(" ")}</div>`;
  }

  function healthSandraHtml(L){
    const hs = (typeof HEALTH_EXTRA !== "undefined" ? HEALTH_EXTRA : []).filter(h => state.healthFlags[h.key] && h.sandraNote);
    const pg = pregLine(L) ? `<p class="proto-sandra">🔒 ${esc(pregLine(L))} ${esc(t("preg_sandra", L))}</p>` : "";
    return pg + hs.map(h => `<p class="proto-sandra">🔒 ${esc(h.sandraNote[L] || h.sandraNote.nl)}</p>`).join("");
  }
  function healthExtraExclude(){
    const hs = (typeof HEALTH_EXTRA !== "undefined" ? HEALTH_EXTRA : []).filter(h => state.healthFlags[h.key]);
    const ids = hs.flatMap(h => h.exclude || []);
    if (hs.some(h => h.massage)) TREATMENTS_CATALOG.filter(x => x.isMassage).forEach(x => ids.push(x.id));
    return ids;
  }
  /* ---------------- allergies in the match (v156) ---------------- */
  function allergyPicked(){ return (typeof ALLERGY_ASK !== "undefined" ? ALLERGY_ASK : []).filter(a => (state.allergies || []).includes(a.id)); }
  function allergyLabels(L){ return allergyPicked().map(a => a.label[L] || a.label.nl); }
  function renderAllergyOptions(){
    const wrap = $("#allergyOptions"); if (!wrap || typeof ALLERGY_ASK === "undefined") return;
    state.allergies = state.allergies || [];
    wrap.innerHTML = ALLERGY_ASK.map(a => {
      const on = state.allergies.includes(a.id);
      return `<button type="button" class="chip chip--check${on ? " is-selected" : ""}" data-allergy="${a.id}" aria-pressed="${on}"><span class="chip__icon">${a.icon}</span> ${esc(a.label[state.lang] || a.label.nl)}</button>`;
    }).join("");
    wrap.querySelectorAll("[data-allergy]").forEach(b => b.addEventListener("click", () => {
      const id = b.dataset.allergy, l = state.allergies, i = l.indexOf(id);
      if (i >= 0) l.splice(i, 1); else l.push(id);
      renderAllergyOptions();
    }));
  }
  // per step of the chosen treatment: which product to swap, and for what (salon mode only)
  function allergySwapHtml(tid, L){
    const picked = allergyPicked(); if (!picked.length || !ingrHasConfig()) return "";
    const keys = [...new Set(picked.flatMap(a => a.groups).flatMap(g => { const gr = ALLERGEN_GROUPS.find(x => x.id === g); return gr ? gr.match : []; }))];
    const hit = p => { const inci = ingrInci(p); return inci ? ingrParts(inci).some(part => ingrHit(part, keys)) : null; };
    const bySlot = {};
    ingrProductsFor(tid).forEach(([id, p]) => { (bySlot[p.slot || id] = bySlot[p.slot || id] || []).push([id, p, hit(p)]); });
    const lines = [];
    Object.values(bySlot).forEach(list => {
      const bad = list.filter(x => x[2] === true), safe = list.filter(x => x[2] === false), unk = list.filter(x => x[2] === null);
      if (!bad.length) return;
      // v169: nothing safe within this treatment? Look in the whole salon for the same kind of product
      const inT = new Set(list.map(x => x[0])), slot = list[0][1].slot;
      const other = safe.length || !slot ? [] : ingrCatalog().filter(([id, p]) => !inT.has(id) && p.slot === slot && hit(p) === false);
      const alt = safe.length ? `→ ${t("allergy_use", L)} <b>${safe.map(x => esc(ingrName(x[1]))).join(" / ")}</b>`
        : other.length ? `→ ${t("allergy_use", L)} <b>${other.map(([id, p]) => esc(ingrName(p))).join(" / ")}</b> <span class="ingr-muted">(${t("allergy_other", L)})</span>`
        : `→ <b>${t("allergy_noalt", L)}</b>`;
      lines.push(`<li>❌ ${bad.map(x => esc(ingrName(x[1]))).join(" / ")} ${alt}${unk.length ? ` <span class="ingr-muted">(${t("allergy_unknown", L)}: ${unk.map(x => esc(ingrName(x[1]))).join(", ")})</span>` : ""}</li>`);
    });
    return `<div class="allergy-swap"><p class="match-why__title">🔒 ${t("allergy_swap_title", L).replace("{a}", esc(allergyLabels(L).join(", ")))}</p>
      ${lines.length ? `<ul>${lines.join("")}</ul>` : `<p>✓ ${t("allergy_swap_none", L)}</p>`}</div>`;
  }
  function allergyClientHtml(m, L){
    if (!m || m.isKid || !allergyPicked().length) return "";
    let html = `<div class="match-allergy"><p>🌿 ${t("allergy_client", L).replace("{a}", esc(allergyLabels(L).join(", ")))}</p></div>`;
    try { if (ingrSandra()) html += allergySwapHtml(m.treatment.id, L); } catch(e){ /* ignore */ }
    return html;
  }

  // once a day on Sandra's phone: a gentle note when something expires within 7 days
  function openDueToast(){
    try {
      if (!ingrSandra()) return;
      const due = openDue(); if (!due.length) return;
      const k = "bc_prod_open_toast", today = todayKey();
      if (localStorage.getItem(k) === today) return;
      localStorage.setItem(k, today);
      setTimeout(() => showToast(t("ingr_open_toast", state.lang).replace("{n}", due.length)), 1800);
    } catch(e){}
  }

  /* tab "Opgebruiken" (only Sandra, v111): a product with a date (THT or opened +
     months) gets a use-up action of ~2 months, ending a week before the date.
     Actions are spread out: a new one starts at least 3 weeks after the previous
     one, so never everything at once. Per action: which treatments, 10% off
     (or a free extra for masks), and ready-made texts for the WordPress
     newsletter/blog (with SEO) and for Instagram/Facebook. The texts never say
     that a product expires. */
  const USEUP_WEEKS = 8, USEUP_GAP_DAYS = 21, USEUP_PREP_DAYS = 7, USEUP_HORIZON = 150;
  const USEUP_DONE_KEY = "bc_useup_done_v1", USEUP_SEEN_KEY = "bc_useup_seen_v1";
  function useupGet(k){ try { const x = JSON.parse(localStorage.getItem(k) || "{}"); return x && typeof x === "object" ? x : {}; } catch(e){ return {}; } }
  function useupSet(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch(e){} }
  const dKey = dt => `${dt.getFullYear()}-${String(dt.getMonth()+1).padStart(2,"0")}-${String(dt.getDate()).padStart(2,"0")}`;
  const dAdd = (dt, n) => new Date(dt.getFullYear(), dt.getMonth(), dt.getDate() + n);
  function useupTreats(p){
    const cat = typeof TREATMENTS_CATALOG !== "undefined" ? TREATMENTS_CATALOG : [];
    const ids = (p.usedIn || []);
    if (ids.includes("extra-facial")) return { extra:true, list: cat.filter(x => ["signaturefacial","antiagefacial","expressfacial"].includes(x.id)).slice(0, 2) };
    const list = ids.map(id => cat.find(x => x.id === id)).filter(Boolean);
    list.sort((a, b) => (b.promoted ? 1 : 0) - (a.promoted ? 1 : 0));
    return { extra:false, list: list.slice(0, 2) };
  }
  const USEUP_SKIP_SLOTS = ["tooldisinfect","toolclean","disinfect","handdisinfect","nailclean","naildegrease","waxtalc","spf","antiseptic","cuticle","footrefresh","firstaid","nailrepair"];
  function useupPlan(){
    const done = useupGet(USEUP_DONE_KEY), today = new Date(todayKey() + "T00:00:00");
    const items = ingrCatalog().map(([id, p]) => ({ id, p, info: openInfo(id) }))
      .filter(x => x.info && !x.info.incomplete && x.info.days >= 14 && x.info.days <= USEUP_HORIZON && !done[x.id] && !USEUP_SKIP_SLOTS.includes(x.p.slot))
      .map(x => ({ ...x, tr: useupTreats(x.p) })).filter(x => x.tr.list.length)
      .sort((a, b) => a.info.exp - b.info.exp);
    // ideal: start 8 weeks before the end; when two start too close together,
    // the earlier one starts sooner (more time), never later
    items.forEach(x => { x.end = dAdd(x.info.exp, -7); x.start = dAdd(x.end, -USEUP_WEEKS * 7); });
    for (let i = items.length - 2; i >= 0; i--){
      const lim = dAdd(items[i + 1].start, -USEUP_GAP_DAYS);
      if (items[i].start > lim) items[i].start = lim;
    }
    // not in the past; then keep the gap going forward
    let prev = null;
    items.forEach(x => {
      if (x.start < today) x.start = today;
      if (prev && x.start < dAdd(prev, USEUP_GAP_DAYS)) x.start = dAdd(prev, USEUP_GAP_DAYS);
      if (x.start > dAdd(x.end, -14)) x.start = dAdd(x.end, -14);
      prev = x.start;
    });
    const soon = dAdd(today, USEUP_PREP_DAYS);
    return items.map(x => {
      const weeks = Math.max(1, Math.round((x.end - x.start) / (7 * 86400000)));
      return { ...x, prep: dAdd(x.start, -USEUP_PREP_DAYS), weeks, short: weeks < 6 && x.start <= soon };
    });
  }
  function useupEur(price){ const m = String(price || "").match(/€\s*(\d+(?:[.,]\d+)?)/); return m ? Number(m[1].replace(",", ".")) : 0; }
  function useupTexts(a, L){
    const tx = k => t(k, L), f = d => advFmt(dKey(d)), tn = tr => trName(tr.name, L);
    const prod = ingrName(a.p).replace(/\s*\([^)]*\)\s*/g, " ").replace(/\s+–\s+.*$/, m => m).trim();
    const lines = a.tr.list.map(tr => {
      const eur = useupEur(tr.price), nm = tn(tr);
      if (a.tr.extra) return tx("useup_line_extra").replace("{t}", nm);
      return eur ? tx("useup_line_disc").replace("{t}", nm).replace("{new}", "€" + (Math.round(eur * 0.9 * 2) / 2).toString().replace(".", ",")).replace("{old}", "€" + eur) : tx("useup_line_disc_noprice").replace("{t}", nm);
    });
    const first = a.tr.list[0] ? tn(a.tr.list[0]) : "";
    const offer = a.tr.extra ? tx("useup_offer_extra").replace("{p}", prod) : tx("useup_offer_disc").replace("{t}", first);
    const period = tx("useup_period").replace("{s}", f(a.start)).replace("{e}", f(a.end));
    const why = (ingrSplitNote(a.p.note ? (a.p.note[L] || a.p.note.nl) : "", L).pub || "").split(/(?<=[.!?])\s/)[0] || "";
    const cut = (v, n) => v.length <= n ? v : v.slice(0, n).replace(/\s+\S*$/, "");
    const seoTitle = (offer + " | Beauty & Coffee Mechelen").length <= 60 ? offer + " | Beauty & Coffee Mechelen" : cut(offer + " | Beauty & Coffee", 60);
    const slug = (first + "-actie-mechelen").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    const news = [
      tx("useup_news_title_lbl") + " " + offer,
      tx("useup_seo_title_lbl") + " " + seoTitle,
      tx("useup_seo_meta_lbl") + " " + cut(offer + ". " + period + " " + tx("useup_seo_meta_tail"), 155),
      tx("useup_seo_slug_lbl") + " " + slug,
      tx("useup_seo_kw_lbl") + " " + [first, "Mechelen", tx("useup_kw_extra")].filter(Boolean).join(", "),
      "",
      tx("useup_news_intro").replace("{p}", prod) + (why ? " " + why : ""),
      "",
      lines.map(l => "• " + l).join("\n"),
      "",
      period + " " + tx("useup_terms"),
      tx("useup_cta")
    ].join("\n");
    const social = [
      offer,
      "",
      tx("useup_social_intro").replace("{p}", prod),
      lines.map(l => "• " + l).join("\n"),
      "",
      period + " " + tx("useup_terms_short"),
      tx("useup_cta_social"),
      "",
      tx("useup_hashtags")
    ].join("\n");
    return { offer, news, social };
  }
  function useupCalUrl(a, L){
    const f = dt => dKey(dt).replace(/-/g, ""), name = ingrName(a.p);
    const title = t("useup_cal_title", L).replace("{p}", name);
    const det = t("useup_cal_text", L).replace("{s}", advFmt(dKey(a.start))).replace("{e}", advFmt(dKey(a.end)));
    return "https://calendar.google.com/calendar/render?action=TEMPLATE" + `&text=${encodeURIComponent(title)}&dates=${f(a.prep)}/${f(dAdd(a.prep, 1))}&details=${encodeURIComponent(det)}`;
  }
  function useupHtml(){
    const L = state.lang, plan = useupPlan(), today = todayKey();
    let html = `<p class="ingr-note">${t("useup_intro", L)}</p>`;
    if (!plan.length) return html + `<p class="ingr-muted">${t("useup_none", L)}</p>`;
    plan.forEach(a => {
      const tx = useupTexts(a, L), now = dKey(a.prep) <= today;
      const mail = `mailto:${BOOKING_EMAIL}?subject=${encodeURIComponent(t("useup_mail_subject", L).replace("{o}", tx.offer))}&body=${encodeURIComponent(t("useup_news_head", L) + "\n\n" + tx.news + "\n\n— — —\n\n" + t("useup_social_head", L) + "\n\n" + tx.social)}`;
      html += `<div class="useup${now ? " is-now" : ""}">
        <p class="useup__name">${esc(ingrName(a.p))}</p>
        <p class="ingr-muted">${t("useup_dates", L).replace("{s}", advFmt(dKey(a.start))).replace("{e}", advFmt(dKey(a.end))).replace("{x}", advFmt(a.info.expKey)).replace("{w}", a.weeks)}${a.short ? " · " + t("useup_short", L) : ""}</p>
        <p class="useup__offer">${esc(tx.offer)}</p>
        <details class="useup__txt"><summary>${t("useup_news_head", L)}</summary><pre>${esc(tx.news)}</pre>
          <button type="button" class="btn btn--sm btn--ghost" data-action="ingr-op-copy" data-code="${esc(tx.news)}">${t("ingr_op_copy", L)}</button></details>
        <details class="useup__txt"><summary>${t("useup_social_head", L)}</summary><pre>${esc(tx.social)}</pre>
          <button type="button" class="btn btn--sm btn--ghost" data-action="ingr-op-copy" data-code="${esc(tx.social)}">${t("ingr_op_copy", L)}</button></details>
        <div class="useup__btns">
          <a class="btn btn--sm btn--outline" href="${esc(mail)}">${t("useup_mail", L)}</a>
          <a class="btn btn--sm btn--outline" href="${esc(useupCalUrl(a, L))}" target="_blank" rel="noopener">${t("ingr_open_cal", L)}</a>
          <button type="button" class="btn btn--sm btn--ghost" data-action="useup-done" data-id="${esc(a.id)}">${t("useup_done", L)}</button>
        </div></div>`;
    });
    const done = Object.keys(useupGet(USEUP_DONE_KEY));
    if (done.length) html += `<p class="ingr-muted">${t("useup_done_count", L).replace("{n}", done.length)} <button type="button" class="btn btn--sm btn--ghost" data-action="useup-reset">${t("useup_reset", L)}</button></p>`;
    return html;
  }
  // once per action on Sandra's phone: a week before the start, a gentle note
  function useupToast(){
    try {
      if (!ingrSandra()) return;
      const seen = useupGet(USEUP_SEEN_KEY), today = todayKey();
      const due = useupPlan().filter(a => dKey(a.prep) <= today && !seen[a.id]);
      if (!due.length) return;
      due.forEach(a => { seen[a.id] = today; }); useupSet(USEUP_SEEN_KEY, seen);
      setTimeout(() => showToast(t("useup_toast", state.lang).replace("{p}", ingrName(due[0].p)).replace("{n}", due.length)), 4200);
    } catch(e){}
  }

  /* tab "Gebruiksvolgorde" (only Sandra): what is used up first, what stays; tap "Op" when finished */
  function ingrOrderHtml(){
    const L = state.lang, op = ingrOpSet(), local = ingrOpLocal(), file = typeof PRODUCTS_OP !== "undefined" ? PRODUCTS_OP : [];
    const tx = v => v && typeof v === "object" ? (v[L] || v.nl) : (v || "");
    let html = `<p class="ingr-note">${t("ingr_order_intro", L)}</p>`;
    (typeof PRODUCT_ORDER !== "undefined" ? PRODUCT_ORDER : []).forEach(g => {
      const nowIdx = g.phases.findIndex(ph => ph.ids.some(id => SALON_PRODUCTS[id] && !op.has(id)));
      html += `<h3 class="ingr-h">${esc(tx(g.label))}</h3>`;
      g.phases.forEach((ph, i) => {
        const last = i === g.phases.length - 1;
        html += `<div class="ingr-phase${i === nowIdx ? " is-now" : ""}"><p class="ingr-phase__title">${i + 1}. ${esc(tx(ph.label))}${i === nowIdx ? ` <span class="ingr-phase__now">${t("ingr_order_now", L)}</span>` : ""}</p>`;
        const ids = ph.ids.filter(id => SALON_PRODUCTS[id]);
        html += ids.length ? `<ul class="ingr-order">${ids.map(id => {
          const isOp = op.has(id);
          return `<li class="${isOp ? "is-op" : ""}"><span>${esc(ingrName(SALON_PRODUCTS[id]))}</span>
            <button type="button" class="btn btn--sm ${isOp ? "btn--ghost" : "btn--text"}" data-action="ingr-op" data-id="${esc(id)}">${isOp ? (file.includes(id) ? "✓ " + t("ingr_op_done", L) : t("ingr_op_back", L)) : t("ingr_op_mark", L)}</button></li>`;
        }).join("")}</ul>` : `<p class="ingr-muted">${t(last ? "ingr_order_none_last" : "ingr_order_none", L)}</p>`;
        html += `</div>`;
      });
    });
    const pending = local.filter(id => !file.includes(id));
    if (pending.length){
      const code = `PRODUCTS_OP = ${JSON.stringify([...new Set([...file, ...pending])])};`;
      html += `<div class="ingr-oppending"><p>📌 ${t("ingr_op_pending", L)}</p><code>${esc(code)}</code>
        <button type="button" class="btn btn--sm btn--ghost" data-action="ingr-op-copy" data-code="${esc(code)}">📋 ${t("ingr_op_copy", L)}</button></div>`;
    }
    return html;
  }
  /* client-facing notes stay neutral (Sandra, 13/10): sentences with warnings,
     regulations, dates or "contains …" go to Sandra's private 🔒 note.
     Clients still see allergens when THEY search for them (⚠️ line). */
  const NOTE_PRIV = {
    nl:/^(bevat|met alcohol)|formaldehyde|paraben|ontvlamba|irrit|allerg|\bniet (bij|op|in|tijdens|rond|voor|meer|bewaren)\b|zwanger|borstvoeding|epilep|astma|fototox|\bzon(nebank|nebrand)?\b|geen zon|kankerverw|\bCMR\b|\bD5\b|\bEXP\b|\bTHT\b|houdbaar tot|na openen|\bbatch\b|\bref\.|vervallen|biocide|ernstig|gevaar|vermijd|let op|wondjes|diabetes|temperatuur|patchtest|\bheet\b|chloorhexidine|alkalisch|dierlijk|\bnoten\b|etiket|welk merk|foto|ppd|toluyleen|bijsluiter|doosje|lees ik|nog niet|ingrediëntenlijst|\d{2}\/\d{4}/i,
    en:/^(contains|with alcohol)|formaldehyde|paraben|flammable|irritat|allerg|^not\b|\bnot (with|on|in|during|around|for|to)\b|pregnan|breastfeed|epilep|asthma|phototox|no sun|sunbed|sunburn|cancer|\bCMR\b|\bD5\b|\bEXP\b|best before|after opening|\bbatch\b|\bref\.|expired|biocide|serious|danger|avoid|note:|no longer|wounds|diabet|temperature|patch test|very hot|chlorhexidine|alkaline|animal|\bnuts\b|label|which brand|photo|ppd|toluene|leaflet|box|ingredient list|not yet|\d{2}\/\d{4}/i,
    fr:/^(contient)|formald|parab|inflamm|irrit|allerg|\bpas (en cas|sur|pendant|autour|chez|dans|de soleil)\b|^pas\b|grossesse|allaitement|épilep|asthme|phototox|soleil|cancér|\bCMR\b|\bD5\b|\bEXP\b|à utiliser avant|après ouverture|\blot\b|\bréf\.|périm|biocide|grave|danger|éviter|à noter|plus utilisé|plaies|diabét|température|test préalable|très chaude|chlorhexidine|alcalin|animal|fruits à coque|étiquette|quelle marque|lue sur|en cas de doute|photo|ppd|toluyl|notice|boîte|liste des ingrédients|pas encore|\d{2}\/\d{4}/i
  };
  function ingrSplitNote(text, L){
    const re = NOTE_PRIV[L] || NOTE_PRIV.nl, pub = [], priv = [];
    String(text || "").split(/(?<!\b(?:[Rr][eé]f|[Nn]r|[Bb]v|[Cc]a|[Nn]o|prod|[Aa]rt|e\.g|p\. ?ex)\.)(?<=[.!?])\s+(?=[A-ZÀ-Ý*0-9“"(])/).forEach(s => { if (s.trim()) (re.test(s) ? priv : pub).push(s.trim()); });
    return { pub: pub.join(" "), priv: priv.join(" ") };
  }
  function oilUseHtml(id, L){
    const u = (typeof OIL_USE !== "undefined" ? OIL_USE : {})[id]; if (!u) return "";
    const lines = [t("oil_steam_" + u.steam, L), t("oil_massage", L).replace("{d}", u.drops) + (u.sun ? " " + t("oil_sun", L) : ""), t("oil_foot_" + u.foot, L), t("oil_diffuser", L)];
    return `<div class="ingr-card__note ingr-card__note--sandra oil-use"><b>🧴 ${t("oil_use_title", L)}</b><ul>${lines.map(x => `<li>${esc(x)}</li>`).join("")}</ul></div>`;
  }
  function tipsHtml(id, L){
    const tp = (typeof PRODUCT_TIPS !== "undefined" ? PRODUCT_TIPS : {})[id]; if (!tp) return "";
    const lines = tp[L] || tp.nl || [];
    return `<div class="ingr-card__note ingr-card__note--sandra oil-use"><b>💡 ${t("tips_title", L)}</b><ul>${lines.map(x => `<li>${esc(x)}</li>`).join("")}</ul></div>`;
  }
  function ingrProductCard(id, p, keys){
    const L = state.lang, inci = ingrInci(p);
    const hits = keys ? ingrParts(inci).filter(x => ingrHit(x, keys)) : [];
    const note = ingrSplitNote(p.note ? (p.note[L] || p.note.nl) : "", L);
    const priv = [note.priv, p.sandraNote ? (p.sandraNote[L] || p.sandraNote.nl) : ""].filter(Boolean).join(" ");
    return `<div class="ingr-card">
        <p class="ingr-card__name">${esc(ingrName(p))}</p>
        ${hits.length ? `<p class="ingr-card__hit">⚠️ ${t("ingr_contains", L)} <b>${esc([...new Set(hits)].join(", "))}</b></p>` : ""}
        ${note.pub ? `<p class="ingr-card__note">${esc(note.pub)}</p>` : ""}
        ${priv && ingrSandra() ? `<p class="ingr-card__note ingr-card__note--sandra">🔒 ${esc(priv)}</p>` : ""}
        ${ingrSandra() ? oilUseHtml(id, L) : ""}
        ${ingrSandra() ? tipsHtml(id, L) : ""}
        <p class="ingr-muted">${t("ingr_used_in", L)} ${esc((p.usedIn || []).map(ingrTreatName).join(", ") || "—")}</p>
        <details class="ingr-inci"><summary>${t("ingr_full_list", L)}</summary><p>${inci ? esc(inci) : t("ingr_inci_missing", L)}</p>${p.inciSrc && ingrSandra() ? `<p class="ingr-muted">${t("ingr_src", L)} ${esc(p.inciSrc)}</p>` : ""}</details>
      </div>`;
  }
  // product finder (skin type / complaint in name or public note) — only when the query is NOT an allergy group
  function ingrFinderHtml(all, hitIds){
    const L = state.lang;
    // v173: product finder — skin type or complaint in the name or public note
    let out = "";
    const fq = ingrNorm(ingr.q).trim();
    if (fq.length >= 3){
      const syn = (typeof PRODUCT_FINDER_SYN !== "undefined" ? PRODUCT_FINDER_SYN : {});
      const terms = [...new Set([fq].concat(syn[fq] || [], ...fq.split(/\s+/).filter(w => w.length >= 4 && w !== "huid" && w !== "skin" && w !== "peau").map(w => syn[w] || [])))].map(ingrNorm);
      const neg = /\b(niet|geen|not|no|pas|sans|vermijd|avoid|zonder|without)\b[^.;]{0,30}$/;
      const has = (txt) => terms.some(tm => { let k = txt.indexOf(tm); while (k >= 0){ if ((k === 0 || !/[a-z0-9à-ÿ]/.test(txt[k - 1])) && !neg.test(txt.slice(Math.max(0, k - 40), k))) return true; k = txt.indexOf(tm, k + 1); } return false; });
      const txtOf = x => ingrNorm(typeof x === "string" ? x : Object.values(x || {}).join(" | "));
      const fit = all.filter(([id]) => !hitIds.has(id)).map(([id, p]) => [id, p, has(txtOf(p.name)) ? 2 : ((has(txtOf(p.note)) || (ingrSandra() && typeof PRODUCT_TIPS !== "undefined" && PRODUCT_TIPS[id] && has(txtOf(PRODUCT_TIPS[id].nl.concat(PRODUCT_TIPS[id].en || []))))) ? 1 : 0)]).filter(x => x[2] > 0).sort((a, b) => b[2] - a[2]);
      if (fit.length) out += `<h3 class="ingr-h">🔎 ${t("ingr_fit_found", L).replace("{n}", fit.length)}</h3>` + fit.slice(0, 30).map(([id, p]) => ingrProductCard(id, p, null)).join("");
    }
    return out;
  }
  function ingrCoreSlot(p){ return typeof ALLERGY_CORE_SLOTS !== "undefined" && ALLERGY_CORE_SLOTS.includes(p.slot); }
  const ingrUnusedBtn = (tid, pid) => ingrSandra() ? ` <button type="button" class="btn btn--text btn--sm ingr-x" data-bh="unused" data-treat="${esc(tid)}" data-prod="${esc(pid)}">✕ ${t("bh_unused", state.lang)}</button>` : "";
  function renderIngrResults(){
    const box = $("#ingrResults");
    if (!box) return;
    const L = state.lang, Q = ingrQuery(ingr.q);
    if (!Q){ box.innerHTML = `<p class="ingr-muted">${t("ingr_search_hint", L)}</p>`; return; }
    const all = ingrCatalog();
    const hit = all.filter(([, p]) => ingrParts(ingrInci(p)).some(x => ingrHit(x, Q.keys)));
    const hitIds = new Set(hit.map(([id]) => id));
    const withList = all.filter(([, p]) => ingrInci(p));
    const unknown = all.filter(([, p]) => !ingrInci(p));
    const gname = Q.groups.length ? Q.groups.map(g => g.label[L] || g.label.nl).join(", ") : "“" + ingr.q.trim() + "”";
    const infoG = Q.groups.filter(g => g.info);
    const infoHtml = infoG.map(g => `<div class="ingr-answer ingr-answer--info"><p class="ingr-answer__title">ℹ️ ${esc(g.label[L] || g.label.nl)}</p><p>${esc(g.info[L] || g.info.nl)}</p>${(g.also || []).length ? `<p class="ingr-chips">${g.also.map(id => ALLERGEN_GROUPS.find(x => x.id === id)).filter(Boolean).map(x => `<button type="button" class="chip chip--sm" data-action="ingr-chip" data-group="${esc(x.id)}">${esc(x.label[L] || x.label.nl)}</button>`).join("")}</p>` : ""}</div>`).join("");
    let html = infoHtml + (Q.fuzzy ? `<p class="ingr-muted">${t("ingr_did_you_mean", L).replace("{g}", `<b>${esc(gname)}</b>`)}</p>` : "");
    const unkTxt = unknown.length ? `<p class="ingr-warn ingr-warn--small">❓ ${t("ingr_ans_unknown", L).replace("{n}", unknown.length)}</p>` : "";
    if (!hit.length && Q.groups.length && Q.groups.every(g => g.onlyInfo)){ box.innerHTML = html + unkTxt; return; }   // v203: nickel/cobalt: explained, not searched
    if (!hit.length){
      const fit = !Q.groups.length ? ingrFinderHtml(all, hitIds) : "";
      if (fit) html += fit;
      else if (!Q.groups.length) html += `<div class="ingr-answer ingr-answer--unk"><p class="ingr-answer__title">❔ ${t("ingr_unknown_term", L).replace("{q}", esc(ingr.q.trim()))}</p></div>`;
      else html += `<div class="ingr-answer ingr-answer--ok"><p class="ingr-answer__title">✅ ${t("ingr_ans_none", L).replace("{g}", esc(gname)).replace("{n}", withList.length)}</p>${unkTxt}</div>`;
      box.innerHTML = html + (fit ? unkTxt : ""); return;
    }
    // per treatment: no / skip a step / swap a product (treatments that are no longer offered are left out)
    const treat = {};
    hit.forEach(([id, p]) => (p.usedIn || []).forEach(tid => { if (!BC_UNAVAILABLE.has(tid)) (treat[tid] = treat[tid] || []).push(id); }));
    const rows = Object.entries(treat).map(([tid, pids]) => {
      const steps = pids.map(pid => {
        const p = all.find(([x]) => x === pid)[1];
        const alts = p.slot ? all.filter(([aid, a]) => a.slot === p.slot && !hitIds.has(aid) && ingrInci(a) && (a.usedIn || []).includes(tid)).map(([, a]) => ingrName(a)) : [];
        const hits = [...new Set(ingrParts(ingrInci(p)).filter(x => ingrHit(x, Q.keys)))];
        return { pid, p, alts, hits, core: ingrCoreSlot(p) };
      });
      const verdict = steps.some(s => !s.alts.length && s.core) ? "no" : steps.some(s => !s.alts.length) ? "skip" : "swap";
      const miss = ingrProductsFor(tid).filter(([, a]) => !ingrInci(a)).map(([, a]) => ingrName(a));
      return { tid, steps, verdict, miss };
    }).sort((x, y) => ["no", "skip", "swap"].indexOf(x.verdict) - ["no", "skip", "swap"].indexOf(y.verdict) || ingrTreatName(x.tid).localeCompare(ingrTreatName(y.tid)));
    const cnt = v => rows.filter(r => r.verdict === v).length;
    html += `<div class="ingr-answer ingr-answer--warn">
        <p class="ingr-answer__title">⚠️ ${t("ingr_ans_found", L).replace("{g}", esc(gname)).replace("{n}", hit.length)}</p>
        <p class="ingr-answer__sum">${[["no", "⛔"], ["skip", "⏭️"], ["swap", "🔁"]].filter(([v]) => cnt(v)).map(([v, ic]) => `${ic} ${t("ingr_sum_" + v, L).replace("{n}", cnt(v))}`).join(" · ") || "—"}</p>
        ${unkTxt}
        <button type="button" class="btn btn--text btn--sm" data-bh="openall">${t("ingr_open_all", L)} / ${t("ingr_close_all", L)}</button>
      </div>`;
    html += rows.map(r => `<details class="ingr-row ingr-row--${r.verdict}"><summary><span class="ingr-verdict ingr-verdict--${r.verdict}">${{ no: "⛔", skip: "⏭️", swap: "🔁" }[r.verdict]} ${t("ingr_verdict_" + r.verdict, L)}</span> <span class="ingr-row__name">${esc(ingrTreatName(r.tid))}</span></summary>
        <ul class="ingr-list">${r.steps.map(s => `<li><b>${esc(ingrName(s.p))}</b> <span class="ingr-muted">⚠️ ${esc(s.hits.join(", "))}</span><br>${s.alts.length ? `<span class="ingr-alt">🔁 ${t("ingr_replace", L)} ${esc(s.alts.join(" / "))}</span>` : `<span class="ingr-warn">${s.core ? "⛔ " + t("ingr_core_hint", L) : "⏭️ " + t("ingr_skip_step", L)}</span>`}${ingrUnusedBtn(r.tid, s.pid)}</li>`).join("")}</ul>
        ${r.miss.length ? `<p class="ingr-warn ingr-warn--small">❓ ${t("ingr_check_too", L)} ${esc(r.miss.join(", "))}</p>` : ""}
      </details>`).join("");
    html += `<details class="ingr-more"><summary>${t("ingr_all_products", L).replace("{n}", hit.length)}</summary>${hit.map(([id, p]) => ingrProductCard(id, p, Q.keys)).join("")}</details>`;
    box.innerHTML = html;
  }
  function renderIngrTreat(){
    const box = $("#ingrTreatBody");
    if (!box) return;
    const L = state.lang, sandra = ingrSandra();
    if (!ingr.treat){ box.innerHTML = ""; return; }
    const prods = ingrProductsFor(ingr.treat).sort((x, y) => ingrName(x[1]).localeCompare(ingrName(y[1])));
    const un = (bhEff().unused || {})[ingr.treat] || [];
    let html = prods.length ? `<p class="ingr-muted">${t("ingr_treat_count", L).replace("{n}", prods.length)} <button type="button" class="btn btn--text btn--sm" data-bh="openall">${t("ingr_open_all", L)} / ${t("ingr_close_all", L)}</button></p>`
      + prods.map(([id, p]) => `<details class="ingr-row"><summary><span class="ingr-row__name">${esc(ingrName(p))}</span>${ingrUnusedBtn(ingr.treat, id)}</summary>${ingrProductCard(id, p, null)}</details>`).join("")
      : `<p class="ingr-warn">❓ ${t("ingr_no_products", L)}</p>`;
    if (sandra && un.length) html += `<details class="ingr-more"><summary>${t("bh_unused_list", L).replace("{n}", un.length)}</summary><ul class="act-list">${un.map(pid => `<li class="act-row"><span class="act-row__name">${esc(SALON_PRODUCTS[pid] ? ingrName(SALON_PRODUCTS[pid]) : pid)}</span><button type="button" class="btn btn--sm btn--outline" data-bh="used" data-treat="${esc(ingr.treat)}" data-prod="${esc(pid)}">↺ ${t("bh_unused_back", L)}</button></li>`).join("")}</ul></details>`;
    box.innerHTML = html;
  }

  /* ---------------- advent calendar (1–25 December) ----------------
     Client: one door per day, and ONLY on that day itself — a missed day
     stays closed for good. Opening a door plays a little "gift box"
     animation and creates a personal voucher with a one-time code + QR
     (no server: the code carries its own HMAC check, so made-up codes
     are refused).
     Salon: #salon → "Advent" → scan. Sandra's phone keeps a ledger of
     every code: reserved (appointment booked with the code), redeemed,
     or lapsed (appointment moved/cancelled). Each code works only once,
     and stock / "1 gift per client" are counted on that phone.
     Private preview: ADVENT.live = false hides everything from the public.
     Sandra opens ?voorproef=<your key> : a bar lets her choose
     the day, nothing is saved, codes start with T and only work on a
     salon phone that is in preview mode too. */
  const ADV_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";   // 32 signs, no 0/O/1/I
  const ADV_QR_PREFIX = "BCADV:";
  // one ledger per calendar year (2026 keeps its original name)
  const ADV_LEDGER_KEY = (typeof ADVENT === "object" && ADVENT.year && ADVENT.year !== 2026) ? "bc_advent_ledger_v1_" + ADVENT.year : "bc_advent_ledger_v1";
  const ADV_DOOR_ORDER = [12,3,19,7,24,1,15,9,21,5,17,11,25,2,14,20,6,10,23,4,16,8,22,13,18];
  const advPreview = (() => {
    try {
      const k = new URLSearchParams(location.search).get("voorproef");
      return !!(k && typeof ADVENT === "object" && ADVENT.previewKey && previewMatch(k, ADVENT.previewKey));
    } catch(e){ return false; }
  })();
  let advTest = null;                          // the simulated day in preview mode
  if (advPreview){
    // &datum=JJJJ-MM-DD = the app as on that day (all year round); &dag=7 = 7 December; else today
    let d = null, dt = null;
    try { const q = new URLSearchParams(location.search); d = q.get("dag"); dt = q.get("datum"); } catch(e){ /* ignore */ }
    if (dt && /^\d{4}-\d{2}-\d{2}$/.test(dt)) d = dt;
    else if (d && /^\d{1,2}$/.test(d)) d = `${ADVENT.year}-12-${String(Math.min(25, Math.max(1, Number(d)))).padStart(2,"0")}`;
    if (!d || !/^\d{4}-\d{2}-\d{2}$/.test(d)) d = todayKey();
    advTest = d;
  }
  // yellow bar on every screen in preview: pick the date the app should behave as
  function renderPreviewBar(){
    if (!advPreview) return;
    let bar = $("#previewBar");
    if (!bar){
      bar = document.createElement("div"); bar.id = "previewBar"; bar.className = "advent-preview preview-bar";
      const app = $("#app"); if (app) app.insertBefore(bar, app.firstChild); else document.body.prepend(bar);
      bar.addEventListener("change", e => {
        const inp = e.target.closest("#previewDate"); if (!inp || !/^\d{4}-\d{2}-\d{2}$/.test(inp.value)) return;
        try { const q = new URLSearchParams(location.search); q.delete("dag"); q.set("datum", inp.value); location.search = q.toString(); } catch(err){ /* ignore */ }
      });
      bar.addEventListener("click", e => {
        if (!e.target.closest("[data-preview-today]")) return;
        try { const q = new URLSearchParams(location.search); q.delete("dag"); q.delete("datum"); location.search = q.toString(); } catch(err){ /* ignore */ }
      });
    }
    bar.innerHTML = `<p>🧪 <b>${t("pv_bar_title", state.lang)}</b> — ${t("pv_bar_text", state.lang)}</p>
      <label>${t("pv_bar_date", state.lang)} <input type="date" id="previewDate" value="${advTest}"></label>
      <button type="button" class="btn btn--text btn--sm" data-preview-today="1">${t("pv_bar_today", state.lang)}</button>`;
  }
  const advMemory = { opened:{} };              // preview: kept in memory only
  const advMemLedger = { codes:{} };

  function advHasConfig(){ return typeof ADVENT === "object" && ADVENT && Array.isArray(ADVENT.doors); }
  function advIsLive(){ return ADVENT.live === true || (!!ADVENT.liveFrom && todayKey() >= ADVENT.liveFrom); }
  function advVisible(){ return advHasConfig() && (advIsLive() || advPreview); }
  function advTodayKey(){ return advTest || todayKey(); }
  function advParts(key){ const [y, m, d] = key.split("-").map(Number); return { y, m, d }; }
  function advKeyFor(y, m, d){ return `${y}-${String(m).padStart(2,"0")}-${String(d).padStart(2,"0")}`; }
  function advAddDays(key, n){
    const { y, m, d } = advParts(key);
    const dt = new Date(y, m - 1, d + n);
    return advKeyFor(dt.getFullYear(), dt.getMonth() + 1, dt.getDate());
  }
  function advFmt(key){ const { y, m, d } = advParts(key); return `${String(d).padStart(2,"0")}/${String(m).padStart(2,"0")}/${y}`; }
  function advDoorDate(day){ return advKeyFor(ADVENT.year, 12, day); }
  // a door + the item behind it (ADVENT.items), as one object
  // overrideId: a replacement item (mask out of stock → Sandra gave another one)
  function advDoor(day, overrideId){
    const d = ADVENT.doors.find(x => Number(x.day) === Number(day));
    if (!d) return null;
    const ov = overrideId && overrideId !== d.item && ADVENT.items && ADVENT.items[overrideId] ? overrideId : null;
    const item = (ADVENT.items && ADVENT.items[ov || d.item]) || d;
    return Object.assign({}, item, { day:Number(d.day), itemId:ov || d.item || null, replacedFrom: ov ? d.item : null,
      itemStock: item.stock == null || item === d ? null : Number(item.stock),
      stock: d.stock == null ? null : Number(d.stock),
      photo: ADVENT.showPhotos === true ? (item.photo || null) : null });
  }
  // the client's own view: with the replacement Sandra gave (scanned BCR1 code)
  function advDoorClient(day){ const r = advStore().repl; return advDoor(day, r && r[day]); }
  function advDoorText(door, lang){ return (door && (door[lang] || door.nl)) || ""; }
  function advTxt(v){ return v && typeof v === "object" ? (v[state.lang] || v.nl || "") : (v || ""); }
  // book the appointment (with the code) at the latest on …
  // deadlines always end on the Sunday (evening) of the week they fall in:
  // Sandra works on Saturday and Sunday
  function advToSunday(key){
    const { y, m, d } = advParts(key);
    const wd = new Date(y, m - 1, d).getDay();             // 0 = Sunday
    return wd === 0 ? key : advAddDays(key, 7 - wd);
  }
  // v212: shop-corner discounts are valid at payment until 3 January (no appointment window)
  function advShopBy(day){ const { y } = advParts(advDoorDate(day)); return `${y + 1}-01-03`; }
  function advBookBy(day){ const dr = advDoor(day); if (dr && dr.shop) return advShopBy(day); return advToSunday(advAddDays(advDoorDate(day), ADVENT.bookWithinDays || 21)); }
  // … and the appointment itself takes place at the latest on …
  function advUseBy(day){
    const door = advDoor(day);
    if (door && door.shop) return advShopBy(day);
    return advToSunday(advAddDays(advDoorDate(day), door && door.homemade ? (ADVENT.homemadeDays || 21) : (ADVENT.useWithinDays || 42)));
  }
  function advLastDay(){ return advToSunday(advAddDays(advDoorDate(25), Math.max(ADVENT.useWithinDays || 42, ADVENT.homemadeDays || 21))); }
  // "zondag 27/12/2026" — deadlines show the weekday
  function advFmtDay(key){
    const { y, m, d } = advParts(key);
    const loc = { nl:"nl-BE", en:"en-GB", fr:"fr-BE" }[state.lang] || "nl-BE";
    return new Date(y, m - 1, d).toLocaleDateString(loc, { weekday:"long" }) + " " + advFmt(key);
  }
  // "before" | "teaser" | "live" | "after" | "over"
  function advPhase(){
    if (!advHasConfig()) return "over";
    const today = advTodayKey();
    if (today < ADVENT.teaserFrom) return "before";
    if (today < advDoorDate(1)) return "teaser";
    if (today <= advDoorDate(25)) return "live";
    if (today <= advLastDay()) return "after";
    return "over";
  }
  function advTodayDoor(){
    const { y, m, d } = advParts(advTodayKey());
    return (y === ADVENT.year && m === 12 && d >= 1 && d <= 25) ? d : null;
  }
  function advStore(){
    if (advPreview) return advMemory;
    if (!localData.advent || typeof localData.advent !== "object" || !localData.advent.opened) localData.advent = { opened:{} };
    if (localData.advent.year && localData.advent.year !== ADVENT.year) localData.advent = { opened:{} };   // a new year starts fresh
    localData.advent.year = ADVENT.year;
    return localData.advent;
  }
  // One random id per phone, part of every voucher code: the salon phone
  // can then see that two vouchers come from the same client.
  function advDeviceId(){
    const st = advStore();
    if (!st.dev || !/^[A-HJ-NP-Z2-9]{5}$/.test(st.dev)){
      const rnd = new Uint8Array(5); crypto.getRandomValues(rnd);
      st.dev = Array.from(rnd).map(b => ADV_ALPHABET[b % 32]).join("");
      if (!advPreview) saveLocalData();
    }
    return st.dev;
  }
  // "opened" | "today" | "missed" | "future"
  function advDoorState(day){
    if (advStore().opened[day]) return "opened";
    const key = advDoorDate(day), today = advTodayKey();
    if (key === today) return "today";
    return key < today ? "missed" : "future";
  }
  // fills {gmin} {dmin} {treat} {with} {max} {book} {until} in a text
  function advFill(txt, door){
    const L = state.lang;
    let s = String(txt || "");
    // vouchers for one named massage: no price in the text
    if (door && door.noMin) s = s.replace(/ (?:van minstens €|of at least €|vanaf €|from €)\{dmin\}| (?:d'au moins|à partir de) \{dmin\} €/g, "");
    s = s
      .replace(/\{cond\}/g, door && door.cond ? (door.cond[L] || door.cond.nl) : t("adv_cond_default", L))
      .replace(/\{gmin\}/g, ADVENT.giftMinSpend || 0)
      .replace(/\{dmin\}/g, ADVENT.discountMinSpend || 0)
      .replace(/\{max\}/g, ADVENT.maxGiftsPerClient || 1)
      .replace(/\{treat\}/g, door && door.treat ? (door.treat[L] || door.treat.nl) : "")
      .replace(/\{with\}/g, door && door.with ? (door.with[L] || door.with.nl) : "");
    if (door && door.day){ s = s.replace(/\{book\}/g, advFmtDay(advBookBy(door.day))).replace(/\{until\}/g, advFmtDay(advUseBy(door.day))); }
    return s;
  }
  // "gift" | "homemade" | "extra" | "discount" — picks the right texts
  function advKind(door){ if (door.shop) return "shop"; return door.type === "gift" ? (door.homemade ? "homemade" : "gift") : door.type; }
  // icon for lists: product photo, %-value or emoji
  function advThumb(door, cls){
    if (door.photo) return `<img class="${cls}" src="${door.photo}" data-fallback="adv" data-emoji="${door.type === "discount" ? (door.value || "%") : door.icon}" alt="" loading="lazy">`;
    return `<span class="${cls}">${door.type === "discount" ? (door.value || "%") : door.icon}</span>`;
  }

  async function advCheck(prefix, day, id){
    const key = await getAdvKey();
    const sig = new Uint8Array(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(`BC-ADVENT|${prefix}|${ADVENT.year}|${day}|${id}`)));
    return Array.from(sig.slice(0, 4)).map(b => ADV_ALPHABET[b % 32]).join("");
  }
  async function advMakeCode(day){
    const prefix = advPreview ? "T" : "A";
    const id = advDeviceId();
    return `${prefix}${String(day).padStart(2,"0")}-${id}-${await advCheck(prefix, day, id)}`;
  }
  // accepts "BCADV:A07-K3MZQ-8HTR", "a07k3mzq8htr", spaces etc.
  async function advParseCode(raw){
    if (!raw) return null;
    let s = String(raw).trim().toUpperCase();
    if (s.startsWith(ADV_QR_PREFIX)) s = s.slice(ADV_QR_PREFIX.length);
    s = s.replace(/[\s\-–_.]/g, "");
    const m = s.match(/^([AT])(\d{2})([A-HJ-NP-Z2-9]{5})([A-HJ-NP-Z2-9]{4})$/);
    if (!m) return null;
    const prefix = m[1], day = Number(m[2]), id = m[3], chk = m[4];
    const code = `${prefix}${m[2]}-${id}-${chk}`;
    if (day < 1 || day > 25) return { code, valid:false };
    return { code, prefix, day, dev:id, valid: (await advCheck(prefix, day, id)) === chk };
  }

  /* ---- preview bar: pick the simulated day ---- */
  function advPreviewBar(where){
    if (!advPreview) return "";
    const y = ADVENT.year;
    const opts = [[`${y}-11-20`, t("adv_pv_teaser", state.lang)]];
    // short date in the chosen language ("7 dec" / "7 Dec" / "7 déc.")
    const loc = { nl:"nl-BE", en:"en-GB", fr:"fr-BE" }[state.lang] || "nl-BE";
    const lbl = key => { const { y:yy, m, d } = advParts(key); return new Date(yy, m - 1, d).toLocaleDateString(loc, { day:"numeric", month:"short" }); };
    for (let d = 1; d <= 25; d++) opts.push([advKeyFor(y, 12, d), lbl(advKeyFor(y, 12, d))]);
    const after = " (" + t("adv_pv_after", state.lang) + ")";
    [`${y}-12-28`, `${y + 1}-01-10`, `${y + 1}-01-20`, `${y + 1}-02-05`, `${y + 1}-03-01`].forEach(k => opts.push([k, lbl(k) + after]));
    if (!opts.some(o => o[0] === advTest)) opts.push([advTest, advFmt(advTest)]);
    opts.sort((a, b) => a[0] < b[0] ? -1 : 1);
    return `<div class="advent-preview" data-where="${where}">
      <p>🧪 <b>${t("adv_pv_title", state.lang)}</b> — ${(advIsLive() ? t("adv_pv_live", state.lang) : t("adv_pv_hidden", state.lang).replace("{d}", advFmt(ADVENT.liveFrom || ADVENT.teaserFrom)))}</p>
      <label>${t("adv_pv_day", state.lang)}
        <select class="advent-preview__day" data-adv-preview="day">${opts.map(o => `<option value="${o[0]}"${o[0] === advTest ? " selected" : ""}>${o[1]}</option>`).join("")}</select>
      </label>
      <button type="button" class="btn btn--text btn--sm" data-adv-preview="wipe">${t("adv_pv_wipe", state.lang)}</button>
    </div>`;
  }
  function advPreviewRerender(){
    renderAdventCard();
    if ($('section.step[data-step="advent"]') && $('section.step[data-step="advent"]').classList.contains("is-active")) renderAdvent();
    renderSalonAdvent();
  }
  document.addEventListener("change", e => {
    const sel = e.target.closest('[data-adv-preview="day"]');
    if (!sel || !advPreview) return;
    advTest = sel.value;
    advPreviewRerender();
    applySeason();
    renderPreviewBar();
  });
  document.addEventListener("click", e => {
    const b = e.target.closest('[data-adv-preview="wipe"]');
    if (!b || !advPreview) return;
    advMemory.opened = {}; advMemory.dev = null; advMemLedger.codes = {};
    advPreviewRerender();
    showToast(t("adv_pv_wiped", state.lang));
  });

  /* ---- client: welcome card ---- */
  function renderAdventCard(){
    const card = $("#adventCard");
    if (!card) return;
    if (!advVisible()){ card.hidden = true; card.innerHTML = ""; return; }
    const phase = advPhase();
    const openedCount = Object.keys(advStore().opened).length;
    let html = "";
    if (phase === "teaser"){
      html = `<p class="advent-card__title">🎄 ${t("adv_title", state.lang)}</p>
        <p class="advent-card__tagline">${t("adv_tagline", state.lang)}</p>
        <p class="advent-card__text">${t("adv_card_teaser", state.lang)}</p>
        <button type="button" class="btn btn--primary btn--sm" data-action="open-advent">${t("adv_card_peek_btn", state.lang)}</button>`;
    } else if (phase === "live"){
      const d = advTodayDoor();
      const st = d ? advDoorState(d) : null;
      const line = st === "today" ? t("adv_card_today", state.lang).replace("{n}", d) : t("adv_card_done", state.lang).replace("{n}", d);
      html = `<p class="advent-card__title">🎄 ${t("adv_title", state.lang)}</p>
        <p class="advent-card__tagline">${t("adv_tagline", state.lang)}</p>
        <p class="advent-card__text">${line}</p>
        <button type="button" class="btn btn--primary btn--sm${st === "today" ? " advent-card__pulse" : ""}" data-action="open-advent">${t("adv_card_open_btn", state.lang)}</button>`;
    } else if (phase === "after" && openedCount){
      html = `<p class="advent-card__title">🎁 ${t("adv_mine_title", state.lang)}</p>
        <p class="advent-card__text">${t("adv_card_after", state.lang).replace("{n}", openedCount)}</p>
        <button type="button" class="btn btn--primary btn--sm" data-action="open-advent">${t("adv_card_mine_btn", state.lang)}</button>`;
    } else if (advPreview){
      html = `<p class="advent-card__title">🎄 ${t("adv_title", state.lang)}</p>
        <p class="advent-card__tagline">${t("adv_tagline", state.lang)}</p>
        <button type="button" class="btn btn--primary btn--sm" data-action="open-advent">${t("adv_card_peek_btn", state.lang)}</button>`;
    }
    card.hidden = !html;
    card.innerHTML = advPreviewBar("card") + html;
  }

  /* ---- client: the 25 doors ---- */
  function renderAdvent(){
    const wrap = $("#adventBody");
    if (!wrap || !advHasConfig()) return;
    if (!advVisible()){ wrap.innerHTML = `<p class="advent-note">${t("adv_not_yet", state.lang)}</p>`; return; }
    const phase = advPhase();
    const store = advStore();
    let note = "";
    if (phase === "before" || phase === "teaser") note = t("adv_note_teaser", state.lang);
    else if (phase === "after" || phase === "over") note = t("adv_note_over", state.lang);
    const doors = ADV_DOOR_ORDER.filter(d => advDoor(d)).map(day => {
      const st = advDoorState(day);
      const door = advDoorClient(day);
      const inner = st === "opened" ? (door.photo ? `<img class="advent-door__photo" src="${door.photo}" data-fallback="adv" data-emoji="${door.type === "discount" ? (door.value || "%") : door.icon}" alt="">` : `<span class="advent-door__icon" aria-hidden="true">${door.type === "discount" ? (door.value || "%") : door.icon}</span>`)
        : st === "missed" ? `<span class="advent-door__tag">${t("adv_state_missed", state.lang)}</span>`
        : st === "today" ? `<span class="advent-door__tag">${t("adv_state_today", state.lang)}</span>` : "";
      const label = t("adv_door_label", state.lang).replace("{n}", day);
      return `<button type="button" class="advent-door advent-door--${st}" data-action="advent-door" data-day="${day}" aria-label="${label}${st === "missed" ? " — " + t("adv_state_missed", state.lang) : ""}">
          <span class="advent-door__num">${day}</span>${inner}</button>`;
    }).join("");
    const mine = Object.keys(store.opened).map(Number).sort((a, b) => a - b);
    const mineHtml = mine.length ? `<p class="advent-mine__title">${t("adv_mine_title", state.lang)}</p>
      ${ADVENT.maxGiftsPerClient ? `<p class="advent-mine__note">${advFill(t("adv_mine_note", state.lang))}</p>` : ""}
      <div class="advent-mine">${mine.map(day => { const door = advDoorClient(day); if (!door) return "";
        const until = advUseBy(day), expired = advTodayKey() > until;
        return `<button type="button" class="advent-mine__item${expired ? " is-expired" : ""}" data-action="advent-door" data-day="${day}">
        ${advThumb(door, "advent-mine__thumb")}<span>${t("adv_door_label", state.lang).replace("{n}", day)} · ${advDoorText(door, state.lang)}<small>${expired ? t("adv_expired_short", state.lang) : advFill(t("adv_book_short", state.lang), door)}</small></span></button>`; }).join("")}</div>` : "";
    wrap.innerHTML = `${advPreviewBar("advent")}${note ? `<p class="advent-note">${note}</p>` : ""}
      <div class="advent-grid" id="adventGrid">${doors}</div>
      <p class="advent-legend">${t("adv_legend", state.lang)}</p>
      ${mineHtml}
      ${advIngredientsHtml()}`;
  }
  // every product behind a door, with its ingredients (also printed on the card with the gift)
  function advIngredientsHtml(){
    const seen = new Set(), rows = [];
    // only the gifts behind doors this client has already opened (no spoilers);
    // Sandra's preview shows all of them
    const opened = (advStore() && advStore().opened) || {};
    ADVENT.doors.forEach(d0 => {
      if (!advPreview && !opened[d0.day]) return;
      const door = advDoorClient(d0.day);
      if (!door || seen.has(door.itemId) || !door.ingredients || door.type !== "gift") return;
      seen.add(door.itemId);
      const note = advTxt(door.ingredientsNote);
      rows.push(`<li><b>${door.product || advDoorText(door, state.lang)}</b>: ${advTxt(door.ingredients)}${note ? ` <i>(${note})</i>` : ""}</li>`);
    });
    if (!rows.length) return "";
    return `<details class="advent-ingr"><summary>🧾 ${t("adv_ingr_all", state.lang)}</summary>
      <p>${t("adv_ingr_all_hint", state.lang)}</p><ul>${rows.join("")}</ul></details>`;
  }

  async function adventDoorClick(day, btn){
    const st = advDoorState(day);
    if (st === "opened"){ showAdventVoucher(day); return; }
    if (st === "missed"){ showToast(t("adv_missed_toast", state.lang)); return; }
    if (st === "future"){ showToast(t("adv_future_toast", state.lang).replace("{n}", state.lang === "fr" && day === 1 ? "1er" : day)); return; }   // FR: "le 1er décembre"
    if (!stampCryptoAvailable()){ showToast(t("stamp_unsupported", state.lang)); return; }
    // st === "today": the client really tapped today's door
    const code = await advMakeCode(day);
    if (advDoorState(day) !== "today") return;          // double tap
    advStore().opened[day] = { code, at:new Date().toISOString() };
    if (!advPreview) saveLocalData();
    trackEvent("advent-open");
    if (btn) btn.classList.add("is-opening");
    if (navigator.vibrate) navigator.vibrate([40, 40, 80]);
    setTimeout(() => { renderAdvent(); renderAdventCard(); showAdventReveal(day); }, btn ? 600 : 0);
  }

  /* ---- the gift box: lid pops off, the gift jumps out ---- */
  function showAdventReveal(day){
    const door = advDoor(day);
    if (!door) return;
    const old = $("#advReveal"); if (old) old.remove();
    const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce){ showAdventVoucher(day); return; }
    const item = door.photo ? `<img src="${door.photo}" data-fallback="adv" data-emoji="${door.type === "discount" ? (door.value || "%") : door.icon}" alt="">`
      : door.type === "discount" ? `<span class="adv-reveal__ticket"><b>${door.value || "%"}</b><small>${t("adv_side_discount", state.lang)}</small></span>`
      : `<span class="adv-reveal__emoji">${door.icon}</span>${door.type === "extra" ? `<small class="adv-reveal__free">${t("adv_free", state.lang)}</small>` : ""}`;
    const ov = document.createElement("div");
    ov.className = "adv-reveal"; ov.id = "advReveal";
    ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true");
    ov.innerHTML = `
      <div class="adv-reveal__stage" aria-hidden="true">
        <span class="adv-reveal__burst"></span>
        <span class="adv-reveal__sparks"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></span>
        <div class="adv-reveal__item">${item}</div>
        <div class="adv-reveal__box">
          <span class="adv-reveal__lid"><span class="adv-reveal__bow"></span></span>
          <span class="adv-reveal__body"><span class="adv-reveal__num">${day}</span></span>
        </div>
      </div>
      <p class="adv-reveal__title">${t("adv_reveal_title", state.lang)}</p>
      <p class="adv-reveal__name">${advDoorText(door, state.lang)}</p>
      <button type="button" class="btn btn--primary adv-reveal__go" data-reveal="go">🎟️ ${t("adv_reveal_btn", state.lang)}</button>
      <button type="button" class="btn btn--text adv-reveal__later" data-reveal="close">${t("adv_reveal_later", state.lang)}</button>
      <button type="button" class="adv-reveal__x" data-reveal="close" aria-label="${t("adv_reveal_later", state.lang)}">✕</button>`;
    document.body.appendChild(ov);
    // the door stays opened: the voucher can be shown later via "Mijn bonnen"
    const close = () => { ov.remove(); document.removeEventListener("keydown", onKey); if (typeof renderAdvent === "function") renderAdvent(); };
    const go = () => { ov.remove(); document.removeEventListener("keydown", onKey); showAdventVoucher(day); };
    const onKey = e => { if (e.key === "Escape") close(); };
    document.addEventListener("keydown", onKey);
    ov.addEventListener("click", e => {
      if (e.target.closest('[data-reveal="close"]')) return close();
      if (e.target.closest('[data-reveal="go"]')) go();
    });
    setTimeout(() => ov.classList.add("is-done"), 2300);
  }

  async function showAdventVoucher(day){
    const door = advDoorClient(day);
    const rec = advStore().opened[day];
    if (!door || !rec) return;
    closeAdventVoucher();
    const kind = advKind(door), isGift = door.type === "gift";
    const until = advUseBy(day), book = advBookBy(day), today = advTodayKey();
    const expired = today > until;
    const rulesKey = `adv_rules_${kind}`;
    let rules = advFill(t(rulesKey, state.lang), door);
    if (isGift && ADVENT.maxGiftsPerClient) rules = rules.replace("</ul>", `<li>${advFill(t("adv_rule_max", state.lang))}</li></ul>`);
    const dates = advFill(t(`adv_dates_${kind}`, state.lang), door);
    const late = !expired && kind !== "homemade" && today > book ? `<p class="advent-voucher__late">${advFill(t("adv_late_note", state.lang), door)}</p>` : "";
    const stockNote = door.replacedFrom ? `<p class="advent-voucher__limited">🔄 ${t("adv_repl_note", state.lang).replace("{item}", advDoorText(ADVENT.items[door.replacedFrom] || {}, state.lang))}</p>`
      : door.soldOut ? `<p class="advent-voucher__soldout">😔 ${t("adv_soldout_banner", state.lang)}</p>`
      : "";   // v218: customers no longer see how many are left (Sandra gives alternatives)
    const boxHtml = door.photo ? `<img class="bc-voucher__photo" src="${door.photo}" data-fallback="adv" data-emoji="${door.type === "discount" ? (door.value || "%") : door.icon}" alt="">`
      : door.type === "discount" ? `<b>${door.value || ""}</b>`
      : door.type === "extra" ? `<i aria-hidden="true">${door.icon}</i><small>${t("adv_free", state.lang)}</small>`
      : `<i aria-hidden="true">${door.icon}</i>`;
    const use = advTxt(door.use);
    const ingr = advTxt(door.ingredients), ingrNote = advTxt(door.ingredientsNote);
    const hl = advTxt(door.highlights);
    const infoHtml = isGift ? `<div class="advent-voucher__info"><p>${t("adv_info_title", state.lang)}</p>
        ${use ? `<p class="advent-voucher__use">${use}</p>` : ""}
        ${door.noIngredients ? "" : door.ingrOnPack ? `<p class="advent-voucher__ingr">${t("adv_ingredients_pack", state.lang)}</p>`
          : `<p class="advent-voucher__ingr">${ingr ? `<b>${t("adv_ingredients", state.lang)}</b> ${ingr}${ingrNote ? ` <i>(${ingrNote})</i>` : ""}` : t("adv_ingredients_label", state.lang)}</p>
        <p class="advent-voucher__ingr">${t("adv_ingredients_card", state.lang)}</p>`}</div>`
      : hl ? `<div class="advent-voucher__info"><p>${t("adv_info_good", state.lang)}</p>
        <p class="advent-voucher__use">${hl}</p>
        ${door.ingredients ? `<p class="advent-voucher__ingr">${t("adv_allergy_ask", state.lang)}</p>` : ""}</div>` : "";
    const waText = advFill(t("adv_book_wa_text", state.lang), door).replace("{gift}", advDoorText(door, state.lang)).replace("{code}", rec.code);
    const bookHtml = expired ? "" : `<div class="advent-voucher__book">
        ${typeof ONLINE_BOOKING_URL !== "undefined" && ONLINE_BOOKING_URL ? `<a class="btn btn--primary btn--sm" href="${esc(ONLINE_BOOKING_URL)}" target="_blank" rel="noopener noreferrer" data-action="online-book" data-online-src="advent">📅 ${t("adv_book_online", state.lang)}</a>` : ""}
        <a class="btn btn--outline btn--sm" href="https://wa.me/${BOOKING_WHATSAPP}?text=${encodeURIComponent(waText)}" target="_blank" rel="noopener noreferrer">💬 ${t("adv_book_wa", state.lang)}</a>
        <button type="button" class="btn btn--outline btn--sm" data-adv="copy">📋 ${t("adv_copy_code", state.lang)}</button>
        <p class="advent-voucher__online">${t("adv_book_online_hint", state.lang)}</p>
        ${door.itemStock != null || door.replacedFrom ? `<button type="button" class="btn btn--text btn--sm" data-adv="scanrepl">🔄 ${t("adv_repl_scan_btn", state.lang)}</button>` : ""}
      </div>`;
    const ov = document.createElement("div");
    ov.className = "stamp-overlay advent-overlay"; ov.id = "adventVoucherOverlay";
    ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true");
    ov.innerHTML = `
      <div class="stamp-overlay__panel advent-voucher">
        <button type="button" class="stamp-overlay__close" data-adv="close" aria-label="${t("stamp_close", state.lang)}">✕</button>
        <p class="advent-voucher__door">🎄 ${t("adv_door_label", state.lang).replace("{n}", day)} · ${advFmt(advDoorDate(day))}</p>
        <div class="bc-voucher${isGift ? "" : " bc-voucher--discount"}">
          <span class="bc-voucher__side bc-voucher__side--l">BEAUTY &amp; COFFEE<br>${t(isGift ? "adv_side_gift" : "adv_side_discount", state.lang)}</span>
          <span class="bc-voucher__box${door.photo ? " bc-voucher__box--photo" : ""}">${boxHtml}</span>
          <span class="bc-voucher__side bc-voucher__side--r">${t("adv_valid_until", state.lang)} ${advFmt(until)}<br>${t("adv_code_nr", state.lang)} ${rec.code}</span>
          <img class="bc-voucher__logo" src="assets/icon-192.png" alt="">
        </div>
        <p class="advent-voucher__name">${advDoorText(door, state.lang)}</p>
        ${stockNote}
        <p class="advent-voucher__dates${expired ? " is-expired" : ""}">${expired ? "⌛ " + t("adv_expired_long", state.lang).replace("{d}", advFmt(until)) : dates}</p>
        ${late}
        <p class="advent-voucher__show">${t("adv_show_hint", state.lang)}</p>
        <canvas class="advent-voucher__qr" id="adventQr" width="480" height="480"></canvas>
        <p class="advent-voucher__code">${rec.code}</p>
        ${bookHtml}
        ${infoHtml}
        <div class="advent-voucher__rules"><p>${t("adv_rules_title", state.lang)}</p>${rules}</div>
        ${advPreview ? `<p class="advent-test">🧪 ${t("adv_test_code", state.lang)}</p>` : ""}
      </div>`;
    document.body.appendChild(ov);
    ov.addEventListener("click", e => {
      const a = e.target.closest("[data-adv]");
      if (a && a.dataset.adv === "copy"){
        const done = () => showToast(t("adv_copied", state.lang));
        try { navigator.clipboard.writeText(rec.code).then(done, () => window.prompt(t("adv_copy_code", state.lang), rec.code)); }
        catch(err){ window.prompt(t("adv_copy_code", state.lang), rec.code); }
        return;
      }
      if (a && a.dataset.adv === "scanrepl"){ closeAdventVoucher(); openStampScanner(); return; }
      if (e.target === ov || (a && a.dataset.adv === "close")) closeAdventVoucher();
    });
    const ok = await loadFirstScript(["assets/lib/qr-encoder.js"], () => !!window.BCQRCode);
    if (ok) drawQrToCanvas($("#adventQr"), ADV_QR_PREFIX + rec.code);
  }
  function closeAdventVoucher(){ const ov = $("#adventVoucherOverlay"); if (ov) ov.remove(); }

  /* ---- salon: ledger of vouchers (on Sandra's phone only) ----
     codes[code] = { day, dev, type, item, at, status:"booked"|"used"|"void", appt, usedAt, voidAt } */
  function advLedger(){
    if (advPreview) return advMemLedger;
    try {
      const l = JSON.parse(localStorage.getItem(ADV_LEDGER_KEY) || "null");
      if (l && l.codes) return l;
    } catch(e){ /* ignore */ }
    return { codes:{} };
  }
  function advSaveLedger(l){
    if (advPreview) return true;
    try { localStorage.setItem(ADV_LEDGER_KEY, JSON.stringify(l)); return true; } catch(e){ return false; }
  }
  function advStatus(x){ return (x && x.status) || "used"; }          // older entries = redeemed
  function advActive(l){ return Object.values(l.codes).filter(x => advStatus(x) !== "void"); }
  function advCountFor(l, day){ return advActive(l).filter(x => Number(x.day) === Number(day)).length; }
  function advCountItem(l, itemId){ return advActive(l).filter(x => (x.item || (advDoor(x.day) || {}).itemId) === itemId).length; }
  /* ---- salon: stock of products that have a "stock" in data.js (the masks) ----
     Kept on Sandra's phone. left = stock + refilled − used by hand (e.g. in the
     promo treatments) − advent vouchers that are booked or redeemed.
     Out of stock: no refusal, but a pop-up with masks that ARE still there
     (+ a QR so the client's voucher shows the new mask), an e-mail to
     herself (mail app, and via Make if installed on this phone). */
  const STOCK_KEY = "bc_stock_v1", STOCK_HOOK_KEY = "bc_stock_hook_v1";
  const stockMem = { adj:{}, log:[], alerted:{} };
  function stockData(){
    if (advPreview) return stockMem;
    try { const x = JSON.parse(localStorage.getItem(STOCK_KEY) || "null"); if (x && x.adj) return Object.assign({ log:[], alerted:{} }, x); } catch(e){ /* ignore */ }
    return { adj:{}, log:[], alerted:{} };
  }
  function stockSave(x){ if (advPreview) return true; try { localStorage.setItem(STOCK_KEY, JSON.stringify(x)); return true; } catch(e){ return false; } }
  function stockItems(){ return typeof ADVENT === "object" && ADVENT.items ? Object.entries(ADVENT.items).filter(([, it]) => typeof it.stock === "number") : []; }
  function stockTotal(id, x){ const it = ADVENT.items[id]; const a = ((x || stockData()).adj[id]) || {}; return it.stock + (a.added || 0); }
  function stockLeft(id, l, x){
    const it = ADVENT.items && ADVENT.items[id];
    if (!it || typeof it.stock !== "number") return null;
    x = x || stockData(); l = l || advLedger();
    const a = x.adj[id] || {};
    return stockTotal(id, x) - (a.used || 0) - advCountItem(l, id);
  }
  function stockName(id){
    const it = ADVENT.items[id]; if (!it) return id;
    const n = advDoorText(it, state.lang).replace(/^(Gratis|Free)\s+/i, "").replace(/\s+offerte?s?(?=\s*\(|$)/i, "");
    return n.charAt(0).toUpperCase() + n.slice(1);
  }
  function stockAlternatives(id){
    const it = ADVENT.items[id]; if (!it) return [];
    const l = advLedger(), x = stockData(), w = (it.with || {}).nl;
    return stockItems().filter(([aid, a]) => aid !== id && a.type === it.type && !a.soldOut && (a.with || {}).nl === w && stockLeft(aid, l, x) > 0).map(([aid]) => aid);
  }
  function stockHook(){ try { const u = localStorage.getItem(STOCK_HOOK_KEY); return u && /^[a-z0-9]{20,40}$/.test(u) ? u : null; } catch(e){ return null; } }
  // e-mail via Make (only if this phone holds the webhook; nothing secret is in the code)
  function stockWebhook(id, reason, test){
    const u = stockHook(); if (!u) return false;
    const alts = stockAlternatives(id).map(a => `${stockName(a)} (${stockLeft(a)})`).join(", ") || "—";
    const it = ADVENT.items[id] || {};
    const body = new URLSearchParams({ item: it.product || stockName(id), status: test ? "TEST" : (stockLeft(id) <= 0 ? "op" : "bijna op"),
      left: String(stockLeft(id)), total: String(stockTotal(id)), reason: reason || "", alternatives: alts,
      date: new Date().toLocaleString("nl-BE") });
    try { fetch("https://hook.eu1.make.com/" + u, { method:"POST", mode:"no-cors", body }).catch(() => {}); } catch(e){ return false; }
    return true;
  }
  function stockMailto(id){
    const it = ADVENT.items[id] || {}, name = it.product || stockName(id);
    const alts = stockAlternatives(id).map(stockName).join(", ") || "een gelijkwaardig masker";
    const subj = `Voorraad: ${name} is op`;
    const body = `Hoi Sandra,\n\n${name} is op (${new Date().toLocaleDateString("nl-BE")}).\nNog in voorraad: ${alts}.\n\nTe doen: soldOut: true in data.js (of vraag het aan Claude), bijbestellen, en je klanten verwittigen.\n\n----- VOORBEELD NIEUWSBRIEF -----\nOnderwerp: Adventskalender: ${name} is de deur uit 🎄\n\nLieve klant,\n\nWat gaat het snel! Het ${name} uit onze adventskalender is helemaal op — bedankt aan iedereen die al kwam genieten.\n\nHeb jij een bon voor dit masker die je nog niet hebt ingeruild? Geen zorgen: je krijgt in het salon een gelijkwaardig masker in de plaats (${alts}). Je bon blijft gewoon geldig tot de datum die erop staat.\n\nNog geen afspraak? Boek via WhatsApp of bel +32 499 22 19 01 en vermeld je code.\n\nTot snel in het salon,\nSandra\nBeauty & Coffee — Barbarastraat 25, 2800 Mechelen`;
    return `mailto:?subject=${encodeURIComponent(subj)}&body=${encodeURIComponent(body)}`;
  }
  // after every change: warn at the last one, alert (once) when it runs out
  function stockAfterChange(id, reason){
    const left = stockLeft(id); if (left == null) return "";
    const x = stockData(), L = state.lang;
    if (left > 0){
      if (x.alerted[id]){ delete x.alerted[id]; stockSave(x); }
      return left === 1 ? `<p class="stock-warn">⚠️ ${t("stock_last_one", L).replace("{item}", esc(stockName(id)))}</p>` : "";
    }
    let sent = false;
    if (!x.alerted[id]){ x.alerted[id] = new Date().toISOString(); stockSave(x); if (!advPreview) sent = stockWebhook(id, reason); }
    return stockAlertHtml(id, sent);
  }
  function stockAlertHtml(id, sent){
    const L = state.lang, alts = stockAlternatives(id).map(a => `${esc(stockName(a))} (${stockLeft(a)})`).join(", ");
    return `<div class="stock-alert"><p>📦 <b>${t("stock_out_title", L).replace("{item}", esc(stockName(id)))}</b></p>
      <p>${alts ? t("stock_out_alts", L).replace("{alts}", alts) : t("stock_out_noalts", L)}</p>
      <p class="stock-alert__todo">${t("stock_out_todo", L)}</p>
      ${sent ? `<p class="stock-alert__sent">✉️ ${t("stock_mail_sent", L)}</p>` : ""}
      <a class="btn btn--primary btn--sm" href="${stockMailto(id)}">📧 ${t("stock_mail_btn", L)}</a></div>`;
  }
  function stockAdjust(id, delta, reason){
    const x = stockData();
    const a = x.adj[id] = x.adj[id] || { used:0, added:0 };
    if (delta < 0) a.used = (a.used || 0) + 1; else a.added = (a.added || 0) + 1;
    x.log = (x.log || []).concat([{ at:new Date().toISOString(), id, d:delta, r:reason || "" }]).slice(-60);
    stockSave(x);
    const html = stockAfterChange(id, reason);
    renderSalonStock();
    if (navigator.vibrate) navigator.vibrate(40);
    if (html) showStockPopup(html); else showToast(t("stock_saved", state.lang).replace("{item}", stockName(id)).replace("{n}", stockLeft(id)));
  }
  function showStockPopup(html){
    const old = $("#stockPopup"); if (old) old.remove();
    const ov = document.createElement("div");
    ov.className = "stamp-overlay adv-result-overlay"; ov.id = "stockPopup";
    ov.setAttribute("role", "alertdialog"); ov.setAttribute("aria-modal", "true");
    ov.innerHTML = `<div class="stamp-overlay__panel adv-result adv-result--bad">${html}
      <div class="adv-result__btns"><button type="button" class="btn btn--ghost" data-stockpop="close">${t("stamp_close", state.lang)}</button></div></div>`;
    document.body.appendChild(ov);
    ov.addEventListener("click", e => { if (e.target === ov || e.target.closest("[data-stockpop]")) ov.remove(); });
  }
  function renderSalonStock(){
    const box = $("#salonStock");
    if (!box) return;
    const L = state.lang, l = advLedger(), x = stockData();
    const rows = stockItems().map(([id]) => {
      const left = stockLeft(id, l, x), tot = stockTotal(id, x), adv = advCountItem(l, id), used = ((x.adj[id] || {}).used) || 0;
      return `<div class="salon-stock__row${left <= 0 ? " is-out" : left === 1 ? " is-low" : ""}">
          <div class="salon-stock__name"><b>${esc(stockName(id))}</b><small>${t("stock_row_detail", L).replace("{adv}", adv).replace("{used}", used).replace("{tot}", tot)}</small></div>
          <div class="salon-stock__left" aria-label="${t("stock_left_aria", L)}">${left}<small>/${tot}</small></div>
          <div class="salon-stock__btns">
            <button type="button" class="btn btn--primary btn--sm" data-salon-stock="use" data-item="${id}"${left <= 0 ? " disabled" : ""}>− ${t("stock_btn_use", L)}</button>
            <button type="button" class="btn btn--outline btn--sm" data-salon-stock="add" data-item="${id}">＋ ${t("stock_btn_add", L)}</button>
          </div></div>`;
    }).join("");
    const log = (x.log || []).slice(-8).reverse().map(e => `<li>${advFmtStamp(e.at)} · ${e.d < 0 ? "−1" : "+1"} ${esc(stockName(e.id))}</li>`).join("");
    const hook = stockHook();
    box.innerHTML = `${advPreview ? `<p class="advent-test">🧪 ${t("stock_test_note", L)}</p>` : ""}
      <p class="salon-stock__intro">${t("stock_intro", L)}</p>
      ${rows}
      ${log ? `<details class="salon-adv__stats"><summary>${t("stock_log_title", L)}</summary><ul class="salon-stock__log">${log}</ul></details>` : ""}
      <details class="salon-adv__stats"><summary>✉️ ${t("stock_hook_title", L)}</summary>
        <p class="salon-stock__intro">${hook ? t("stock_hook_on", L) : t("stock_hook_off", L)}</p>
        ${hook ? `<button type="button" class="btn btn--outline btn--sm" data-salon-stock="hooktest">${t("stock_hook_test", L)}</button>
          <button type="button" class="btn btn--text btn--sm" data-salon-stock="hookdel">${t("stock_hook_del", L)}</button>` : ""}
      </details>`;
  }
  // #voorraadalarm=<Make webhook id>: keep it on this phone only
  function installStockHook(id){
    if (!/^[a-z0-9]{20,40}$/.test(id)) return false;
    try { localStorage.setItem(STOCK_HOOK_KEY, id); return true; } catch(e){ return false; }
  }
  // replacement voucher: signed with the salon key, scanned by the client
  async function advReplCode(code, itemId){
    const c = String(code).replace(/-/g, "");
    const sig = await crypto.subtle.sign(ECDSA_SIGN, await getSalonPrivKey(), new TextEncoder().encode("BC-REPL|" + c + "|" + itemId));
    return "BCR1:" + c + "." + itemId + "." + b64u(sig);
  }
  async function advAcceptReplacement(raw){
    const L = state.lang;
    const m = String(raw || "").trim().match(/^BCR1:([AT])(\d{2})([A-HJ-NP-Z2-9]{5})([A-HJ-NP-Z2-9]{4})\.([A-Za-z0-9]{2,30})\.([A-Za-z0-9_-]{80,90})$/);
    closeStampScanner();
    if (!m){ showToast(t("stamp_invalid", L)); return; }
    const c = m[1] + m[2] + m[3] + m[4], itemId = m[5], day = Number(m[2]);
    let ok = false;
    try { ok = await crypto.subtle.verify(ECDSA_SIGN, await getSalonPubKey(), unb64u(m[6]), new TextEncoder().encode("BC-REPL|" + c + "|" + itemId)); } catch(e){ ok = false; }
    const st = advStore(), rec = st.opened[day];
    if (!ok || !ADVENT.items[itemId]){ showToast(t("stamp_invalid", L)); return; }
    if (!rec || String(rec.code).replace(/-/g, "") !== c){ showToast(t("adv_repl_not_yours", L)); return; }
    st.repl = st.repl || {}; st.repl[day] = itemId;
    if (!advPreview) saveLocalData();
    if (navigator.vibrate) navigator.vibrate(60);
    renderAdvent();
    showToast(t("adv_repl_ok", L).replace("{item}", advDoorText(ADVENT.items[itemId], L)));
  }

  function advFmtStamp(iso){
    const d = new Date(iso);
    return `${String(d.getDate()).padStart(2,"0")}/${String(d.getMonth()+1).padStart(2,"0")} ${String(d.getHours()).padStart(2,"0")}:${String(d.getMinutes()).padStart(2,"0")}`;
  }

  function renderSalonAdvent(){
    const box = $("#salonAdvent");
    if (!box || !advHasConfig()) return;
    const l = advLedger();
    const all = Object.entries(l.codes);
    const nUsed = all.filter(([, x]) => advStatus(x) === "used").length;
    const booked = all.filter(([, x]) => advStatus(x) === "booked").sort((a, b) => (a[1].appt || "") < (b[1].appt || "") ? -1 : 1);
    const rows = ADVENT.doors.map(d0 => advDoor(d0.day)).filter(Boolean).map(door => {
      const n = advCountFor(l, door.day);
      const stock = door.stock == null ? "∞" : door.stock;
      const full = door.stock != null && n >= door.stock;
      return `<tr class="${full ? "is-full" : ""}${n ? "" : " is-zero"}"><td>${door.day}</td><td>${door.type === "discount" ? "🎟️" : door.icon} ${advDoorText(door, state.lang)}${door.itemStock != null ? ` <small>(${t("stock_left_short", state.lang).replace("{n}", stockLeft(door.itemId, l))})</small>` : ""}${door.soldOut ? " — ❌" : ""}</td><td>${n} / ${stock}</td></tr>`;
    }).join("");
    const bookedHtml = booked.length ? `<div class="salon-adv__booked"><p>📅 ${t("salon_adv_booked_title", state.lang)}</p>
      ${booked.map(([code, x]) => { const door = advDoor(x.day); return `<button type="button" class="salon-adv__bk" data-salon-adv="open" data-code="${code}">
        <b>${x.appt ? advFmt(x.appt) : "?"}</b> · ${door ? advDoorText(door, state.lang) : ""} <small>${code}</small></button>`; }).join("")}</div>` : "";
    box.innerHTML = `
      ${advPreview ? `${advPreviewBar("salon")}<p class="advent-test">🧪 ${t("adv_test_salon", state.lang)}</p>` : ""}
      <button type="button" class="btn btn--primary btn--wide" data-salon-adv="scan">📷 ${t("salon_adv_scan_btn", state.lang)}</button>
      <p class="salon-adv__total">${t("salon_adv_total2", state.lang).replace("{u}", nUsed).replace("{b}", booked.length)}</p>
      ${bookedHtml}
      <details class="salon-adv__stats"><summary>${t("salon_adv_stats_title", state.lang)}</summary>
        <table><tbody>${rows}</tbody></table>
        <button type="button" class="btn btn--text" data-salon-adv="reset">${t("salon_adv_reset_btn", state.lang)}</button>
      </details>`;
  }

  // checks that do not depend on the ledger entry of this code
  function advRefuseNew(p, door, l){
    const L = state.lang, today = advTodayKey();
    if (advDoorDate(p.day) > today) return t("adv_res_future", L).replace("{n}", p.day);
    const bookBy = door.homemade ? advUseBy(p.day) : advBookBy(p.day);
    if (today > bookBy) return t(door.homemade ? "adv_res_expired" : "adv_res_late", L).replace("{d}", advFmt(bookBy));
    // out of stock / soldOut: no refusal — advHandleCode offers a replacement
    if (door.stock != null && advCountFor(l, p.day) >= door.stock) return t("adv_res_soldout", L).replace("{y}", door.stock);
    const max = door.type === "discount" ? ADVENT.maxDiscountsPerClient : door.type === "extra" ? ADVENT.maxExtrasPerClient : ADVENT.maxGiftsPerClient;
    if (max){
      const prev = advActive(l).filter(x => x.dev === p.dev && x.type === door.type).sort((a, b) => a.at < b.at ? -1 : 1);
      if (prev.length >= max){
        const last = prev[prev.length - 1];
        return t(door.type === "gift" ? "adv_res_client_gift" : "adv_res_client_discount", L).replace("{n}", last.day).replace("{d}", advFmtStamp(last.at));
      }
    }
    return null;
  }
  function advCondNote(door){
    const L = state.lang;
    if (door.shop) return advFill(t("adv_res_shop_note", L), door);
    return door.type === "gift" ? advFill(t("adv_res_gift_note", L), door)
      : advFill(t(door.type === "extra" ? "adv_res_extra_note" : "adv_res_discount_note", L), door);
  }

  async function submitAdventCode(raw, source){
    const p = await advParseCode(raw);
    if (!p){
      // not an advent code at all (e.g. a stamp QR): say so, keep scanning
      if (source === "manual" || Date.now() - stampScan.lastInvalidAt > 2500){
        stampScan.lastInvalidAt = Date.now();
        setStampStatus("adv_res_invalid", true);
      }
      return;
    }
    closeStampScanner();
    advHandleCode(p);
  }
  // v229: a typed code with look-alike mistakes (B/R, 8/B, S/5 ...): suggest the code that does pass the check
  const ADV_LOOKALIKE = { B:["8","R"], "8":["B"], R:["B"], S:["5"], "5":["S"], Z:["2"], "2":["Z"], U:["V"], V:["U"], M:["N"], N:["M","H"], H:["N"], D:["P"], P:["D"], Q:["G"], G:["Q"], E:["F"], F:["E"], K:["X"], X:["K"] };
  async function advSuggest(p){
    const m = /^([AT])(\d{2})-([A-Z2-9]{5})-([A-Z2-9]{4})$/.exec(String(p.code || "")); if (!m) return [];
    const day = Number(m[2]); if (day < 1 || day > 25) return [];
    const all = (m[3] + m[4]).split(""), found = [];
    const test = async arr => { const id = arr.slice(0, 5).join(""), c = arr.slice(5).join(""); if (await advCheck(m[1], day, id) === c) found.push(m[1] + m[2] + "-" + id + "-" + c); };
    for (let i = 0; i < 9; i++) for (const a2 of (ADV_LOOKALIKE[all[i]] || [])){
      const x = all.slice(); x[i] = a2; await test(x);
      for (let k = i + 1; k < 9; k++) for (const b2 of (ADV_LOOKALIKE[all[k]] || [])){ const y = x.slice(); y[k] = b2; await test(y); }
    }
    return Array.from(new Set(found)).slice(0, 3);
  }
  function advHandleCode(p){
    const L = state.lang;
    if (!p.valid){
      showAdventResult("bad", t("adv_res_invalid", L), p.code);
      advSuggest(p).then(list => { const ov = $("#advResultOverlay"), c = ov && ov.querySelector(".adv-result__code"); if (!c || !list.length) return;
        c.insertAdjacentHTML("afterend", `<p class="adv-result__did">${t("adv_res_didyoumean", L)} ${list.map(q => `<button type="button" class="chip chip--sm" data-advres="retry:${q}">${q}</button>`).join(" ")}</p>`); }).catch(() => {});
      return;
    }
    if (p.prefix === "T" && !advPreview) return showAdventResult("bad", t("adv_res_test", L), p.code);
    if (p.prefix === "A" && advPreview) return showAdventResult("bad", t("adv_res_real_in_test", L), p.code);
    if (!advDoor(p.day)) return showAdventResult("bad", t("adv_res_invalid", L), p.code);
    const today = advTodayKey(), useBy = advUseBy(p.day);
    const l = advLedger();
    const x = l.codes[p.code];
    const door = advDoor(p.day, p.replaceWith || (x && x.item));
    if (x && advStatus(x) === "used") return showAdventResult("bad", t("adv_res_used", L).replace("{d}", advFmtStamp(x.usedAt || x.at)), p.code, door);
    if (x && advStatus(x) === "void") return showAdventResult("bad", t("adv_res_void", L).replace("{d}", advFmtStamp(x.voidAt || x.at)), p.code, door);
    if (x && advStatus(x) === "booked"){
      const info = `<p class="adv-result__extra">📅 ${t("adv_res_booked_for", L).replace("{d}", x.appt ? advFmt(x.appt) : "?")}<br>${advCondNote(door)}</p>`;
      if (today > useBy){
        return showAdventResult("bad", t("adv_res_expired", L).replace("{d}", advFmt(useBy)), p.code, door, info, [["void", "❌ " + t("adv_btn_void", L)]], p);
      }
      return showAdventResult("info", t("adv_res_booked", L), p.code, door, info,
        [["redeem", "✅ " + t("adv_btn_redeem", L)], ["void", "❌ " + t("adv_btn_void", L)]], p);
    }
    const refuse = advRefuseNew(p, door, l);
    if (refuse) return showAdventResult("bad", refuse, p.code, door);
    if (!p.force && door.itemStock != null && (door.soldOut || stockLeft(door.itemId, l) <= 0)) return advOfferReplacement(p, door);
    const maxAppt = useBy < today ? today : useBy;
    const reserve = `<label class="adv-result__date">${t("adv_appt_date", L)}
        <input type="date" id="advApptDate" min="${today}" max="${maxAppt}"></label>`;
    const info = `<p class="adv-result__extra">${advCondNote(door)}<br>${t(door.homemade ? "adv_res_rule_homemade" : "adv_res_rule_book", L)
      .replace("{book}", advFmt(advBookBy(p.day))).replace("{until}", advFmt(useBy))}</p>${reserve}`;
    showAdventResult("ok", t("adv_res_valid_choose", L), p.code, door, info,
      [["redeem", "✅ " + t("adv_btn_redeem_now", L)], ["book", "📅 " + t("adv_btn_book", L)]], p);
  }
  // the mask behind this voucher is gone: pick one that is still in stock
  function advOfferReplacement(p, door){
    const L = state.lang, alts = stockAlternatives(door.itemId);
    const acts = alts.map(a => ["repl:" + a, `🔄 ${stockName(a)} (${t("stock_left_short", L).replace("{n}", stockLeft(a))})`]);
    if (!alts.length) acts.push(["force", t("stock_btn_force", L)]);
    const info = `<p class="adv-result__extra">${alts.length ? t("stock_res_choose", L) : t("stock_out_noalts", L)}</p>`;
    return showAdventResult("bad", t("stock_res_out", L).replace("{item}", esc(stockName(door.itemId))), p.code, door, info, acts, p);
  }
  // write to the ledger after Sandra chose an action
  function advAction(action, p){
    const L = state.lang, l = advLedger();
    const door = advDoor(p.day, p.replaceWith || (l.codes[p.code] && l.codes[p.code].item));
    // in the preview the "now" follows the simulated day
    const now = advPreview ? new Date(`${advTodayKey()}T${new Date().toTimeString().slice(0, 8)}`).toISOString() : new Date().toISOString();
    const x = l.codes[p.code];
    const fresh = !x;
    if (fresh){
      const refuse = advRefuseNew(p, door, l);            // re-check (e.g. two phones scanning at once)
      if (refuse) return showAdventResult("bad", refuse, p.code, door);
    }
    const base = x || { day:p.day, dev:p.dev, type:door.type, item:door.itemId, at:now };
    if (p.replaceWith && door.replacedFrom){ base.item = door.itemId; base.replacedFrom = door.replacedFrom; }
    if (action === "book"){
      const inp = $("#advApptDate"); const appt = inp ? inp.value : "";
      const max = advUseBy(p.day);
      if (!appt){ showToast(t("adv_appt_need", L)); if (inp) inp.focus(); return false; }
      if (appt > max){ showToast(t("adv_appt_too_late", L).replace("{d}", advFmt(max))); return false; }
      l.codes[p.code] = Object.assign(base, { status:"booked", appt });
    } else if (action === "redeem"){
      l.codes[p.code] = Object.assign(base, { status:"used", usedAt:now });
    } else if (action === "void"){
      if (!confirm(t("adv_void_confirm", L))) return false;
      l.codes[p.code] = Object.assign(base, { status:"void", voidAt:now });
    }
    if (!advSaveLedger(l)) return showAdventResult("bad", t("adv_res_storage", L), p.code, door);
    if (navigator.vibrate) navigator.vibrate(80);
    renderSalonAdvent();
    if (action === "void"){ if (door.itemStock != null) stockAfterChange(door.itemId, "void"); return showAdventResult("bad", t("adv_res_voided", L), p.code, door); }
    const stockHtml = door.itemStock != null ? stockAfterChange(door.itemId, "advent " + action + " " + p.code) : "";
    const replHtml = p.replaceWith && door.replacedFrom ? `<div class="adv-repl"><p>🔄 ${t("adv_repl_show", L)}</p><canvas id="advReplQr" class="adv-repl__qr" width="420" height="420"></canvas></div>` : "";
    if (replHtml) setTimeout(async () => { try { await loadFirstScript(["assets/lib/qr-encoder.js"], () => !!window.BCQRCode); drawQrToCanvas($("#advReplQr"), await advReplCode(p.code, door.itemId)); } catch(e){ /* no key */ } }, 50);
    if (action === "book"){
      trackEvent("advent-booked");
      return showAdventResult("ok", t("adv_res_booked_ok", L).replace("{d}", advFmt(l.codes[p.code].appt)), p.code, door,
        `<p class="adv-result__extra">${t("adv_res_booked_hint", L)}</p>${replHtml}${stockHtml}`);
    }
    trackEvent("advent-redeemed");
    const n = advCountFor(l, p.day), ni = door.itemId ? advCountItem(l, door.itemId) : 0;
    const count = door.itemStock != null ? t("stock_left_short", L).replace("{n}", stockLeft(door.itemId, l))
      : door.stock != null ? t("adv_res_count_of", L).replace("{x}", n).replace("{y}", door.stock) : t("adv_res_count", L).replace("{x}", n);
    const title = door.type === "discount" ? "adv_res_ok_discount" : door.type === "extra" ? "adv_res_ok_extra" : "adv_res_ok_gift";
    return showAdventResult("ok", t(title, L), p.code, door, `<p class="adv-result__count">${count}</p><p class="adv-result__extra">${advCondNote(door)}</p>${replHtml}${stockHtml}`);
  }

  // mood: "ok" (green), "info" (blue, a reserved voucher), "bad" (red)
  function showAdventResult(mood, message, code, door, extraHtml, actions, p){
    const old = $("#advResultOverlay"); if (old) old.remove();
    const ov = document.createElement("div");
    ov.className = "stamp-overlay adv-result-overlay"; ov.id = "advResultOverlay";
    ov.setAttribute("role", "alertdialog"); ov.setAttribute("aria-modal", "true");
    const mark = mood === "ok" ? "✅" : mood === "info" ? "📅" : "❌";
    const btns = actions && actions.length
      ? actions.map(([a, label]) => `<button type="button" class="btn ${a === "void" || a === "force" ? "btn--ghost adv-result__void" : "btn--primary"}" data-advres="${a}">${label}</button>`).join("")
        + `<button type="button" class="btn btn--ghost" data-advres="close">${t("stamp_close", state.lang)}</button>`
      : `<button type="button" class="btn btn--primary" data-advres="next">📷 ${t("adv_res_next", state.lang)}</button>
         <button type="button" class="btn btn--ghost" data-advres="close">${t("stamp_close", state.lang)}</button>`;
    ov.innerHTML = `
      <div class="stamp-overlay__panel adv-result adv-result--${mood}">
        <p class="adv-result__mark" aria-hidden="true">${mark}</p>
        <p class="adv-result__msg">${message}</p>
        ${door ? `${door.photo ? `<img class="adv-result__photo" src="${door.photo}" data-fallback="adv" data-emoji="${door.type === "discount" ? (door.value || "%") : door.icon}" alt="">` : ""}<p class="adv-result__gift">${door.photo ? "" : (door.type === "discount" ? "🎟️ " : door.icon + " ")}${advDoorText(door, state.lang)}</p>
          <p class="adv-result__door">${t("adv_door_label", state.lang).replace("{n}", door.day)} · ${advFmt(advDoorDate(door.day))}</p>` : ""}
        ${extraHtml || ""}
        <p class="adv-result__code">${code || ""}</p>
        <div class="adv-result__btns">${btns}</div>
      </div>`;
    document.body.appendChild(ov);
    ov.addEventListener("click", e => {
      const a = e.target.closest("[data-advres]");
      if (!a) return;
      const act = a.dataset.advres;
      if (act === "close"){ ov.remove(); return; }
      if (act === "next"){ ov.remove(); openStampScanner("advent"); return; }
      if (act.startsWith("retry:")){ ov.remove(); submitAdventCode(act.slice(6), "manual"); return; }
      if (p && act.startsWith("repl:")){ ov.remove(); advHandleCode(Object.assign({}, p, { replaceWith: act.slice(5) })); return; }
      if (p && act === "force"){ ov.remove(); advHandleCode(Object.assign({}, p, { force:true })); return; }
      if (p && (act === "redeem" || act === "book" || act === "void")) advAction(act, p);
    });
  }
  async function advOpenFromList(code){
    const p = await advParseCode(code);
    if (p) advHandleCode(p);
  }

  function resetAdventLedger(){
    if (!confirm(t("salon_adv_reset_confirm", state.lang))) return;
    if (advPreview) advMemLedger.codes = {};
    else { try { localStorage.removeItem(ADV_LEDGER_KEY); } catch(e){ /* ignore */ } }
    renderSalonAdvent();
    showToast(t("salon_adv_reset_done", state.lang));
  }

  /* ---------------- seasonal looks (see seasons.js) ----------------
     Picks today's holiday look (or else the season) and decorates the
     app: a welcome card with a greeting + fun fact + soap-shop link,
     little figures in the corners and a gentle falling effect. */
  const season = { theme:null, group:[], factIndex:0 };
  function seasonParam(name){ try { return new URLSearchParams(location.search).get(name); } catch(e){ return null; } }
  function seasonTodayKey(){
    const d = seasonParam("themadag");
    if (d && /^\d{4}-\d{2}-\d{2}$/.test(d)) return d;
    return advPreview && advTest ? advTest : todayKey();     // advent preview: the look follows the chosen day
  }
  function seasonDays(a, b){                       // b - a in days (keys "YYYY-MM-DD")
    const p = k => { const [y, m, d] = k.split("-").map(Number); return Date.UTC(y, m - 1, d); };
    return Math.round((p(b) - p(a)) / 86400000);
  }
  function seasonFor(key){
    if (typeof SEASON_THEMES === "undefined") return null;
    const forced = seasonParam("thema");
    if (forced){ const f = SEASON_THEMES.find(x => x.id === forced); if (f) return { theme:f, year:Number(key.slice(0, 4)) }; }
    const y = Number(key.slice(0, 4));
    let best = null;
    const cands = [];
    SEASON_THEMES.filter(x => !x.season).forEach(th => {
      [y - 1, y, y + 1].forEach(yy => {
        const md = typeof th.date === "function" ? th.date(yy) : th.date;
        if (!md) return;
        const diff = seasonDays(key, `${yy}-${md}`);                     // > 0: still to come
        if (diff > (th.from || 0) || -diff > (th.to || 0)) return;
        const score = Math.abs(diff) + (diff >= 0 ? 0 : 0.5);              // a tie goes to the upcoming one
        cands.push({ theme:th, year:yy, score });
        if (!best || score < best.score) best = { theme:th, year:yy, score };
      });
    });
    if (best){
      // themes on exactly the same day (e.g. Sinte-Mette + Singles’ Day, 11 Nov): their facts alternate (v212)
      best.group = cands.filter(c => c.score === best.score && c.year === best.year).map(c => c.theme);
      return best;
    }
    const md = key.slice(5);
    const id = md >= "12-21" || md < "03-20" ? "winter" : md < "06-21" ? "lente" : md < "09-22" ? "zomer" : "herfst";
    return { theme:SEASON_THEMES.find(x => x.id === id), year:y };
  }
  function seasonText(obj, year){
    const L = state.lang;
    let s = (obj && (obj[L] || obj.nl)) || "";
    if (s.includes("{animal}")){
      const list = CHINESE_ZODIAC[L] || CHINESE_ZODIAC.nl;
      s = s.replace(/\{animal\}/g, list[((year - 2020) % 12 + 12) % 12]);
    }
    return s;
  }
  function applySeason(){
    if (typeof SEASONS_ON === "undefined" || !SEASONS_ON) return;
    const pick = seasonFor(seasonTodayKey());
    if (!pick || !pick.theme) return;
    const changed = !season.theme || season.theme.id !== pick.theme.id;
    season.theme = pick.theme; season.year = pick.year;
    season.group = (pick.group && pick.group.length) ? pick.group : [pick.theme];
    document.body.dataset.theme = pick.theme.id;
    if (changed){ season.factIndex = Math.floor(Math.random() * Math.max(1, seasonFactItems(state.lang).length)); buildSeasonDeco(); }
    renderSeasonCard();
  }
  // fun facts of today's theme(s). When several themes share the day (Sinte-Mette + Singles’ Day on 11 Nov)
  // the facts alternate: theme A fact 1, theme B fact 1, theme A fact 2, … (v212)
  function seasonFactItems(L){
    const group = (season.group && season.group.length) ? season.group : (season.theme ? [season.theme] : []);
    const lists = group.map(th => ({ th, f:(th.facts && (th.facts[L] || th.facts.nl)) || [] }));
    const out = [], max = Math.max(0, ...lists.map(x => x.f.length));
    for (let i = 0; i < max; i++) lists.forEach(x => { if (i < x.f.length) out.push({ th:x.th, text:x.f[i] }); });
    return out;
  }
  function seasonHelloFor(th, year){      // v234: 'vandaag/het is' enkel op de dag zelf; ervoor 'binnenkort', erna 'net voorbij'
    try {
      if (!th || th.season || !th.date || (!th.soon && !th.past)) return th.hello;
      const md = typeof th.date === "function" ? th.date(year) : th.date; if (!md) return th.hello;
      const diff = seasonDays(seasonTodayKey(), `${year}-${md}`);
      if (diff > 0 && th.soon) return th.soon;
      if (diff < 0) return th.past || th.hello;
      return th.hello;
    } catch(e){ return th.hello; }
  }
  function renderSeasonCard(){
    const card = $("#seasonCard");
    if (!card || !season.theme) return;
    const L = state.lang;
    const items = seasonFactItems(L);                                   // one theme: its facts; several themes on one day: alternating
    const cur = items.length ? items[season.factIndex % items.length] : null;
    const th = cur ? cur.th : season.theme;                             // greeting + icon follow the theme of the fact shown
    const facts = items;
    const fact = cur ? seasonText({ [L]:cur.text }, season.year) : "";
    const promo = seasonText(th.promo || SEASON_DEFAULT_PROMO, season.year);
    const icons = (th.deco || []).map(d => d.e).slice(0, 1).join(" ");
    card.className = "season-card season-card--" + season.theme.id;
    card.innerHTML = `
      <p class="season-card__hello"><span aria-hidden="true">${icons}</span> ${seasonText(seasonHelloFor(th, season.year), season.year)}</p>
      ${seasonDateHtml(th, season.year)}
      ${fact ? `<p class="season-card__fact"><b>${t("season_did_you_know", L)}</b> ${fact}</p>` : ""}
      ${closedNoticeHtml()}
      <div class="season-card__btns">
        ${facts.length > 1 ? `<button type="button" class="btn btn--text btn--sm" data-action="season-fact">${t("season_next_fact", L)} ›</button>` : ""}
        <p class="season-card__shop">${promo}</p>
      </div>`;
    card.hidden = false;
  }
  // the exact date of the holiday (moves every year for e.g. Easter or Chinese New Year)
  function seasonDateHtml(th, year){
    if (!th || th.season || !th.date) return "";
    const md = typeof th.date === "function" ? th.date(year) : th.date;
    if (!md) return "";
    const L = state.lang;
    let txt = actionFmt(`${year}-${md}`, L, true);
    if (th.id === "pasen"){          // + Easter Monday
      const [m, d] = md.split("-").map(Number), mon = new Date(Date.UTC(year, m - 1, d + 1));
      txt += ` ${t("season_and", L)} ${actionFmt(`${year}-${String(mon.getUTCMonth()+1).padStart(2,"0")}-${String(mon.getUTCDate()).padStart(2,"0")}`, L, false)}`;
    }
    return `<p class="season-card__date">${txt}</p>`;
  }
  function nextSeasonFact(){ season.factIndex++; renderSeasonCard(); trackEvent("season-fact"); }
  function buildSeasonDeco(){
    let layer = $("#seasonDeco");
    if (!layer){ layer = document.createElement("div"); layer.id = "seasonDeco"; layer.className = "season-deco"; layer.setAttribute("aria-hidden", "true"); document.body.appendChild(layer); }
    let fig = $("#seasonFigures");
    if (!fig){ fig = document.createElement("div"); fig.id = "seasonFigures"; fig.className = "season-figures"; fig.setAttribute("aria-hidden", "true"); document.body.appendChild(fig); }
    const th = season.theme;
    const calm = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // falling / rising effect
    let fx = "";
    const items = th.fxItems || [];
    if (!calm && items.length && th.fx !== "flags"){
      const n = window.innerWidth < 600 ? 10 : 16;
      const dir = ["lanterns", "hearts", "waves"].includes(th.fx) ? "rise" : (th.fx === "bats" ? "flutter" : "fall");
      for (let i = 0; i < n; i++){
        const e = items[i % items.length];
        const left = Math.round(Math.random() * 96), size = 12 + Math.round(Math.random() * 12);
        const dur = 10 + Math.random() * 10, delay = -Math.random() * dur;
        fx += `<span class="season-p season-p--${dir}" style="left:${left}%;font-size:${size}px;animation-duration:${dur.toFixed(1)}s;animation-delay:${delay.toFixed(1)}s">${e}</span>`;
      }
    }
    if (th.fx === "flags") fx += `<div class="season-bunting">${"<i></i><i></i><i></i>".repeat(8)}</div>`;
    layer.innerHTML = fx;
    fig.innerHTML = (th.deco || []).map(d => d.at === "spider"
      ? `<span class="season-fig season-fig--spider"><i class="season-fig__thread"></i>${d.e}</span>`
      : `<span class="season-fig season-fig--${d.at}">${d.e}</span>`).join("");
    fig.classList.toggle("is-calm", !!calm);
  }

  function resetLocalData(){
    if (!confirm(t("reset_confirm_text", state.lang))) return;
    wipeLocalData();
    localData.savedAvoid = []; state.avoid = [];
    saveLocalData();
    renderReturningUserBlock();
    renderMatchTools();
    renderLoyaltyBlock();
    showToast(t("reset_done_toast", state.lang));
  }

  /* ---------------- calendar reminder (.ics download) ----------------
     No backend means no reliable push notifications on every device —
     a downloaded .ics file is the one reminder mechanism that genuinely
     works everywhere, because the phone's own calendar app takes over
     from there and handles the actual notification. */
  // how many weeks until a next moment, per kind of treatment (AVOID_GROUPS in data.js)
  const REMINDER_WEEKS = { feet:[4,5,6], hands:[3,4,6], face:[4,6,8], browlash:[6,7,8], massage:[2,4,6], waxing:[4,5,6], makeup:[4,8,12], workshop:[4,8,12] };
  function reminderCat(treatId){
    if (!treatId || typeof AVOID_GROUPS === "undefined") return null;
    for (const g in AVOID_GROUPS) if ((AVOID_GROUPS[g] || []).includes(treatId)) return g;
    return null;
  }
  function reminderChipsHtml(cat, title){
    const L = state.lang, weeks = REMINDER_WEEKS[cat] || [4, 6, 8];
    return `<div class="reminder-pick">
        <p class="reminder-pick__q">${t("reminder_q", L)}</p>
        <div class="reminder-pick__chips">${weeks.map(w => `<button type="button" class="chip" data-action="reminder-weeks" data-weeks="${w}" data-title="${esc(title || "")}">${t("reminder_in_weeks", L).replace("{n}", w)}</button>`).join("")}</div>
      </div>`;
  }
  // result screen: the button now opens three calm choices (no grey browser box)
  function addCalendarReminder(){
    const btn = $('[data-action="add-reminder"]');
    let box = $("#reminderPick");
    if (!box && btn){ box = document.createElement("div"); box.id = "reminderPick"; btn.insertAdjacentElement("afterend", box); }
    if (!box) return;
    if (!box.hidden && box.innerHTML){ box.hidden = true; return; }
    const m = state.match, tr = m && !m.isKid && m.treatment;
    const title = tr && tr.name ? trName(tr.name, state.lang) : "";
    box.innerHTML = reminderChipsHtml(reminderCat(tr && tr.id), title);
    box.hidden = false;
  }
  function downloadReminder(weeks, titleTxt){
    weeks = parseInt(weeks, 10);
    if (!weeks || weeks <= 0) return;
    const start = new Date();
    start.setDate(start.getDate() + weeks * 7);
    start.setHours(10, 0, 0, 0);
    const end = new Date(start.getTime() + 30 * 60 * 1000);
    const fmt = d => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
    const icsEsc = v => String(v || "").replace(/\\/g, "\\\\").replace(/[,;]/g, m => "\\" + m).replace(/\n/g, "\\n");
    const title = titleTxt ? `${t("reminder_ics_title", state.lang)} — ${titleTxt}` : t("reminder_ics_title", state.lang);
    // UID, DTSTAMP and PRODID are required by the calendar standard (RFC 5545);
    // without them some calendar apps (e.g. Outlook, older iPhones) refuse the file.
    const ics = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Beauty & Coffee//Match app//NL",
      "BEGIN:VEVENT",
      `UID:${Date.now()}-${Math.random().toString(36).slice(2)}@beauty-coffee`,
      `DTSTAMP:${fmt(new Date())}`,
      `DTSTART:${fmt(start)}`,
      `DTEND:${fmt(end)}`,
      `SUMMARY:${icsEsc(title)}`,
      `DESCRIPTION:${icsEsc(t("reminder_ics_desc", state.lang))}`,
      "BEGIN:VALARM", "ACTION:DISPLAY", `DESCRIPTION:${icsEsc(title)}`, "TRIGGER:-PT0M", "END:VALARM",
      "END:VEVENT",
      "END:VCALENDAR"
    ].join("\r\n");
    const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = "beauty-coffee-herinnering.ics";
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);   // revoking at once can break the download on some phones
    trackEvent("reminder-" + weeks + "w");
    showToast(t("reminder_saved_toast", state.lang));
    const box = $("#reminderPick"); if (box) box.hidden = true;
  }

  /* ---------------- AI assistants (WebMCP, since v93) ----------------
     Browsers with built-in AI agents (Chrome with Gemini, and others that
     support the WebMCP proposal) can call these tools instead of guessing
     where to tap. Nothing is sent by the app itself: booking messages are
     returned as links the person opens and sends. Feature-detected: on
     browsers without WebMCP nothing happens. Plain info for every
     assistant: llms.txt and ai.html (built by tools/aiinfo.js). */
  function setupAgentTools(){
    const mc = (typeof document !== "undefined" && document.modelContext) || (typeof navigator !== "undefined" && navigator.modelContext);
    if (!mc || typeof mc.registerTool !== "function") return;
    const L = () => state.lang;
    const txt = text => ({ content:[{ type:"text", text }] });
    const strip = h => String(h || "").replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
    const slots = () => BOOKING_SLOTS.map(b => b[L()] || b.nl).join(", ");
    const tools = [
      { name:"beauty_coffee_info",
        description:"Contact details, address, opening moments (weekends, by appointment only) and how to book at Beauty & Coffee, a beauty salon in Mechelen (Belgium). Booking is never automatic: Sandra confirms every appointment herself.",
        inputSchema:{ type:"object", properties:{} },
        async execute(){ return txt([
          "Beauty & Coffee · Barbarastraat 25, 2800 Mechelen, Belgium",
          "Phone / WhatsApp: +32 499 22 19 01 · Email: " + BOOKING_EMAIL,
          "By appointment only. Possible moments: " + slots() + ".",
          "To book: use the tool beauty_coffee_prepare_booking and let the person send the message. Sandra confirms personally.",
          "Full info (prices, rules): " + SITE_URL.replace(/index\.html$/, "") + "llms.txt"].join("\n")); } },
      { name:"beauty_coffee_price_list",
        description:"The full price list (treatments, duration, price in euro; final prices, VAT-exempt). Optional: a category such as facial, massage, manicure, pedicure, waxing, brows, lashes, makeup, workshops.",
        inputSchema:{ type:"object", properties:{ category:{ type:"string", description:"Optional category id or word" } } },
        async execute(args){
          const q = String(args && args.category || "").toLowerCase(), lang = L();
          const secs = PRICE_LIST.filter(sec => !q || sec.id.includes(q) || strip(sec.title[lang]).toLowerCase().includes(q) || strip(sec.title.nl).toLowerCase().includes(q));
          return txt((secs.length ? secs : PRICE_LIST).map(sec => "## " + strip(sec.title[lang]) + "\n" +
            bhItemsFor(sec).map(it => "- " + strip(it.n[lang]) + " — " + it.price + (it.time ? " — " + it.time : "") + (it.d ? " — " + strip(it.d[lang]) : "")).join("\n")).join("\n\n"));
        } },
      { name:"beauty_coffee_prepare_booking",
        description:"Prepares an appointment request for Beauty & Coffee. Returns a WhatsApp link and an email link with the message filled in. It does NOT book or send anything: show the text to the person, and only open the link after they agree. Sandra confirms the appointment herself.",
        inputSchema:{ type:"object", properties:{
          treatment:{ type:"string", description:"Treatment, e.g. 'uitgebreide pedicure' or 'Hot Stone massage'" },
          preferred_moment:{ type:"string", description:"Preferred day and part of the day, e.g. 'zaterdag voormiddag 17 oktober'" },
          name:{ type:"string", description:"Name of the client" },
          note:{ type:"string", description:"Optional extra info (allergy, first visit…)" } }, required:["treatment"] },
        async execute(a){
          a = a || {};
          const lang = L();
          const lines = {
            nl:["Hallo Sandra, ik wil graag een afspraak maken.", "Behandeling: ", "Voorkeur: ", "Naam: ", "Opmerking: "],
            en:["Hello Sandra, I would like to make an appointment.", "Treatment: ", "Preference: ", "Name: ", "Note: "],
            fr:["Bonjour Sandra, je voudrais prendre rendez-vous.", "Soin : ", "Préférence : ", "Nom : ", "Remarque : "] }[lang] || [];
          const clean = v => cleanStr(String(v || ""), 200);
          const msg = [lines[0], lines[1] + clean(a.treatment), a.preferred_moment ? lines[2] + clean(a.preferred_moment) : "", a.name ? lines[3] + clean(a.name) : "", a.note ? lines[4] + clean(a.note) : ""].filter(Boolean).join("\n");
          return txt("Message (let the person check it first):\n" + msg +
            "\n\nWhatsApp: https://wa.me/" + BOOKING_WHATSAPP + "?text=" + encodeURIComponent(msg) +
            "\nEmail: mailto:" + BOOKING_EMAIL + "?subject=" + encodeURIComponent(t("contact_mail_subject", lang)) + "&body=" + encodeURIComponent(msg) +
            "\nPhone: tel:+" + BOOKING_WHATSAPP);
        } },
      { name:"beauty_coffee_save_appointment",
        description:"After Sandra has CONFIRMED an appointment: saves it in this app under 'My appointments' on this phone and returns a Google Calendar link to add it to the person's calendar.",
        inputSchema:{ type:"object", properties:{
          date:{ type:"string", description:"Date as YYYY-MM-DD" }, time:{ type:"string", description:"Time as HH:MM (24 h)" },
          treatment:{ type:"string", description:"Treatment" } }, required:["date","time"] },
        async execute(a){
          a = a || {};
          if (!/^\d{4}-\d{2}-\d{2}$/.test(String(a.date || "")) || !/^\d{2}:\d{2}$/.test(String(a.time || ""))) return txt("Please give date as YYYY-MM-DD and time as HH:MM.");
          const appt = { date:a.date, time:a.time, tcat:null, ttext: cleanStr(String(a.treatment || ""), 120) };
          const list = apptList(); list.push(appt);
          localData.appointments = list.filter(x => { const st = apptStart(x); return st && Date.now() - st.getTime() < 30*86400000; });
          saveLocalData(); renderApptCard(); trackEvent("appointment-saved-agent");
          return txt("Saved in the app (My appointments). Add to Google Calendar: " + apptGoogleUrl(appt));
        } },
      { name:"beauty_coffee_open",
        description:"Opens a screen of the app for the person: pricelist, houserules, findme (route, parking, contact), stampcard, myappt (my appointments).",
        inputSchema:{ type:"object", properties:{ screen:{ type:"string", enum:["pricelist","houserules","findme","stampcard","myappt"] } }, required:["screen"] },
        async execute(a){
          const sc = a && a.screen;
          if (!["pricelist","houserules","findme","stampcard","myappt"].includes(sc)) return txt("Unknown screen.");
          goTo(sc); return txt("Opened: " + sc);
        } }
    ];
    tools.forEach(tool => { try { const r = mc.registerTool(tool); if (r && typeof r.catch === "function") r.catch(() => {}); } catch(e){ /* ignore */ } });
  }

  function init(){
    loadLocalData();
    importMigratedData();   // stamps etc. carried over from the old sbw888.github.io address
    applyI18n();
    renderReturningUserBlock();
    showStep("welcome");
    setupEditorDrag();
    setupCameraZoom();
    try { setupAgentTools(); } catch(e){ /* AI tools are optional */ }
    openDueToast();
    invDailyNote();
    useupToast();
    const newsletterForm = $("#newsletterForm");
    if (newsletterForm) newsletterForm.addEventListener("submit", submitNewsletter);
    setupNewsletterCard();
    setupNewsCard();
    renderReviewsCard();
    applyI18n();
    setTimeout(maybeShowInstallBanner, 2500); // give the page a moment to settle first
    renderAdventCard();
    applySeason();
    renderOnlineTake();
    // a phone left open overnight: refresh the doors when the app comes back
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState !== "visible") return;
      renderOnlineTake();
      renderAdventCard();
      applySeason();
      if ($('section.step[data-step="advent"]').classList.contains("is-active")) renderAdvent();
    });
    checkSalonHash();                                   // salon mode: open the app with #salon
    window.addEventListener("hashchange", checkSalonHash);

    $$(".lang-btn").forEach(b => b.addEventListener("click", () => setLang(b.dataset.lang)));

    document.body.addEventListener("click", e => {
      const el = e.target.closest("[data-action]");
      if (!el) return;
      const action = el.dataset.action;
      if (action === "start"){
        state.quickPhoto = false;
        if (localData.savedProfile && (localData.savedProfile === "kind" || localData.savedAgeBracket)){
          state.profile = localData.savedProfile;
          state.ageBracket = localData.savedAgeBracket;
          goTo(state.profile === "kind" ? "kidsDrink" : "sunCheck");
        } else {
          goTo("profile");
        }
      }
      if (action === "change-profile"){
        localData.savedProfile = null; localData.savedAgeBracket = null; saveLocalData();
        state.profile = null; state.ageBracket = null;
        goTo("profile");
      }
      if (action === "back") back();
      if (action === "to-mood") goTo("focus");
      if (action === "focus-next") focusNext();
      if (action === "to-context"){ state.context = "salon"; runGeneration(); }
      if (action === "open-camera") openCamera();
      if (action === "switch-camera") switchCamera();
      if (action === "cam-zoom-in") setCamZoom(cam.zoom * 1.25);
      if (action === "cam-zoom-out") setCamZoom(cam.zoom / 1.25);
      if (action === "snap-photo") snapPhoto();
      if (action === "cancel-camera") cancelCamera();
      if (action === "retake") retakePhoto();
      if (action === "edit-photo") editExistingPhoto();
      if (action === "editor-rotate") editorRotate();
      if (action === "editor-confirm") editorConfirm();
      if (action === "editor-cancel") editorCancel();
      if (action === "upload-photo") $("#fileInput").click();
      if (action === "finish-photo") finishPhotoShare();
      if (action === "open-photo-share") goTo("photo");
      if (action === "share") shareImage();
      if (action === "download") downloadImage();
      if (action === "restart") resetApp();
      if (action === "edit-answers") editAnswers();
      if (action === "reload-app") window.location.reload();
      if (action === "open-pricelist") goTo("pricelist");
      if (action === "open-houserules") goTo("houserules");
      if (action === "open-ingredients") ingrOpen();
      if (action === "ingr-tab"){ ingr.tab = el.dataset.tab; renderIngredients(); }
      if (action === "useup-done"){ const d = useupGet(USEUP_DONE_KEY); d[el.dataset.id] = todayKey(); useupSet(USEUP_DONE_KEY, d); renderIngredients(); }
      if (action === "useup-reset"){ useupSet(USEUP_DONE_KEY, {}); renderIngredients(); }
      if (action === "ingr-op") ingrToggleOp(el.dataset.id);
      if (action === "open-clear"){ openSave(el.dataset.id, null); renderIngredients(); }
      if (action === "ingr-op-copy"){ const c = el.dataset.code; try { navigator.clipboard.writeText(c).then(() => showToast(t("ingr_op_copied", state.lang)), () => showToast(c)); } catch(e){ showToast(c); } }
      if (action === "ingr-chip"){ const g = ALLERGEN_GROUPS.find(x => x.id === el.dataset.group); ingr.q = g ? (g.label[state.lang] || g.label.nl) : ""; const inp = $("#ingrSearch"); if (inp) inp.value = ingr.q; renderIngrResults(); }
      if (action === "open-stampcard") goTo("stampcard");
      if (action === "open-giftcard") goTo("giftcard");
      if (action === "open-shop") goTo("shop");
      if (action === "open-search") gsStart();
      if (action === "open-salon") openSalonMode();
      if (action === "open-acc"){ BH.view = "acc"; BH.edit = false; goTo("pricelist"); }
      if (action === "resume-draft") accResume(el.dataset.key);
      if (action === "open-acc-dates"){ BH.view = "acc"; BH.edit = false; ACC.tab = "dates"; goTo("pricelist"); }
      if (action === "open-inv"){ ingrOpen(); ingr.tab = "stock"; renderIngredients(); }
      if (action === "open-advent") goTo("advent");
      if (action === "season-fact") nextSeasonFact();
      if (action === "season-shop") trackEvent("season-shop");
      if (action === "advent-door") adventDoorClick(Number(el.dataset.day), el);
      if (action === "open-findme") goTo("findme");
      if (action === "open-myappt" || action === "new-appt") openMyAppt(null);
      if (action === "edit-appt") openMyAppt(Number(el.dataset.apptIndex));
      if (action === "save-appt") saveAppt();
      if (action === "delete-appt") deleteAppt();
      if (action === "appt-ics") apptToCalendar(Number(el.dataset.apptIndex));
      if (action === "repeat-last") repeatLastMoment();
      if (action === "open-photomoment"){
        const a = apptList().filter(x => { const st = apptStart(x); return st && st.getTime() < Date.now() + 86400000; })
          .sort((x, y) => apptStart(y) - apptStart(x))[0];
        if (a && (a.tcat || a.ttext)){ state.pm = state.pm || { dcat:"none" }; state.pm.tcat = a.tcat || state.pm.tcat; const tt = $("#pmTreatText"); if (tt && !tt.value) tt.value = a.ttext || ""; }
        renderPhotoPick(); goTo("photopick");
      }
      if (action === "to-photo-quick") startQuickPhoto();
      if (action === "another-fact") anotherFact();
      if (action === "install-app") installApp();
      if (action === "dismiss-install") dismissInstallBanner();
      if (action === "dismiss-install-ios") dismissInstallBannerIOS();
      if (action === "toggle-slot") toggleSlot(el.dataset.slot);
      if (action === "another-match") rerollMatch();
      if (action === "toggle-fav") toggleFavorite();
      if (action === "remove-fav") removeFavorite(Number(el.dataset.favIndex));
      if (action === "add-stamp") addStamp();
      if (action === "replay-drink-pop") replayDrinkPop(el);
      if (action === "reset-local-data") resetLocalData();
      if (action === "add-reminder") addCalendarReminder();
      if (action === "reminder-weeks") downloadReminder(el.dataset.weeks, el.dataset.title);
      if (action === "dismiss-review") dismissReviewPrompt();
      if (action === "appt-review-done") apptReviewDone(el.getAttribute("data-appt-key"));
      if (action === "online-book") onlineBookClicked(el.getAttribute("data-online-src"));
      if (action === "online-take") onlineTake();
      if (action === "copy-name") copyName(el);
      if (action === "pick-scent") pickScent(el.dataset.scent);
      if (action === "pick-scent-need") pickScentNeed(el.dataset.need);
      if (action === "open-proto"){ ingr.unlocked = true; ingr.tab = "protocol"; ingr.proto = el.dataset.proto; goTo("ingredients"); }
      if (action === "online-dismiss") onlineDismiss();
    });

    $("#fileInput").addEventListener("change", e => handleFileUpload(e.target.files[0]));

    const priceSearch = $("#priceSearch");
    if (priceSearch) priceSearch.addEventListener("input", renderPriceList);

    const complaintEl = $("#complaintInput");
    if (complaintEl){
      complaintEl.addEventListener("input", () => { state.complaintText = complaintEl.value; });
    }
  }

  async function runGeneration(){
    goTo("loading");
    generateMatch();
    state.skinFact = chooseSkinFact();
    await new Promise(r => setTimeout(r, 1600));
    await drawResultCanvas();
    renderResultDetails();
    renderResultBlocks();
    renderMatchTools();
    renderSlotPicker();
    const isNewDiscovery = recordDiscovery();
    renderLoyaltyBlock();
    goTo("result");
    trackEvent("match-generated");
    try { const mt = state.match && state.match.treatment; if (mt && mt.id) trackEvent("match-" + String(mt.id).replace(/[^a-z0-9-]/gi, "-").slice(0, 60)); } catch(e){ /* analytics only */ }
    if (isNewDiscovery) trackEvent("new-discovery");
    if (state.context === "thuis") showToast(t("toast_saved_home", state.lang));
  }

  async function finishPhotoShare(){
    if (state.cameraStream) stopCamera();
    await drawResultCanvas(); // re-bakes the share card with state.photoDataUrl if one was added
    goTo(state.quickPhoto ? "photoshare" : "result");
  }

  /* ---------------- "Fotomoment" without the questionnaire ----------------
     Most clients come for a booked treatment and never make a match. They
     pick their treatment (and optionally their drink), take a photo, and
     get the same branded 9:16 story card to share. */
  // Short choices instead of long dropdowns: a main category as a chip,
  // plus an optional free text ("Welke precies?").
  const PM_DRINK_CATS = { coffee:"☕", milkcoffee:"🥛", tea:"🍵", matcha:"🍵", choco:"🍫", iced:"🧊", none:"🚫" };
  function renderPhotoPick(){
    const L = state.lang;
    state.pm = state.pm || { tcat:null, dcat:"none" };
    const tw = $("#pmTreatCats"), dw = $("#pmDrinkCats");
    if (!tw || !dw) return;
    tw.innerHTML = Object.keys(AVOID_GROUPS).map(g =>
      `<button type="button" class="chip${state.pm.tcat === g ? " is-selected" : ""}" data-pm-t="${g}">${AVOID_ICONS[g]} ${t("avoid." + g, L)}</button>`).join("");
    dw.innerHTML = Object.keys(PM_DRINK_CATS).map(k =>
      `<button type="button" class="chip${state.pm.dcat === k ? " is-selected" : ""}" data-pm-d="${k}">${PM_DRINK_CATS[k]} ${t("pm_drink." + k, L)}</button>`).join("");
    tw.querySelectorAll("[data-pm-t]").forEach(c => c.addEventListener("click", () => { state.pm.tcat = c.dataset.pmT; renderPhotoPick(); }));
    dw.querySelectorAll("[data-pm-d]").forEach(c => c.addEventListener("click", () => { state.pm.dcat = c.dataset.pmD; renderPhotoPick(); }));
    const tt = $("#pmTreatText"), dt = $("#pmDrinkText");
    if (tt) tt.placeholder = t("pm_text_placeholder_t", L);
    if (dt){ dt.placeholder = t("pm_text_placeholder_d", L); dt.hidden = state.pm.dcat === "none"; }
  }
  // labels for the share card, always in the current language
  function quickLabels(m){
    const L = state.lang, q = m.quickPick || {};
    const tcat = q.tcat ? t("avoid." + q.tcat, L) : "";
    const treat = q.ttext ? (tcat ? `${tcat} – ${q.ttext}` : q.ttext) : tcat;
    const drink = q.dcat === "none" ? "" : (q.dtext || t("pm_drink." + q.dcat, L));
    return { treat, drink };
  }
  function quickDrinkPhoto(q){
    const typed = (q.dtext || "").trim().toLowerCase();
    const key = Object.keys(DRINK_PHOTOS).find(k => k.toLowerCase() === typed || trName(k, state.lang).toLowerCase() === typed);
    if (key) return pickRandom(DRINK_PHOTOS[key]);
    if (q.dcat === "milkcoffee") return pickRandom(DRINK_PHOTOS["Latte"].concat(DRINK_PHOTOS["Cappuccino"], DRINK_PHOTOS["Latte Macchiato"]));
    if (q.dcat === "coffee") return pickRandom(DRINK_PHOTOS["Long Black"].concat(DRINK_PHOTOS["Moka Pot"], DRINK_PHOTOS["Vietnamese Phin Coffee"]));
    if (q.dcat === "matcha") return pickRandom(DRINK_PHOTOS["Matcha Latte"]);
    if (q.dcat === "tea") return "assets/drinks/thee.jpg";
    if (q.dcat === "choco") return "assets/drinks/chocomelk.jpg";
    return null;
  }
  function startQuickPhoto(){
    const pm = state.pm || {};
    const ttext = (($("#pmTreatText") || {}).value || "").trim(), dtext = (($("#pmDrinkText") || {}).value || "").trim();
    if (!pm.tcat && !ttext){ showToast(t("pm_pick_first", state.lang)); return; }
    state.quickPhoto = true;
    const quickPick = { tcat: pm.tcat, ttext, dcat: pm.dcat || "none", dtext: pm.dcat === "none" ? "" : dtext };
    state.match = { isKid:false, quick:true, quickPick, treatment:{ name:"" }, drink: quickPick.dcat === "none" ? null : { name:"", origin:null, notes:null } };
    state.match.drinkPhoto = quickDrinkPhoto(quickPick);
    trackEvent("photo-moment");
    goTo("photo");
  }


  document.addEventListener("DOMContentLoaded", init);

  /* ---------------- PWA service worker ---------------- */
  /* Updates without clearing the cache (feedback: people kept seeing old
     prices and did not know how to clear their cache). The browser checks
     for a new sw.js on every start and whenever the app comes back to the
     foreground. When a new version takes over: on the welcome screen the
     page simply reloads; in the middle of a match a small banner offers
     "Vernieuwen", so nobody loses their answers. */
  if ("serviceWorker" in navigator){
    window.addEventListener("load", () => {
      let hadController = !!navigator.serviceWorker.controller;
      let touched = false;   // v263: heeft de klant al gescrold of getikt?
      ["touchstart", "pointerdown", "wheel", "keydown", "scroll"].forEach(ev => window.addEventListener(ev, () => { touched = true; }, { passive:true, once:true }));
      navigator.serviceWorker.register("sw.js", { updateViaCache:"none" }).then(reg => {
        reg.update().catch(()=>{});
        document.addEventListener("visibilitychange", () => {
          if (document.visibilityState === "visible") reg.update().catch(()=>{});
        });
      }).catch(()=>{});
      navigator.serviceWorker.addEventListener("controllerchange", () => {
        if (!hadController){ hadController = true; return; }   // very first install: nothing old to replace
        const current = history[history.length - 1];
        const stable = (typeof UX_STABLE_LIVE !== "undefined" && UX_STABLE_LIVE === true) || accPrevOk();
        const busy = stable && (touched || (window.scrollY || 0) > 5);   // v263: nooit midden in het scrollen of tikken herladen
        if (current === "welcome" && !busy) window.location.reload();
        else { const b = $("#updateBanner"); if (b) b.hidden = false; }
      });
    });
  }
})();
