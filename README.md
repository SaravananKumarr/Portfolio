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
├── index.html                    # Page markup (no inline scripts or styles)
├── style.css                     # All styles, including self-hosted @font-face rules
├── app.js                        # All site JavaScript
├── fonts/                        # Bangers, Chakra Petch, Chivo (SIL Open Font License 1.1)
├── 404.html / 404.css / 404.js   # Sends unknown URLs to the site's "Route not found" screen
├── .well-known/security.txt      # RFC 9116 vulnerability-reporting contact
├── Saravanan_Kumar_Resume.pdf    # Resume opened by the "Resume" buttons
├── og-image.png                  # 1200x630 preview image for shared links
├── favicon.svg                   # Browser tab icon
├── vercel.json                   # Security headers (CSP etc.)
├── .nojekyll
├── .gitignore
└── LICENSE                       # MIT
```

## Run locally
Open `index.html` in any browser. Nothing to install.

## Deployment
The site is hosted on **Vercel**, connected to this repository. Every push to `main` redeploys it automatically, usually within a minute; the result shows as the "Vercel" check on the commit. There is no build step: Vercel serves the files as they are.

## Security headers
`vercel.json` sends a strict Content Security Policy: every script, style and font comes from this site only, with no `'unsafe-inline'` and no third-party requests at all. It also sends `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy` and `Cross-Origin-Opener-Policy`. Check the result at https://securityheaders.com.

Rules for editing so nothing gets blocked:
- Put JavaScript in `app.js`, never in inline `<script>` blocks or `onclick=` attributes.
- Put CSS in `style.css`, never in `style="..."` attributes or `<style>` blocks. (Setting `element.style.x` from JavaScript is fine.)
- If you add something from another site (a script, font, image or embed), add its domain to the matching directive in `vercel.json`.

## Hidden CTF
The site contains a short capture-the-flag trail that ends at a hidden "vault" page. The vault only stores the flag's SHA-256 hash. Don't publish the solution here.

To change the flag: update the hash in the CTF block at the end of `app.js` and re-encode the last line of `.well-known/security.txt` (ROT13, then hex). Also renew `Expires` in `security.txt` before it passes.

## Contact
- Email: kumarsaravanan2005@gmail.com
- LinkedIn: https://www.linkedin.com/in/saravanan-k-94753b2b4
