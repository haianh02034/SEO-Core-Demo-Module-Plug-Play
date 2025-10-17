# SEO Core (Mongo) – Monorepo

## Yêu cầu
- Node.js 18+
- MongoDB chạy local (`mongodb://localhost:27017`)

## Cách chạy
```bash
# dùng pnpm (khuyến nghị)
npm i -g pnpm

pnpm i
pnpm -C packages/api-core build
pnpm -C packages/repo-mongoose build

cd apps/server-mongo
pnpm i
pnpm start
```

API:
- `POST /api/core/posts` {title, content, status?}
- `GET /api/core/posts`
- `PUT /api/core/posts/:id/publish`

HTML tĩnh sinh tại: `public/posts/{slug}.html`
