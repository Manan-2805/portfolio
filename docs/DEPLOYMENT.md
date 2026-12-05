# GitHub Pages deployment

The public portfolio is hosted at [the GitHub Pages project address](https://manan-2805.github.io/portfolio/). All runtime files are static and asset links are relative to the project path. Public GitHub Pages supplies hosting without a paid service.

After explicit owner approval, land the verified version on `main`. In repository **Settings → Pages → Build and deployment**, select **GitHub Actions** as the source. Protect the `github-pages` environment so only `main` can deploy. Run **Publish approved main to GitHub Pages** manually against `main`. [GitHub Pages custom workflows](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)

The workflow reuses the quality checks first. It stages only `index.html`, `assets/`, `scripts/`, and `styles/`, then uploads the static artifact with the official Pages action. Deployment permissions are limited to the deploy job. Branch pushes and pull requests run checks independently and cannot deploy. The deployment concurrency group prevents two deployment jobs from mutating Pages together.

GitHub Pages controls the origin-level `/robots.txt`; a file at `/portfolio/robots.txt` cannot set that crawl policy. Sharing metadata uses the existing site address. The crawlers and the new Pages deployment remain untested because V3 is local. [Robots file scope](https://developers.google.com/crawling/docs/robots-txt/create-robots-txt)
