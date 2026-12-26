/**
 * Learning progress, kept in this browser only (localStorage).
 *
 * - done: hrefs of lessons the learner has marked complete
 * - last: the lesson they opened most recently, for "Continue"
 * The path a learner is currently following lives in sessionStorage, so the
 * lesson bar shows only for lessons opened from a path.
 *
 * Browser-only: import from <script> tags, not from component frontmatter.
 */
const KEY = 'lwb-progress';
const ACTIVE_KEY = 'lwb-active-path';
export const CHANGE_EVENT = 'lwb-progress-change';

export interface Progress {
  done: string[];
  last?: { href: string; title: string; path?: string };
}

export function load(): Progress {
  try {
    const p = JSON.parse(localStorage.getItem(KEY) || '{}') as Partial<Progress>;
    return { done: Array.isArray(p.done) ? p.done : [], last: p.last };
  } catch {
    return { done: [] };
  }
}

function save(p: Progress) {
  try {
    localStorage.setItem(KEY, JSON.stringify(p));
  } catch {
    /* storage full or blocked: progress just isn't kept */
  }
  dispatchEvent(new CustomEvent(CHANGE_EVENT));
}

export const doneSet = () => new Set(load().done);

export function setDone(href: string, done: boolean) {
  const p = load();
  const set = new Set(p.done);
  if (done) set.add(href);
  else set.delete(href);
  save({ ...p, done: [...set] });
}

export function setLast(href: string, title: string, path?: string) {
  save({ ...load(), last: { href, title, path } });
}

export function setActivePath(slug: string) {
  try {
    sessionStorage.setItem(ACTIVE_KEY, slug);
  } catch {}
}

export function activePath(): string | null {
  try {
    return sessionStorage.getItem(ACTIVE_KEY);
  } catch {
    return null;
  }
}

/**
 * The lesson href for the page being viewed. Topics are keyed by their tab,
 * plus the #card anchor when a single concept is the lesson.
 */
export function currentLessonHref(loc: Location = location): string {
  const path = loc.pathname.replace(/\/+$/, '') || '/';
  if (path === '/topics') {
    const tab = new URLSearchParams(loc.search).get('tab');
    return tab ? `/topics?tab=${tab}${loc.hash}` : path;
  }
  return path;
}

/**
 * Wires up every element on the page marked with data attributes:
 *   [data-lesson-link]   an <a> to a lesson; records it as the last one opened.
 *                        data-path (optional) makes that path the active one.
 *   [data-lesson-toggle] a button that marks data-href complete or not.
 *   [data-lesson-row]    gets .is-done when data-href is complete.
 *   [data-path-progress] a path card or page: data-hrefs is a JSON list of its
 *                        lessons; fills [data-progress-bar], [data-progress-label],
 *                        and points [data-path-next] at the first lesson not done.
 */
export function wireProgress(root: ParentNode = document) {
  const paint = () => {
    const done = doneSet();
    root.querySelectorAll<HTMLElement>('[data-lesson-row]').forEach((row) => {
      const isDone = done.has(row.dataset.href!);
      row.classList.toggle('is-done', isDone);
      const toggle = row.querySelector<HTMLButtonElement>('[data-lesson-toggle]');
      if (toggle) {
        toggle.setAttribute('aria-pressed', String(isDone));
        toggle.setAttribute('aria-label', `${isDone ? 'Mark as not done' : 'Mark as done'}: ${toggle.dataset.title}`);
      }
    });
    root.querySelectorAll<HTMLElement>('[data-path-progress]').forEach((el) => {
      const lessons = JSON.parse(el.dataset.lessons || '[]') as { href: string; title: string }[];
      const count = lessons.filter((l) => done.has(l.href)).length;
      const pct = lessons.length ? Math.round((count / lessons.length) * 100) : 0;
      el.querySelectorAll<HTMLElement>('[data-progress-bar]').forEach((b) => (b.style.width = `${pct}%`));
      el.querySelectorAll<HTMLElement>('[data-progress-label]').forEach((b) => (b.textContent = `${count} of ${lessons.length} done`));
      el.querySelectorAll<HTMLElement>('[data-progress-pct]').forEach((b) => (b.textContent = `${pct}%`));
      const next = lessons.find((l) => !done.has(l.href));
      el.querySelectorAll<HTMLAnchorElement>('[data-path-next]').forEach((a) => {
        const label = a.querySelector('[data-next-label]');
        if (count === 0) {
          if (label) label.textContent = a.dataset.startText || 'Start path';
        } else if (next) {
          a.href = next.href;
          a.dataset.href = next.href;
          a.dataset.title = next.title;
          if (label) label.textContent = `Continue: ${next.title}`;
        } else if (label) label.textContent = 'Path complete · review it';
      });
    });
  };

  root.querySelectorAll<HTMLButtonElement>('[data-lesson-toggle]').forEach((btn) =>
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      setDone(btn.dataset.href!, !doneSet().has(btn.dataset.href!));
    })
  );

  root.addEventListener('click', (e) => {
    const a = (e.target as HTMLElement).closest<HTMLAnchorElement>('[data-lesson-link]');
    if (!a) return;
    const href = a.dataset.href || a.getAttribute('href')!;
    if (a.dataset.path) setActivePath(a.dataset.path);
    setLast(href, a.dataset.title || a.textContent!.trim(), a.dataset.path);
  });

  paint();
  addEventListener(CHANGE_EVENT, paint);
  addEventListener('storage', paint); // another tab changed progress
  addEventListener('pageshow', paint); // back/forward cache
}
