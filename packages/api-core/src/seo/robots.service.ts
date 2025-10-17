import { Injectable } from '@nestjs/common';
import * as fs from 'fs';
import * as path from 'path';

@Injectable()
export class RobotsService {
  constructor(private readonly opts:{ publicDir:string; siteUrl:string }){}
  write(){
    const txt = `User-agent: *\nAllow: /\n\nDisallow: /admin/\nDisallow: /api/\n\nSitemap: ${this.opts.siteUrl}/sitemap.xml\n`;
    const file = path.join(this.opts.publicDir, 'robots.txt');
    fs.writeFileSync(file, txt, 'utf8');
    return '/robots.txt';
  }
}
