# Journal - g (Part 1)

> AI development session journal
> Started: 2026-05-23

---

## 2026-05-24

- Fixed the repo's npm cache path by adding `.npmrc` with `cache=.npm-cache`, so local scripts no longer depend on the Windows user cache path that was throwing `EPERM`.
- Verified the fix by rerunning `npm run check` and `npm run smoke:routes` without `npm_config_cache` overrides.

