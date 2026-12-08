# balogunchris.com

Portfolio site of Christopher Balogun, Senior UX / Product Designer.

A plain static site (HTML, CSS, a little JavaScript) hosted on GitHub Pages at
https://www.balogunchris.com. No build step: edit the files and push to `main`.

```
index.html            Home
sav/index.html        Sav Money case study
umma/index.html       UMMA Foundation case study
openfair/index.html   Openfair case study
assets/img/           Images
assets/fonts/         Self-hosted Inter + Manrope
assets/site.css       Small fixes on top of the original styles
assets/site.js        Accordion, contact form, scroll reveal, carousels
CNAME                 Custom domain for GitHub Pages
```

The pages were converted from the original Framer site. The contact form sends
messages to balogunkrixus@gmail.com through FormSubmit (https://formsubmit.co);
the first submission triggers a one-time confirmation email that must be approved.

Preview locally: `python3 -m http.server` in this folder, then open http://localhost:8000.
