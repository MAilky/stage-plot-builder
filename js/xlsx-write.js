/*
 * A small spreadsheet writer for the lines list: cells with bold, a fill
 * colour, borders and alignment, column widths and merged cells, saved as
 * .xlsx (a zip of XML files, stored without compression).
 *
 *   SP.xlsxWrite([{ name, widths: [..], rows: [[cell, ..], ..], merges: ['A5:A12'] }])
 *   cell: null, a string or number, or { v, b, fill: 'RRGGBB', box, align, valign, size }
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
      const nm = enc.encode(name), data = enc.encode(text), crc = crc32(data);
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

  function write(sheets) {
    const fonts = ['<font><sz val="11"/><name val="Calibri"/><family val="2"/></font>'];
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
    const style = (c) => {
      const fill = c.fill ? String(c.fill).replace('#', '').toUpperCase() : '';
      const font = idx(fonts, `<font>${c.b ? '<b/>' : ''}<sz val="${c.size || 11}"/>${fill && dark(fill) ? '<color rgb="FFFFFFFF"/>' : ''}<name val="Calibri"/><family val="2"/></font>`);
      const f = fill ? idx(fills, `<fill><patternFill patternType="solid"><fgColor rgb="FF${fill}"/><bgColor indexed="64"/></patternFill></fill>`) : 0;
      const align = c.align || c.valign ? `<alignment${c.align ? ` horizontal="${c.align}"` : ''}${c.valign ? ` vertical="${c.valign}"` : ''}/>` : '';
      return idx(xfs, `<xf numFmtId="0" fontId="${font}" fillId="${f}" borderId="${c.box ? 1 : 0}" xfId="0" applyFont="1" applyFill="1" applyBorder="1"${align ? ' applyAlignment="1">' + align + '</xf>' : '/>'}`);
    };

    const names = [];
    const safeName = (n) => {
      let s = String(n || 'Sheet').replace(/[\\/?*[\]:]/g, ' ').slice(0, 31);
      while (names.includes(s)) s = s.slice(0, 28) + ' ' + names.length;
      names.push(s);
      return s;
    };
    const sheetXml = sheets.map((sh) => {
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
        return `<row r="${r + 1}">${cells.join('')}</row>`;
      });
      const cols = (sh.widths || []).map((w, i) => (w ? `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>` : '')).join('');
      const merges = sh.merges && sh.merges.length ? `<mergeCells count="${sh.merges.length}">${sh.merges.map((m) => `<mergeCell ref="${m}"/>`).join('')}</mergeCells>` : '';
      return `${XML}<worksheet xmlns="${NS}" xmlns:r="${REL}"><sheetPr><pageSetUpPr fitToPage="1"/></sheetPr><sheetFormatPr defaultRowHeight="15"/>${cols ? `<cols>${cols}</cols>` : ''}<sheetData>${rows.join('')}</sheetData>${merges}<pageMargins left="0.5" right="0.5" top="0.6" bottom="0.6" header="0.3" footer="0.3"/><pageSetup paperSize="9" orientation="portrait" fitToHeight="0"/></worksheet>`;
    });
    const titles = sheets.map((s) => safeName(s.name));

    const files = [
      ['[Content_Types].xml', `${XML}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>${titles.map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('')}</Types>`],
      ['_rels/.rels', `${XML}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${REL}/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
      ['xl/workbook.xml', `${XML}<workbook xmlns="${NS}" xmlns:r="${REL}"><sheets>${titles.map((t, i) => `<sheet name="${esc(t)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('')}</sheets></workbook>`],
      ['xl/_rels/workbook.xml.rels', `${XML}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${titles.map((_, i) => `<Relationship Id="rId${i + 1}" Type="${REL}/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join('')}<Relationship Id="rId${titles.length + 1}" Type="${REL}/styles" Target="styles.xml"/></Relationships>`],
      ...sheetXml.map((x, i) => [`xl/worksheets/sheet${i + 1}.xml`, x]),
    ];
    files.push(['xl/styles.xml', `${XML}<styleSheet xmlns="${NS}"><fonts count="${fonts.length}">${fonts.join('')}</fonts><fills count="${fills.length}">${fills.join('')}</fills><borders count="${borders.length}">${borders.join('')}</borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="${xfs.length}">${xfs.join('')}</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`]);
    return zip(files);
  }

  SP.xlsxWrite = write;
  if (typeof module !== 'undefined' && module.exports) module.exports = write;
})(typeof window !== 'undefined' ? window : globalThis);
