'use strict';

document.documentElement.classList.add('js-ui');

const navigation = document.querySelector('#mainnav');
const toggle = document.querySelector('.menu-toggle');

function closeNavigation() {
  toggle.setAttribute('aria-expanded', 'false');
  toggle.setAttribute('aria-label', 'Menü öffnen');
  navigation.classList.remove('is-open');
}

if (navigation && toggle) {
  toggle.hidden = false;
  toggle.addEventListener('click', () => {
    const open = toggle.getAttribute('aria-expanded') !== 'true';
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Menü schliessen' : 'Menü öffnen');
    navigation.classList.toggle('is-open', open);
  });
  document.addEventListener('click', (event) => {
    if (!event.target.closest('.site-head') || event.target.closest('.site-head a')) closeNavigation();
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
      closeNavigation();
      toggle.focus();
    }
  });
  window.matchMedia('(max-width:760px)').addEventListener('change', closeNavigation);
}

const tabs = Array.from(document.querySelectorAll('.menu-tab'));
if (tabs.length) {
  const panels = tabs.map((tab) => document.querySelector(tab.hash));
  const tabList = document.querySelector('.tabs');
  const choose = (index, animate = false) => {
    tabs.forEach((tab, i) => {
      tab.setAttribute('aria-selected', String(index === i));
      tab.tabIndex = index === i ? 0 : -1;
      panels[i].hidden = index !== i;
      panels[i].classList.toggle('is-switching', animate && index === i);
    });
  };
  tabList.setAttribute('role', 'tablist');
  tabs.forEach((tab, i) => {
    tab.setAttribute('role', 'tab');
    tab.setAttribute('aria-controls', panels[i].id);
    panels[i].setAttribute('role', 'tabpanel');
    panels[i].setAttribute('aria-labelledby', tab.id);
    panels[i].tabIndex = 0;
    tab.addEventListener('click', (event) => {
      event.preventDefault();
      choose(i, true);
      history.replaceState(null, '', tab.hash);
    });
    tab.addEventListener('keydown', (event) => {
      const keys = {ArrowLeft:(i+tabs.length-1)%tabs.length, ArrowRight:(i+1)%tabs.length, Home:0, End:tabs.length-1};
      if (Object.hasOwn(keys, event.key)) {
        event.preventDefault();
        const next = keys[event.key];
        choose(next, true);
        tabs[next].focus();
        history.replaceState(null, '', tabs[next].hash);
      }
    });
  });
  const fromHash = () => {
    const idx = tabs.findIndex((tab) => tab.hash === window.location.hash);
    if (idx !== -1) choose(idx);
  };
  choose(0);
  fromHash();
  window.addEventListener('hashchange', fromHash);
  document.documentElement.classList.add('js-tabs');
}

const todayHours = document.querySelector('#today-hours');
if (todayHours) {
  const timeParts = new Intl.DateTimeFormat('en-GB', {
    timeZone:'Europe/Zurich', weekday:'short', hour:'2-digit', minute:'2-digit', hourCycle:'h23'
  }).formatToParts(new Date());
  const parts = Object.fromEntries(timeParts.map(({type, value}) => [type, value]));
  const weekday = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].indexOf(parts.weekday);
  const row = document.querySelector('tr[data-day="'+weekday+'"]');
  if (row) {
    row.classList.add('current-day');
    row.setAttribute('aria-current', 'date');
    const now = Number(parts.hour)*60 + Number(parts.minute);
    const asMinutes = (value) => {
      const [hour, minute] = value.split('.').map(Number);
      return hour*60 + minute;
    };
    const periods = [...row.querySelectorAll('td')].map((cell) => cell.textContent.split('–')).filter((pair) => pair.length === 2 && pair[0]);
    todayHours.textContent = periods.length ? 'Heute geschlossen' : 'Heute ist Ruhetag';
    for (const [start, end] of periods) {
      if (now < asMinutes(start)) { todayHours.textContent = 'Heute ab ' + start + ' Uhr'; break; }
      if (now < asMinutes(end)) { todayHours.textContent = 'Offen bis ' + end + ' Uhr'; break; }
    }
  }
}

if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const reveal = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('revealed');
      reveal.unobserve(entry.target);
    }
  }, { threshold: 0.12 });
  document.querySelectorAll('[data-reveal]').forEach((element) => reveal.observe(element));
}

const home = document.querySelector('#inhalt');
const legalPages = [...document.querySelectorAll('main.legal')];
const skip = document.querySelector('.skip');
const homeTitle = document.title;

function showPage() {
  const previous = legalPages.find((page) => !page.hidden);
  const selected = legalPages.find((page) => '#' + page.id === location.hash);
  home.hidden = Boolean(selected);
  for (const page of legalPages) page.hidden = page !== selected;
  skip.hash = selected ? selected.id : home.id;
  document.title = selected ? selected.querySelector('h1').textContent + ' · Smashburger Wil' : homeTitle;
  if (previous === selected) return;
  if (selected || location.hash === '#oben') {
    const heading = (selected || home).querySelector('h1');
    heading.tabIndex = -1;
    heading.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  } else if (location.hash) {
    document.getElementById(location.hash.slice(1))?.scrollIntoView();
  }
}

showPage();
window.addEventListener('hashchange', showPage);
