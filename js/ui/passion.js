// passion.js - Passion Week grid, Sunday to Sunday (ARCHITECTURE §3).
//
//   renderPassionGrid(container, { events, days, currentEventId, onOpenEvent, lang, labels })
//     events  harmony events (uses id, number, title, passionDay)
//     days    PASSION_DAYS [{ id, order, title:{en,ca,es} }]  (sun1, mon ... sat, sun2)
//     returns { focusCurrent() }
//
// The day placement is approximate (the Gospels do not date every event), so the grid says so,
// both in a visible note and in each day's accessible name. Keyboard: Tab reaches each event
// button; Up/Down move within a day, Left/Right move to the neighbouring day (same position, or
// the nearest event). Enter/Space open the event (native buttons). DOM via createElement only.

const nameOf = (obj, lang) => (obj && (obj[lang] || obj.en)) || '';

function node(tag, attrs = {}, ...kids) {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === undefined || v === null || v === false) continue;
    n.setAttribute(k, v === true ? '' : String(v));
  }
  for (const k of kids) n.append(k);
  return n;
}

export function renderPassionGrid(container, ctx = {}) {
  const { events = [], days = [], currentEventId = null, onOpenEvent = () => {}, lang = 'en' } = ctx;
  const labels = {
    heading: 'Passion Week',
    approximate: 'Approximate',
    note: 'Approximate: the Gospels do not give a date for every event, so the day of each event is a best placement.',
    none: 'No events placed on this day',
    events: 'events',
    ...(ctx.labels || {}),
  };
  while (container.firstChild) container.removeChild(container.firstChild);

  const ordered = [...days].sort((a, b) => a.order - b.order);
  const root = node('section', { class: 'ghr-passion', 'aria-label': labels.heading });
  root.append(node('p', { class: 'ghr-passion__note' }, labels.note));
  const grid = node('div', { class: 'ghr-passion__grid', role: 'list' });
  grid.style.display = 'grid';
  grid.style.gridTemplateColumns = 'repeat(auto-fit, minmax(10.5rem, 1fr))';
  grid.style.gap = '0.75rem';

  const columns = []; // arrays of buttons, one per day
  for (const day of ordered) {
    const title = nameOf(day.title, lang);
    const dayEvents = events.filter((e) => e.passionDay === day.id).sort((a, b) => a.number - b.number);
    const col = node('div', { class: 'ghr-passion__day', role: 'listitem', 'data-day': day.id });
    const head = node('h2', { class: 'ghr-passion__title' }, title, ' ',
      node('small', { class: 'ghr-passion__approx' }, `(${labels.approximate.toLowerCase()})`));
    col.append(head);
    const buttons = [];
    if (dayEvents.length) {
      const list = node('ul', { class: 'ghr-passion__events', 'aria-label': `${title}, ${labels.approximate.toLowerCase()}: ${dayEvents.length} ${labels.events}` });
      list.style.listStyle = 'none'; list.style.margin = '0'; list.style.padding = '0';
      for (const ev of dayEvents) {
        const current = ev.id === currentEventId;
        const btn = node('button', {
          type: 'button', class: `ghr-passion__event${current ? ' is-current' : ''}`, 'data-event': ev.id,
          'aria-current': current ? 'true' : undefined,
        }, node('span', { class: 'ghr-passion__num' }, `${ev.number}. `), nameOf(ev.title, lang));
        btn.style.display = 'block'; btn.style.width = '100%'; btn.style.textAlign = 'start';
        if (current) btn.style.fontWeight = '700';
        btn.addEventListener('click', () => onOpenEvent(ev.id));
        btn.addEventListener('keydown', (e) => {
          const ci = columns.findIndex((c) => c.includes(btn));
          const ri = columns[ci].indexOf(btn);
          let target = null;
          if (e.key === 'ArrowDown') target = columns[ci][ri + 1];
          else if (e.key === 'ArrowUp') target = columns[ci][ri - 1];
          else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
            // RTL: the arrow that points right on screen moves toward the previous day column.
            const rtl = document.documentElement.dir === 'rtl';
            const step = (e.key === 'ArrowRight') !== rtl ? 1 : -1;
            for (let k = ci + step; k >= 0 && k < columns.length; k += step) {
              if (columns[k].length) { target = columns[k][Math.min(ri, columns[k].length - 1)]; break; }
            }
          }
          if (target) { e.preventDefault(); target.focus(); }
        });
        buttons.push(btn);
        const li = node('li', {}, btn); li.style.margin = '0 0 0.35rem';
        list.append(li);
      }
      col.append(list);
    } else {
      col.append(node('p', { class: 'ghr-passion__empty' }, labels.none));
    }
    columns.push(buttons);
    grid.append(col);
  }
  root.append(grid);
  container.append(root);
  return {
    focusCurrent() {
      const b = root.querySelector('.is-current') || root.querySelector('button');
      if (b) b.focus();
    },
  };
}
