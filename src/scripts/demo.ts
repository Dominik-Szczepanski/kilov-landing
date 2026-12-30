/**
 * Working preview of a workout: ticking sets off and a rest timer counted to a
 * saved end time, the same way the app does it.
 */
const byId = (id: string) => document.getElementById(id)!;
const demo = byId('demo');
const dock = byId('dock');
const endNote = byId('end');
const pauseButton = byId('b-p');
const lockButton = byId('lock');
const notification = byId('push');
const messages: Record<string, string> = JSON.parse(demo.dataset.messages!);
const pageLang = demo.dataset.pageLang!;

const REST_SECONDS = 180;
const TOTAL_SETS = 30;
/** How long the locked screen waits before the preview skips to the end of the rest. */
const LOCK_WAIT_MS = 1600;
/** Sets finished in the earlier blocks and the volume they add. */
const EARLIER = { sets: 12, volume: 1050 };

const say = (key: string, values: Record<string, string> = {}) =>
  messages[key]!.replace(/\{(\w+)\}/g, (_, name: string) => values[name] ?? '');
const pad = (n: number) => String(n).padStart(2, '0');

// The preview always starts at 18:22, whatever the visitor's clock says.
let clockShift = new Date().setHours(18, 22, 43, 0) - Date.now();
const clock = (time: number, seconds = false) => {
  const d = new Date(time + clockShift);
  return `${pad(d.getHours())}:${pad(d.getMinutes())}${seconds ? `:${pad(d.getSeconds())}` : ''}`;
};

let endsAt = 0;
let pausedLeft: number | null = null;
let duration = REST_SECONDS;
/** The notification names the exercise whose set started the rest, as in the app. */
let restAfter = 'Box Jump';
let skipTimer = 0;

const isResting = () => endsAt > 0;
const isLocked = () => demo.classList.contains('locked');
const msLeft = () => pausedLeft ?? Math.max(0, endsAt - Date.now());

function updateNote() {
  if (!isResting()) endNote.textContent = say('restOver');
  else if (pausedLeft !== null) endNote.textContent = say('paused');
  else endNote.textContent = say('endsAt', { time: clock(endsAt, true) });
}

function render() {
  document.querySelectorAll('.clock').forEach((el) => (el.textContent = clock(Date.now())));
  if (!isResting()) return;
  const ms = msLeft();
  if (ms <= 0) return finishRest();
  const seconds = Math.ceil(ms / 1000);
  byId('time').textContent = `${Math.floor(seconds / 60)}:${pad(seconds % 60)}`;
  byId('fill').style.width = `${Math.min(100, ms / duration / 10)}%`;
  pauseButton.querySelector('use')!.setAttribute('href', pausedLeft === null ? '#i-pause' : '#i-play');
  pauseButton.setAttribute('aria-label', say(pausedLeft === null ? 'pause' : 'resume'));
}

function startRest(seconds: number) {
  endsAt = Date.now() + seconds * 1000;
  duration = REST_SECONDS;
  pausedLeft = null;
  dock.removeAttribute('data-off');
  updateNote();
  render();
}

function stopRest() {
  if (!isResting()) return;
  endsAt = 0;
  pausedLeft = null;
  dock.setAttribute('data-off', '');
  updateNote();
}

/** The rest ran out: the phone shows a notification if its screen is locked. */
function finishRest() {
  const time = clock(endsAt);
  stopRest();
  if (!isLocked()) return;
  byId('push-ex').textContent = restAfter;
  notification.hidden = false;
  endNote.textContent = say('notified', { time });
}

/** Nobody waits three minutes in a preview, so the clock jumps to the saved end. */
function skipToEnd() {
  if (!isResting()) return;
  clockShift += msLeft();
  endsAt = Date.now();
  render();
}

function changeRest(seconds: number) {
  if (pausedLeft !== null) pausedLeft = Math.max(0, pausedLeft + seconds * 1000);
  else endsAt += seconds * 1000;
  duration = Math.max(duration + seconds, 15);
  updateNote();
  render();
}

function togglePause() {
  if (pausedLeft === null) pausedLeft = msLeft();
  else {
    endsAt = Date.now() + pausedLeft;
    pausedLeft = null;
  }
  updateNote();
  render();
}

function updateStats() {
  const done = [...demo.querySelectorAll<HTMLElement>('[data-set].done')];
  const sets = EARLIER.sets + done.length;
  let volume = EARLIER.volume;
  for (const row of done) {
    const [kg = 0, reps = 0] = [...row.querySelectorAll('.c')].map((c) => parseFloat(c.textContent!.replace(',', '.')));
    volume += kg * reps;
  }
  const percent = `${Math.round((sets / TOTAL_SETS) * 100)}%`;
  byId('s-n').textContent = String(sets);
  byId('s-v').textContent = String(volume).replace('.', ',').replace(/^(\d)(\d{3})/, '$1 $2');
  byId('s-p').textContent = percent;
  byId('s-b').style.width = percent;
}

function makeButton(className: string, label: string) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = className;
  button.lang = pageLang;
  button.setAttribute('aria-label', label);
  return button;
}

for (const row of demo.querySelectorAll<HTMLElement>('[data-set]:not(.done)')) {
  const exercise = row.closest<HTMLElement>('.card')!.dataset.ex!;
  const set = row.dataset.set!;
  const fields = [...row.querySelectorAll('.c')];
  const confirmFields = () => fields.forEach((field) => field.classList.remove('ghost'));

  const tick = makeButton('ok', say('tick', { set, exercise }));
  tick.innerHTML = '<svg aria-hidden="true"><use href="#i-ok"/></svg>';
  tick.setAttribute('aria-pressed', 'false');
  tick.addEventListener('click', () => {
    const isDone = row.classList.toggle('done');
    tick.setAttribute('aria-pressed', String(isDone));
    if (isDone) confirmFields();
    updateStats();
    const round = [...demo.querySelectorAll(`[data-set="${set}"]`)];
    if (!isDone) stopRest();
    else if (round.every((r) => r.classList.contains('done'))) {
      restAfter = exercise;
      startRest(REST_SECONDS);
    }
  });
  row.querySelector('.ok')!.replaceWith(tick);

  if (exercise !== 'Back Squat') continue;
  const previous = row.querySelector('.prev')!;
  const value = previous.textContent!;
  const usePrevious = makeButton('prev', say('usePrevious', { value }));
  usePrevious.textContent = value;
  usePrevious.addEventListener('click', () => {
    if (row.classList.contains('done')) return;
    value.split('×').forEach((part, i) => (fields[i]!.textContent = part));
    confirmFields();
  });
  previous.replaceWith(usePrevious);
}

pauseButton.addEventListener('click', togglePause);
byId('b-m').addEventListener('click', () => changeRest(-15));
byId('b-a').addEventListener('click', () => changeRest(15));
byId('b-s').addEventListener('click', stopRest);

lockButton.hidden = false;
lockButton.addEventListener('click', () => {
  const locked = demo.classList.toggle('locked');
  demo.querySelector<HTMLElement>('.in')!.inert = locked;
  dock.inert = locked;
  // The label changes with the state, so aria-pressed would say it twice.
  lockButton.textContent = say(locked ? 'unlock' : 'lock');
  clearTimeout(skipTimer);
  if (locked) {
    notification.hidden = true;
    if (!isResting()) startRest(REST_SECONDS);
    else if (pausedLeft !== null) togglePause();
    skipTimer = window.setTimeout(skipToEnd, LOCK_WAIT_MS);
  } else updateNote();
  const box = demo.getBoundingClientRect();
  if (box.top > innerHeight * 0.75 || box.bottom < innerHeight * 0.25) demo.scrollIntoView({ block: 'center' });
});

setInterval(render, 250);
// The first rest starts when the preview scrolls into view.
new IntersectionObserver(
  ([entry], observer) => {
    if (!entry!.isIntersecting) return;
    observer.disconnect();
    if (!isResting()) startRest(107);
  },
  { threshold: 0.25 },
).observe(demo);

export {};
