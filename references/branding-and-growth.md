# Open-Source Branding, README & Growth Polish

## 1. Adaptive Brand Logo (Light & Dark Mode)

Always render the README logo using `<picture>` so it stays crisp in both GitHub Light and Dark themes:

```html
<div align="center">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./docs/assets/logo-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset="./docs/assets/logo-light.svg" />
  <img src="./docs/assets/logo-light.svg" alt="brand logo" height="52" />
</picture>
</div>
```

## 2. Visual Asset Dimensions

| Asset | Target Size | Ratio | Notes |
| :--- | :---: | :---: | :--- |
| **README Hero Banner** | `1280×440` (`@2x` = `2560×880`) | ~2.9:1 | Shows brand logo, repo name, 1-line value prop, install command, and clean architecture flow |
| **GitHub Social Preview** | `1280×640` (`@1x`, `< 1 MB`) | 2:1 exact | Upload in GitHub `Settings -> General -> Social preview` so shared links on X/WeChat/Feishu show a rich card without cropping |
| **Platform Icon / Avatar** | `512×512` PNG (`< 100 KB`) | 1:1 | Verify rounded descenders/margins aren't clipped by `viewBox` |
| **Feature Preview Screenshots** | `1440×860` (`@2x`) | ~16:10 | Always inspect rendered screenshots visually before committing |

## 3. High-Conversion README Anatomy

1. **Centered Header**: Logo + Repo Name + 1-sentence value prop + flat-square badges (`Author`, `CI`, `Stars`, `Forks`, `PRs Welcome`, `License`) + language switch links + Hero Banner.
2. **Why It Exists (3–4 bullet pain points)**: State real problems immediately.
3. **Live Preview / Interactive Demo**: Screenshots + zero-dependency runnable demo command.
4. **Architecture Diagram**: Clean Mermaid flowchart.
5. **Quick Start & Install**: Copy-pasteable 1-line install & usage prompt.
6. **Repository Structure**: Concise annotated directory tree.
7. **Star History Chart** (light/dark adaptive `<picture>`):
   ```html
   <a href="https://www.star-history.com/#<owner>/<repo>&Date">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/svg?repos=<owner>/<repo>&type=Date&theme=dark" />
      <source media="(prefers-color-scheme: light)" srcset="https://api.star-history.com/svg?repos=<owner>/<repo>&type=Date" />
      <img alt="Star History Chart" src="https://api.star-history.com/svg?repos=<owner>/<repo>&type=Date" />
    </picture>
   </a>
   ```
8. **Contributing, Security & License** links.

## 4. GitHub Repository Discoverability

- Set a crisp 1-sentence GitHub Description (< 160 chars).
- Add 6–10 relevant Topics (`gh repo edit <owner>/<repo> --add-topic ...`).
- Verify `npx skills add <owner>/<repo> --list` right after publishing a Skill repo.
