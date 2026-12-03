# iPhone / iPad fixes — Amino Acids and Amino Acid Metabolism

From the `ios-reviewer` run on December 2, 2026. Line numbers match the code at
that time and may shift as files change. Search for the code shown if a line
number no longer lines up.

> **Status (December 3, 2026): all fixes below have been made**, including the
> **Consider** items, except the note about the page background (no change
> needed). Differences from the plan:
> - **A1, M1:** when iOS cancels a drag, the label or chip now stays where it
>   was instead of being dropped wherever the cancel happened.
> - **M1:** the page keeps scrolling while the finger is held still near the
>   top or bottom edge, not only while it moves.
> - **pH chart labels (Consider):** a single 20px size made the labels clip and
>   overlap on a phone, so only the axis numbers and pKa labels were enlarged
>   (16px; 13px for the % labels). The "four levels" figure labels were enlarged too.
> - **M4 (sliders)** was made without first trying it on a real iPhone. It looked
>   right in Chrome. Please check it by hand (see the list at the bottom).
>
> The simulated iPhone and iPad tests still could not run in the cloud
> workspace, so run `npm run test:iphone` on your own computer.

**Bottom line:** neither page has anything that breaks on an iPhone. Every
drag activity already uses touch-friendly code and also works by tapping an
item and then tapping where it goes. The fixes below make the pages easier to
use on a small screen.

**How it was checked:** by reading the code, plus the desktop Chrome and
simulated Android tests for `aametabolism.html` (all passed). The simulated
iPhone tests could not run in the cloud workspace, so run them on your own
computer after making the fixes:

```bash
npm run test:iphone
```

Priority key: **Should fix** = makes the page hard to use on a phone (or, in
one case, a small bug on every device). **Consider** = polish.

Two fixes change `shared/styles.css`, which every companion uses. They are
marked **(shared)**. After making them, run the tests for all pages, not just these two.

---

## Suggested order

1. Amino Acids A1–A5: small, quick changes.
2. Amino Acid Metabolism M1: drop boxes out of reach during a drag.
3. Amino Acid Metabolism M2–M4: diagrams, button sizes, sliders.
4. The **Consider** items, if time allows.

---

## Amino Acids (`aminoacids.html`)

### A1. A dragged label can freeze on screen — *Should fix*

**What a student sees:** if iOS interrupts a drag (a notification, a swipe
from the screen edge, a second finger), the label can stay frozen. The next tap
anywhere then drops it somewhere unexpected.

**Where:** Section 1.1 "Build it yourself" and Section 5.1 (gene-to-protein ordering).

**Why:** the code listens for the finger lifting (`pointerup`) but not for iOS
cancelling the touch (`pointercancel`). `enzymes.html`, `hemoglobin.html` and
`aametabolism.html` already handle this.

**Fix:** listen for `pointercancel` too, in the same places:
- Section 1.1: add `document.addEventListener('pointercancel',onPointerUp);`
  next to line 1632, and `document.removeEventListener('pointercancel',onPointerUp);` next to line 1654.
- Section 5.1: add `document.addEventListener('pointercancel',onUp);` next to
  line 1995, and `document.removeEventListener('pointercancel',onUp);` next to line 2016.

### A2. Holding a label selects its text — *Should fix* (one part **shared**)

**What a student sees:** pressing and holding a label or the ☰ grip brings up
the iPhone text magnifier or Copy menu instead of picking it up.

**Why:** text selection is turned off with `user-select:none`, but iOS 16
still needs the `-webkit-` version, and nothing turns off iOS's long-press menu.

**Fix:** add `-webkit-user-select:none;-webkit-touch-callout:none;` to:
- `.ord-grip` in `aminoacids.html` (line 96)
- `.dnd-pill` in `shared/styles.css` (line 211) **(shared)**

### A3. The page zooms in on the practice boxes — *Should fix*

**What a student sees:** in the Amino Acid Reference Lab practice mode, tapping
the "1-letter" box or the "Choose a class" menu zooms the page in. The student
has to pinch back out on every row.

**Why:** iPhones zoom into any typing box with text smaller than 16 pixels; these are about 13.6.

**Fix:** line 145, change `font-size:.85rem` to `font-size:16px`.

### A4. Small tap targets — *Should fix*

**What a student sees:** these are easy to miss with a finger. Apple
recommends about 44 × 44 pixels.
- the ↑/↓ buttons and ☰ grip in the ordering list
- the helical-wheel residue buttons
- the bond spots in "Build it yourself"

**Fix:**
- Line 92 (`.ord-handle button`): `width:36px;height:36px`
- Line 96 (`.ord-grip`): `padding:10px 8px;margin:-10px 0` (bigger grip, same row height)
- Line 106 (`.wheel-res`): `padding:9px 0;width:40px`
- Line 45 (`.baa-slot`, phone size): `min-height:40px`

Then check that an ordering row still fits on a narrow phone.

### A5. Can't move a label that's already on the molecule — *Should fix* (every device)

**What a student sees:** in "Build it yourself," tapping a label that's
already on a bond highlights it for an instant and then un-highlights it. The
student can't then tap another bond to move it, even though the instructions
say "tap a label, then tap a slot." Dragging still works.

**Why:** the same tap that picks the label up also counts as a tap on the
bond it's sitting on, which puts it straight back down.

**Fix:** line 1671, change `if(!selectedPill)return;` to
`if(!selectedPill||selectedPill.parentElement===s)return;`

### Consider

- **Tiny chart labels.** The labels on the pH explorer chart and the "four
  levels of protein structure" figure are about 5–7 pixels tall on a phone.
  Make them larger, for example with `@media (max-width:640px){#phChart text{font-size:20px}}`.
- **Buttons stay highlighted after a tap.** Wrap the hover styles (lines 93,
  107, 128, and `shared/styles.css` line 191) in `@media (hover:hover){ … }`.
- **Bottom of the side menu hidden on an iPad.** In landscape, Safari's
  toolbar can cover it. After `shared/styles.css` line 39, add
  `max-height:calc(100dvh - 48px)` **(shared)**.

---

## Amino Acid Metabolism (`aametabolism.html`)

### M1. Drop boxes are out of reach while dragging — *Should fix*

**What a student sees:** on a phone, most drop boxes are below the bottom of
the screen. The page doesn't scroll during a drag, so the student can't reach
them. Measured at iPhone size, from the top of the chip tray to the last box:

| Activity | Distance |
|---|---|
| Build the cycle | 1,344 px (about two screens) |
| The metabolic subway map | 1,196 px |
| Which circumstance is it? | 957 px |
| Family tree | 849 px |
| Sort all 20 / Classify the amino acids | 751 px |

Tap-to-place still works. The instructions do mention it, but as "click…
then click," which phone users may not connect with tapping.

**Fix:**
1. In `dragify()`, right after the line that moves the `ghost` (line 1151), add:
   ```js
       var edge = 70, vh = window.innerHeight;
       if(e.clientY < edge) window.scrollBy(0, -14);
       else if(e.clientY > vh - edge) window.scrollBy(0, 14);
   ```
2. In the instructions (lines 298 and 523, and the one built at line 2288),
   change "click" to "tap," for example "Drag each amino acid into a group, or
   tap an amino acid and then tap a group."

### M2. Diagram labels too small to read — *Should fix*

**What a student sees:** on an iPhone, the labels in eight diagrams are 3–5
pixels tall:
- the activation cascade
- the protease pH plot
- the transamination bench
- the Nitrogen Journey
- Build the cycle
- the subway map
- the carbon tracer
- the family tree

**Fix:** on phones, show each diagram at a readable size in its own box that
scrolls sideways, as the wide tables already do. Add to the page's `<style>` block:
```css
@media (max-width:640px){
  .figure,.sim{overflow-x:auto;-webkit-overflow-scrolling:touch}
  .figure > svg,.sim > svg{min-width:560px}
}
```
Longer term, consider larger or fewer labels on these figures.

### M3. Small buttons and subway stations — *Should fix*

**What a student sees:** the subway map's seven station circles are about
15–20 pixels across on a phone. Many buttons are also under the recommended 44
pixels and easy to mis-tap:
- the toggle buttons
- the answer pills
- the draggable chips

**Fix:**
1. Make buttons taller on touch screens. Add to the page's `<style>` block:
   ```css
   @media (pointer:coarse){ .tog,.opt,.chip,.seg button{min-height:44px} }
   ```
2. Give each station a larger invisible tap area. Right after line 2263, add:
   ```js
       g.appendChild(S('circle',{cx:p[0],cy:p[1],r:36,fill:'transparent'}));
   ```

### M4. Sliders may be hard to grab — *Should fix* (**shared**; check by hand first)

**What a student sees:** possibly a slider that doesn't respond unless the
student touches the exact middle of the handle. The slider strip is only 6
pixels tall. This couldn't be confirmed without the iPhone test browser, so try
it on a real iPhone before changing it.

**Fix (in `shared/styles.css`, lines 167–172):** make the slider taller and
draw the thin track separately:
```css
input[type=range]{height:28px;background:transparent}
input[type=range]::-webkit-slider-runnable-track{height:6px;border-radius:99px;background:linear-gradient(90deg,var(--green-line),var(--green))}
input[type=range]::-webkit-slider-thumb{margin-top:-8px}
input[type=range]::-moz-range-track{height:6px;border-radius:99px;background:linear-gradient(90deg,var(--green-line),var(--green))}
```
This affects the sliders on every companion.

### Consider

- **Holding a chip could select its text.** Add
  `-webkit-user-select:none;-webkit-touch-callout:none;` to `.chip` (line 71).
  The A2 fix to `.dnd-pill` in the shared styles covers the shared version.
- **Diagrams inside the gray simulation boxes** (pH plot, methyl cycle) have no
  explicit width rule. For safety, add `.sim svg{width:100%;height:auto;display:block}`.
- **The page background scrolls on iPhones.** The page uses
  `background-attachment:fixed`, which iOS ignores. It looks fine either way;
  no change needed.

---

## Try on a real iPhone (after the fixes)

A simulated finger isn't identical to a real one, so check these by hand:

**Amino Acids**
1. "Build it yourself": drag labels onto all four bonds. Press and hold a
   label without moving it, and check that no magnifier appears. Tap a label
   that's on a bond, then tap a different bond.
2. While dragging a label, pull down the notification screen, come back, and
   check that no label is left floating.
3. Gene-to-protein ordering: reorder using only the ☰ grip, then only the ↑/↓ buttons.
4. Reference Lab practice mode: tap the "1-letter" box and the class menu.
   The page shouldn't zoom.
5. pH explorer: drag the slider, and check that the chart labels are readable.

**Amino Acid Metabolism**
1. Module 2, "Build the cycle": drag a pill to the last slot at the bottom,
   then do the same by tapping.
2. Module 1, "Sort all 20": swipe over the chips to scroll the page, and drag
   a chip all the way into a group.
3. Module 3, the subway map: tap each station. In "Route amino acids" mode,
   tap an amino acid and then its station.
4. Module 1, Proteolysis: grab the pH slider handle and move it. Press
   "Release the zymogens" and check that the labels are readable.
5. Open the page in Private Browsing, sort some items, and reload. Nothing should break.
