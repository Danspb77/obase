import { events, formats, topics } from './events.js';

const icons = {
  home: '<path d="m3 10 9-7 9 7v10h-6v-6H9v6H3z"/>',
  chat: '<path d="M20.6 11.2a8.5 8.5 0 0 1-8.7 8.1 9.5 9.5 0 0 1-3.6-.7L3 21l1.3-5a7.7 7.7 0 0 1-.9-3.9A8.5 8.5 0 0 1 12 4a8.5 8.5 0 0 1 8.6 7.2Z"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18"/>',
  user: '<circle cx="12" cy="7.5" r="3.3"/><path d="M4.5 21v-1a7.5 7.5 0 0 1 15 0v1"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  case: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V4h8v3M3 12a20 20 0 0 0 18 0M10 13h4"/>',
  study: '<path d="m2 9 10-5 10 5-10 5-10-5Zm4 2v6c4 3 8 3 12 0v-6m4-2v7"/>',
  trophy: '<path d="M8 4h8v7a4 4 0 0 1-8 0V4ZM8 6H4v3a4 4 0 0 0 4 4m8-7h4v3a4 4 0 0 1-4 4m-4 2v5m-4 0h8"/>',
  back: '<path d="m15 4-8 8 8 8"/>',
  next: '<path d="m9 5 7 7-7 7"/>',
  arrow: '<path d="M3 12h17m-7-7 7 7-7 7"/>',
  heart: '<path d="M20.8 5.7a5 5 0 0 0-7 0L12 7.5l-1.8-1.8a5 5 0 0 0-7.1 7.1l1.8 1.8L12 22l7.1-7.4 1.7-1.8a5 5 0 0 0 0-7.1Z"/>',
  filters: '<path d="M3 7h18M3 17h18M9 4v6m6 4v6"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  more: '<circle cx="5" cy="12" r="1" fill="currentColor"/><circle cx="12" cy="12" r="1" fill="currentColor"/><circle cx="19" cy="12" r="1" fill="currentColor"/>',
  upload: '<path d="m9 14 6-6a2 2 0 0 1 3 3l-8 8a4 4 0 0 1-6-6l8-8a5.6 5.6 0 0 1 8 0"/>',
  send: '<path d="m3 10 18-7-7 18-3-8-8-3Zm8 3 10-10"/>',
  world: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a15 15 0 0 0 0 18 15 15 0 0 0 0-18Z"/>',
  pin: '<path d="M12 22s7-6.5 7-13a7 7 0 1 0-14 0c0 6.5 7 13 7 13Z"/><circle cx="12" cy="9" r="2.5"/>',
};

function icon(name, size = 20) {
  return `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">${icons[name]}</svg>`;
}

const app = document.querySelector('#app');
const sheet = document.querySelector('#sheet');
const status = document.querySelector('#status');
const storageKey = 'obase-v3';
const routes = ['home', 'chat', 'feed'];
const formatFilters = ['internships', 'lectures', 'courses', 'contests', 'festivals', 'workshops'];
const feedFilters = ['all', 'internships', 'lectures', 'festivals', 'courses', 'contests', 'workshops', 'exhibitions'];
const eventFormats = ['lectures', 'festivals', 'workshops', 'exhibitions'];
const defaultState = { messages: [], phase: 'intro', visited: false, preferences: { formats: [], topics: [] }, saved: [] };

function readState() {
  try {
    return { ...defaultState, ...JSON.parse(localStorage.getItem(storageKey)) };
  } catch {
    return { ...defaultState };
  }
}

let state = readState();
let currentRoute;
let category = 'all';
let savedOnly = false;
let draft = '';
let attachment = '';
let sheetReturnFocus;
let filterDraft;

function update(fields) {
  state = { ...state, ...fields };
  try {
    localStorage.setItem(storageKey, JSON.stringify(state));
  } catch {
    // The current session still works when browser storage is unavailable.
  }
}

function escape(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[char]);
}

function brand() {
  return '<img class="brand" src="./assets/brand.svg" width="712" height="137" alt="O!BASE" translate="no">';
}

function avatar(size = 28) {
  return `<img class="avatar" src="./assets/avatar.png" width="${size}" height="${size}" alt="">`;
}

function nav(active) {
  const items = [
    ['home', 'Главная', 'home'],
    ['chat', 'Диалог с ИИ', 'chat'],
    ['feed', 'Мои события', 'calendar'],
  ];
  return `<nav class="nav" aria-label="Основная навигация">
    ${items.map(([name, label, glyph]) => `<a class="nav__item" href="#${name}" ${active === name ? 'aria-current="page"' : ''}>${icon(glyph, 22)}<span>${label}</span></a>`).join('')}
    <button type="button" class="nav__item nav__item--disabled" disabled aria-label="Профиль, пока недоступен">${icon('user', 22)}<span>Профиль</span></button>
  </nav>`;
}

function home() {
  return `<main class="home screen-content" id="main">
    <div class="hero-brand">
      ${brand()}
      <span>Твои возможности рядом</span>
    </div>
    <img class="hero-image" src="./assets/mascot.png" width="345" height="260" fetchpriority="high" alt="Бэйзик — жёлтая звезда в фиолетовой гарнитуре">
    <div class="hero-copy">
      <h1 tabindex="-1">Найди свои<br>возможности <span aria-hidden="true">✦</span></h1>
      <p>Расскажи о себе — и мы подберём<br class="wide-break"> актуальные возможности<br class="wide-break"> именно для тебя.</p>
    </div>
    <div class="home-actions">
      <a class="pill pill--yellow home-primary" href="#chat">${icon('chat', 20)}<span>Расскажи о себе</span></a>
      ${state.visited ? `<a class="pill pill--pink home-secondary" href="#feed">${icon('grid', 20)}<span>Посмотреть возможности</span></a>` : ''}
    </div>
  </main>${nav('home')}`;
}

const greeting = 'Привет! 👋\nРасскажи, чем ты сейчас занимаешься и что тебе интересно?';
const askFormat = 'Отлично! Какой формат возможностей тебе интересен?';
const askMore = 'Хочешь добавить что-нибудь ещё?';
const ready = 'Готово! ✨\nЯ подготовил для тебя персональную ленту подходящих возможностей.\n\nЕсли появятся новые пожелания, напиши — и я обновлю подборку.';
const updated = 'Готово! ✨ Я обновил подборку с учётом твоих интересов.';

const formatKeywords = {
  internships: /стажир|стажёр|стажер|intern/,
  lectures: /лекци|вебинар|лекторий/,
  courses: /курс|обучен/,
  contests: /конкурс|олимпиад|чемпионат|хакатон/,
  festivals: /фест/,
  workshops: /мастер[ -]?класс|воркшоп/,
  exhibitions: /выставк|музе/,
};
const topicKeywords = {
  career: /карьер|резюме|работ|професси/,
  tech: /техноло|программ|аналити|разработ|\bit\b|дата/,
  art: /искусств|культур|выстав|театр|музе|керамик|музык/,
  business: /бизнес|менедж|продукт|маркет|стартап/,
};

function matchingKeys(keywords, text) {
  const lower = text.toLocaleLowerCase('ru');
  return Object.keys(keywords).filter(key => keywords[key].test(lower));
}

function submitMessage(value, manualFormat) {
  const text = value.trim();
  if (!text && !attachment) return;

  const sent = { role: 'user', text, attachment };
  const specificFormats = manualFormat ? [manualFormat] : matchingKeys(formatKeywords, text);
  const formatMatches = manualFormat === 'events' || (!specificFormats.length && /мероприят/i.test(text))
    ? eventFormats
    : specificFormats;
  const topicMatches = matchingKeys(topicKeywords, text);
  const previousFormats = state.phase === 'format' && formatMatches.length ? [] : state.preferences.formats;
  const preferences = {
    formats: [...new Set([...previousFormats, ...formatMatches])],
    topics: [...new Set([...state.preferences.topics, ...topicMatches])],
  };
  const next = {
    intro: ['format', askFormat],
    format: ['more', askMore],
    more: ['ready', ready],
    ready: ['ready', updated],
  };
  const [phase, answer] = next[state.phase] ?? next.intro;
  const assistant = { role: 'assistant', text: answer, kind: phase };

  update({ phase, preferences, preferencesSource: 'chat', messages: [...state.messages, sent, assistant], visited: true });
  draft = '';
  attachment = '';
  drawMessages(true);
  syncComposer();
  status.textContent = `Бэйзик: ${answer}`;
}

function messageRow(message) {
  if (message.role === 'user') {
    return `<li class="message message--user">
      <div class="bubble"><span class="visually-hidden">Вы: </span><span class="bubble-text">${escape(message.text)}</span>${message.attachment ? `<span class="message-file">${icon('upload', 15)}${escape(message.attachment)}</span>` : ''}</div>
      <span class="user-avatar" aria-hidden="true">${icon('user', 18)}</span>
    </li>`;
  }
  return `<li class="message message--assistant">
    ${avatar()}
    <p><span class="visually-hidden">Бэйзик: </span>${escape(message.text)}</p>
  </li>`;
}

function quickReplies() {
  const disabled = state.phase === 'format' ? '' : 'disabled';
  const choices = [
    ['internships', 'Стажировки', 'case'],
    ['courses', 'Курсы', 'study'],
    ['contests', 'Конкурсы', 'trophy'],
    ['events', 'Мероприятия', 'calendar'],
  ];
  return `<li class="quick-replies" aria-label="Форматы возможностей">
    ${choices.map(([key, label, glyph]) => `<button class="pill pill--lilac quick-chip" type="button" data-format="${key}" ${disabled}>${icon(glyph, 18)}<span>${label}</span></button>`).join('')}
  </li>`;
}

function messages() {
  const history = [{ role: 'assistant', text: greeting }, ...state.messages];
  return `${history.map(message => messageRow(message) + (message.kind === 'format' ? quickReplies() : '')).join('')}
    ${state.phase === 'more' ? '<li class="chat-shortcut"><button class="pill pill--lilac" data-action="skip-more">Нет, этого достаточно</button></li>' : ''}
    ${state.phase === 'ready' ? `<li class="chat-shortcut chat-shortcut--feed"><a class="pill pill--purple" href="#feed"><span>Перейти в мою ленту</span>${icon('arrow', 22)}</a></li>` : ''}`;
}

function chat() {
  return `<header class="inner-header chat-header">
    <button class="icon-button" type="button" data-action="back" aria-label="Назад">${icon('back')}</button>
    <div class="chat-heading">
      ${brand()}
      <div><h1 tabindex="-1">AI помощник</h1><span class="chat-name">Бэйзик</span></div>
    </div>
    <button type="button" class="icon-button" data-action="chat-menu" aria-label="Действия чата" aria-haspopup="dialog">${icon('more')}</button>
  </header>
  <main class="chat screen-content" id="main">
    <ol class="messages" id="messages" aria-label="Диалог с Бэйзиком" tabindex="0" role="list">${messages()}</ol>
  </main>
  <form class="composer" id="composer">
    <div class="attachment-preview" id="attachment-preview" hidden></div>
    <button class="icon-button composer-attach" type="button" data-action="attach" aria-label="Прикрепить файл">${icon('upload', 23)}</button>
    <input type="file" id="attachment" name="attachment" aria-label="Файл для сообщения" hidden>
    <label class="visually-hidden" for="message">Сообщение Бэйзику</label>
    <input class="composer-input" id="message" name="message" type="text" placeholder="Напиши свой ответ…" autocomplete="off" enterkeyhint="send" maxlength="1000" value="${escape(draft)}">
    <button class="icon-button composer-send" type="submit" aria-label="Отправить сообщение" ${draft.trim() || attachment ? '' : 'disabled'}>${icon('send', 20)}</button>
  </form>`;
}

function syncComposer() {
  const input = document.querySelector('#message');
  const preview = document.querySelector('#attachment-preview');
  input.value = draft;
  input.form.querySelector('[type="submit"]').disabled = !draft.trim() && !attachment;
  preview.hidden = !attachment;
  preview.innerHTML = attachment ? `<span>${escape(attachment)}</span><button class="icon-button" type="button" data-action="clear-attachment" aria-label="Убрать вложение">${icon('close', 15)}</button>` : '';
}

function drawMessages(scroll) {
  const list = document.querySelector('#messages');
  list.innerHTML = messages();
  if (scroll) list.closest('.chat').scrollTop = list.closest('.chat').scrollHeight;
}

function badge(event) {
  const format = formats[event.format];
  return `<span class="badge badge--${format.color}">${icon(format.icon, 15)}${format.badge}</span>`;
}

function eventLocation(event) {
  return `<span class="event-location">${icon(event.location === 'Онлайн' ? 'world' : 'pin', 14)}${event.location}</span>`;
}

function eventCard(event) {
  return `<li><article class="event" aria-labelledby="event-${event.id}">
    <div class="event__meta">${badge(event)}<span>${event.date}</span></div>
    <h2 id="event-${event.id}"><button type="button" class="event__open" data-event="${event.id}" aria-haspopup="dialog">${event.title}</button></h2>
    <p>${event.description}</p>
    ${eventLocation(event)}
  </article></li>`;
}

function visibleEvents() {
  const { formats: selectedFormats, topics: selectedTopics } = state.preferences;
  const candidates = events.filter(event => category === 'all' || category === event.format);
  if (savedOnly) return candidates.filter(event => state.saved.includes(event.id));

  const today = new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Moscow' });
  const matchingFormats = candidates.filter(event => (!event.endsOn || event.endsOn >= today)
    && (!selectedFormats.length || selectedFormats.includes(event.format)));
  const matchingTopics = event => !selectedTopics.length || event.topics.some(topic => selectedTopics.includes(topic));
  const matches = matchingFormats.filter(matchingTopics);

  const generalEvents = selectedFormats.length === eventFormats.length
    && eventFormats.every(format => selectedFormats.includes(format));
  const singleDirection = selectedFormats.length === 1 || generalEvents
    || (!selectedFormats.length && selectedTopics.length === 1);
  if (state.phase !== 'ready' || !singleDirection || state.preferencesSource === 'filters') return matches;
  if (matches.length >= 3 || !selectedFormats.length) return matches.slice(0, 4);

  // Keep the requested format when there are fewer than three matches by topic.
  return [...matches, ...matchingFormats.filter(event => !matchingTopics(event))].slice(0, 3);
}

function feedTabs() {
  return `<div class="feed-tabs" role="group" aria-label="Категория событий">
    ${feedFilters.map(key => `<button type="button" class="pill feed-chip" data-category="${key}" aria-pressed="${key === category}">${key === 'all' ? 'Все' : formats[key].name}</button>`).join('')}
  </div>`;
}

function feed() {
  const selected = visibleEvents();
  return `<header class="inner-header feed-header">
    <button class="icon-button" type="button" data-action="back" aria-label="Назад">${icon('back')}</button>
    <h1 class="visually-hidden" tabindex="-1">Моя лента</h1>
    ${brand()}
    <button class="icon-button saved-toggle" type="button" data-action="toggle-saved" aria-label="Избранное" aria-pressed="${savedOnly}">${icon('heart', 23)}</button>
  </header>
  ${feedTabs()}
  <main class="feed screen-content" id="main">
    <div class="feed-intro">
      ${avatar(36)}
      <div><p>${savedOnly ? 'Избранное' : 'Подобрано специально для тебя ✨'}</p><span>${savedOnly ? 'События, которые ты сохранил' : 'На основе твоих интересов и форматов'}</span></div>
    </div>
    <ul class="event-list" aria-label="События" role="list">${selected.map(eventCard).join('')}</ul>
    ${selected.length ? '' : `<p class="empty">${savedOnly ? 'Здесь появятся сохранённые события.' : 'В этой подборке пока ничего нет. Попробуй изменить интересы или категорию.'}</p>`}
  </main>
  <div class="feed-actions"><button class="pill pill--lilac" type="button" data-action="interests" aria-haspopup="dialog"><span>Изменить интересы</span>${icon('filters', 17)}</button></div>
  ${nav('feed')}`;
}

function sheetHeader(title) {
  return `<div class="sheet-handle" aria-hidden="true"></div>
    <div class="sheet-heading"><h2 id="sheet-title" tabindex="-1">${title}</h2><button class="icon-button sheet-close" type="button" data-action="close-sheet" aria-label="Закрыть">${icon('close', 19)}</button></div>`;
}

function presentSheet(html, opener = document.activeElement) {
  if (!sheet.open) sheetReturnFocus = opener;
  sheet.innerHTML = html;
  if (!sheet.open) sheet.showModal();
  sheet.querySelector('h2').focus({ preventScroll: true });
}

function showInterests(opener) {
  presentSheet(`${sheetHeader('Изменить интересы')}
    <div class="sheet-options">
      <a class="sheet-option sheet-option--lilac" href="#chat" data-action="edit-in-chat"><span><strong>Чат с Бэйзиком</strong><small>Расскажи, что стало интересно</small></span>${icon('next', 18)}</a>
      <button class="sheet-option sheet-option--sand" type="button" data-action="basic-filters"><span><strong>Базовые фильтры</strong><small>Выбери форматы и сферы мероприятий</small></span>${icon('next', 18)}</button>
    </div>`, opener);
}

function showFilters() {
  filterDraft = {
    formats: state.preferences.formats.filter(key => formatFilters.includes(key)),
    topics: [...state.preferences.topics],
  };
  const filterButtons = (group, keys, label) => keys.map(key => `<button class="filter-option" type="button" data-filter="${group}" data-value="${key}" aria-pressed="${filterDraft[group].includes(key)}">${label(key)}</button>`).join('');
  presentSheet(`${sheetHeader('Базовые фильтры')}
    <fieldset class="filter-options"><legend>Формат мероприятия</legend><div>${filterButtons('formats', formatFilters, key => formats[key].name)}</div></fieldset>
    <fieldset class="filter-options"><legend>Сфера мероприятия</legend><div>${filterButtons('topics', Object.keys(topics), key => topics[key])}</div></fieldset>
    <button type="button" class="pill pill--purple sheet-submit" data-action="apply-filters">Применить</button>`);
}

function showEvent(event, opener) {
  const saved = state.saved.includes(event.id);
  presentSheet(`${sheetHeader('О событии')}
    <div class="event-details">
      ${badge(event)}
      <h3>${event.title}</h3>
      <p>${event.description}</p>
      <p>${event.date}</p>
      ${eventLocation(event)}
      <a class="pill pill--purple" href="${event.url}" target="_blank" rel="noopener noreferrer">На сайт организатора<span class="visually-hidden"> (откроется в новой вкладке)</span>${icon('arrow')}</a>
      <button type="button" class="pill pill--lilac event-save" data-action="save-event" data-id="${event.id}" aria-pressed="${saved}">${icon('heart', 17)}<span>${saved ? 'В избранном' : 'В избранное'}</span></button>
    </div>`, opener);
}

function showChatMenu(opener) {
  presentSheet(`${sheetHeader('Действия чата')}
    <div class="sheet-options"><button type="button" class="sheet-option sheet-option--lilac" data-action="reset-confirm"><span><strong>Начать заново</strong><small>Очистить переписку с Бэйзиком</small></span>${icon('next', 18)}</button></div>`, opener);
}

function showResetConfirm() {
  presentSheet(`${sheetHeader('Начать диалог заново?')}
    <p class="sheet-note">Переписка и выбранные интересы будут сброшены. Избранное сохранится.</p>
    <button type="button" class="pill pill--purple sheet-submit" data-action="reset-chat">Начать заново</button>`);
}

function routeFromHash() {
  const hash = location.hash.slice(1);
  return routes.includes(hash) ? hash : 'home';
}

function render({ focus = false, keepScroll = false } = {}) {
  const route = routeFromHash();
  const previous = currentRoute;
  const scroller = app.querySelector('.screen-content');
  const scrollTop = keepScroll ? scroller?.scrollTop ?? 0 : 0;
  const oldTabs = app.querySelector('.feed-tabs');
  const scrollLeft = route === previous ? oldTabs?.scrollLeft ?? 0 : 0;
  const templates = { home, chat, feed };
  app.dataset.screen = route;
  app.innerHTML = `<a class="skip-link" href="#main">К содержимому</a>${templates[route]()}`;
  currentRoute = route;
  document.title = { home: 'O!BASE — Твои возможности рядом', chat: 'Диалог с Бэйзиком — O!BASE', feed: 'Моя лента — O!BASE' }[route];
  if (route === 'chat') {
    syncComposer();
    if (state.messages.length) app.querySelector('.chat').scrollTop = app.querySelector('.chat').scrollHeight;
  }
  if (route === 'feed') {
    app.querySelector('.feed').scrollTop = scrollTop;
    app.querySelector('.feed-tabs').scrollLeft = scrollLeft;
  }
  if (focus) app.querySelector('h1').focus({ preventScroll: true });
}

function goBack() {
  if (history.state?.obaseFrom && history.state.obaseFrom !== currentRoute) history.back();
  else location.hash = 'home';
}

function routeChanged() {
  if (sheet.open) sheet.close();
  if (routeFromHash() !== currentRoute) render({ focus: true });
}

function announceFeedResults() {
  status.textContent = `Событий в подборке: ${visibleEvents().length}.`;
}

app.addEventListener('click', event => {
  const target = event.target;
  const skip = target.closest('.skip-link');
  if (skip) {
    event.preventDefault();
    const main = app.querySelector('main');
    main.tabIndex = -1;
    main.focus();
    return;
  }
  const link = target.closest('a[href^="#"]');
  if (link && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
    event.preventDefault();
    const href = link.getAttribute('href');
    if (location.hash !== href && href !== `#${currentRoute}`) {
      if (currentRoute === 'chat' && href === '#feed') {
        category = 'all';
        savedOnly = false;
      }
      history.pushState({ obaseFrom: currentRoute }, '', href);
      routeChanged();
    }
  }
});

document.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (button?.dataset.format) {
    submitMessage(button.textContent.trim(), button.dataset.format);
    const response = [...app.querySelectorAll('.message--assistant p')].at(-1);
    response.tabIndex = -1;
    response.focus({ preventScroll: true });
  }
  if (button?.dataset.category) {
    category = button.dataset.category;
    render();
    const selected = app.querySelector(`[data-category="${category}"]`);
    selected.focus({ preventScroll: true });
    selected.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    announceFeedResults();
  }
  if (button?.dataset.event) {
    showEvent(events.find(item => item.id === button.dataset.event), button);
  }
  if (button?.dataset.filter) {
    const { filter, value } = button.dataset;
    const selection = filterDraft[filter];
    const active = selection.includes(value);
    filterDraft[filter] = active ? selection.filter(key => key !== value) : [...selection, value];
    button.setAttribute('aria-pressed', String(!active));
  }

  const actionTarget = event.target.closest('[data-action]');
  if (!actionTarget) return;
  const { action, id } = actionTarget.dataset;
  switch (action) {
    case 'back':
      goBack();
      break;
    case 'chat-menu':
      showChatMenu(actionTarget);
      break;
    case 'attach':
      document.querySelector('#attachment').click();
      break;
    case 'clear-attachment':
      attachment = '';
      document.querySelector('#attachment').value = '';
      syncComposer();
      app.querySelector('.composer-attach').focus();
      break;
    case 'skip-more':
      submitMessage('Нет, этого достаточно');
      app.querySelector('.chat-shortcut a').focus({ preventScroll: true });
      break;
    case 'interests':
      showInterests(actionTarget);
      break;
    case 'basic-filters':
      showFilters();
      break;
    case 'edit-in-chat':
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) break;
      event.preventDefault();
      sheet.close();
      history.pushState({ obaseFrom: 'feed' }, '', '#chat');
      routeChanged();
      break;
    case 'apply-filters':
      update({ preferences: filterDraft, preferencesSource: 'filters' });
      category = 'all';
      savedOnly = false;
      sheet.close();
      render();
      app.querySelector('[data-action="interests"]').focus({ preventScroll: true });
      announceFeedResults();
      break;
    case 'toggle-saved':
      savedOnly = !savedOnly;
      category = 'all';
      render();
      app.querySelector('.saved-toggle').focus({ preventScroll: true });
      announceFeedResults();
      break;
    case 'save-event': {
      const saved = state.saved.includes(id);
      update({ saved: saved ? state.saved.filter(key => key !== id) : [...state.saved, id] });
      actionTarget.setAttribute('aria-pressed', String(!saved));
      actionTarget.querySelector('span').textContent = saved ? 'В избранное' : 'В избранном';
      if (savedOnly && saved) {
        render({ keepScroll: true });
        sheetReturnFocus = app.querySelector('.saved-toggle');
      }
      break;
    }
    case 'close-sheet':
      sheet.close();
      break;
    case 'reset-confirm':
      showResetConfirm();
      break;
    case 'reset-chat':
      update({ messages: [], phase: 'intro', preferences: { formats: [], topics: [] }, preferencesSource: 'chat' });
      draft = '';
      attachment = '';
      sheet.close();
      render({ focus: true });
      break;
  }
});

sheet.addEventListener('close', () => {
  if (sheetReturnFocus?.isConnected) sheetReturnFocus.focus({ preventScroll: true });
});

sheet.addEventListener('click', event => {
  if (event.target !== sheet) return;
  const bounds = sheet.getBoundingClientRect();
  if (event.clientY < bounds.top || event.clientX < bounds.left || event.clientX > bounds.right) sheet.close();
});

app.addEventListener('input', event => {
  if (event.target.id !== 'message') return;
  draft = event.target.value;
  event.target.form.querySelector('[type="submit"]').disabled = !draft.trim() && !attachment;
});

app.addEventListener('change', event => {
  if (event.target.id !== 'attachment' || !event.target.files.length) return;
  attachment = event.target.files[0].name;
  syncComposer();
  status.textContent = `Прикреплён файл ${attachment}.`;
});

app.addEventListener('submit', event => {
  if (event.target.id !== 'composer') return;
  event.preventDefault();
  submitMessage(draft);
  document.querySelector('#attachment').value = '';
});

window.addEventListener('hashchange', routeChanged);
window.addEventListener('popstate', routeChanged);
render();
