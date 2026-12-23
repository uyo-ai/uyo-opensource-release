## Summary

<!-- Describe what this PR changes and why. -->

## Checklist

- [ ] Platform rules remain modular (`--platforms=...` / `--platform ...`) without hardcoding one marketplace onto others
- [ ] Zero external runtime dependencies added to `scripts/`
- [ ] `npm test` and `npm run audit:self` pass with zero errors and zero warnings
- [ ] Zero private keys, emails, unregistered brands, or local filesystem paths
