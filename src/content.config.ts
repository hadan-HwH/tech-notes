import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { COVER_ICONS } from './lib/cover-art';

const posts = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/posts' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    date: z.coerce.date(),
    // 생략하면 글 ID로 만든 추상 망. 그림 파일 없이 표지 소재를 고른다.
    cover: z.enum(COVER_ICONS).optional(),
    tags: z.array(z.string()).default([]),
  }),
});

export const collections = { posts };
