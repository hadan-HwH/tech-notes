// 처음 화면 글 목록: 끝에 가까워지면 다음 쪽(/posts/page/<n>.json)을 받아 카드를 붙인다. 글 목록 페이지는 따로 없다

import type { CardData } from '../lib/site';
import { isLongHead, splitTitle } from '../lib/title';

export function morePosts(): void {
  const list = document.querySelector<HTMLElement>('.cards[data-next]');
  const sentinel = document.querySelector<HTMLElement>('.more');
  const template = document.querySelector<HTMLTemplateElement>('#card-template');
  if (!list || !sentinel || !template) return;

  let next = Number(list.dataset.next);
  let busy = false;

  const build = (c: CardData): HTMLElement => {
    const card = template.content.firstElementChild!.cloneNode(true) as HTMLAnchorElement;
    card.href = `/posts/${c.id}/`;
    card.classList.add('is-new');
    const cover = card.querySelector<HTMLElement>('.cover')!;
    cover.style.viewTransitionName = `cover-${c.id}`;
    // Static markup from our build-only numeric generator; no client-side artwork generation.
    cover.insertAdjacentHTML('afterbegin', c.coverSvg);
    const [no, date] = card.querySelectorAll('.cover-meta > span');
    no.textContent = `[${String(c.no).padStart(2, '0')}]`;
    date.textContent = c.date;
    const tagLine = card.querySelector<HTMLElement>('.card-tags')!;
    const tag = (text: string, project = false) => {
      const span = document.createElement('span');
      span.textContent = `#${text}`;
      if (project) span.className = 'is-project';
      return span;
    };
    tagLine.replaceChildren(...(c.project ? [tag(c.project, true)] : []), ...c.roles.map((r) => tag(r)));
    tagLine.hidden = tagLine.childElementCount === 0;
    const title = card.querySelector<HTMLElement>('.cover-title')!;
    const { head, sub } = splitTitle(c.title);
    title.querySelector('.cover-head')!.textContent = head;
    title.querySelector('.cover-sub')!.textContent = sub;
    title.classList.toggle('is-long', isLongHead(head));
    title.style.viewTransitionName = `title-${c.id}`;
    card.querySelector('.card-desc')!.textContent = c.description;
    return card;
  };

  const seen = new IntersectionObserver(
    (entries) => {
      if (entries.some((e) => e.isIntersecting)) void load();
    },
    { rootMargin: '0px 0px 800px 0px' },
  );

  const load = async () => {
    if (busy || !next) return;
    busy = true;
    list.setAttribute('aria-busy', 'true');
    try {
      const res = await fetch(`/posts/page/${next}.json`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const page: { cards: CardData[]; next: number | null } = await res.json();
      list.append(...page.cards.map(build));
      next = page.next ?? 0;
    } catch (error) {
      // 실패하면 다음에 끝에 닿을 때 다시 해 본다
      console.warn('[posts] 다음 글을 불러오지 못했습니다', error);
      busy = false;
      list.removeAttribute('aria-busy');
      return;
    }
    busy = false;
    list.removeAttribute('aria-busy');
    if (!next) {
      seen.disconnect();
      sentinel.remove();
      return;
    }
    // 붙인 뒤에도 끝이 보이면(긴 화면) 바로 한 쪽 더
    seen.unobserve(sentinel);
    seen.observe(sentinel);
  };

  seen.observe(sentinel);
}
