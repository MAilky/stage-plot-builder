/*
 * A small spreadsheet writer for the lines list and the patch sheet: cells with
 * bold, colours, borders and alignment, column widths, row heights, merged
 * cells, page setup and pictures, saved as .xlsx (a zip of XML files, stored
 * without compression).
 *
 *   SP.xlsxWrite([sheet, ..], { font: 'Arial', size: 10 })
 *   sheet: { name, widths: [..], rows: [[cell, ..], ..], merges: ['A5:A12'],
 *     heights: [points, ..], margins: { l, r, t, b } (inches), onePage, centred,
 *     area: 'A1:J81', breaks: [row, ..], view: 'pageLayout',
 *     images: [{ data: png bytes, col, colOff, row, rowOff, w, h (pixels) }] }
 *   cell: null, a string or number, or { v, b, fill: 'RRGGBB', color, box,
 *     border: { l, r, t, b: 'thin' | 'medium' }, align, valign, rotate, shrink, size }
 */
(function (root) {
  'use strict';
  const SP = root.SP || (root.SP = {});

  const CRC = (() => {
    const t = new Uint32Array(256);
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
      t[n] = c >>> 0;
    }
    return t;
  })();
  const crc32 = (b) => {
    let c = 0xffffffff;
    for (let i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 255] ^ (c >>> 8);
    return (c ^ 0xffffffff) >>> 0;
  };

  function zip(files) {
    const enc = new TextEncoder();
    const parts = [], central = [];
    let at = 0;
    const header = (size, sig) => {
      const v = new DataView(new ArrayBuffer(size));
      v.setUint32(0, sig, true);
      return v;
    };
    files.forEach(([name, text]) => {
      const nm = enc.encode(name), data = typeof text === 'string' ? enc.encode(text) : text, crc = crc32(data);
      const h = header(30, 0x04034b50);
      h.setUint16(4, 20, true);
      h.setUint16(6, 0x0800, true); // names are UTF-8
      h.setUint16(12, 0x21, true); // 1 January 1980
      h.setUint32(14, crc, true);
      h.setUint32(18, data.length, true);
      h.setUint32(22, data.length, true);
      h.setUint16(26, nm.length, true);
      parts.push(new Uint8Array(h.buffer), nm, data);
      const c = header(46, 0x02014b50);
      c.setUint16(4, 20, true);
      c.setUint16(6, 20, true);
      c.setUint16(8, 0x0800, true);
      c.setUint16(14, 0x21, true);
      c.setUint32(16, crc, true);
      c.setUint32(20, data.length, true);
      c.setUint32(24, data.length, true);
      c.setUint16(28, nm.length, true);
      c.setUint32(42, at, true);
      central.push(new Uint8Array(c.buffer), nm);
      at += 30 + nm.length + data.length;
    });
    const size = central.reduce((t, p) => t + p.length, 0);
    const end = header(22, 0x06054b50);
    end.setUint16(8, files.length, true);
    end.setUint16(10, files.length, true);
    end.setUint32(12, size, true);
    end.setUint32(16, at, true);
    const all = [...parts, ...central, new Uint8Array(end.buffer)];
    const out = new Uint8Array(all.reduce((t, p) => t + p.length, 0));
    all.reduce((o, p) => (out.set(p, o), o + p.length), 0);
    return out;
  }

  const esc = (s) => String(s).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const colName = (i) => {
    let s = '';
    for (let n = i + 1; n; n = Math.floor((n - 1) / 26)) s = String.fromCharCode(65 + ((n - 1) % 26)) + s;
    return s;
  };
  const XML = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
  const NS = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main';
  const REL = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';

  function write(sheets, opts = {}) {
    const face = opts.font || 'Calibri', base = opts.size || 11;
    const fonts = [`<font><sz val="${base}"/><name val="${face}"/><family val="2"/></font>`];
    const fills = ['<fill><patternFill patternType="none"/></fill>', '<fill><patternFill patternType="gray125"/></fill>'];
    const borders = ['<border><left/><right/><top/><bottom/><diagonal/></border>', '<border><left style="thin"/><right style="thin"/><top style="thin"/><bottom style="thin"/><diagonal/></border>'];
    const xfs = ['<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>'];
    const idx = (list, item) => {
      let i = list.indexOf(item);
      if (i < 0) i = list.push(item) - 1;
      return i;
    };
    // white text on the dark box colours
    const dark = (hex) => {
      const [r, g, b] = [0, 2, 4].map((k) => parseInt(hex.substr(k, 2), 16));
      return r * 0.299 + g * 0.587 + b * 0.114 < 130;
    };
    const hex = (v) => String(v || '').replace('#', '').toUpperCase();
    const side = (n, s) => (s ? `<${n} style="${s}"><color indexed="64"/></${n}>` : `<${n}/>`);
    const borderOf = (b) => idx(borders, `<border>${side('left', b.l)}${side('right', b.r)}${side('top', b.t)}${side('bottom', b.b)}<diagonal/></border>`);
    const style = (c) => {
      const fill = c.fill ? hex(c.fill) : '';
      const colour = c.color ? hex(c.color) : fill && dark(fill) ? 'FFFFFF' : '';
      const font = idx(fonts, `<font>${c.b ? '<b/>' : ''}<sz val="${c.size || base}"/>${colour ? `<color rgb="FF${colour}"/>` : ''}<name val="${face}"/><family val="2"/></font>`);
      const f = fill ? idx(fills, `<fill><patternFill patternType="solid"><fgColor rgb="FF${fill}"/><bgColor indexed="64"/></patternFill></fill>`) : 0;
      const border = c.border ? borderOf(c.border) : c.box ? 1 : 0;
      const how = [c.align && `horizontal="${c.align}"`, c.valign && `vertical="${c.valign}"`, c.rotate && `textRotation="${c.rotate}"`, c.shrink && 'shrinkToFit="1"'].filter(Boolean).join(' ');
      return idx(xfs, `<xf numFmtId="0" fontId="${font}" fillId="${f}" borderId="${border}" xfId="0" applyFont="1" applyFill="1" applyBorder="1"${how ? ` applyAlignment="1"><alignment ${how}/></xf>` : '/>'}`);
    };

    const names = [];
    const safeName = (n) => {
      let s = String(n || 'Sheet').replace(/[\\/?*[\]:]/g, ' ').slice(0, 31);
      while (names.includes(s)) s = s.slice(0, 28) + ' ' + names.length;
      names.push(s);
      return s;
    };
    const media = [], drawings = [];
    const XDR = 'http://schemas.openxmlformats.org/drawingml/2006/spreadsheetDrawing';
    const EMU = 9525; // per pixel
    function drawingFor(images) {
      const n = drawings.length + 1;
      const anchors = images.map((im, i) => {
        media.push(im.data);
        const cx = Math.round(im.w * EMU), cy = Math.round(im.h * EMU);
        return `<xdr:oneCellAnchor><xdr:from><xdr:col>${im.col}</xdr:col><xdr:colOff>${Math.round((im.colOff || 0) * EMU)}</xdr:colOff><xdr:row>${im.row}</xdr:row><xdr:rowOff>${Math.round((im.rowOff || 0) * EMU)}</xdr:rowOff></xdr:from><xdr:ext cx="${cx}" cy="${cy}"/><xdr:pic><xdr:nvPicPr><xdr:cNvPr id="${i + 2}" name="Picture ${i + 1}"/><xdr:cNvPicPr><a:picLocks noChangeAspect="1"/></xdr:cNvPicPr></xdr:nvPicPr><xdr:blipFill><a:blip xmlns:r="${REL}" r:embed="rId${i + 1}"/><a:stretch><a:fillRect/></a:stretch></xdr:blipFill><xdr:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${cx}" cy="${cy}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></xdr:spPr></xdr:pic><xdr:clientData/></xdr:oneCellAnchor>`;
      });
      const first = media.length - images.length + 1;
      drawings.push({
        xml: `${XML}<xdr:wsDr xmlns:xdr="${XDR}" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main">${anchors.join('')}</xdr:wsDr>`,
        rels: `${XML}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${images.map((_, i) => `<Relationship Id="rId${i + 1}" Type="${REL}/image" Target="../media/image${first + i}.png"/>`).join('')}</Relationships>`,
      });
      return n;
    }
    const sheetRels = [];
    const sheetXml = sheets.map((sh, si) => {
      const rows = sh.rows.map((row, r) => {
        const cells = (row || []).map((cell, c) => {
          if (cell === null || cell === undefined) return '';
          const o = typeof cell === 'object' ? cell : { v: cell };
          const ref = colName(c) + (r + 1);
          const s = style(o);
          const sa = s ? ` s="${s}"` : '';
          if (o.v === null || o.v === undefined || o.v === '') return `<c r="${ref}"${sa}/>`;
          if (typeof o.v === 'number' && Number.isFinite(o.v)) return `<c r="${ref}"${sa}><v>${o.v}</v></c>`;
          return `<c r="${ref}"${sa} t="inlineStr"><is><t xml:space="preserve">${esc(o.v)}</t></is></c>`;
        });
        const ht = sh.heights && sh.heights[r] ? ` ht="${sh.heights[r]}" customHeight="1"` : '';
        return `<row r="${r + 1}"${ht}>${cells.join('')}</row>`;
      });
      const cols = (sh.widths || []).map((w, i) => (w ? `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>` : '')).join('');
      const merges = sh.merges && sh.merges.length ? `<mergeCells count="${sh.merges.length}">${sh.merges.map((m) => `<mergeCell ref="${m}"/>`).join('')}</mergeCells>` : '';
      const view = sh.view ? `<sheetViews><sheetView${si ? '' : ' tabSelected="1"'} view="${sh.view}" workbookViewId="0"/></sheetViews>` : '';
      const m = sh.margins || { l: 0.5, r: 0.5, t: 0.6, b: 0.6 };
      const breaks = sh.breaks && sh.breaks.length ? `<rowBreaks count="${sh.breaks.length}" manualBreakCount="${sh.breaks.length}">${sh.breaks.map((b) => `<brk id="${b}" max="16383" man="1"/>`).join('')}</rowBreaks>` : '';
      let pic = '';
      if (sh.images && sh.images.length) {
        sheetRels[si] = drawingFor(sh.images);
        pic = '<drawing r:id="rId1"/>';
      }
      return `${XML}<worksheet xmlns="${NS}" xmlns:r="${REL}"><sheetPr><pageSetUpPr fitToPage="1"/></sheetPr>${view}<sheetFormatPr defaultRowHeight="${opts.size ? 13 : 15}"/>${cols ? `<cols>${cols}</cols>` : ''}<sheetData>${rows.join('')}</sheetData>${merges}${sh.centred ? '<printOptions horizontalCentered="1"/>' : ''}<pageMargins left="${m.l}" right="${m.r}" top="${m.t}" bottom="${m.b}" header="0.3" footer="0.3"/><pageSetup paperSize="9" orientation="portrait" fitToHeight="${sh.onePage ? 1 : 0}"/>${breaks}${pic}</worksheet>`;
    });
    const titles = sheets.map((s) => safeName(s.name));
    // print areas, as $A$1:$J$81 on each sheet
    const defined = (names) => {
      const list = sheets.map((sh, i) => (sh.area ? `<definedName name="_xlnm.Print_Area" localSheetId="${i}">'${esc(names[i].replace(/'/g, "''"))}'!${sh.area.replace(/([A-Z]+)(\d+)/g, '$$$1$$$2')}</definedName>` : '')).join('');
      return list ? `<definedNames>${list}</definedNames>` : '';
    };

    const files = [
      ['[Content_Types].xml', `${XML}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>${media.length ? '<Default Extension="png" ContentType="image/png"/>' : ''}${drawings.map((_, i) => `<Override PartName="/xl/drawings/drawing${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.drawing+xml"/>`).join('')}<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>${titles.map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('')}</Types>`],
      ['_rels/.rels', `${XML}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${REL}/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
      ['xl/workbook.xml', `${XML}<workbook xmlns="${NS}" xmlns:r="${REL}"><sheets>${titles.map((t, i) => `<sheet name="${esc(t)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('')}</sheets>${defined(titles)}</workbook>`],
      ['xl/_rels/workbook.xml.rels', `${XML}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${titles.map((_, i) => `<Relationship Id="rId${i + 1}" Type="${REL}/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join('')}<Relationship Id="rId${titles.length + 1}" Type="${REL}/styles" Target="styles.xml"/></Relationships>`],
      ...sheetXml.map((x, i) => [`xl/worksheets/sheet${i + 1}.xml`, x]),
    ];
    sheetRels.forEach((d, i) => d && files.push([`xl/worksheets/_rels/sheet${i + 1}.xml.rels`, `${XML}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${REL}/drawing" Target="../drawings/drawing${d}.xml"/></Relationships>`]));
    drawings.forEach((d, i) => files.push([`xl/drawings/drawing${i + 1}.xml`, d.xml], [`xl/drawings/_rels/drawing${i + 1}.xml.rels`, d.rels]));
    media.forEach((data, i) => files.push([`xl/media/image${i + 1}.png`, data]));
    files.push(['xl/styles.xml', `${XML}<styleSheet xmlns="${NS}"><fonts count="${fonts.length}">${fonts.join('')}</fonts><fills count="${fills.length}">${fills.join('')}</fills><borders count="${borders.length}">${borders.join('')}</borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="${xfs.length}">${xfs.join('')}</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`]);
    return zip(files);
  }

  SP.xlsxWrite = write;
  if (typeof module !== 'undefined' && module.exports) module.exports = write;
})(typeof window !== 'undefined' ? window : globalThis);
