/* Genera el PDF en el navegador a partir de páginas SVG convertidas a JPEG con canvas. Usa A4 horizontal y funciona sin conexión ni bibliotecas externas. */
(function (G) {
  'use strict';
  function svgToJpeg(svg, w, h) {
    return new Promise(function (res, rej) {
      var url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml;charset=utf-8' }));
      var img = new Image();
      img.onload = function () {
        var c = document.createElement('canvas'); c.width = w; c.height = h;
        var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); x.drawImage(img, 0, 0, w, h);
        URL.revokeObjectURL(url);
        c.toBlob(function (b) { if (!b) return rej(new Error('No se pudo exportar la imagen JPEG')); b.arrayBuffer().then(function (ab) { res(new Uint8Array(ab)); }); }, 'image/jpeg', 0.88);
      };
      img.onerror = function () { URL.revokeObjectURL(url); rej(new Error('No se pudo dibujar la página')); };
      img.src = url;
    });
  }
  function build(jpgs, w, h, title) {
    var enc = new TextEncoder(), chunks = [], off = 0, xref = [];
    var push = function (d) { if (typeof d === 'string') d = enc.encode(d); chunks.push(d); off += d.length; };
    var obj = function (n, body) { xref[n] = off; push(n + ' 0 obj\n'); if (typeof body === 'string') push(body); else body.forEach(push); push('\nendobj\n'); };
    var N = jpgs.length, pw = 842, ph = 595;
    push('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');
    obj(1, '<< /Type /Catalog /Pages 2 0 R >>');
    var kids = []; for (var i = 0; i < N; i++) kids.push((3 + i * 3) + ' 0 R');
    obj(2, '<< /Type /Pages /Kids [' + kids.join(' ') + '] /Count ' + N + ' >>');
    for (i = 0; i < N; i++) {
      var pg = 3 + i * 3, ct = pg + 1, im = pg + 2, cs = 'q ' + pw + ' 0 0 ' + ph + ' 0 0 cm /Im0 Do Q';
      obj(pg, '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ' + pw + ' ' + ph + '] /Resources << /XObject << /Im0 ' + im + ' 0 R >> >> /Contents ' + ct + ' 0 R >>');
      obj(ct, '<< /Length ' + cs.length + ' >>\nstream\n' + cs + '\nendstream');
      obj(im, ['<< /Type /XObject /Subtype /Image /Width ' + w + ' /Height ' + h + ' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ' + jpgs[i].length + ' >>\nstream\n', jpgs[i], '\nendstream']);
    }
    var info = 3 + N * 3;
    obj(info, '<< /Title (' + String(title || 'Tablero').replace(/[()\\]/g, '').replace(/[^\x20-\x7E]/g, function (c) { return ({ 'á': 'a', 'í': 'i', 'ó': 'o', 'ú': 'u', 'ñ': 'n', 'Á': 'A', 'Í': 'I', 'Ó': 'O', 'Ú': 'U', 'Ñ': 'N', 'à': 'a', 'â': 'a', 'ä': 'a', 'é': 'e', 'è': 'e', 'ê': 'e', 'ë': 'e', 'î': 'i', 'ï': 'i', 'ô': 'o', 'ö': 'o', 'ù': 'u', 'û': 'u', 'ü': 'u', 'ç': 'c', 'œ': 'oe', 'æ': 'ae', 'ÿ': 'y', 'À': 'A', 'Â': 'A', 'Ä': 'A', 'É': 'E', 'È': 'E', 'Ê': 'E', 'Ë': 'E', 'Î': 'I', 'Ï': 'I', 'Ô': 'O', 'Ö': 'O', 'Ù': 'U', 'Û': 'U', 'Ü': 'U', 'Ç': 'C', 'Œ': 'OE', 'Æ': 'AE', 'Ÿ': 'Y', '’': "'", '‘': "'", '«': '"', '»': '"', '\u00a0': ' ', '\u202f': ' ' })[c] || '?'; }) + ') /Producer (Tablero Studio) >>');
    var xo = off, total = info + 1;
    push('xref\n0 ' + total + '\n0000000000 65535 f \n');
    for (i = 1; i < total; i++) push(('0000000000' + xref[i]).slice(-10) + ' 00000 n \n');
    push('trailer\n<< /Size ' + total + ' /Root 1 0 R /Info ' + info + ' 0 R >>\nstartxref\n' + xo + '\n%%EOF');
    return new Blob(chunks, { type: 'application/pdf' });
  }
  G.SQPDF = {
    make: function (svgPages, title, onProg) {
      var out = [], p = Promise.resolve();
      svgPages.forEach(function (s, i) {
        p = p.then(function () { return svgToJpeg(s, 1754, 1240); }).then(function (u) { out.push(u); if (onProg) onProg(i + 1, svgPages.length); });
      });
      return p.then(function () { return build(out, 1754, 1240, title); });
    }
  };
})(window);
