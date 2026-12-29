# Snackua site — notes for Claude

Canonical site: **https://snackua.com** — an Expo SDK 54 / React-Native-Web single-page app exported to **GitHub Pages**. Content lives in `content/*.json`; screens in `app/*.tsx`. Build/SEO pipeline: `scripts/copy-assets.js` → `scripts/build-blog.js` → `scripts/verify-seo.js`.

## Before shipping any change

```bash
npm test && npm run build:web && npm run verify:seo
```

All three must pass. Then branch off `origin/main`, commit, push, open a PR, let CI build, squash-merge, and the deploy Action runs on `main` (~1.5 min to live).

## CI / PR checks — never foreground-poll (owner rule)

Repeated `sleep N && gh pr checks` loops in the foreground burn tokens on every round-trip. **Don't watch a PR that way.** Instead:

- Run **one** `run_in_background` check (it notifies when done and costs nothing while waiting), or poll **inside a single background shell loop** that merges once the build goes green. A `/loop` at **~10-minute** intervals is fine for longer waits.
- After merging, **do not poll the deploy** — just say it's deploying (~1.5 min to live) and move on. The owner checks the live site.
- Builds here reliably pass (content + static export), so one check is enough.
- Fully hands-off option, only if the owner says yes: `gh pr merge <n> --auto --squash --delete-branch` (GitHub merges when the check goes green).

## House style (see the owner's memory for detail)

- Premium, English-only voice (Fraunces serif + bronze/ivory). **No Hindi/Devanagari.** Light theme only.
- The **pack is authoritative** for ingredients (~12 on the box). Never claim "only three" or "six" as the full list. Say **palm jaggery** (not plain jaggery) for the product.
- Keep claims honest: we **bake** (not fry) and use **ghee** (not oil); we do **not** bake/distribute fresh-to-order, so avoid "baked fresh" / "made fresh" for the product (shelf-life "stays fresh" and "sealed fresh" packaging are fine).
