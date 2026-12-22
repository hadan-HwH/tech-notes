// About · Projects 시트(참고 사이트 방식): 아래에서 올라오고 뒤 화면은 어둡게 흐려진다.
// 글은 줄마다 조금씩 늦게, 왼쪽부터 타자 치듯 채워진다. 닫기는 [−] · 흐린 바탕 · Esc
import { calm, decode } from './fx';

const CLOSE_MS = 320;

/** 글자를 한 자씩 감싼다. 화면 읽기 도구는 숨긴 원문을 읽는다 */
function prepare(sheet: HTMLElement): void {
  for (const el of sheet.querySelectorAll<HTMLElement>('.type')) {
    if (el.dataset.ready) continue;
    el.dataset.ready = '1';
    const text = (el.textContent ?? '').replace(/\s+/g, ' ').trim();
    const sr = document.createElement('span');
    sr.className = 'sr-only';
    sr.textContent = text;
    const shown = document.createElement('span');
    shown.setAttribute('aria-hidden', 'true');
    for (const c of Array.from(text)) {
      const ch = document.createElement('span');
      ch.className = 'ch';
      ch.textContent = c;
      shown.append(ch);
    }
    el.replaceChildren(sr, shown);
  }
}

/** 글자마다 나타날 때: 덩어리 순서 + 줄 번호 + 줄 안 위치 */
function schedule(sheet: HTMLElement): void {
  let start = 140;
  for (const el of sheet.querySelectorAll<HTMLElement>('.type')) {
    let line = -1;
    let col = 0;
    let top = -Infinity;
    for (const ch of el.querySelectorAll<HTMLElement>('.ch')) {
      if (ch.offsetTop > top + 2) {
        top = ch.offsetTop;
        line += 1;
        col = 0;
      }
      ch.style.animationDelay = `${start + line * 70 + col * 14}ms`;
      col += 1;
    }
    start += 110;
  }
  sheet.querySelectorAll<HTMLElement>('.rise-in').forEach((el, i) => {
    el.style.animationDelay = `${start + i * 70}ms`;
  });
}

export function initSheets(): void {
  const root = document.documentElement;

  const open = (sheet: HTMLDialogElement) => {
    if (sheet.open) return;
    prepare(sheet);
    sheet.showModal();
    // 뒤 페이지 스크롤을 막는다. 스크롤바가 자리를 차지하는 화면이면 그만큼 비워서 옆으로 밀리지 않게
    const gap = innerWidth - root.clientWidth;
    if (gap > 0) root.style.paddingRight = `${gap}px`;
    root.classList.add('is-locked');
    sheet.querySelector('.sheet-body')?.scrollTo(0, 0);
    if (!calm()) {
      schedule(sheet);
      sheet.classList.remove('is-typing');
      void sheet.offsetWidth;
      sheet.classList.add('is-typing');
      const title = sheet.querySelector<HTMLElement>('.panel-title');
      if (title) decode(title);
    }
    // 닫힌 모양을 한 장 그린 뒤에 열어야 올라오는 움직임이 보인다
    requestAnimationFrame(() => requestAnimationFrame(() => sheet.classList.add('is-open')));
  };

  const close = (sheet: HTMLDialogElement) => {
    if (!sheet.open || sheet.dataset.closing) return;
    sheet.dataset.closing = '1';
    sheet.classList.remove('is-open');
    setTimeout(
      () => {
        sheet.close();
        sheet.classList.remove('is-typing');
        delete sheet.dataset.closing;
        root.classList.remove('is-locked');
        root.style.paddingRight = '';
      },
      calm() ? 0 : CLOSE_MS,
    );
  };

  for (const trigger of document.querySelectorAll<HTMLElement>('[data-sheet]')) {
    trigger.addEventListener('click', () => {
      const sheet = document.getElementById(trigger.dataset.sheet ?? '');
      if (sheet instanceof HTMLDialogElement) open(sheet);
    });
  }

  for (const sheet of document.querySelectorAll<HTMLDialogElement>('dialog.sheet')) {
    sheet.addEventListener('cancel', (event) => {
      event.preventDefault();
      close(sheet);
    });
    sheet.addEventListener('click', (event) => {
      if ((event.target as Element).closest('[data-close]')) {
        close(sheet);
        return;
      }
      // 시트 바깥(흐린 바탕)을 누르면 닫는다
      const box = sheet.getBoundingClientRect();
      if (event.clientY < box.top || event.clientX < box.left || event.clientX > box.right) close(sheet);
    });
  }
}
