# The Future of HTML
*A 60-minute meetup session (~30–35 min talk + ~25–30 min Q&A)*

---

## Slide 1: A future of HTML

**Declarative · Fluid · Composable**

What HTML could look like if some pending proposals land.
*Noam Rosenthal · Chrome / Web Platform*
*Brainstorm, not a Google roadmap. No idea how much of this will actually ship.*

> **Speaker notes:** Hi everyone! I've been building for the web since 1998, and HTML is finally catching up to how we actually build apps. Today isn't a tutorial on finished specs — it's a look at what HTML could feel like if a bunch of real, active proposals make it into browsers. The theme I want to leave you with: the future of HTML is declarative, fluid, and composable.

---

## Slide 2: How to Grow an HTML Feature

1. **Hit a wall**
2. **Propose something**
3. **Argue**
4. **Don't burn out**
5. **Argue again**
6. **Standardize & ship**
7. **Realize it was a mistake**
8. **Try better next time**

> **Speaker notes:** Quick context if you haven't followed web standards before: this is honestly how new HTML happens — across Google, Mozilla, Apple, Igalia, Open UI, WICG, WHATWG, and CSSWG. It's messy, slow, and sometimes we get it wrong and try again. What I love about today's list is it comes from across the whole ecosystem, and the pieces actually fit together.

---

## Slide 3: Wait — Isn't AI Replacing…

1. **UI?** — Less patience for slugs & bugs
2. **Us?** — Less need for DX glue

**A stronger platform, fewer unknowns.**

> **Speaker notes:** Let's address the obvious question: why care about HTML when AI writes websites and answers our questions? Because when someone *does* click through to a real page, their bar is higher and their patience is lower. And whether a human or an AI is writing the code, a stronger platform underneath means fewer bugs and accessibility that works out of the box.

---

## Slide 4: Let's Imagine "HTML Mail"

A familiar inbox app:

- Instant
- Sidebar
- Updates without reload
- Swipe-to-archive
- Hover previews
- Compose with inline errors
- Multiple languages

**How far can we get with just HTML?**

> **Speaker notes:** Instead of five unrelated demos, let's build one app we all know: an inbox. Normally every bullet here means pulling in JavaScript and libraries. Let's see how far plain HTML could take us.

---

## Slide 5: Chapter 1 — Declarative Partial Updates

*(Shipped in Chrome · Google / WICG)*

Drop placeholders so the page renders right away:

```html
<main>
  <h1>
    Inbox
    <span class="badge"><?marker name="unread"></span>
  </h1>

  <section id="inbox">
    <?start name="messages">
      <p>Loading messages…</p>
    <?end>
  </section>
</main>
```

> **Speaker notes:** Let's start with something already shipped in Chrome: Declarative Partial Updates, from Google in WICG. This is about the twilight zone — what happens before JavaScript even wakes up. You send the fast shell of the page immediately, with lightweight placeholders while the database does its work.

---

## Slide 6: Streaming Out of Order

```html
<template for="unread">3</template>

<template for="messages">
  <article>Alex — Tomorrow's meetup</article>
  <article>Sam — Lunch plans?</article>
</template>
```

> **Speaker notes:** Later in the exact same HTTP response, the server streams `<template for="...">` chunks as data finishes loading. No JavaScript needed — the browser's HTML parser patches each piece into place as it arrives.

---

## Slide 7: Why Processing Instructions?

- **One HTTP response**, chunks arrive out of order
- **Not real DOM elements** → no wrapper `<div>`s, works in `<head>` & `<table>`
- **Runs in the HTML parser** — before JS even wakes up

> **Speaker notes:** Yes, `<?start>` and `<?end>` look a little weird at first! We used processing instructions instead of elements so you never get extra wrapper `<div>`s breaking your CSS or `<table>` markup — and it all happens in the twilight zone, before JavaScript even loads.

---

## Slide 7: Declarative Fragment Includes

*(In incubation · Google / WICG)*

```html
<aside id="sidebar">
  <template src="/fragments/sidebar.html">
    Loading folders…
  </template>
</aside>

<main>
  <template src="/fragments/inbox.html">
    Loading messages…
  </template>
</main>
```

- No copy-pasta, no build
- Cache separately
- Built-in sanitization

> **Speaker notes:** Every beginner hits this on day one: "Wait, I have to copy-paste my navbar into every HTML file?" Declarative Fragment Includes builds right on top of partial updates to fix that natively — and lets you cache static parts separately from personalized ones.

---

## Slide 8: Declarative Partial Navigations

*(Early incubation · Google / WICG)*

Submit a form or click a link — without reloading the page:

```html
<!-- Illustrative boolean attribute -->
<form action="/inbox" partial>
  <input type="search" name="q" placeholder="Search mail…">
  <button>Search</button>
</form>

<a href="/threads/42" partial>
  <strong>Alex</strong> — Tomorrow's meetup
</a>
```

Server returns the same `<template for="...">` patches — focus and scroll stay intact.

> **Speaker notes:** Once the browser knows how to patch markers, a simple `partial` attribute on a form or link lets normal HTML navigations update the page in place. Notice the search input keeps focus the whole time.

---

## Slide 9: Auto-Submitting Inputs

*(Early idea · WICG & WHATWG)*

Skip the "Submit" button — add a boolean attribute right on the `<input>`:

```html
<!-- Illustrative boolean attribute -->
<form action="/inbox" partial>
  <input type="search" name="q"
         placeholder="Search mail…" autosubmit>
  <label>
    <input type="checkbox" name="unread" autosubmit>
    Unread only
  </label>
</form>
```

Toggle a filter or type a query → submits automatically, cancels stale requests, patches in place.

> **Speaker notes:** Pair `partial` with a simple boolean `autosubmit` attribute on an input — like an "Unread only" checkbox or a search box. Toggle the checkbox and the form submits automatically, cancels any outdated in-flight request, and patches the inbox without a Submit button or a line of JS.

---

## Slide 10: Chapter 2 — Native Gestures & Interactions

What we expect in a modern inbox:

1. **Slide-out folder menu**
2. **Swipe-to-archive**
3. **Contact hover previews**

- **Command Invokers** *(Shipped)*
- **Overscroll Areas** & **Interest Invokers** *(In Development)*
- **Snap-to-Activate** *(Early incubation)*

> **Speaker notes:** Same pattern here: starting with what's shipped, layering on what's in development, then one step into early incubation. Custom touch physics and hovercards in JS are notorious for breaking keyboard and screen-reader accessibility.

---

## Slide 10: Command Invokers + Overscroll Areas

*(Shipped + In Development · Open UI, Mozilla, Igalia, Google, CSSWG)*

```html
<button commandfor="drawer" command="toggle-overscroll">☰ Folders</button>

<div id="app" overscrollcontainer>
  <aside id="drawer" overscrollarea>
    <template src="/fragments/sidebar.html"></template>
  </aside>

  <main>…</main>
</div>
```

Swipe or click · Auto-`inert` when closed.

> **Speaker notes:** Shoutout to Open UI — Keith Cirkel (Mozilla) and Luke Warlow (Igalia), alongside Google and cross-browser contributors — for Command Invokers, and to Robert Flack, Vladimir Levin, and Mason Freed at Google with Open UI & CSSWG for Overscroll Areas. Because the gesture and button are paired natively, keyboard and screen-reader users get the exact same drawer.

---

## Slide 11: Swipe-to-Archive

*(Early incubation · Google / David Baron, Open UI, CSSWG, ARIA)*

A boolean attribute on the button so swiping triggers it:

```html
<!-- Illustrative boolean attribute -->
<article class="row" overscrollcontainer>
  <a href="/threads/42" partial><strong>Alex</strong> — Tomorrow's meetup</a>

  <form action="/threads/42/archive" method="post" partial overscrollarea>
    <button activate-on-snap>Archive</button>
  </form>
</article>
```

Same real `<button>` for touch, keyboard, and screen readers.

> **Speaker notes:** Overscroll Areas today reveals a panel, but doesn't trigger a button on swipe yet. Snap-to-activate — from David Baron at Google with Open UI, CSSWG, and ARIA — adds that boolean link on the button. Combined with `partial`, swiping left submits the form and patches the inbox.

---

## Why Not Just Touch JS?

- **Native scroll physics** on the compositor (no main-thread jank)
- **Auto-`inert` when closed** — keyboard focus never gets trapped
- **Same `<button>`** for swipe, keyboard, & screen readers

> **Speaker notes:** Custom swipe code in JavaScript almost always fights the browser's scroller and fails accessibility audits. When the drawer and swipe action are wired to real HTML buttons natively, 60fps physics and accessibility come for free.

---

## Slide 12: Sender Previews with `interestfor`

*(In Development · Google / Mason Freed & Open UI)*

`commandfor` is for clicks. `interestfor` is for hover & focus:

```html
<a href="/users/alex" interestfor="alex-card">Alex</a>

<div id="alex-card" popover="hint">
  <strong>Alex Rivera</strong><br>
  alex@example.com
</div>
```

Built-in delays · Dismisses cleanly · No JS timers.

> **Speaker notes:** Hovercards are everywhere and almost always built with fragile JS timers that break on keyboard or touch. Mason Freed at Google with Open UI is working on `interestfor`, which wires hover and focus directly to a `popover="hint"` with built-in delays.

---

## Slide 13: Chapter 3 — Dialogs & Form Errors

*(Shipped · Open UI, Mozilla, Igalia, Google)*

Open "Compose" with `commandfor` + `<dialog closedby="any">`:

```html
<button commandfor="compose" command="show-modal">Compose</button>

<dialog id="compose" closedby="any">
  <form action="/messages/send" method="post" partial>…</form>
</dialog>
```

Closes on Escape or backdrop click — no JS.
**Now: why does everyone put `<form novalidate>` on their forms?**

> **Speaker notes:** Opening and dismissing a modal used to mean installing a library — now it's three lines of HTML. Next is the form inside it: who here has put `novalidate` on a form? We do it because browser error bubbles can't be placed in our layout or styled with CSS.

---

## Slide 14: Inline Errors with `<error>`

*(Early proposal · Mozilla / Keith Cirkel)*

Put validation errors right in your layout, styled with CSS:

```html
<form action="/messages/send" method="post" partial>
  <label for="to">To</label>
  <error for="to"></error>
  <input id="to" name="to" type="email" required>

  <label for="subject">Subject</label>
  <error for="subject"></error>
  <input id="subject" name="subject" required minlength="3">

  <button>Send</button>
</form>
```

```css
error { visibility: hidden; }
:user-invalid::error { visibility: visible; }
```

No browser bubble · Works for fields, `<fieldset>`, or `<form>` · No JS.

> **Speaker notes:** Keith Cirkel at Mozilla proposed the `<error for="...">` element. The browser fills in the localized validation message, wires up accessibility, and lets CSS control when and how it shows up.

---

## Why `<error>` Beats `novalidate`

- **Built-in localized messages** (or custom / server errors)
- **Ordinary DOM element** — place anywhere, style with `:user-invalid::error`
- **Accessible error wiring** handled by the browser

> **Speaker notes:** You don't have to rewrite every validation rule in JavaScript just to get rid of browser bubbles. `<error>` reuses the browser's localized messages via `::validation-message`, still lets you add custom text or links inside it, and wires up `aria-errormessage` automatically.

---

## Slide 15: "btw, I need it in Hebrew too"

Freelance website, 20 years ago. Nearly done.

Now we have a static shell, streamed fragments, and `<error>`s.
Duplicate everything — or ship a JS translation library?

> **Speaker notes:** True story: 20 years ago I was building a freelance website, almost completely done, and the client casually said, "btw, I need it to also be in Hebrew." Every real app eventually hits this wall — and localization isn't just word swaps, it's plurals, variables, and attributes.

---

## Slide 16: DOM Localization

*(Proposal / incubation · Mozilla / Eemeli Aro, WHATWG)*

```html
<head>
  <link rel="messages" href="/locales/{locale}/mail.msg">
</head>

<button commandfor="drawer" command="toggle-overscroll" msg="folders-btn">
  Folders
</button>

<span msg="unread-count" msg-count="3">
  3 unread messages
</span>
```

```ini
# /locales/es/mail.msg (Unicode MessageFormat 2)
folders-btn = ☰ Carpetas
unread-count =
  .input {$count :number}
  .match $count
  one {{1 mensaje sin leer}}
  *   {{{$count} mensajes sin leer}}
```

> **Speaker notes:** Shoutout to Eemeli Aro and Mozilla for DOM Localization in WHATWG — inspired by Firefox's Fluent, but standardized on Unicode MessageFormat 2 and W3C i18n message resources (`.msg` strawman). Plurals, variables, and even `aria-label`/`title` attributes are handled directly in the DOM.

---

## Slide 17: It All Composes

- Static shell stays cacheable across languages
- Streamed fragments & includes translate as they arrive
- `<error>` help text translates in place:

```html
<error for="to">
  <a href="/help" msg="email-help-link">Need help with addresses?</a>
</error>
```

> **Speaker notes:** This is my favorite part — proposals from Mozilla (`<error>`, DOM Localization, Command Invokers) composing cleanly with partial updates, overscroll areas, and `interestfor` from Google, Igalia, and Open UI.

---

## Slide 18: HTML Mail — All Together

```html
<!-- index.html (static, cacheable shell) -->
<head>
  <link rel="messages" href="/locales/{locale}/mail.msg">
</head>
<body>
  <button commandfor="drawer" command="toggle-overscroll" msg="folders">Folders</button>
  <button commandfor="compose" command="show-modal" msg="compose">Compose</button>

  <div id="app" overscrollcontainer>
    <aside id="drawer" overscrollarea>
      <template src="/fragments/sidebar.html"></template>
    </aside>
    <main>
      <form action="/inbox" partial>
        <input type="search" name="q" autosubmit>
        <input type="checkbox" name="unread" autosubmit>
      </form>
      <template src="/fragments/inbox.html">Loading…</template>
    </main>
  </div>
</body>
```

```html
<!-- /fragments/inbox.html (streamed patch) -->
<article overscrollcontainer>
  <a href="/users/alex" interestfor="alex-card">Alex</a>
  <div id="alex-card" popover="hint">Alex Rivera · alex@example.com</div>
  <a href="/threads/42" partial>Tomorrow's meetup</a>

  <form action="/archive/42" method="post" partial overscrollarea>
    <button activate-on-snap msg="archive">Archive</button>
  </form>
</article>

<!-- Compose modal -->
<dialog id="compose" closedby="any">
  <form action="/send" method="post" partial>
    <error for="to"><a href="/help" msg="email-help">Help</a></error>
    <input id="to" type="email" required>
    <button msg="send">Send</button>
  </form>
</dialog>
```

> **Speaker notes:** Here is the entire app in one glance — static cached shell on the left, streamed fragment and compose dialog on the right. Partial updates, includes, partial navigation, overscroll drawer, swipe-to-archive, hovercards, modal dialog, inline errors, and localization — all composing together in plain HTML.

---

## Slide 19: HTML Mail — Working Before JS Even Loads

1. **Partial Updates + Includes + `partial`** → Fast shell, streaming, in-place updates
2. **Commands + `interestfor` + Overscroll + Snap** → Native gestures & previews
3. **`<dialog closedby>` + `<error>`** → Declarative modals & inline errors
4. **DOM Localization** → Plural-aware translations on a static shell

> **Speaker notes:** Every one of these four areas used to mean a separate library and a pile of glue code. Now the whole baseline works before JavaScript even loads.

---

## Slide 20: What About JavaScript?

**JS stops fighting the browser — and gets *promoted*.**

- **Less:** drawers, swipe physics, hover timers, form errors, string translation
- **More:** rich editors, offline sync, encryption, real product logic

**The future of HTML is declarative, fluid, and composable** — making the fast, accessible path the easiest path, for humans and AI alike.

> **Speaker notes:** HTML isn't replacing JavaScript. It's raising the floor so we stop rebuilding the same fragile UI primitives over and over — and so when someone opens a webpage, it just works.

---

## Slide 21: What About Frameworks?

**Frameworks aren't the enemy — they're the R&D lab.**

- They proved what the web actually needed (streaming, drawers, inline errors, i18n)
- When HTML catches up, frameworks get **smaller, faster, and less brittle**
- Sometimes you won't need one — and when you do, it stands on solid ground

> **Speaker notes:** A lot of people hear "future of HTML" and think it's an anti-React talk. It's the opposite: frameworks did the hard work of figuring out what modern apps need. As HTML absorbs those primitives, frameworks get lighter and faster — and for simpler apps, you might not need one at all.

---

## Slide 22: Where Things Stand Today

| Proposal | Status | Driven by / Venue |
|---|---|---|
| [**Declarative Partial Updates**](https://github.com/WICG/declarative-partial-updates/blob/main/patching-explainer.md) | **Shipped in Chrome** | **Google** / WICG |
| [**Command Invokers**](https://open-ui.org/components/invokers.explainer/) (`command`/`commandfor`) | **Shipped** | **Open UI** (**Mozilla** / Keith Cirkel, **Igalia** / Luke Warlow, **Google**, et al.) |
| [**Overscroll Areas**](https://open-ui.org/components/overscroll-actions.explainer/) | **In Development** | **Google** (Robert Flack, Vladimir Levin, Mason Freed) / **Open UI** & **CSSWG** |
| [**Interest Invokers**](https://open-ui.org/components/interest-invokers.explainer/) (`interestfor`) | **In Development** | **Google** (Mason Freed) / **Open UI** |
| [**Declarative Fragment Includes**](https://github.com/WICG/declarative-partial-updates/blob/main/fragment-include-explainer.md) | In incubation | **Google** / WICG |
| [**DOM Localization**](https://github.com/whatwg/proposal-dom-localization) | Proposal / incubation | **Mozilla** (Eemeli Aro) / **WHATWG** |
| [**Declarative Partial Navigations**](https://github.com/WICG/declarative-partial-updates/blob/main/progressive-shell-explainer.md) (`partial`) | Early incubation | **Google** / WICG |
| [**Auto-Submitting Inputs**](https://github.com/WICG/declarative-partial-updates/issues/32) (`autosubmit`) | Early idea | **WICG** & **WHATWG** community |
| [**Snap-to-Activate**](https://github.com/WICG/declarative-partial-updates/blob/main/snap-to-activate-explainer.md) | Early incubation | **Google** (David Baron) / **WICG**, **Open UI**, **CSSWG**, **ARIA** |
| [**The `<error>` Element**](https://github.com/keithamus/mozilla-explainers/blob/forms/form-error-element.md) | Early proposal | **Mozilla** (Keith Cirkel) |

> **Speaker notes:** Two of these are shipped today, two are in development, and the rest are active proposals where developer feedback genuinely shapes what ships. All the explainers are linked right here — scan the QR code on the next slide to grab them.

---

## Slide 23: Questions?

1. Which of these would delete the most code for you?
2. Which one is going to be Step 7 (a mistake we regret)?
3. What's still missing from HTML?

Slides & links: https://noamr.github.io/future-of-html/

*Thanks!*

> **Speaker notes:** Open the floor for Q&A and discussion!
