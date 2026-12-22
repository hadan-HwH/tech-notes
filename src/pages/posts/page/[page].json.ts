// 처음 화면 글 목록의 다음 쪽(2쪽부터). 1쪽은 처음 화면 HTML 에 들어 있다
import type { APIRoute, GetStaticPaths } from 'astro';
import { getPosts, PAGE_SIZE, toCard } from '../../../lib/site';

export const getStaticPaths = (async () => {
  const cards = (await getPosts()).map(toCard);
  const pages = Math.ceil(cards.length / PAGE_SIZE);
  return Array.from({ length: Math.max(0, pages - 1) }, (_, i) => {
    const page = i + 2;
    return {
      params: { page: String(page) },
      props: { cards: cards.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE), next: page < pages ? page + 1 : null },
    };
  });
}) satisfies GetStaticPaths;

export const GET: APIRoute = ({ props }) =>
  new Response(JSON.stringify(props), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
