#!/usr/bin/env python3
"""그림(arch.py) → 글 파일. python3 build-post.py 하면 SVG 를 다시 그려 글에 끼운다."""
import pathlib, subprocess
here = pathlib.Path(__file__).parent
subprocess.run(['python3', str(here / 'arch.py'), str(here)], check=True)
md = (here / 'post-template.md').read_text(encoding='utf-8')
for key, name in (('{{BEFORE}}', 'before.svg'), ('{{AFTER}}', 'after.svg')):
    md = md.replace(key, (here / name).read_text(encoding='utf-8'))
(here.parent.parent / 'src/content/posts/wevolley-infra-migration-3.md').write_text(md, encoding='utf-8')
print('글 파일 갱신')
