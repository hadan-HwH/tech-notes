import { getCollection, type CollectionEntry } from 'astro:content';
import { coverArt } from './cover-art';

export const SITE = {
  name: 'HYEWON HWANG',
  title: 'Tech Notes',
  description: '1인 창업자가 앱 · 인프라 · AI 영상을 만들며 고른 것과 그 이유를 적는 기술 블로그',
  author: 'Hyewon Hwang',
  github: 'https://github.com/hadan-HwH',
  linkedin: 'https://www.linkedin.com/in/%ED%98%9C%EC%9B%90-%ED%99%A9-18862134b/',
};

export type Post = CollectionEntry<'posts'>;

export const PROJECT_TAGS = ['위볼리'];

export const ROLE_TAGS = ['기획', '디자인', '프론트엔드', '백엔드', '인프라', 'AI'];

export const projectOf = (tags: string[]) => tags.find((t) => PROJECT_TAGS.includes(t));

export const rolesOf = (tags: string[]) => ROLE_TAGS.filter((r) => tags.includes(r));

export const orderTags = (tags: string[]) => [
  ...tags.filter((t) => PROJECT_TAGS.includes(t)),
  ...rolesOf(tags),
  ...tags.filter((t) => !PROJECT_TAGS.includes(t) && !ROLE_TAGS.includes(t)),
];

/** 오래된 글이 [01]. 목록은 최신순으로 돌려준다 */
export async function getPosts(): Promise<{ post: Post; no: number }[]> {
  const posts = (await getCollection('posts')).sort((a, b) => a.data.date.valueOf() - b.data.date.valueOf());
  return posts.map((post, i) => ({ post, no: i + 1 })).reverse();
}

export const pad = (n: number) => String(n).padStart(2, '0');

/** 처음 화면에 바로 그리는 글 수. 끝까지 내리면 이만큼씩 더 불러온다(/posts/page/<n>.json) */
export const PAGE_SIZE = 6;

/** 글 카드 한 장에 필요한 값(처음 화면 · 다음 쪽 JSON 이 같이 쓴다) */
export interface CardData {
  id: string;
  no: number;
  title: string;
  description: string;
  date: string;
  coverSvg: string;
  project?: string;
  roles: string[];
}

export const formatDate = (d: Date) =>
  `${d.getUTCFullYear()}.${pad(d.getUTCMonth() + 1)}.${pad(d.getUTCDate())}`;

/** 한국어 기술 글 기준 대략 분당 400자 */
export function readingMinutes(body: string | undefined): number {
  const text = (body ?? '')
    .replace(/```[\s\S]*?```/g, '')
    .replace(/<svg class="dg-svg"[\s\S]*?<\/svg>/g, '')
    .replace(/<[^>]+>/g, '')
    .replace(/[#>*_`\-\[\]()|]/g, '');
  return Math.max(1, Math.round(text.replace(/\s+/g, '').length / 400));
}

export const toCard = ({ post, no }: { post: Post; no: number }): CardData => ({
  id: post.id,
  no,
  title: post.data.title,
  description: post.data.description,
  date: formatDate(post.data.date),
  coverSvg: coverArt(post.id, post.data.cover),
  project: projectOf(post.data.tags),
  roles: rolesOf(post.data.tags),
});
