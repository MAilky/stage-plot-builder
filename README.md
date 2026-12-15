# Stage Plot Builder

A web app for drawing band stage plots, true to scale, and exporting them for print.

Open `index.html` in Chrome, Edge, Firefox or Safari. It needs no install, no build step and no server;
it also works if you host the folder on any static web host.

## What it does

- **True-to-scale stage** in feet or metres. Every item stores its real width, depth and height, so an 8 × 4 ft riser
  looks right next to a guitar. Grid every foot (bold every 5 ft), snap to grid, stage dimensions shown.
- **Stage shapes**: rectangle, rounded, curved front, wider at the front, oval; plus thrusts, catwalks, round platforms,
  risers and stairs from the library.
- **Gear library** of about 180 items in 16 drop-down categories (staging and risers, guitars, bass, amps, drums,
  percussion, keys, strings and wind, mics, monitors, PA, lighting and truss, DJ, power/DI/stageboxes, cases and
  furniture, people, video, worship, safety and markers). Search box and compact list view.
- **Black-and-white outline art** drawn as vector graphics at each item's real size, so it is sharp at any zoom and in print.
- **Drag, drop, move, resize, rotate.** Rotation snaps to the 12 clock positions (Shift for fine). Proportions stay
  locked for gear and free for risers and areas. Mirror, lock, duplicate, copy/paste, layer order, align and space evenly,
  box-select, undo/redo, keyboard nudging.
- **Input list** built automatically from the gear you place (drum kits add kick, snare, toms, overheads and so on),
  editable, reorderable, "order left to right", and downloadable as CSV. Channel numbers show on the plot.
- **Monitor mixes** added for each wedge, fill or in-ear pack, shown on the plot as M1, M2…
- **Band info**: name, contact, phone, email, date, notes and logo for the title block.
- **Venue floor plan**: put a picture of the venue's plan behind the stage and scale it to its real width.
- **Your own icons**: upload SVG/PNG artwork with its real size; it joins the library and is saved inside plots.
- **Templates**: blank, four-piece band, acoustic duo, DJ set, worship band, festival stage.
- **Export** to PDF (vector), PNG (150/300/600 dpi) or SVG on A5, A4, A3, A2, A1, US Letter or Tabloid,
  landscape or portrait, with title block, scale bar, scale ratio, and the input/monitor lists beside the plot or on a second page.
- **Saving**: autosaves in the browser; Save/Open plot files (`.stageplot.json`).

## Project layout

```
index.html        page layout
css/app.css       styles
js/art.js         outline drawings (one function per kind of item)
js/library.js     the gear catalogue: names, real sizes, inputs
js/templates.js   starting templates
js/app.js         editor: state, canvas, dragging, panels, saving
js/export.js      page layout and PDF / PNG / SVG export
vendor/           jsPDF and svg2pdf.js (MIT) for vector PDF
assets/gear/      put your own artwork here (see its README)
```

## Adding a 3D view later

The plot is stored as a plain model (`state.items` with centre position, width, depth, height, raise and rotation,
all in inches). The 2D canvas is one renderer of it; a 3D view (for example with three.js) can read the same items and
extrude each one to its height, without changing how plots are saved.

## Licences

`vendor/jspdf.umd.min.js` and `vendor/svg2pdf.umd.min.js` are MIT-licensed (see `vendor/LICENSE-*`).
