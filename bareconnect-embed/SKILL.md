---
name: bareconnect-embed
description: Build a hand-made single-file page (landing page, shop home, campaign page) that works when pasted into a Bareconnect BareX Custom Code section or full-page embed, or audit and fix someone's existing HTML/CSS/JS for it. Use when creating a new embed page, when asked whether existing code will work in a Bareconnect code section, or when a page looks or behaves differently inside the builder than on its own - host colours or fonts leaking in, the page spilling off the right edge in the editor or on a phone, modals opening in the wrong place, the phone menu not opening, animations frozen, or the page going unstyled or blank after saving.
---

# Building pages for the Bareconnect builder

A page you paste into a BareX **Custom Code** section is not hosted the way a file on its own server is.
Assume four things from the start:

- The builder's CSS styles your bare elements.
- It wraps your page in sections that may be narrower than the window, flex or grid children, or
  transformed.
- It may insert your HTML after the browser has finished loading, or run your script before the HTML exists.
- It stores your code inside a JSON page record, so some characters do not survive a save.

Every rule below comes from a real page breaking live. Follow the order of work near the end for a new page, and
**Audit an existing page** at the very end when someone brings their own code.

Ready-made blocks that follow these rules are in [`snippets/`](./snippets); copy-paste prompts are in
[`PROMPTS.md`](./PROMPTS.md) and [`AUDIT.md`](./AUDIT.md).

Throughout, `my-` stands for your page's prefix. Pick a short one per page (`lp-`, `shop-`, `sj-`).

## 0. Size by the block, never the window

**The page gets the width of the block the builder puts it in, not the browser window's width.** In
the editor, side panels shrink the canvas (a 1440px laptop may give you 1000px, or 390px in the phone
preview). On the live site the page may sit in a padded section or a flex wrapper.

`@media (max-width: …)` and `vw` read the window, so the page picks its desktop layout for a 390px
space and spills off the right edge. Instead:

1. **Every width breakpoint is a container query.** Wrap the content in an inner element that is the
   container:

   ```css
   .my-root .my-cq { container: my / inline-size; }
   @container my (max-width: 560px) { .my-root .my-hero h1 { font-size: clamp(42px, 12.4cqi, 56px); } }
   ```

2. **Use `cqi`, not `vw`**, for anything that scales with width. `cqi` is 1% of the container's width.
3. **The container can't style itself from its own size.** Put page-wide rules on its children:
   `@container my (max-width: 560px) { .my-cq > * { font-size: 14px; } }`.
4. **Add a sizer so the page fills its block and never more.** Containment means the content no
   longer gives the page a width, so a wrapper that sizes to its content collapses the page to 0px.
   Put a sizer before the container with a huge preferred width and a tiny minimum:

   ```html
   <div class="my-root" id="my-site"><div class="my-sizer" aria-hidden="true"></div><div class="my-cq"> …page… </div></div>
   ```
   ```css
   .my-root { width: 100%; min-width: 0; max-width: 100%; }
   .my-root .my-sizer { display:block; height:0; overflow:hidden; visibility:hidden; font-size:40px; line-height:0; }
   .my-root .my-sizer::before { content: "x x x x x x x x x x x x x x x x x x x x x x x x x x x x x x x x x x x x x x x x"; }
   .my-root:not(.my-portal) { overflow-x: clip; }
   ```

5. **Keep `@media` only for what belongs to the screen:** `prefers-reduced-motion`, height (a phone
   turned sideways), and anything fixed to the screen such as a modal moved to `<body>` (section 5).
6. **In JS, measure the page, not the window:** `root.clientWidth < 1080`, not `innerWidth < 1080`.

**Flex and grid wrappers.** A flex or grid child is as wide as its content by default, so one long
horizontal row (a product carousel, a ticker) can widen the whole page past the phone screen. Give
any horizontal scroll row `contain: inline-size`, and give flex and grid children that hold text or
rows `min-width: 0`.

**Test in a narrow canvas, not just a narrow window.** Load the page in a 1440px window inside flex
wrappers 1000, 760 and 390px wide, and check the page's width **equals** the wrapper's width. Check
"equals", because "not wider" also passes when the page has collapsed to 0.

## 1. Namespace everything

- Prefix every class with `my-` and every CSS custom property with `--my-`. That covers CSS, HTML
  `class=""`, and JavaScript strings (`classList`, `querySelector`, `closest`, HTML built in strings).
- Prefix IDs, data attributes your scripts query, and URL parameters. The host may use the same names.
- Afterwards, list every class on the live page and check none are unprefixed:

  ```js
  const s=new Set();document.querySelectorAll('[class]').forEach(e=>e.getAttribute('class').split(/ +/).forEach(k=>k&&!k.startsWith('my-')&&s.add(k)));
  ```

## 2. One root that paints itself, no reset

Wrap the whole page in one root that sets its own background and text colour, plain hex first and
`oklch` second so older browsers still get a colour:

```css
.my-root{position:relative;isolation:isolate;background-color:#07140E;background-color:oklch(16% 0.022 158);
  color:#EAEDE2;font-family:var(--titleFontFamily,"Inter"),system-ui,sans-serif}
.my-root :where(h1,h2,h3,h4,p,li,summary,td,label){color:inherit;font:inherit;line-height:inherit;letter-spacing:inherit}
.my-root :where(a){color:inherit;text-decoration:none}
.my-root :where(button){background:none}
```

`:where()` keeps those rules at the weight of a single class: they beat the host's `h2{color:#111}`
but never your own component classes, as long as they come first in your CSS. Define design tokens
on `:root, .my-root`.

**Don't write a CSS reset.** Bareconnect already ships one. Guard only against the theme: it sets
heading colour and line height (`h1,h2,h3,h4{color:var(--color-contrast-higher)}`) and an `h3` size.
Without an `inherit` guard, headings inside a dark card go dark-on-dark. About six lines is enough.

## 3. Use the host's font

The builder already loads the store's font and exposes it as `var(--titleFontFamily)`. Use it with a
fallback and drop your own download of that font:

```css
--my-sans: var(--titleFontFamily,"Inter"),system-ui,sans-serif;
```

- The builder gives you one font variable. If the design uses a second font, keep a Google Fonts
  link for that family only.
- Tell the store owner which font and weight to choose in the builder. If the builder loads only
  400/700, a 900 headline looks thin or faked-bold.
- Anything that must keep its own font (an app mockup inside a phone frame) must not read
  `--titleFontFamily`.
- Canvas text can't read CSS variables. Read the resolved font with `getComputedStyle(el).fontFamily`.

## 4. No iframes

Draw animations in the page itself, on a `<canvas>` inside its section, with styles scoped under the
prefix. When moving an iframe's script in: re-point lookups at prefixed IDs, replace `postMessage`
with direct calls, and replace `document.body.classList` with a class on the animation's container.

## 5. Modals, menus and anything `position:fixed`

A host section with `transform`, `filter` or `will-change` makes `fixed` position against that
section instead of the screen, so a modal opens halfway down the page.

Best fix: use the native **`popover`** attribute (or `<dialog>` with `showModal()`). Popovers sit in
the browser's top layer, so no host transform can trap them.

Otherwise, on load, move every overlay to the end of `<body>` inside a holder that keeps your styles
but draws nothing itself:

```js
var p=document.createElement('div');p.className='my-root my-portal';
['my-modal','my-menu'].forEach(function(id){var m=document.getElementById(id);if(m)p.appendChild(m);});
document.body.appendChild(p);
```
```css
.my-root.my-portal{display:contents;background:none}
.my-portal .my-modal{z-index:2147483000}   /* above the builder's own controls */
```

## 6. Scroll lock and sticky nav

- Lock scrolling on `<html>`, never `<body>`. With `body{overflow:hidden}` the body becomes the
  scroll container and a sticky nav jumps back to the top. Give each overlay its own lock class so
  closing one never unlocks another. With a popover: `html:has(#my-menu:popover-open){overflow:hidden}`.
- Place the phone menu under wherever the nav really is (`nav.getBoundingClientRect().bottom`), cap
  its height to what's left of the screen, and let it scroll inside itself.
- Show the full link bar only where it fits on one line (`white-space:nowrap`); switch to the burger
  before links start wrapping.

**Ask before building:** is the store using Bareconnect's built-in navbar? If yes, the page has no
navbar markup, styles or menu script at all; it starts at the hero.

## 7. Background and scroll effects

- No full-screen `position:fixed` canvas driven by `window.scrollY`. The builder may have its own
  scroll box. Draw the effect inside its section (`position:absolute; inset:0`).
- Measure scroll as `-section.getBoundingClientRect().top`, and listen with
  `document.addEventListener('scroll', fn, {passive:true, capture:true})` to catch any scroll container.
- Pause loops when the section is off screen (`IntersectionObserver`) or the tab is hidden.
- Advance animations by elapsed time, not per frame, so phones in low-power mode at 30fps run at the
  same speed.

## 8. The HTML may arrive late, or the script may run first

Anything waiting for `DOMContentLoaded` may never run, and the first `querySelector` may return
`null`. Wait for the DOM **and** your page root:

```js
function myReady(f){
  var done=false;
  function go(){ if(done||!document.getElementById('my-site')) return false; done=true; f(); return true; }
  function wait(){ if(go()) return; var mo=new MutationObserver(function(){ if(go()) mo.disconnect(); }); mo.observe(document.documentElement,{childList:true,subtree:true}); }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',wait); else wait();
}
```

Start anything heavy or third-party (analytics, motion libraries) only after the window's `load`
event, with a safety net in case a slow asset stalls it:

```js
function myOnLoad(f){ var done=false; function go(){ if(done) return; done=true; f(); }
  if(document.readyState==='complete') go(); else { window.addEventListener('load',go); setTimeout(go,4000); } }
```

## 9. Zero size at start

When your script runs, a canvas may still be 0 x 0. Guard the layout code and let a `ResizeObserver`
call it again once the element has a size, or the animation crashes or seems to start late.

## 10. Links and icons

- In-page links as `/#section` when the page is served at the store root. They won't work from disk,
  so test through a local server (`python3 -m http.server`).
- Give every SVG icon its own size: `xmlns`, `width`/`height`, a `viewBox`, and an inline
  `style="display:block;width:20px;height:20px;max-width:none;flex:0 0 20px"`. A host rule like
  `svg{width:100%}` would otherwise blow it up.
- **Big wordmarks:** don't size a giant word with `font-size`; the store font may be much wider than
  yours. Use SVG text stretched to the box:
  `<svg viewBox="0 0 1000 176" preserveAspectRatio="none"><text x="0" y="168" textLength="1000" lengthAdjust="spacingAndGlyphs">BRAND</text></svg>`.

## 11. Styles at the top level, never inside the markup

Bareconnect keeps a top-level `<style>` and font `<link>`, but strips any nested inside the page
markup. File layout:

```html
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Page name</title>
<link rel="stylesheet" href="https://fonts.googleapis.com/…">
<style> … </style>
<div class="my-root" id="my-site"> …page… </div>
<script> … </script>
```

- The charset and viewport make the file also work when opened on its own (without the viewport, a
  phone shrinks a 980px desktop layout; without the charset, `·` shows as `Â·`). Inside the builder
  the duplicates do no harm.
- Remove the default body margin only when the page is the whole body:
  `body:has(> #my-site){margin:0}`.
- **Never hide the root until the CSS arrives** (`style="opacity:0"` undone by the stylesheet). If the
  styles go missing, the live page is blank. An unstyled page that can still be read is better.

## 12. Remove the builder's section padding

The builder pads the section that holds the embed, which leaves a band between its navbar and your
hero. Reach only the element holding your page:

```css
:has(> .my-root),:has(> :only-child > .my-root){padding-top:0 !important;padding-bottom:0 !important}
```

Point it at the page root, never at the portal holder from section 5. If a gap remains, set that
section's padding to 0 in the builder.

## 13. Visible by default: CSS first, JS only for the heavy parts

Ask of every piece of JS: does this need JS, or can CSS or plain HTML do it?

- **Never gate visibility on JS or late CSS.** No `opacity:0` waiting for a class or a scroll
  observer. If that code never runs, the content is gone.
- **Reveals in pure CSS**, inside `@supports`, starting at 0.45 opacity, never 0:

  ```css
  @supports (animation-timeline: view()) { @media (prefers-reduced-motion: no-preference) {
    .my-root .my-reveal { animation: my-rise linear both; animation-timeline: view(); animation-range: entry 0% entry 55%; } } }
  @keyframes my-rise { from { opacity: .45; translate: 0 18px; } }
  ```

  Browsers without support just show the content.
- **Put the starting content in the HTML.** If JS renders something (price cards, tabs), write the
  default output into the HTML; JS only re-renders on interaction.
- **Menus on `popover`**, FAQs on `<details>`, no JS needed for either.

## 14. No backslashes, no emoji, no entities in the script

**Bareconnect stores your code in a JSON page record, and backslashes get mangled on the way.** The
live page then fails inside Bareconnect's own app (`SyntaxError: Expected ',' or '}' after property
value in JSON … at JSON.parse`), and neither your CSS nor your JS is applied. Remove every `\`:

- Apostrophes in JS strings: use the typographic `’`, not `\'`.
- Regex: `[^0-9]` for `\D`, `[.]` for `\.`, `[+]` for `\+`, `[^@ ]` for `[^\s@]`, a hyphen last in a
  class instead of `\-`, a literal space or `[ ]+` instead of `\s+`.
- Newlines: `String.fromCharCode(10)` instead of `'\n'`.
- No emoji or other astral characters either.
- Check: `grep -c '\\' page.html` must print `0`.

**Bareconnect also decodes HTML entities when it saves.** A script holding the string `'&quot;'` works
when pasted, then breaks after saving, because it turns back into `"`. Never write an entity inside
`<script>`; build it at runtime: `'&' + 'quot' + ';'`. Entities in plain HTML text (`&amp;` in a
heading) are fine.

**Always test after saving, not just after pasting.** The pasted preview renders from the editor's
memory; the saved page round-trips through the server.

Use `/* */` comments in JS, never `//`. A step that joins lines turns `//` into a comment that
swallows the rest of the script.

## 15. Stitch tokens: never in comments or strings

If the page uses Stitch (Bareconnect's server-side `{{ … }}` template tokens, see
[`../stitch`](../stitch)), remember Stitch reads double braces **anywhere** in the file, including
HTML comments, CSS comments and JS strings. A comment that mentions a loop token is parsed as a real
loop: everything from it down to the next loop end is repeated once per product, and the page can
grow to thousands of pixels tall.

- In comments, describe tokens in words ("one Stitch loop over all products").
- In JS, never put two braces together in a string. Build it: `'{'+'{'`.
- Check: `grep -n '{{' page.html` must show only real tokens.
- Prefer Stitch loops (products, categories) over hard-coded product slugs, so the page works for
  any store.

## 16. Store search

Bareconnect's shop page filters by a `query` parameter. A search box in an embed is a plain form, no JS:

```html
<form class="my-search" method="GET" action="/shop" role="search">
  <input type="search" name="query" placeholder="Search products" aria-label="Search products">
  <button type="submit">Search</button>
</form>
```

## 17. Group every block with START / END comments

Give every section a matching comment before and after it, in HTML, CSS and JS, and keep a section's
container queries inside its own CSS block, so a section can be found, moved or deleted in one piece:

```
<!-- ================= HERO START ================= --> … <!-- ================= HERO END ================= -->
/* ================= HERO START ================= */ … /* ================= HERO END ================= */
```

## 18. Images and video

- **One `src` per image, never `srcset` or `<picture>`.** Store owners swap image links by hand in the
  builder after uploading to Bareconnect; a leftover `srcset` still pointing at old paths wins, and the
  live image breaks.
- Before uploading again, check whether the images are already in the store's media and use those
  URLs (keep the full URL including its query string).
- Compress everything: progressive JPEG at quality 70-75, sized at about 2x the largest display size
  (full-width hero about 1920 wide, cards about 720 x 900). Keep heroes under about 400 KB and cards
  under about 150 KB. Many shoppers are on mobile data.
- Video: H.264 MP4, `-crf 26 -preset slow -movflags +faststart`, no audio track for silent loops,
  720p for background loops, plus a poster image. Keep a loop under about 3 MB, and give anything that
  moves for more than 5 seconds a visible pause button.

## 19. SEO and structured data

- SEO title and meta description go into the builder's SEO settings, not into the embed as `<meta>`
  tags. Title 50-60 characters (keyword first, then brand; the home page leads with the brand),
  description 120-155 characters naming real products and ending with an action. No invented prices
  or promises.
- **JSON-LD never goes inside the embed.** A host that re-runs your scripts without their `type`
  reads the JSON as code and throws. Keep it as a separate snippet for the builder's head-code field.

## 20. Accessibility is part of done

Run axe (WCAG 2.2 AA) at 1280 and 390 wide with animations off. Every content photo gets alt text
that matches what's in it; decorative images get `alt=""`. Small text needs 4.5:1 contrast, focus
rings 3:1. Include a `<main>`, a skip link, headings in order, and keep keyboard focus inside open
modals, returning it to the button that opened them. Respect `prefers-reduced-motion`.

## 21. Test like the host

Before shipping, check all of these in a real browser (Playwright works well):

1. **Narrow canvas:** page inside 1000, 760 and 390px flex wrappers in a 1440px window, plus real
   windows at 1280, 820, 390 and 320. Page width equals wrapper width; nothing sticks out on the right.
2. **Styles at the top level:** no `<style>` or stylesheet `<link>` inside the page root.
3. **Script first:** run the scripts, insert the HTML 500ms later. Everything still works, no errors.
4. **Hostile CSS:** add `html,body,section,div{background:#fff} h1,h2,p,li{color:#222} a{color:blue}
   svg{width:100%} canvas{max-width:50%}`. The page looks unchanged.
5. **Transformed wrapper:** wrap the root in `<section style="transform:translateZ(0)">`, scroll
   halfway, open each modal. Each is centred on screen.
6. **Late injection:** load a blank page, then add the styles and nodes and re-create each `<script>`.
   Menu, modals and animations all work.
7. **Phone:** 390 x 844 with touch. Scroll, open the menu, the nav stays put and the burger closes it.
   Throttle the CPU 6x and time the first paint.
8. **Leftovers:** no unprefixed classes or custom properties (`--titleFontFamily` excepted).
9. **No JS / no CSS:** all content is in the HTML and readable, the menu stays hidden.
10. **Nothing starts hidden:** no section sits under 0.3 opacity waiting for JS or a scroll.
11. **Builder-safe characters:** zero backslashes, no emoji, no entities inside `<script>`, and
    `{{` only where a real Stitch token is meant.

Tips: test inside a small host page that has a viewport tag (without it every width check runs at
980px); check scroll locks with a real wheel or touch scroll, since `window.scrollBy()` ignores
`overflow:hidden`; run one page at a time so timing checks don't compete for the CPU.

## Order of work for a new page

1. Ask: Bareconnect's built-in navbar, or the page's own? (section 6)
2. Container queries, `cqi` and the sizer from the first line of CSS; no `@media` widths, no `vw` (0)
3. Prefix everything (1)
4. Charset, viewport, font link and `<style>` at the top level before the root; no opacity guard (11)
5. Root that paints itself, `:where()` guard, no reset (2); host font (3)
6. Builder section padding removed (12)
7. Animations inline, effects local to their sections, time-based (4, 7)
8. Overlays on `popover` / `<dialog>` or moved to `<body>`; scroll lock on `<html>` (5, 6)
9. `myReady` waiting for the root; zero-size guard; heavy work after load (8, 9)
10. `/#` links and self-sized icons (10)
11. CSS-first: list what the JS does, move what can be CSS or HTML, gate nothing on JS (13)
12. START / END comments on every block (17)
13. Zero backslashes, no emoji, no entities in the script, `{{` only for real tokens (14, 15)
14. Compressed images, one `src` each (18)
15. Run the host tests (21) and axe (20); test again after saving in the builder
16. Hand over SEO title and description per page, JSON-LD as a separate snippet (19)

## Audit an existing page

Use this when someone brings their own HTML, CSS or JS and asks whether it will work in a Custom
Code section, or how to fix it. Don't rebuild their page from scratch: keep their design, content
and structure, and change only what the host breaks. [`AUDIT.md`](./AUDIT.md) has a ready prompt.

**Step 1. Read everything first.** Every file, every `<style>`, `<link>`, `<script>` and inline
`style`. Note the page's purpose, its sections and anything you can't see (external files you were
not given). List those as "not verified" in the report.

**Step 2. Run the checklist.** For each item, note the line or selector, what breaks in the host,
and the fix. Cite the section of this skill that covers it.

1. **Global selectors and resets (2).** `*`, `html`, `body`, bare `h1`-`h6`, `p`, `a`, `img`,
   `button`, `input`, `ul`, normalize or Tailwind preflight, `* { box-sizing; margin: 0 }`. These
   restyle the store's navbar, footer and cart. Fix: scope every rule under one root class, drop the
   reset, add the short `:where()` guard.
2. **Unprefixed names (1).** Classes, IDs, custom properties, keyframes and data attributes without
   one page prefix; generic names (`.container`, `.btn`, `.hero`, `.card`, `#menu`) collide with the
   theme. Fix: one prefix everywhere, including strings in JS.
3. **Window-based sizing (0).** `@media (max-width/min-width)`, `vw`, `vh`, `100vh`, `100dvh`,
   `innerWidth`. The page gets the block's width, not the window's; `100vh` heroes overflow inside
   the editor and jump on phones. Fix: container queries, `cqi`, the sizer; heights from content or
   `min-height` in `svh` only for a screen-filling hero, never a whole page.
4. **`position: fixed` and `sticky` (5, 6, 7).** Modals, drawers, menus, toasts, fixed backgrounds,
   sticky navs. A builder wrapper with `transform`, `filter` or `will-change` traps `fixed`; sticky
   only lasts to the end of the section. Fix: `popover` or `<dialog>`, or move overlays to `<body>`;
   no sticky nav inside the embed; scroll lock on `<html>`.
5. **Script timing (8, 9).** `DOMContentLoaded`, `window.onload`, jQuery `$(document).ready`,
   `defer` assumptions, code that queries elements at the top of the script, `document.write`. The
   builder may insert the HTML after load or run the script first. Fix: the `myReady` helper waiting
   for the root; heavy work after `load` with a timeout; zero-size guards.
6. **Hidden until JS (13).** `opacity: 0`, `visibility: hidden` or `display: none` undone by a class
   that JS or a scroll observer adds (AOS, WOW, GSAP `from()`), loaders and splash screens. If the
   script fails, the content is gone. Fix: CSS reveals starting at 0.45 opacity, default content in
   the HTML.
7. **External dependencies (3, 4, 18).** Frameworks and libraries from CDNs (jQuery, Bootstrap,
   Tailwind CDN, GSAP, Swiper), iframes, embeds, web fonts, icon fonts. Each costs load time and some
   fight the theme (Bootstrap and Tailwind preflight are resets). Fix: replace with CSS or a few lines
   of JS where you can; use the host font `var(--titleFontFamily)`; keep at most one extra font
   family; no iframes; inline SVG icons with their own size.
8. **Styles inside the markup (11).** `<style>` or stylesheet `<link>` nested in the body, or a page
   that hides itself until CSS loads. Fix: styles and font links at the top level, before the root;
   no opacity guard.
9. **Hard-coded products (15).** Product cards with fixed names, prices, images or `/product/...`
   links, category links typed by hand. They go stale the day a price changes. Fix: Stitch loops
   (`category.SLUG.products`, `collection.SLUG.products`, `products sort newest limit N`), with `if`
   guards for sale price, image and stock.
10. **Stitch tokens in comments or strings (15).** Any double brace in an HTML comment, CSS comment
    or JS string is parsed as a real token, and a loop in a comment repeats once per product. Fix:
    describe tokens in words; in JS build braces as `'{'+'{'`. Check: `grep -n '{{'`.
11. **Forms (16).** Search forms that post to another site, use JS-only search, or use a field name
    other than `query`; newsletter or contact forms posting to services that aren't set up. Fix:
    `<form method="GET" action="/shop">` with `<input name="query">`; flag every other form action
    for the owner to confirm.
12. **Builder-unsafe characters (14).** Backslashes anywhere (regex escapes, `\n`, `\'`), HTML
    entities inside `<script>`, `//` comments in JS, emoji. They break after the save round-trip.
    Fix: the replacements in section 14. Check: `grep -c '\\'` prints 0.
13. **Images and media (18).** `srcset`, `<picture>`, uncompressed images, autoplay video with
    sound, no poster, no `width`/`height`. Fix: one `src`, compressed, sized, `loading="lazy"` below
    the first screen; muted, short loops with a pause button.
14. **SEO in the embed (19).** `<title>`, meta description, Open Graph tags or JSON-LD inside the
    code. Fix: move them to the builder's SEO settings and head-code field.
15. **Accessibility (20).** Missing alt text, skipped heading levels, more than one `h1` competing
    with the theme, clickable `div`s, menus that don't work with a keyboard or don't close on Escape,
    no visible focus, contrast below 4.5:1, motion without a `prefers-reduced-motion` guard, form
    inputs without labels.
16. **Performance and size.** Total code size: every section of the store's design is saved
    together in one JSON record (16 MB in all, and escaping makes code larger), and every byte is sent
    to each shopper. Flag inlined base64 images or fonts, minified libraries pasted in, and very long
    pages; split a long page into several sections. Also flag images over
    about 400 KB for a hero or 150 KB for a card, more than one or two third-party scripts, animation
    loops that never pause, scroll handlers that are not passive.

**Step 3. Report by severity.**

- **Blocker:** the page breaks or breaks the store: global resets and selectors, backslashes or
  entities in scripts, Stitch tokens in comments, content hidden until JS, iframes for core content.
- **High:** visibly wrong in the host: window-based breakpoints and `vw`/`vh`, fixed or sticky
  overlays, `DOMContentLoaded` timing, styles inside the markup, unprefixed generic names,
  hard-coded products.
- **Medium:** works but costs speed, upkeep or access: external libraries, extra fonts, heavy
  images, `srcset`, wrong form actions, accessibility gaps, SEO tags in the embed.
- **Low:** polish: START/END comments, naming, small cleanups.

One line per issue: severity, where (line or selector), what breaks, the fix.

**Step 4. Output the fixed page.** One complete, paste-ready file in the layout of section 11, not a
diff. Keep the owner's look, copy and section order. Then run the host checklist (21) on it and the
builder-safe checks (`grep -c '\\'` prints 0, `grep -n '{{'` shows only real tokens).

**Step 5. List the changes.** A short list, grouped by the checklist item, that a non-developer can
follow. End with anything you could not verify (external files you didn't get, real category slugs,
whether the store uses the built-in navbar) and what the owner must set in the builder (font, SEO
fields, section padding).
