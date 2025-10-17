import { Injectable } from '@nestjs/common';
import * as fs from 'fs';
import * as path from 'path';
import sanitizeHtml from 'sanitize-html';
import { PostModel } from '../posts/post.model';

function escapeHtml(text: string): string {
  const map: any = { '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;' };
  return text.replace(/[&<>"']/g, (m) => map[m]);
}

@Injectable()
export class HtmlService {
  constructor(private readonly opts: { publicDir: string; siteUrl: string; siteName?: string }){
    const postDir = path.join(opts.publicDir, 'posts');
    fs.mkdirSync(postDir, { recursive: true });
  }

  save(post: PostModel){
    const postDir = path.join(this.opts.publicDir, 'posts');
    const safe = sanitizeHtml(post.content, {
      allowedTags: sanitizeHtml.defaults.allowedTags.concat(['img','h1','h2','h3','pre','code','figure','figcaption']),
      allowedAttributes: { '*':['class','id','style'], a:['href','target','rel'], img:['src','alt','width','height','loading'] }
    });
    const html = `<!doctype html><html lang="vi"><head>
<meta charset="utf-8"/>
<meta name="viewport" content="width=device-width,initial-scale=1"/>
<title>${escapeHtml(post.metaTitle||post.title)}</title>
<meta name="description" content="${escapeHtml(post.metaDescription||'')}"/>
<link rel="canonical" href="${this.opts.siteUrl}/${post.slug}"/>
</head><body>
<main><article>
<h1>${escapeHtml(post.title)}</h1>
<div class="content">${safe}</div>
</article></main>
</body></html>`;
    const file = path.join(postDir, `${post.slug}.html`);
    fs.writeFileSync(file, html, 'utf8');
    return `/posts/${post.slug}.html`;
  }
}
