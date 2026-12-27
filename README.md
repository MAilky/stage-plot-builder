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
  **Plot only** exports just the drawing, filling the page, or cropped tight to the plot with no page at all.
- **Layout**: a section rail on the left (Gear, Stage, Inputs, Monitors, Show info) opens one slide-out drawer;
  the selected item is edited in a floating card over the plot; undo, zoom and Plan/3D sit in a dock at the bottom.
- **Moving around**: two-finger scroll, right-click drag, middle-drag or Space+drag slides the plot; pinch or
  Ctrl/Cmd+scroll zooms.
- **3D view**: switch between "Plan" and "3D" in the bottom dock. Every item is shown at its real height,
  standing on the stage deck (set its height in the Stage section), risers, tables or road cases under it. Drum kits are
  built from drums and cymbals; drum shields are clear panels; keyboards sit on stands. Orbit, pan, zoom, camera
  presets, and Save image (PNG). You edit in 2D and the 3D view follows.
- **Saving**: autosaves in the browser; Save/Open plot files (`.stageplot.json`).

## Real-product gear models

Most gear now has a detailed 3D model built in code (`js/models/`), shaped and sized from the makers'
published specs: Prolyte LiteDeck-style risers, Gibson/Fender-style guitars and basses, Fender, Vox,
Marshall and Ampeg-style amps and cabs, drum kits in classic finishes, LP-style congas, a Musser-style
vibraphone, Nord keyboards, K&M-style mic stands, d&b M2/M4 wedges, L-Acoustics Kara II and d&b J8
arrays with subs, DiGiCo SD12 / Quantum 338 / Quantum 852 desks, flight cases and Pioneer DJ gear.
The 3D view shows the model; the 2D plan shows a top-down render of the same model, so the two always
match. The models are original geometry: no maker photos, renders or logos are used.

- `js/models.js`: model engine (materials, textures, plan and thumbnail renders)
- `js/models/*.js`: the models, one file per family, with the spec sizes at the top of each file
- `js/gear-real.js`: the real-product library items (ids `rl-…`) and the model used by each generic item
- Template "Rock band, real gear" shows them together.

## Project layout

```
index.html        page layout
css/app.css       styles
js/art.js         outline drawings (one function per kind of item)
js/art-catalog.js outline drawings for the 270-item gear list
js/library.js     the gear catalogue: names, real sizes, inputs
js/catalog.js     the 270-item gear list, added into the library
tools/            build-previews.js (New plot pictures: run after changing anything that draws items),
                  build-desk-photos.js, build-people.js and build-gear-svgs.js make the other generated files
js/templates.js   starting templates
js/app.js         editor: state, canvas, dragging, panels, saving
js/export.js      page layout and PDF / PNG / SVG export
js/view3d.js      3D view
vendor/           jsPDF and svg2pdf.js for vector PDF, three.js for 3D (all MIT)
assets/gear/      put your own artwork here (see its README)
```

## How the 2D and 3D views fit together

The plot is stored as a plain model (`state.items` with centre position, width, depth, height, raise and rotation,
all in inches). The 2D canvas (`js/app.js`) and the 3D view (`js/view3d.js`, using three.js) are both drawn from it.
To change how a kind of item looks in 3D, edit the `STYLE` lists at the top of `js/view3d.js`.

## Keeping it light

Big files load the first time they are needed: the performers' body data
(`js/models/people-data.js`), each desk's photos (`js/desk-photos/`) and the PDF
libraries. The New plot cards use ready-made pictures in `assets/templates/`
(`node tools/build-previews.js`, `--check` says if they are out of date), library
pictures are kept on the device between visits, and the 3D view joins each
item's parts so it draws far fewer pieces.

## Licences

`vendor/jspdf.umd.min.js`, `vendor/svg2pdf.umd.min.js` and `vendor/three.min.js` (r159) are MIT-licensed (see `vendor/LICENSE-*`).
The performer figures are built from MakeHuman's CC0 (public domain) body data: `js/models/people-data.js` is
generated by `tools/build-people.js`; see `vendor/LICENSE-makehuman.txt`.

### Desks from photos

The DiGiCo Quantum range, SD12, Q5 and S31 wear Mike's own photos / AI pictures of
those desks. Each worksurface panel (faders,
screens, SD7 meter bridge) is straightened from the photo and laid on a body
built to the maker's published size (`js/models/desks.js`, model `deskphoto`).
The straightened pictures are in `assets/gear/desks/`; after changing one, run
`node tools/build-desk-photos.js` to repack them into `js/desk-photos/<desk>.js`
(data URLs, so the app still works when opened straight from disk).

### General pass (all gear except lighting)

Every library item except lighting and rigging, cable icons and plan markers
now has a 3D model, so the plan and the 3D view match. New model files:
`pianos.js` (grand, upright, organ, rotary, vintage keys, stands, bench),
`backline.js` (guitar stands/racks, pedalboards, e-kit, shields, DI, power,
stage boxes, ramps, IEM packs, mics, music stands, column PA, fills),
`furniture.js` (chairs, tables, sofa, lamp, plant, lectern, video, venue and
safety items, curtains, barrier), `orchestra.js` (violin family, folk strings,
brass, saxes, woodwinds, harp, accordion, bagpipes), `world-perc.js`
(timpani, glock, chimes, gong, pans, tabla, hand drums) and `people.js`
(plain jointed figures posed with their instruments). Mapping from library
items to models is in `js/gear-real.js`.

### DiGiCo range (desk shapes)

Each Quantum desk (`js/models/desks.js`, `SHAPES`) has its side shape traced from a side view of the desk. The makers' pictures are used only to measure the shape and are never put on a model. The Quantum 852, 638, 338, 326, 225, 112, 7 (also used for the SD7), Quantum 5, SD12 and S31 carry Mike's own top-view pictures of each desk (AI images he made; any maker logos or wordmarks blurred out), cropped into fader and screen panels in assets/gear/desks/. The 225DS, SD5, SD10, SD8, SD9, SD11 and S21 have drawn worksurfaces (fader banks and screens, no logos) in the right fader and screen counts. Sizes come from DiGiCo's data sheets; the 638 has no published size, so it is estimated from the 338.

## Sound engineer mode

- Each section has its own **m / ft** switch at the top. Cable runs default to metres and UK stock lengths; the stage can stay in feet.
- Six satellite stage boxes (SB1–SB6) are put down by default. Drag them on the plot, add more, set their size (8–48 inputs) and colour, or use *Spread near the inputs*.
- Inputs patch into the nearest box (or a box you pick). Box links and monitor sends run to the nearer of the upstage or downstage edge, along it, then back in or off to monitor world.
- *Upload channel list…* reads PDF (text-based, via pdf.js in vendor/, Apache-2.0), CSV, TSV or Excel (columns like Ch, Item/Name, Mic/DI, Stand, Patch ("Red 1" = Red box, socket 1), 48v, Position, Colour; boxes are placed from the Position column) and rebuilds the input list and stage boxes. Excel is read with SheetJS (vendor/xlsx.mini.min.js, Apache-2.0), loaded only when needed.

## December 16 round

- **Look:** black, white and grey theme. The SPB logo is in `assets/logo-spb.png` (white, for the dark bar), with `logo-spb-dark.png` and `favicon.png` alongside.
- **Stage panel:** a Units row comes first, then the stage size, grid and labels. The left rail has Inputs lower down and an **Import** button (PDF stage plot, channel list).
- **Sound engineer:** place a **patch bay**. Stage boxes run to it, and one main multi runs from it to monitor world. Drag the round handle on any run to re-route it, and double-click the handle to reset it. Cable runs, boxes and the patch bay show in 3D.
- **Export:** tick boxes choose what goes on the page. With title block, lists and scale bar all off, the plot fills the page (or crops tight with "No page").

## Stage plot import (any plot, December 16)

Import > Stage plot reads a PDF or a picture (JPEG, PNG, WebP, GIF, BMP).

- PDFs with real text go through `js/plotimport.js` as before. Pictures with no label now go to the check screen instead of becoming "?" areas.
- Pictures and flattened PDFs go through `js/plotimage.js`: words are read with Tesseract.js (vendored in `vendor/ocr/`, runs in the browser), the drawings are found as shapes, and each word is paired with the drawing it sits next to.
- The check screen (`#dlgPlotReview`) lists each numbered drawing with a guess. You confirm or change it, and can use + when one drawing holds two things (a mic stand over a keyboard). Choices are saved in this browser (`localStorage` `spb.iconMemory`), so the same icons fill in by themselves next time.
- Scale comes from the real widths of the gear you picked.
- Optional free AI: `server/gemini-helper.gs` is a Google Apps Script that calls Gemini's free tier with a key kept in the script's own properties. Put its web app address in `js/config.js` (`aiUrl`) to show the "Ask the free AI" button. It sends only the plot picture.
- Text reading needs the app served over http(s). Opened straight from a file, the check screen still works but words aren't read.
