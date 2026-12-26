/*
 * Logika kuesioner: navigasi bagian, progress, validasi, pengiriman ke Apps Script.
 * Jawaban hanya disimpan di memori halaman sampai tombol Kirim ditekan.
 * Tidak ada data yang disimpan di localStorage/sessionStorage.
 */
(function () {
  'use strict';

  var CFG = window.APP_CONFIG || {};
  var TX = window.TEXTS;
  var INS = window.INSTRUMENT;
  var ART = window.ART || {};

  // Peta langkah: 0 persetujuan, 1 demografi, 2–6 lima konstruk, 7 tinjau & kirim, 8 selesai
  var SECTIONS = INS.sections;
  var DEMO = INS.demographics.map(function (d) {
    if (d.key === 'province') {
      d.options = INS.provinces.map(function (p, i) { return { code: i + 1, id: p, en: p }; });
    }
    return d;
  });
  var ITEM_COUNT = SECTIONS.reduce(function (n, s) { return n + s.items.length; }, 0);
  var REVIEW_STEP = 7;
  var DONE_STEP = 8;
  var RING_LEN = 2 * Math.PI * 26;

  var state = {
    lang: 'id',
    step: 0,
    maxStep: 0,
    consent: false,
    screening: '',
    demo: {},
    answers: {},
    invalid: {},
    responseId: newId(),
    startedAt: Date.now(),
    submitting: false,
    done: false
  };

  /* ---------- Utilitas ---------- */
  function newId() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    var b = new Uint8Array(16);
    crypto.getRandomValues(b);
    b[6] = (b[6] & 0x0f) | 0x40;
    b[8] = (b[8] & 0x3f) | 0x80;
    var h = Array.prototype.map.call(b, function (x) { return ('0' + x.toString(16)).slice(-2); }).join('');
    return h.slice(0, 8) + '-' + h.slice(8, 12) + '-' + h.slice(12, 16) + '-' + h.slice(16, 20) + '-' + h.slice(20);
  }
  function t(key) { var d = TX[state.lang]; return d[key] !== undefined ? d[key] : TX.id[key]; }
  function L(obj) { return obj[state.lang] || obj.id; }
  function $(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function fill(str, vars) {
    return Object.keys(vars).reduce(function (s, k) { return s.replace('{' + k + '}', vars[k]); }, str);
  }
  function answeredCount() {
    return Object.keys(state.answers).filter(function (k) { return state.answers[k] !== undefined && state.answers[k] !== null; }).length;
  }
  function demoFilledCount() {
    return DEMO.filter(function (d) { var v = state.demo[d.key]; return v !== undefined && v !== ''; }).length;
  }
  function sectionAnswered(s) { return s.items.every(function (it) { return !!state.answers[it.code]; }); }
  function sectionCount(s) { return s.items.filter(function (it) { return !!state.answers[it.code]; }).length; }
  function plainTitle(s) { return L(s.title).replace(/^(Bagian|Part) \d+\.\s*/, ''); }
  function partOf(n) { return fill(t('partOf'), { n: n, total: SECTIONS.length }); }
  function isAgeValid(a) {
    var n = Number(a);
    return a !== '' && a !== undefined && a !== null && Number.isInteger(n) && n >= 18 && n <= 100;
  }
  function isConfigured() {
    return /^https:\/\/script\.google\.com\/macros\/s\/.+\/exec$/.test(CFG.APPS_SCRIPT_URL || '');
  }

  /* ---------- Render ---------- */
  function renderHeader() {
    document.documentElement.lang = state.lang;
    document.title = t('siteTitle');
    $('uni').textContent = CFG.UNIVERSITY_ID || '';
    $('site-title').textContent = t('siteTitle');
    $('hero-sub').textContent = t('heroSub');
    $('hero-art').innerHTML = ART.hero || '';
    $('lang-switch').hidden = !CFG.ENGLISH_ENABLED;
    document.querySelectorAll('#lang-switch button').forEach(function (b) {
      var on = b.getAttribute('data-lang') === state.lang;
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', String(on));
    });
    var contact = CFG.CONTACT_EMAIL
      ? '<p>' + esc(t('contact')) + ': <a href="mailto:' + esc(CFG.CONTACT_EMAIL) + '">' + esc(CFG.CONTACT_EMAIL) + '</a></p>'
      : '';
    $('footer').innerHTML =
      '<p><strong>' + esc(CFG.RESEARCHER_NAME || '') + '</strong></p>' +
      '<p>' + esc(CFG.UNIVERSITY_ID || '') + '</p>' +
      contact +
      (CFG.ETHICS_APPROVAL ? '<p>' + esc(CFG.ETHICS_APPROVAL) + '</p>' : '') +
      '<p>' + esc(t('footerNote')) + '</p>';
  }

  function stepLabel(i) {
    if (i === 0) return t('stepConsent');
    if (i === 1) return t('stepDemo');
    if (i >= 2 && i <= 6) return L(SECTIONS[i - 2].short);
    if (i === REVIEW_STEP) return t('stepReview');
    return t('stepDone');
  }

  function renderStepper() {
    var ol = $('stepper');
    ol.hidden = state.step >= DONE_STEP;
    var html = '';
    for (var i = 0; i <= REVIEW_STEP; i++) {
      var cls = i === state.step ? 'current' : (i < state.step ? 'done' : '');
      var dis = (i > state.maxStep || state.done) ? ' disabled' : '';
      html += '<li class="' + cls + '"><button type="button" data-goto="' + i + '"' + dis + '>' +
              '<span class="n">' + (i + 1) + '</span><span class="lbl">' + esc(stepLabel(i)) + '</span></button></li>';
    }
    ol.innerHTML = html;
  }

  function benefitsHtml() {
    var items = [
      ['heart', 'benefitVoluntary'],
      ['eye', 'benefitAnon'],
      ['lock', 'benefitAccess'],
      ['exit', 'benefitStop']
    ];
    return '<div class="benefits">' + items.map(function (b) {
      return '<div class="benefit"><span class="b-icon b-' + items.indexOf(b) + '">' + (ART.icons ? ART.icons[b[0]] : '') + '</span>' +
             '<div><strong>' + esc(t(b[1] + 'T')) + '</strong><span>' + esc(t(b[1] + 'D')) + '</span></div></div>';
    }).join('') + '</div>';
  }

  function stepConsent() {
    var paras = TX[state.lang].consentParas.map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('');
    var screenOpts = [{ v: 'yes', l: t('yes') }, { v: 'no', l: t('no') }].map(function (o) {
      return '<label class="opt"><input type="radio" name="screening" data-kind="screen" value="' + o.v + '"' +
             (state.screening === o.v ? ' checked' : '') + '><span class="lbl">' + esc(o.l) + '</span></label>';
    }).join('');
    var screenInvalid = state.invalid.screening ? ' invalid' : '';
    return '<div class="step-art">' + (ART.consent || '') + '</div>' +
      '<h2 id="h0">' + esc(t('consentTitle')) + '</h2>' +
      '<p class="lead">' + esc(t('studyTitle')) + '</p>' + paras +
      benefitsHtml() +
      '<div class="consent-box' + (state.invalid.consent ? ' invalid' : '') + '">' +
        '<label class="check"><input type="checkbox" data-kind="consent"' + (state.consent ? ' checked' : '') + '>' +
        '<span>' + esc(t('consentCheck')) + ' <span class="req">*</span></span></label>' +
        (state.invalid.consent ? '<p class="err">' + esc(t('consentRequired')) + '</p>' : '') +
      '</div>' +
      '<fieldset class="item' + screenInvalid + '">' +
        '<legend>' + esc(t('screenLabel')) + ' <span class="req">*</span></legend>' +
        '<div class="scale two">' + screenOpts + '</div>' +
        (state.invalid.screening ? '<p class="err">' + esc(t('screeningRequired')) + '</p>' : '') +
      '</fieldset>' +
      (state.screening === 'no' ? '<div class="ended" role="status">' + esc(t('underAge')) + '</div>' : '') +
      '<p class="req-note">' + esc(t('requiredNote')) + '</p>';
  }

  function stepDemo() {
    var html = '<h2 id="h1">' + esc(t('demoTitle')) + '</h2><p class="hint">' + esc(t('demoHint')) + '</p>';
    DEMO.forEach(function (d) {
      var inv = state.invalid['demo_' + d.key] ? ' invalid' : '';
      var legend = '<legend>' + esc(L(d.label)) + ' <span class="opt-tag">' + esc(t('optional')) + '</span></legend>';
      var err = state.invalid['demo_' + d.key] ? '<p class="err">' + esc(t('ageInvalid')) + '</p>' : '';
      var cur = state.demo[d.key];
      if (d.type === 'number') {
        html += '<fieldset class="item' + inv + '">' + legend +
          '<input class="num-input" type="number" inputmode="numeric" min="18" max="100" step="1" ' +
          'data-kind="age" aria-describedby="help-age" value="' + esc(cur === undefined ? '' : cur) + '">' +
          '<p class="help" id="help-age">' + esc(t('ageHelp')) + '</p>' + err + '</fieldset>';
      } else if (d.type === 'select') {
        var opts = '<option value="">' + esc(t('chooseOne')) + '</option>' + d.options.map(function (o) {
          return '<option value="' + o.code + '"' + (String(cur) === String(o.code) ? ' selected' : '') + '>' + esc(L(o)) + '</option>';
        }).join('');
        html += '<fieldset class="item' + inv + '">' + legend +
          '<select class="sel" data-kind="demo" data-key="' + d.key + '" aria-label="' + esc(L(d.label)) + '">' + opts + '</select>' + err + '</fieldset>';
      } else {
        var radios = d.options.map(function (o) {
          return '<label class="opt"><input type="radio" name="demo_' + d.key + '" data-kind="demo" data-key="' + d.key +
                 '" value="' + o.code + '"' + (String(cur) === String(o.code) ? ' checked' : '') + '>' +
                 '<span class="lbl">' + esc(L(o)) + '</span></label>';
        }).join('');
        html += '<fieldset class="item' + inv + '">' + legend + '<div class="scale">' + radios + '</div>' + err + '</fieldset>';
      }
    });
    return html;
  }

  function sectionDots(activeIdx) {
    return '<ol class="dots" aria-hidden="true">' + SECTIONS.map(function (s, i) {
      var cls = (i === activeIdx ? 'cur' : '') + (sectionAnswered(s) ? ' ok' : '');
      return '<li class="' + cls.trim() + '" title="' + esc(plainTitle(s)) + '"></li>';
    }).join('') + '</ol>';
  }

  function stepSection(s, idx) {
    var n = idx - 1; // 1..5
    var labels = s.scale === 'freq' ? TX[state.lang].freqLabels : TX[state.lang].agreeLabels;
    var h = '<div class="section-head">' +
              '<div class="section-art" data-sec="' + s.key + '">' + ((ART.sections && ART.sections[s.key]) || '') + '</div>' +
              '<div><p class="kicker">' + esc(partOf(n)) + '</p><h2 id="h' + idx + '">' + esc(plainTitle(s)) + '</h2></div>' +
            '</div>';
    h += sectionDots(n - 1);
    if (s.intro) h += '<p class="hint">' + esc(L(s.intro)) + '</p>';
    h += '<p class="hint">' + esc(t(s.scale === 'freq' ? 'freqNote' : 'agreeNote')) + '</p>';
    if (sectionAnswered(s)) h += doneBannerHtml();
    s.items.forEach(function (it) {
      var bad = !!state.invalid[it.code];
      var opts = labels.map(function (lbl, k) {
        var v = k + 1;
        var bars = [1, 2, 3, 4, 5].map(function (b) {
          return '<i class="' + (b <= v ? 'on' : '') + '" style="height:' + (6 + b * 3) + 'px"></i>';
        }).join('');
        return '<label class="opt"><input type="radio" name="' + it.code + '" data-kind="likert" data-code="' + it.code +
               '" value="' + v + '"' + (state.answers[it.code] === v ? ' checked' : '') + '>' +
               '<span class="bars" aria-hidden="true">' + bars + '</span>' +
               '<span class="num">' + v + '</span><span class="lbl">' + esc(lbl) + '</span></label>';
      }).join('');
      h += '<fieldset class="item' + (bad ? ' invalid' : '') + '" data-code="' + it.code + '">' +
             '<legend>' + esc(L(it)) + '</legend>' +
             '<div class="scale likert">' + opts + '</div>' +
             '<p class="err">' + (bad ? esc(t('answerThis')) : '') + '</p></fieldset>';
    });
    return h;
  }

  function doneBannerHtml() {
    return '<div class="done-banner" role="status">✓ ' + esc(t('sectionDone')) + '</div>';
  }

  function stepReview() {
    var rows = SECTIONS.map(function (s) {
      var c = sectionCount(s);
      return '<li class="' + (c === s.items.length ? 'ok' : '') + '"><span>' + esc(plainTitle(s)) + '</span>' +
             '<b>' + c + ' / ' + s.items.length + '</b></li>';
    }).join('');
    return '<h2 id="h7">' + esc(t('reviewTitle')) + '</h2>' +
      '<p class="hint">' + esc(t('reviewHint')) + '</p>' +
      '<div class="summary">' +
        '<div><strong>' + answeredCount() + ' / ' + ITEM_COUNT + '</strong><span>' + esc(t('answeredLabel')) + '</span></div>' +
        '<div><strong>' + demoFilledCount() + ' / ' + DEMO.length + '</strong><span>' + esc(t('demoFilledLabel')) + '</span></div>' +
      '</div>' +
      '<p class="kicker">' + esc(t('summarySection')) + '</p>' +
      '<ul class="sec-sum">' + rows + '</ul>' +
      '<p class="ack">' + esc(t('submitNote')) + '</p>';
  }

  function stepDone() {
    return '<div class="thanks">' + (ART.done || '') +
      '<h2 id="h8">' + esc(t('thanksTitle')) + '</h2>' +
      '<p>' + esc(t('thanksText')) + '</p></div>';
  }

  function renderSteps() {
    var parts = [stepConsent(), stepDemo()];
    SECTIONS.forEach(function (s, i) { parts.push(stepSection(s, i + 2)); });
    parts.push(stepReview());
    parts.push(stepDone());
    $('steps').innerHTML = parts.map(function (html, i) {
      return '<section class="step" data-step="' + i + '"' + (i === state.step ? '' : ' hidden') + '>' + html + '</section>';
    }).join('');
  }

  function renderProgress() {
    var n = answeredCount();
    var pct = Math.round((n / ITEM_COUNT) * 100);
    $('progress-wrap').hidden = state.step >= DONE_STEP;
    $('bar').style.width = pct + '%';
    $('progress-text').textContent = fill(t('progressText'), { n: n, total: ITEM_COUNT });
    $('progress-track').setAttribute('aria-valuenow', String(pct));
    var ring = $('ring');
    ring.style.strokeDasharray = String(RING_LEN);
    ring.style.strokeDashoffset = String(RING_LEN * (1 - pct / 100));
    $('ring-pct').textContent = pct + '%';
  }

  function renderNav() {
    var s = state.step;
    var back = $('btn-back'), next = $('btn-next'), sub = $('btn-submit');
    $('nav').hidden = s >= DONE_STEP;
    back.hidden = s === 0;
    back.textContent = t('back');
    next.hidden = s >= REVIEW_STEP;
    next.textContent = s === 0 ? t('start') : t('next');
    next.disabled = (s === 0 && state.screening === 'no') || state.submitting;
    sub.hidden = s !== REVIEW_STEP;
    sub.textContent = state.submitting ? t('submitting') : t('submit');
    sub.disabled = state.submitting;
  }

  function showNotice(type, text) {
    var n = $('notice');
    if (!text) { n.hidden = true; n.textContent = ''; return; }
    n.className = 'notice ' + type;
    n.textContent = text;
    n.hidden = false;
  }

  function renderAll() {
    renderHeader();
    renderSteps();
    renderStepper();
    renderProgress();
    renderNav();
  }

  // Perbarui tanda bagian selesai tanpa merender ulang (agar fokus keyboard tidak hilang).
  function refreshSectionUI(code) {
    SECTIONS.forEach(function (s, i) {
      if (!s.items.some(function (it) { return it.code === code; })) return;
      var step = document.querySelector('.step[data-step="' + (i + 2) + '"]');
      if (!step) return;
      var existing = step.querySelector('.done-banner');
      if (sectionAnswered(s) && !existing) {
        var first = step.querySelector('fieldset');
        if (first) first.insertAdjacentHTML('beforebegin', doneBannerHtml());
      } else if (!sectionAnswered(s) && existing) {
        existing.remove();
      }
    });
    document.querySelectorAll('.dots').forEach(function (ol) {
      var lis = ol.querySelectorAll('li');
      SECTIONS.forEach(function (s, i) {
        if (lis[i]) lis[i].classList.toggle('ok', sectionAnswered(s));
      });
    });
  }

  function focusFirstInvalid() {
    var el = document.querySelector('.step:not([hidden]) .invalid');
    if (!el) return;
    el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    var inp = el.querySelector('input, select');
    if (inp) setTimeout(function () { inp.focus(); }, 250);
  }

  /* ---------- Validasi ---------- */
  function collectMissing(step) {
    var miss = {};
    if (step === 0) {
      if (!state.consent) miss.consent = true;
      if (state.screening !== 'yes') miss.screening = true;
    } else if (step === 1) {
      var a = state.demo.age;
      if (a !== undefined && a !== '' && !isAgeValid(a)) miss.demo_age = true;
    } else if (step >= 2 && step <= 6) {
      SECTIONS[step - 2].items.forEach(function (it) {
        if (!state.answers[it.code]) miss[it.code] = true;
      });
    }
    return miss;
  }

  function messageFor(step, miss) {
    if (step === 0) {
      var parts = [];
      if (miss.consent) parts.push(t('consentRequired'));
      if (miss.screening) parts.push(t('screeningRequired'));
      return parts.join(' ');
    }
    if (step === 1) return t('ageInvalid');
    return fill(t('missingItems'), { n: Object.keys(miss).length });
  }

  function clearInvalid(key, el) {
    if (!state.invalid[key]) return;
    delete state.invalid[key];
    var box = el && el.closest('.item, .consent-box');
    if (box) {
      box.classList.remove('invalid');
      var p = box.querySelector('.err');
      if (p) p.textContent = '';
    }
  }

  /* ---------- Navigasi ---------- */
  function goNext() {
    if (state.step === 0 && state.screening === 'no') return;
    var miss = collectMissing(state.step);
    state.invalid = miss;
    if (Object.keys(miss).length) {
      showNotice('error', messageFor(state.step, miss));
      renderAll();
      focusFirstInvalid();
      return;
    }
    state.invalid = {};
    showNotice('', '');
    state.step = Math.min(state.step + 1, REVIEW_STEP);
    state.maxStep = Math.max(state.maxStep, state.step);
    renderAll();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function goBack() {
    state.invalid = {};
    showNotice('', '');
    state.step = Math.max(0, state.step - 1);
    renderAll();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function goTo(step) {
    if (step > state.maxStep || state.done) return;
    state.invalid = {};
    showNotice('', '');
    state.step = step;
    renderAll();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  /* ---------- Pengiriman ---------- */
  function buildPayload() {
    var answers = {};
    SECTIONS.forEach(function (s) {
      s.items.forEach(function (it) { answers[it.code] = state.answers[it.code]; });
    });
    var demographics = {};
    DEMO.forEach(function (d) {
      var v = state.demo[d.key];
      demographics[d.key] = (v === undefined || v === '') ? '' : Number(v);
    });
    return {
      action: 'submit',
      response_id: state.responseId,
      language: state.lang,
      instrument_version: INS.version,
      consent_agreed: true,
      screening_18plus: true,
      elapsed_ms: Date.now() - state.startedAt,
      honeypot: ($('hp') || {}).value || '',
      demographics: demographics,
      answers: answers
    };
  }

  function submitForm() {
    if (state.submitting || state.done) return;

    // Validasi seluruh langkah sebelum mengirim; arahkan ke langkah pertama yang belum lengkap.
    var problem = null;
    [0, 1, 2, 3, 4, 5, 6].some(function (s) {
      var m = collectMissing(s);
      if (Object.keys(m).length) { problem = { step: s, miss: m }; return true; }
      return false;
    });
    if (problem) {
      state.step = problem.step;
      state.maxStep = Math.max(state.maxStep, problem.step);
      state.invalid = problem.miss;
      showNotice('error', messageFor(problem.step, problem.miss));
      renderAll();
      focusFirstInvalid();
      return;
    }

    if (!isConfigured()) {
      showNotice('error', t('notConfigured'));
      return;
    }

    state.submitting = true;
    showNotice('', '');
    renderNav();

    var ctrl = new AbortController();
    var timer = setTimeout(function () { ctrl.abort(); }, 30000);

    fetch(CFG.APPS_SCRIPT_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(buildPayload()),
      signal: ctrl.signal,
      redirect: 'follow'
    })
      .then(function (res) { return res.json(); })
      .then(function (data) {
        if (data && data.ok && (data.status === 'saved' || data.status === 'duplicate')) {
          state.done = true;
          state.submitting = false;
          state.step = DONE_STEP;
          renderAll();
          window.scrollTo({ top: 0, behavior: 'smooth' });
        } else {
          throw new Error('rejected');
        }
      })
      .catch(function () {
        state.submitting = false;
        showNotice('error', t('submitFail'));
        renderNav();
      })
      .then(function () { clearTimeout(timer); });
  }

  /* ---------- Event ---------- */
  function onChange(e) {
    var el = e.target;
    var kind = el.getAttribute('data-kind');
    if (!kind) return;

    if (kind === 'likert') {
      var code = el.getAttribute('data-code');
      state.answers[code] = Number(el.value);
      clearInvalid(code, el);
      refreshSectionUI(code);
    } else if (kind === 'consent') {
      state.consent = el.checked;
      clearInvalid('consent', el);
    } else if (kind === 'screen') {
      state.screening = el.value;
      clearInvalid('screening', el);
      renderAll();
      var again = document.querySelector('input[name="screening"][value="' + el.value + '"]');
      if (again) again.focus();
      return;
    } else if (kind === 'demo') {
      var key = el.getAttribute('data-key');
      state.demo[key] = el.value === '' ? '' : Number(el.value);
      clearInvalid('demo_' + key, el);
    }
    renderProgress();
    renderNav();
  }

  function onInput(e) {
    var el = e.target;
    if (el.getAttribute('data-kind') !== 'age') return;
    state.demo.age = el.value === '' ? '' : Number(el.value);
    clearInvalid('demo_age', el);
  }

  function init() {
    state.lang = 'id';

    $('lang-switch').addEventListener('click', function (e) {
      var b = e.target.closest('button[data-lang]');
      if (!b) return;
      state.lang = b.getAttribute('data-lang');
      showNotice('', '');
      renderAll();
    });
    $('btn-next').addEventListener('click', goNext);
    $('btn-back').addEventListener('click', goBack);
    $('btn-submit').addEventListener('click', submitForm);
    $('stepper').addEventListener('click', function (e) {
      var b = e.target.closest('button[data-goto]');
      if (!b || b.disabled) return;
      goTo(Number(b.getAttribute('data-goto')));
    });
    $('survey').addEventListener('submit', function (e) { e.preventDefault(); });
    $('steps').addEventListener('change', onChange);
    $('steps').addEventListener('input', onInput);

    renderAll();
  }

  document.addEventListener('DOMContentLoaded', init);
})();
