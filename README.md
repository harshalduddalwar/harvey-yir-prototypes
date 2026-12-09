# Harvey Year in Review MMXXVI — prototypes

Static site, no build step. Every version is a plain HTML page:

- **V1** `index.html` / `classic.html`: the 3D hardbound book on the desk
- **V2** `scroll.html`: the scroll-driven prologue, chapter paintings behind the open book
- **V3** `v3.html`: the continuous read, chapter sheets sliding over one another
- **V4** `v4.html`: the screen is the book
- **V5** `v5.html`: the book with redline, tear-off and notes
- **V6** `v6.html` — light landing, drawn monogram intro, StPageFlip page turns,
  backgrounds A–E, Panel / Margin index, Tray / Desk tools, hold-and-drag tear-off
- **V7** `v7.html`: the latest Figma pages (59 spreads, new chapter paintings), solid section
  colours, octagon-stamp index with chapter cards, 1/2/3-column overview, the tear-off as its own moment, no sound
- **V8** `v8.html`: the objects version — scissors to clip and share, a monocle for the Reading view, hover hints, dimmed overview
- **V9** `v9.html`: the icons version — small stamp tools that grow with labels on hover, Clip & Share and Reading view, overview pushes aside for the index
- **V10** `v10.html`: V9 with a Magnify loupe in place of the Reading view — tap the stamp, move over a page to read it up close (+/− or Ctrl+scroll to zoom, Esc to stop); stamps open with labels by default

- **V14** `v14.html`: the desktop book with the new Figma spreads (62 spreads, new chapter openers and paintings)
  and the text index bar on the left: Overview, Content, Introduction, Chapters I–VIII. Hovering a row closes the room
  over the book and shows that chapter's card; the card stays until you click a row or the card (opens the chapter),
  click elsewhere or press Esc
- **V13** `v13.html` (phone) and `v13-phone.html` (the same inside an iPhone frame, for desktop viewing): the mobile
  version with the new spreads and a V 1/2/3 switch: V1 the card deck, V2 the scroll on rollers, V3 the V14 book

Pages are the Figma spreads exported as images: `spreads/` for V1–V6, `spreads7/` for V7–V10, `spreads8/` for V14.
Chapter paintings for V14's index cards are in `img/ch8/`. Fonts are in `fonts/`.
V6 loads the page-turn library (page-flip 2.0.7, MIT) from jsDelivr.
