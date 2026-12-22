# Saravanan Kumar — Portfolio

Personal portfolio of **Saravanan Kumar**: aspiring cybersecurity engineer, full-stack developer and AWS Certified Cloud Practitioner, studying B.Tech CSE (Cyber Security) at SRM Institute of Science and Technology, Tiruchirappalli.

Live site: https://portfolio-gules-psi-41.vercel.app

## Features
- Sunset sky with a three-layer parallax city skyline
- Original hooded "cyber guardian" character that swings in on page load
- Hanging security drone and circuit-trace hover effects
- Home, About, Projects and Experience pages (hash routing, no build step)
- Phone-style music player with five original tracks synthesised live using the Web Audio API (no audio files)
- Responsive layout with a mobile tab bar; respects reduced-motion settings

## Project structure
```
.
├── index.html                    # Page markup and styles
├── app.js                        # All site JavaScript (kept out of index.html so the CSP can block inline scripts)
├── 404.html / 404.js             # Sends unknown URLs to the site's "Route not found" screen
├── Saravanan_Kumar_Resume.pdf    # Resume opened by the "Resume" buttons
├── og-image.png                  # 1200x630 preview image for links shared on LinkedIn, WhatsApp, etc.
├── favicon.svg                   # Browser tab icon
├── vercel.json                   # Security headers (CSP, X-Frame-Options, etc.)
├── .nojekyll                     # Only matters if the site is ever served from GitHub Pages
├── .gitignore
└── LICENSE                       # MIT
```

## Run locally
Open `index.html` in any browser. Nothing to install.

## Deployment
The site is hosted on **Vercel**, connected to this repository. Every push to `main` redeploys it automatically, usually within a minute; the result shows as the "Vercel" check on the commit. There is no build step: Vercel serves the files as they are.

## Security headers
`vercel.json` sends a strict Content Security Policy (scripts only from this site, no inline scripts, fonts only from Google Fonts, no framing) plus `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy` and `Cross-Origin-Opener-Policy`. Check the result at https://securityheaders.com.

If you add a new outside resource (a script, font or image from another site), add its domain to the matching directive in `vercel.json`, or the browser will block it. Keep JavaScript in `app.js`, not in inline `<script>` blocks or `onclick=` attributes.

## Contact
- Email: kumarsaravanan2005@gmail.com
- LinkedIn: https://www.linkedin.com/in/saravanan-k-94753b2b4
