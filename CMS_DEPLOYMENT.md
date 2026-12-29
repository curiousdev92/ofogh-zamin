# CMS deployment and migration

## Storage layout

The CMS uses `CMS_DATA_ROOT` (default `/var/lib/ofoghzamin` on Linux) with:

```text
content/<locale>/{products,mags,pages,settings}
uploads/
backups/
```

`CMS_UPLOADS_ROOT` overrides the uploads location and defaults to `<CMS_DATA_ROOT>/uploads`.
The browser receives only `/cms-media/<relative-path>` URLs.

## VPS setup

1. Install Node.js and pnpm, create the application user and directories:
   ```bash
   sudo mkdir -p /var/lib/ofoghzamin/{content,uploads,backups}
   sudo chown -R deploy:www-data /var/lib/ofoghzamin
   sudo chmod 750 /var/lib/ofoghzamin
   ```
2. Copy `.env.cms.example` to the process environment and replace every placeholder secret.
3. Build and deploy with GitHub Actions or a release checkout. Keep `/var/lib/ofoghzamin` outside the
   application checkout so GitHub deployments cannot overwrite CMS content or uploads.
4. Run Next.js with PM2 or systemd:
   ```bash
   pnpm install --frozen-lockfile
   pnpm build
   pm2 start pnpm --name ofogh-zamin -- start
   ```

## Nginx

Proxy normal application traffic to Next.js (default port 3000). `/cms-media/` can be served either
through Next.js or optionally as a read-only Nginx alias:

```nginx
location /cms-media/ {
    proxy_pass http://127.0.0.1:3000;
}

location / {
    proxy_pass http://127.0.0.1:3000;
    proxy_http_version 1.1;
    proxy_set_header Host $host;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
}
```

## Migration

Existing public site content remains source-controlled and unchanged. To migrate JSON or translation
content into CMS storage, create locale-specific JSON files under:

- `content/fa|en|ar/products/<id>.json`
- `content/fa|en|ar/mags/<id>.json`
- `content/fa|en|ar/pages/<id>.json`
- `content/fa|en|ar/settings/site.json`
- `content/fa|en|ar/translations.json`

Migrate uploads into `uploads/<folder>/` and use `/cms-media/<relative-path>` in CMS JSON.

## Backups and upgrades

The CMS creates JSON backups before overwriting or deleting JSON. Deployments must exclude
`CMS_DATA_ROOT` and `CMS_UPLOADS_ROOT` from replacement/removal operations. Back up both paths
and restore them independently of application releases.
