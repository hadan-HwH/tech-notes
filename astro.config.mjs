// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// 도메인을 정하면 SITE_URL 만 바꾼다(검색 등록 · RSS · 대표 주소가 이 값을 따른다)
const site = process.env.SITE_URL ?? 'https://blog.sub-co.com';

export default defineConfig({
  site,
  integrations: [sitemap()],
  // 기본값(localhost)은 이 맥에서 IPv6(::1)에만 열려 127.0.0.1 로는 안 열린다. IPv4 로 열면 둘 다 된다
  server: { host: '127.0.0.1' },
  build: {
    // CSS 가 작아서 HTML 에 넣는다: 렌더를 막는 요청이 없다
    inlineStylesheets: 'always',
  },
  vite: {
    // 공통 스크립트(약 5KB)도 HTML 에 넣는다: 따로 받는 파일이 없다
    build: { assetsInlineLimit: 8192 },
  },
  markdown: {
    shikiConfig: {
      themes: { dark: 'github-dark-default', light: 'github-light-default' },
      defaultColor: 'dark',
      wrap: false,
    },
  },
});
