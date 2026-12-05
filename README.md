# thflabs.com

The website of Texas High Frequency LLC. Plain HTML, one stylesheet and two small scripts.

## What is where

| File | Job |
| --- | --- |
| `index.html` | The home page. Search engines may list it. |
| `portal.html` | Sends old links to the portal on to `portal.thflabs.com`. |
| `404.html` | What a visitor sees at an address the site does not have. |
| `styles.css` | The one stylesheet. |
| `pictures.js` | Draws the illustrations on the home page. They are pictures, not results. |
| `contact.js` | Sends the contact form to `/api/contact`. |
| `assets/` | The logo images. |

## How it reaches people

- GitHub Pages publishes the `main` branch as it is. There is no build step.
- Cloudflare sits in front at `thflabs.com`. A Cloudflare Worker there passes pages through and
  answers `/api/contact`, which is where the contact form goes. That Worker's code is not in this
  repository.
- The same pages are also at `thf-labs.github.io`. The contact form cannot send from there, so the
  home page sends a visitor at that address on to `thflabs.com`.

## The investor portal

The portal is not in this repository. It is at `https://portal.thflabs.com`, a separate Cloudflare
Worker that lets in only people who are signed in and on its list. Its code is private, in
`signalshopper/signalshopper-workspace` under `thf-ai-portal/worker/`.

The app that used to be published from this repository is kept on the branch `before-thflabs-site`.

## Try it on your computer

```bash
python3 -m http.server 8080
```

Then open http://localhost:8080. The contact form will not send from there.
