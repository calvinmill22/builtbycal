# Built By Cal — Portfolio website

Personal technical portfolio for Calvin Miller. Responsive static HTML/CSS/JS, no framework or API keys. Built for GitHub Pages at **https://builtbycal.com**.

## Local preview

Open `index.html` in a browser, or run `python -m http.server 8000` in this directory.

## Deployment

Publish this repository from the `main` branch and `/(root)` via **Settings → Pages** in GitHub. The `CNAME` file sets `builtbycal.com` as the intended custom domain. Configure the DNS records at Spaceship; verify the domain in GitHub's user-level Pages settings. Enable HTTPS after a certificate is provisioned.

## Professional email

The public contact address is configured as `calvin@builtbycal.com` in `site-config.js`. Mailbox administration stays with the email provider.

## Projects

The portfolio includes RoadBoxOS / AtomicOS, Artemis, CalFlix, Watchtower, and Pantry Tracker. The recruiter portal at `employers/` includes focused resumes, a complete career history and text downloads. Watchtower links to its own public source repository.

## Deployment model

The site is static and hosted on GitHub Pages. CalFlix service reports are published as read-only JSON files by the private automation bridge.

## Recruiter-facing portfolio maintenance

Keep existing public URLs stable. Update both HTML and ATS text versions of resumes. Use print-friendly resume views to export PDFs. Public examples must use sanitized data, not employer records or private network details. Submit sitemap.xml to Google Search Console and Bing Webmaster Tools after verifying domain ownership. Optional analytics: choose a cookieless aggregate provider, verify its privacy policy, update the site's privacy disclosure and avoid identifying individual visitors. No analytics provider has been activated.
