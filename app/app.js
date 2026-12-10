import { ack, fetchIncidents } from './api.js';

const REFRESH_MS = 2000;

const $ = (id) => document.querySelector(`[data-testid="${id}"]`);
const list = $('incident-list');
const loader = $('loader');
const empty = $('empty');
const problem = document.querySelector('#problem');

const rows = new Map(); // incident id -> its <li>, reused on every refresh

// The viewer's own zone and their locale's own order: dd/mm for EU locales, mm/dd for en-US.
const localTime = new Intl.DateTimeFormat(undefined, {
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  timeZoneName: 'short',
});

function el(tag, props = {}, testid) {
  const node = Object.assign(document.createElement(tag), props);
  if (testid) node.dataset.testid = testid;
  return node;
}

function createRow(incident) {
  const row = el('li', { className: `row ${incident.severity}` }, 'incident-row');
  row.dataset.id = incident.id;
  const button = el('button', { type: 'button', textContent: 'Ack' }, 'ack');
  button.setAttribute('aria-label', `Ack ${incident.id}`);
  button.addEventListener('click', () => take(incident.id, row, button));
  row.append(
    el('span', { className: 'id', textContent: incident.id }),
    el('span', { className: 'sev', textContent: incident.severity }),
    el('span', { className: 'what', textContent: `${incident.service} · ${incident.region} · ${incident.summary}` }),
    el('time', { dateTime: incident.openedAt, textContent: localTime.format(new Date(incident.openedAt)) }),
    button,
  );
  return row;
}

async function take(id, row, button) {
  button.disabled = true;
  try {
    await ack(id);
    row.classList.add('is-acked');
    button.replaceWith(el('span', { className: 'acked', textContent: '✓ acked' }, 'acked'));
  } catch (error) {
    button.disabled = false;
    showProblem(`Could not ack ${id}. Try again.`, error);
  }
}

function render(incidents) {
  const current = new Set(incidents.map((i) => i.id));
  for (const [id, row] of rows) {
    if (current.has(id)) continue;
    row.remove();
    rows.delete(id);
  }
  // The API answers newest first. Put each row at its index and leave rows that are already there alone.
  incidents.forEach((incident, index) => {
    if (!rows.has(incident.id)) rows.set(incident.id, createRow(incident));
    const row = rows.get(incident.id);
    if (list.children[index] !== row) list.insertBefore(row, list.children[index] ?? null);
  });
  empty.hidden = incidents.length > 0;
}

function showProblem(text, error) {
  console.error(error);
  problem.textContent = text;
  problem.hidden = false;
}

async function refresh() {
  try {
    const { incidents } = await fetchIncidents();
    render(incidents);
    loader.remove();
    problem.hidden = true;
  } catch (error) {
    showProblem('Could not refresh the incidents. Trying again.', error);
  }
  setTimeout(refresh, REFRESH_MS); // after the answer, so refreshes never overlap
}

refresh();
