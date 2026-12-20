# Deploy notes — English Star

Static single-page PWA. No build step, no dependencies, no secrets.

- Host: GitHub Pages, repo `f1marzoug-create/english-star`, branch `main`, root `/`.
- URL: https://f1marzoug-create.github.io/english-star/
- Files served as-is: `index.html`, `styles.css`, `art.js`, `data.js`, `app.js`, `games.js`,
  `sw.js`, `manifest.webmanifest`, `icon-192.png`, `icon-512.png`, `icon-512-maskable.png`.

## How it was published
1. GitHub device-code approval (client `178c6fc778ccc68e1d6a`, scope `repo`).
2. `gh repo create f1marzoug-create/english-star --public --source=. --push`
3. `gh api -X POST repos/f1marzoug-create/english-star/pages -f 'source[branch]=main' -f 'source[path]=/'`
4. Wait for the Pages build, then check the live URL in a real browser at phone and TV width.

## Updating
Change files, bump `VERSION` in `sw.js` (so installed copies pick the new files up), commit, push.

## Constraints that must stay true
- No external requests: no CDN fonts, no image files, no analytics.
- No emoji as UI icons: inline SVG only (emoji render as empty boxes on devices without an emoji font).
- Works offline after the first load: everything is in the service-worker cache list.
- Free forever: GitHub Pages, public repo, no billing.
