import { Injectable } from '@nestjs/common';
import * as fs from 'fs';
import * as path from 'path';

@Injectable()
export class SitemapService {
  constructor(private readonly opts:{ publicDir:string; siteUrl:string }){}
  write(urls: { loc: string; lastmod?: string }[]){
    const body = urls.map(u=>`  <url>\n    <loc>${u.loc}</loc>\n    <lastmod>${(u.lastmod||new Date().toISOString()).slice(0,10)}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>0.8</priority>\n  </url>`).join('\n');
    const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>`;
    const file = path.join(this.opts.publicDir, 'sitemap.xml');
    fs.writeFileSync(file, xml, 'utf8');
    return '/sitemap.xml';
  }
}
