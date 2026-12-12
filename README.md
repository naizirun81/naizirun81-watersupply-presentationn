# Bringing Water Up the Mountain: interactive presentation

19 slides: a cover (title, presenter, place and date), the 17 pages built from
`Water_Supply_Presentation_Material_TL.pdf`, and a slide on electric power for the pumps (slide 11). In English or Korean (한국어). Runs offline on any modern browser.

## Open it

- **Laptop:** double-click `index.html` (Chrome or Edge). No internet needed.
- **Phones and tablets (same Wi-Fi):** double-click `serve.cmd` on the laptop (needs Node.js), then open the
  "Phone / tablet" address it prints, e.g. `http://192.168.1.20:8000`.

## Present it

| Key | Action |
|---|---|
| → · Space · PageDown · click | Next step / slide (clickers work) |
| ← · PageUp | Previous |
| Home / End | First / last slide |
| L | English ↔ Korean. Keeps your place. Remembered. Or open `index.html?lang=ko` / `?lang=en` |
| F | Fullscreen |
| P | Projector mode (bigger text, stronger lines, no on-screen buttons). Remembered. Or open `index.html?mode=projector` |
| D | Draft / final (amber highlight on missing values) |
| S | Speaker notes window with timer (PC). In Korean it shows the Korean note with the English original below |
| O · Esc | Overview of all slides (PC) |

Phones and tablets: swipe left/right, or use the Prev / Next buttons. The **EN | 한국어** button switches language.
`index.html#9` opens slide 9.

## Fill in missing values

Edit **`js/data.js` only**, save, and reload. Every `null` shows as `[ ]` on the slides.

- The cover shows `meta.presenter` (Ray Silva) and "South Korea, <date>". `meta.date: null` shows today's date,
  written in the chosen language; write a date in quotes to fix it.
- Place: Village Omelai, Suco Molop, Municipality Bobonaro (`location`). The funder wording on every slide
  comes from `location.suco`: the project has three funding sources: people from Suco Molop who work in South Korea, donors (`funding.donor`), and the Government of Timor-Leste (BTL).
- Power (slide 11): water source = EDTL grid + solar or wind, mid-mountain station = solar + wind, village =
  EDTL grid + solar. Set `system.sourceRenewable` to "solar" or "wind" once chosen for the water source. The slide animates the mountain: each station powers up in turn, then a night with no wind shows the tanks keeping the water flowing.
- Totals (slide 12), the monthly total (slide 13), storage days (slide 9), months needed (slide 14) and the
  "Data Still Needed" checklist (slide 18) are calculated automatically. A total stays `[ ]` until every
  value it needs is filled in.

## Korean text

The Korean is a translation of the English material, kept in `js/i18n.js` (one entry per `data-i18n` key in
`index.html`). **Have a native Korean speaker read it before the event.** Sources keep their original titles.

## Change the design

Styles live in `css/input.css` (Tailwind CSS v4). After editing it, rebuild `css/output.css`:

```
cd tools
npm install        # first time only
npm run build:css
```

Slides are numbered by their order in `index.html`. Links between slides ("see Slide 9", citations, the
checklist) point at a slide's `data-id`, so the numbers stay right if a slide is added or moved.

## Check it

- `tests.html`: calculation and date tests (open in a browser; all should say PASS).
- `cd tools && npm run qa`: headless Edge runs the tests, the functional and language scenarios, and 18 screen
  sizes from 360 px phones to 4K and projector mode, in both languages.

## Publish online (e.g. Netlify)

Netlify can float a "Powered by Netlify" badge in the bottom-right corner, over the slide buttons. Switch it off in
Netlify: Project configuration > General > Powered by Netlify badge.

## Copy to a USB drive

Copy the whole `presentation` folder **without `tools/`**. Keep the PDF material alongside as a backup.
