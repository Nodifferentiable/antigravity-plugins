## Summary

<!-- Briefly explain what this PR changes and why. Link related issues (e.g. Fixes #123). -->

## Checklist

- [ ] Target branch is `dev` (only release PRs from `dev` or urgent `hotfix/*` PRs target `main`)
- [ ] Ran `npm test`, `npm run catalog:check`, and `node scripts/suite.mjs doctor --json`
- [ ] Confirmed zero plaintext secrets, personal emails (`@`), or local machine paths in diff
- [ ] Updated `README.md` / `README.zh-CN.md` / `docs/` if presets, CLI flags, or catalog entries changed
