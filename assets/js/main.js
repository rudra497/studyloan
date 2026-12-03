/* ==========================================================================
   StudyLoan — main.js
   Nav, reveals, calculator, accordion, form, copy buttons, hero routing.
   All editable business values live in CONFIG below.
   ========================================================================== */

const CONFIG = {
  emails: {
    apply: 'apply@studyloan.online',
    hello: 'hello@studyloan.online',
  },
  amount: {
    min: 1000,
    max: 3000,
    step: 50,
    initial: 1500,
  },
  instalments: [6, 9, 12],
  idTypes: ['Passport', 'National ID', 'Other'],
};

/* ?motion=1 lets the owner preview the animated hero on a machine whose OS asks for reduced motion */
const forceMotion = new URLSearchParams(window.location.search).get('motion') === '1';
const reduceMotion = !forceMotion && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

const gbp = new Intl.NumberFormat('en-GB', {
  style: 'currency',
  currency: 'GBP',
  minimumFractionDigits: 2,
});
const gbpWhole = new Intl.NumberFormat('en-GB', {
  style: 'currency',
  currency: 'GBP',
  maximumFractionDigits: 0,
});

/* ---------- emails rendered from CONFIG (HTML carries the same hard-coded values) ---------- */

function renderEmails() {
  document.querySelectorAll('[data-email-link]').forEach((a) => {
    const key = a.getAttribute('data-email-link');
    const email = CONFIG.emails[key];
    if (!email) return;
    a.setAttribute('href', 'mailto:' + email);
    if (a.hasAttribute('data-email-text')) a.textContent = email;
  });
  document.querySelectorAll('[data-email-text]:not([data-email-link])').forEach((el) => {
    const email = CONFIG.emails[el.getAttribute('data-email-text')];
    if (email) el.textContent = email;
  });
}

/* ---------- sticky header ---------- */

function initHeader() {
  const header = document.querySelector('[data-header]');
  if (!header) return;
  const onScroll = () => {
    header.classList.toggle('is-scrolled', window.scrollY > 10);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

/* ---------- active section highlight ---------- */

function initActiveNav() {
  const links = Array.from(document.querySelectorAll('.nav-link[data-nav]'));
  if (!links.length) return;

  const setActive = (id) => {
    links.forEach((l) => l.classList.toggle('is-active', l.getAttribute('data-nav') === id));
  };

  const ids = ['top', 'offer', 'how', 'repayment', 'need', 'terms', 'faq', 'contact'];
  const sections = ids.map((id) => document.getElementById(id)).filter(Boolean);

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) setActive(entry.target.id);
      });
    },
    { rootMargin: '-38% 0px -56% 0px' }
  );
  sections.forEach((s) => io.observe(s));
}

/* ---------- mobile menu ---------- */

function initMenu() {
  const toggle = document.getElementById('menu-toggle');
  const menu = document.getElementById('mobile-menu');
  if (!toggle || !menu) return;

  let open = false;
  let closeTimer = 0;

  const focusables = () =>
    Array.from(menu.querySelectorAll('a[href], button:not([disabled])')).filter(
      (el) => el.offsetParent !== null
    );

  const setOpen = (next) => {
    clearTimeout(closeTimer);
    open = next;
    toggle.setAttribute('aria-expanded', String(open));
    if (open) {
      menu.hidden = false;
      requestAnimationFrame(() => requestAnimationFrame(() => menu.classList.add('open')));
      document.body.classList.add('menu-open');
      const first = focusables()[0];
      if (first) first.focus();
    } else {
      menu.classList.remove('open');
      document.body.classList.remove('menu-open');
      closeTimer = setTimeout(() => {
        menu.hidden = true;
      }, 260);
    }
  };

  toggle.addEventListener('click', () => setOpen(!open));

  menu.addEventListener('click', (e) => {
    if (e.target.closest('a')) setOpen(false);
  });

  document.addEventListener('keydown', (e) => {
    if (!open) return;
    if (e.key === 'Escape') {
      setOpen(false);
      toggle.focus();
      return;
    }
    if (e.key === 'Tab') {
      const items = focusables();
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        toggle.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        toggle.focus();
      }
    }
  });

  document.addEventListener('click', (e) => {
    if (!open) return;
    if (menu.contains(e.target) || toggle.contains(e.target)) return;
    setOpen(false);
  });
}

/* ---------- reveal on scroll ---------- */

function initReveals() {
  document.querySelectorAll('[data-reveal-stagger]').forEach((group) => {
    Array.from(group.children).forEach((child, i) => {
      if (!child.hasAttribute('data-reveal')) child.setAttribute('data-reveal', '');
      child.style.setProperty('--reveal-delay', (i * 80) + 'ms');
    });
  });

  const els = document.querySelectorAll('[data-reveal]');
  if (!els.length) return;
  if (reduceMotion || !('IntersectionObserver' in window)) {
    els.forEach((el) => el.classList.add('is-visible'));
    return;
  }
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -6% 0px' }
  );
  els.forEach((el) => io.observe(el));
}

/* ---------- card tilt (fine pointers only, <= 6deg) ---------- */

function initTilt() {
  if (!finePointer || reduceMotion) return;
  document.querySelectorAll('[data-tilt]').forEach((card) => {
    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      card.style.setProperty('--ry', (px * 6).toFixed(2) + 'deg');
      card.style.setProperty('--rx', (-py * 6).toFixed(2) + 'deg');
    });
    card.addEventListener('pointerleave', () => {
      card.style.setProperty('--rx', '0deg');
      card.style.setProperty('--ry', '0deg');
    });
  });
}

/* ---------- magnetic hero button (<= 6px) ---------- */

function initMagnetic() {
  if (!finePointer || reduceMotion) return;
  const btn = document.querySelector('[data-magnetic]');
  if (!btn) return;
  btn.addEventListener('pointermove', (e) => {
    const r = btn.getBoundingClientRect();
    const dx = (e.clientX - (r.left + r.width / 2)) / (r.width / 2);
    const dy = (e.clientY - (r.top + r.height / 2)) / (r.height / 2);
    const clamp = (v) => Math.max(-1, Math.min(1, v));
    btn.style.setProperty('--mx', (clamp(dx) * 6).toFixed(1) + 'px');
    btn.style.setProperty('--my', (clamp(dy) * 5).toFixed(1) + 'px');
  });
  btn.addEventListener('pointerleave', () => {
    btn.style.setProperty('--mx', '0px');
    btn.style.setProperty('--my', '0px');
  });
}

/* ---------- repayment calculator ---------- */

function initCalc() {
  const range = document.getElementById('amount-range');
  const outAmount = document.getElementById('out-amount');
  const outInterest = document.getElementById('out-interest');
  const outFee = document.getElementById('out-fee');
  const outTotal = document.getElementById('out-total');
  const outMonthly = document.getElementById('out-monthly');
  const badge = document.getElementById('range-amount');
  if (!range || !outMonthly) return;

  const { min, max, step, initial } = CONFIG.amount;
  range.min = String(min);
  range.max = String(max);
  range.step = String(step);
  if (!range.value) range.value = String(initial);

  const radios = Array.from(document.querySelectorAll('input[name="instalments"]'));

  const update = () => {
    const amount = Number(range.value);
    const checked = radios.find((r) => r.checked) || radios[0];
    const n = Number(checked ? checked.value : CONFIG.instalments[0]);

    /* integer pence throughout — no floating point artefacts */
    const pence = Math.round(amount * 100);
    const perMonthPence = Math.round(pence / n);

    const amountStr = gbp.format(pence / 100);
    outAmount.textContent = amountStr;
    outTotal.textContent = amountStr;
    outInterest.textContent = gbp.format(0);
    outFee.textContent = gbp.format(0);
    outMonthly.textContent = gbp.format(perMonthPence / 100);
    badge.textContent = gbpWhole.format(amount);

    const pct = ((amount - min) / (max - min)) * 100;
    range.style.setProperty('--fill', pct.toFixed(2) + '%');
    range.setAttribute('aria-valuetext', gbpWhole.format(amount));
  };

  range.addEventListener('input', update);
  radios.forEach((r) => r.addEventListener('change', update));
  update();
}

/* ---------- copy to clipboard ---------- */

function initCopyButtons() {
  document.querySelectorAll('[data-copy]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const key = btn.getAttribute('data-copy');
      const isApplication = key === 'application';
      const text = isApplication ? document.getElementById('confirm-text').value : CONFIG.emails[key] || '';
      if (!text) return;
      const idleLabel = isApplication ? 'Copy application text' : 'Copy address';
      const doneStatus = isApplication ? 'Application text copied to clipboard' : text + ' copied to clipboard';
      let ok = false;
      try {
        await navigator.clipboard.writeText(text);
        ok = true;
      } catch {
        try {
          const ta = document.createElement('textarea');
          ta.value = text;
          ta.setAttribute('readonly', '');
          ta.style.position = 'fixed';
          ta.style.opacity = '0';
          document.body.appendChild(ta);
          ta.select();
          ok = document.execCommand('copy');
          ta.remove();
        } catch {
          ok = false;
        }
      }
      const status = btn.parentElement.querySelector('.copy-status');
      btn.classList.add('is-copied');
      const label = btn.querySelector('.copy-label');
      if (label) label.textContent = ok ? 'Copied' : 'Copy failed';
      if (status) status.textContent = ok ? doneStatus : '';
      setTimeout(() => {
        btn.classList.remove('is-copied');
        if (label) label.textContent = idleLabel;
        if (status) status.textContent = '';
      }, 2200);
    });
  });
}

/* ---------- FAQ accordion ---------- */

function initFaq() {
  const items = Array.from(document.querySelectorAll('.faq-item'));
  items.forEach((item) => {
    const btn = item.querySelector('.faq-q');
    if (!btn) return;
    btn.addEventListener('click', () => {
      const isOpen = btn.getAttribute('aria-expanded') === 'true';
      items.forEach((other) => {
        const otherBtn = other.querySelector('.faq-q');
        if (otherBtn && otherBtn !== btn && otherBtn.getAttribute('aria-expanded') === 'true') {
          otherBtn.setAttribute('aria-expanded', 'false');
          other.classList.remove('is-open');
        }
      });
      btn.setAttribute('aria-expanded', String(!isOpen));
      item.classList.toggle('is-open', !isOpen);
    });
  });
}

/* ---------- application form ---------- */

/* Upcoming intakes from today's date: January, May and September, then a fallback option. */
function upcomingIntakes(today = new Date()) {
  const terms = [[0, 'January'], [4, 'May'], [8, 'September']];
  const out = [];
  for (let y = today.getFullYear(); out.length < 5 && y < today.getFullYear() + 3; y++) {
    terms.forEach(([m, name]) => {
      if (y === today.getFullYear() && m < today.getMonth()) return;
      if (out.length < 5) out.push(name + ' ' + y);
    });
  }
  out.push('Later, or not sure yet');
  return out;
}

const phoneDigits = (v) => v.replace(/[\s().-]/g, '');
const isPhone = (v) => /^\+?[0-9]{8,15}$/.test(phoneDigits(v));
const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());
const notBlank = (v) => v.trim().length > 1;

/* Reference like SL-2612-K7Q2 for the subject line, so a thread can be found again */
function makeReference(date = new Date()) {
  const alphabet = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  const pick = (n) =>
    Array.from({ length: n }, () => alphabet[Math.floor(Math.random() * alphabet.length)]).join('');
  const yy = String(date.getFullYear()).slice(-2);
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  return 'SL-' + yy + mm + '-' + pick(4);
}

function buildApplicationMailto(data) {
  const contactLines =
    data.contactWho === 'Me'
      ? ['Contact: Myself (' + data.name + ')']
      : [
          'Contact: ' + data.contactWho,
          'Their full name: ' + data.contactName,
          'Their WhatsApp number: ' + data.contactWhatsapp,
          'Their ID: ' + data.contactIdType + ' ' + data.contactIdNumber,
        ];
  const adviserLines =
    data.adviser === 'Yes'
      ? [
          'Applying through an adviser: Yes',
          "Adviser's name: " + data.adviserName,
          "Adviser's WhatsApp number: " + data.adviserWhatsapp,
          "Adviser's ID: " + data.adviserIdType + ' ' + data.adviserIdNumber,
        ]
      : ['Applying through an adviser: No'];
  const lines = [
    'StudyLoan application ' + data.reference,
    'Sent: ' + data.sentAt,
    '',
    'ABOUT YOU',
    'Full name: ' + data.name,
    'Email: ' + data.email,
    'WhatsApp number: ' + data.whatsapp,
    'ID type: ' + data.idType,
    'ID number: ' + data.idNumber,
    '',
    'WHO WE SHOULD CONTACT',
    ...contactLines,
    '',
    'COURSE',
    'Course: ' + data.course,
    'University or institution: ' + data.university,
    'Country of study: ' + data.country,
    'Intake: ' + data.intake,
    'Fee type: ' + data.feeType,
    'Amount: ' + gbpWhole.format(data.amount),
    '',
    'ADVISER',
    ...adviserLines,
  ];
  if (data.message) lines.push('', 'MESSAGE', data.message);
  lines.push('', 'Sent from studyloan.online');
  const subject = 'StudyLoan application ' + data.reference + ' — ' + data.name;
  return {
    reference: data.reference,
    subject,
    body: lines.join('\n'),
    mailto:
      'mailto:' + CONFIG.emails.apply +
      '?subject=' + encodeURIComponent(subject) +
      '&body=' + encodeURIComponent(lines.join('\n')),
  };
}

function initForm() {
  const form = document.getElementById('apply-form');
  if (!form) return;
  const $ = (id) => document.getElementById(id);

  /* Fill dropdowns from CONFIG. The HTML carries static defaults so the form still works without JavaScript. */
  const fillSelect = (select, options, selected) => {
    if (!select) return;
    const placeholder = select.options[0] && select.options[0].value === '' ? select.options[0].outerHTML : '';
    select.innerHTML =
      placeholder +
      options
        .map((o) => {
          const value = typeof o === 'object' ? o.value : o;
          const text = typeof o === 'object' ? o.text : o;
          return '<option value="' + value + '"' + (String(value) === String(selected) ? ' selected' : '') + '>' + text + '</option>';
        })
        .join('');
  };

  const amountOptions = [];
  for (let v = CONFIG.amount.min; v <= CONFIG.amount.max; v += CONFIG.amount.step) {
    amountOptions.push({ value: v, text: gbpWhole.format(v) });
  }
  fillSelect($('f-amount'), amountOptions, CONFIG.amount.initial);
  fillSelect($('f-intake'), upcomingIntakes(), '');
  fillSelect($('f-idtype'), CONFIG.idTypes, '');
  fillSelect($('f-contact-idtype'), CONFIG.idTypes, '');
  fillSelect($('f-adviser-idtype'), CONFIG.idTypes, '');

  const radios = (name) => Array.from(form.querySelectorAll('input[name="' + name + '"]'));
  const checked = (name) => {
    const el = form.querySelector('input[name="' + name + '"]:checked');
    return el ? el.value : '';
  };
  const contactNotMe = () => checked('contact-who') !== 'Me';
  const adviserYes = () => checked('adviser') === 'Yes';

  /* Rows that only apply when the answer above them asks for them */
  const syncRows = () => {
    form.querySelectorAll('[data-contact-extra]').forEach((el) => {
      el.hidden = !contactNotMe();
    });
    form.querySelectorAll('[data-adviser-extra]').forEach((el) => {
      el.hidden = !adviserYes();
    });
  };
  radios('contact-who')
    .concat(radios('adviser'))
    .forEach((r) => r.addEventListener('change', syncRows));
  syncRows();

  const rules = [
    { input: 'f-name', error: 'e-name', test: notBlank },
    { input: 'f-email', error: 'e-email', test: isEmail },
    { input: 'f-whatsapp', error: 'e-whatsapp', test: isPhone },
    { input: 'f-idtype', error: 'e-idtype', test: (v) => v !== '' },
    { input: 'f-id', error: 'e-id', test: notBlank },
    { input: 'f-contact-name', error: 'e-contact-name', test: notBlank, when: contactNotMe },
    { input: 'f-contact-whatsapp', error: 'e-contact-whatsapp', test: isPhone, when: contactNotMe },
    { input: 'f-contact-idtype', error: 'e-contact-idtype', test: (v) => v !== '', when: contactNotMe },
    { input: 'f-contact-id', error: 'e-contact-id', test: notBlank, when: contactNotMe },
    { input: 'f-course', error: 'e-course', test: notBlank },
    { input: 'f-university', error: 'e-university', test: notBlank },
    { input: 'f-intake', error: 'e-intake', test: (v) => v !== '' },
    { input: 'f-country', error: 'e-country', test: notBlank },
    { input: 'f-adviser-name', error: 'e-adviser-name', test: notBlank, when: adviserYes },
    { input: 'f-adviser-whatsapp', error: 'e-adviser-whatsapp', test: isPhone, when: adviserYes },
    { input: 'f-adviser-idtype', error: 'e-adviser-idtype', test: (v) => v !== '', when: adviserYes },
    { input: 'f-adviser-id', error: 'e-adviser-id', test: notBlank, when: adviserYes },
  ];

  const setInvalid = (inputEl, errEl, invalid) => {
    errEl.hidden = !invalid;
    if (invalid) {
      inputEl.setAttribute('aria-invalid', 'true');
      inputEl.setAttribute('aria-describedby', errEl.id);
    } else {
      inputEl.removeAttribute('aria-invalid');
      inputEl.removeAttribute('aria-describedby');
    }
  };

  $('f-consent').addEventListener('change', () => {
    if ($('f-consent').checked) setInvalid($('f-consent'), $('e-consent'), false);
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    let firstInvalid = null;
    const mark = (inputEl, errEl, bad) => {
      setInvalid(inputEl, errEl, bad);
      if (bad && !firstInvalid) firstInvalid = inputEl;
    };

    rules.forEach((r) => {
      const inputEl = $(r.input);
      const errEl = $(r.error);
      const active = !r.when || r.when();
      mark(inputEl, errEl, active && !r.test(inputEl.value));
    });

    mark($('fee-ihs'), $('e-fee'), !checked('fee-type'));
    mark($('f-consent'), $('e-consent'), !$('f-consent').checked);

    if (firstInvalid) {
      firstInvalid.focus();
      return;
    }

    const now = new Date();
    const data = {
      reference: makeReference(now),
      sentAt:
        now.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) +
        ', ' +
        now.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }),
      name: $('f-name').value.trim(),
      email: $('f-email').value.trim(),
      whatsapp: phoneDigits($('f-whatsapp').value),
      idType: $('f-idtype').value,
      idNumber: $('f-id').value.trim(),
      contactWho: checked('contact-who'),
      contactName: $('f-contact-name').value.trim(),
      contactWhatsapp: phoneDigits($('f-contact-whatsapp').value),
      contactIdType: $('f-contact-idtype').value,
      contactIdNumber: $('f-contact-id').value.trim(),
      course: $('f-course').value.trim(),
      university: $('f-university').value.trim(),
      country: $('f-country').value.trim(),
      intake: $('f-intake').value,
      feeType: checked('fee-type'),
      amount: Number($('f-amount').value),
      adviser: checked('adviser'),
      adviserName: $('f-adviser-name').value.trim(),
      adviserId: $('f-adviser-id').value.trim(),
      adviserWhatsapp: phoneDigits($('f-adviser-whatsapp').value),
      adviserIdType: $('f-adviser-idtype').value,
      adviserIdNumber: $('f-adviser-id').value.trim(),
      message: $('f-message').value.trim(),
    };

    const application = buildApplicationMailto(data);
    window.location.href = application.mailto;

    $('confirm-ref').textContent = application.reference;
    $('confirm-text').value =
      'To: ' + CONFIG.emails.apply + '\nSubject: ' + application.subject + '\n\n' + application.body;
    const confirm = $('form-confirm');
    confirm.hidden = false;
    confirm.focus();
  });
}

/* ---------- hero: animated 3D, still 3D under reduced motion, CSS card only without WebGL ---------- */

function heroFallback() {
  document.documentElement.classList.add('no-webgl');
}

function initHero() {
  const canvas = document.getElementById('hero-canvas');
  const art = document.querySelector('[data-hero-art]');
  if (!canvas || !art) return;

  let webgl = false;
  try {
    const probe = document.createElement('canvas');
    webgl = Boolean(probe.getContext('webgl2') || probe.getContext('webgl'));
  } catch {
    webgl = false;
  }

  if (!webgl) {
    heroFallback();
    return;
  }

  import('./hero3d.js')
    .then((m) =>
      m.initHero3D({
        canvas,
        host: art,
        hero: document.getElementById('top'),
        reduceMotion,
      })
    )
    .catch(() => heroFallback());
}

/* ---------- boot ---------- */

renderEmails();
initHeader();
initActiveNav();
initMenu();
initReveals();
initTilt();
initMagnetic();
initCalc();
initCopyButtons();
initFaq();
initForm();
initHero();

/* test hook used by the QA script to verify the composed email without navigating */
window.StudyLoanTest = { CONFIG, buildApplicationMailto, upcomingIntakes };
