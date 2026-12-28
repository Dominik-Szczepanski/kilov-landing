/** Turns the week into tabs. Without JavaScript all seven descriptions stay visible. */
const list = document.querySelector<HTMLElement>('.days')!;
const days = [...list.querySelectorAll<HTMLButtonElement>('.day')];
const panelOf = (day: HTMLButtonElement) => document.getElementById(`d-${day.dataset.day}`)!;

function select(selected: HTMLButtonElement) {
  for (const day of days) {
    const isSelected = day === selected;
    day.setAttribute('aria-selected', String(isSelected));
    day.tabIndex = isSelected ? 0 : -1;
    panelOf(day).hidden = !isSelected;
  }
}

list.setAttribute('role', 'tablist');
days.forEach((day, i) => {
  const panel = panelOf(day);
  day.id = `t-${day.dataset.day}`;
  day.setAttribute('role', 'tab');
  day.setAttribute('aria-controls', panel.id);
  panel.setAttribute('role', 'tabpanel');
  panel.setAttribute('aria-labelledby', day.id);

  day.addEventListener('click', () => select(day));
  day.addEventListener('keydown', (event) => {
    const target = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: days.length - 1 }[event.key];
    if (target === undefined) return;
    event.preventDefault();
    const next = days[(target + days.length) % days.length]!;
    select(next);
    next.focus();
  });
});

select(days.find((day) => day.dataset.day === 'so')!);
list.closest<HTMLElement>('.widget')!.dataset.ready = '';

export {};
