/* Minimal, zero-dependency ISO/IEC 18004 QR Code SVG generator (Byte mode, ECC Level L/M, Versions 1-10) */
(function (global) {
  'use strict';

  // Total data codewords & ECC codewords per block for ECC Level L (index 0) and M (index 1)
  // Format: [ecPerBlock, numBlocksGroup1, dataPerBlockG1, numBlocksGroup2, dataPerBlockG2]
  var RS_BLOCKS_L = {
    1: [7, 1, 19, 0, 0],
    2: [10, 1, 34, 0, 0],
    3: [15, 1, 55, 0, 0],
    4: [20, 1, 80, 0, 0],
    5: [26, 1, 108, 0, 0],
    6: [18, 2, 68, 0, 0],
    7: [20, 2, 78, 0, 0],
    8: [24, 2, 97, 0, 0],
    9: [30, 2, 116, 0, 0],
    10: [18, 2, 68, 2, 69]
  };

  var ALIGN_POS = {
    1: [],
    2: [6, 18],
    3: [6, 22],
    4: [6, 26],
    5: [6, 30],
    6: [6, 34],
    7: [6, 22, 38],
    8: [6, 24, 42],
    9: [6, 26, 46],
    10: [6, 28, 50]
  };

  // Precompute GF(256) log/exp tables with primitive polynomial 0x11d
  var EXP = new Array(256);
  var LOG = new Array(256);
  (function () {
    for (var i = 0; i < 8; i++) EXP[i] = 1 << i;
    for (var i = 8; i < 256; i++) {
      EXP[i] = EXP[i - 4] ^ EXP[i - 5] ^ EXP[i - 6] ^ EXP[i - 8];
    }
    for (var i = 0; i < 255; i++) LOG[EXP[i]] = i;
  })();

  function glog(n) {
    if (n < 1) throw new Error('glog(' + n + ')');
    return LOG[n];
  }
  function gexp(n) {
    while (n < 0) n += 255;
    while (n >= 256) n -= 255;
    return EXP[n];
  }

  function polyMul(a, b) {
    var out = new Array(a.length + b.length - 1).fill(0);
    for (var i = 0; i < a.length; i++) {
      if (a[i] === 0) continue;
      for (var j = 0; j < b.length; j++) {
        if (b[j] === 0) continue;
        out[i + j] ^= gexp(glog(a[i]) + glog(b[j]));
      }
    }
    return out;
  }

  function rsGeneratorPoly(deg) {
    var poly = [1];
    for (var i = 0; i < deg; i++) {
      poly = polyMul(poly, [1, gexp(i)]);
    }
    return poly;
  }

  function rsRemainder(data, ecCount) {
    var gen = rsGeneratorPoly(ecCount);
    var res = data.slice().concat(new Array(ecCount).fill(0));
    for (var i = 0; i < data.length; i++) {
      var coef = res[i];
      if (coef !== 0) {
        for (var j = 0; j < gen.length; j++) {
          res[i + j] ^= gexp(glog(gen[j]) + glog(coef));
        }
      }
    }
    return res.slice(data.length);
  }

  function utf8Bytes(str) {
    var out = [];
    for (var i = 0; i < str.length; i++) {
      var c = str.charCodeAt(i);
      if (c < 0x80) out.push(c);
      else if (c < 0x800) {
        out.push(0xc0 | (c >> 6), 0x80 | (c & 0x3f));
      } else if (c < 0xd800 || c >= 0xe000) {
        out.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 0x3f), 0x80 | (c & 0x3f));
      } else {
        i++;
        c = 0x10000 + (((c & 0x3ff) << 10) | (str.charCodeAt(i) & 0x3ff));
        out.push(
          0xf0 | (c >> 18),
          0x80 | ((c >> 12) & 0x3f),
          0x80 | ((c >> 6) & 0x3f),
          0x80 | (c & 0x3f)
        );
      }
    }
    return out;
  }

  function chooseVersion(byteLen) {
    for (var v = 1; v <= 10; v++) {
      var info = RS_BLOCKS_L[v];
      var totalData = info[1] * info[2] + info[3] * info[4];
      var headerBits = v >= 10 ? 20 : 12; // 4 mode + (8 or 16) len
      var maxBytes = Math.floor((totalData * 8 - headerBits) / 8);
      if (byteLen <= maxBytes) return v;
    }
    return 10;
  }

  function makeDataCodewords(bytes, version) {
    var info = RS_BLOCKS_L[version];
    var totalData = info[1] * info[2] + info[3] * info[4];
    var bits = [];
    function put(val, len) {
      for (var i = len - 1; i >= 0; i--) bits.push((val >> i) & 1);
    }
    // Byte mode indicator = 0100
    put(4, 4);
    put(bytes.length, version >= 10 ? 16 : 8);
    for (var i = 0; i < bytes.length; i++) put(bytes[i], 8);
    var maxBits = totalData * 8;
    for (var i = 0; i < 4 && bits.length < maxBits; i++) bits.push(0);
    while (bits.length % 8 !== 0) bits.push(0);
    var codewords = [];
    for (var i = 0; i < bits.length; i += 8) {
      var b = 0;
      for (var j = 0; j < 8; j++) b = (b << 1) | bits[i + j];
      codewords.push(b);
    }
    var pads = [0xec, 0x11];
    var p = 0;
    while (codewords.length < totalData) {
      codewords.push(pads[p++ % 2]);
    }
    return codewords;
  }

  function interleaveBlocks(codewords, version) {
    var info = RS_BLOCKS_L[version];
    var ecCount = info[0];
    var g1Count = info[1], g1Size = info[2];
    var g2Count = info[3], g2Size = info[4];
    var dataBlocks = [];
    var ecBlocks = [];
    var offset = 0;
    var maxLen = Math.max(g1Size, g2Size);
    for (var i = 0; i < g1Count; i++) {
      var blk = codewords.slice(offset, offset + g1Size);
      offset += g1Size;
      dataBlocks.push(blk);
      ecBlocks.push(rsRemainder(blk, ecCount));
    }
    for (var i = 0; i < g2Count; i++) {
      var blk = codewords.slice(offset, offset + g2Size);
      offset += g2Size;
      dataBlocks.push(blk);
      ecBlocks.push(rsRemainder(blk, ecCount));
    }
    var out = [];
    for (var i = 0; i < maxLen; i++) {
      for (var b = 0; b < dataBlocks.length; b++) {
        if (i < dataBlocks[b].length) out.push(dataBlocks[b][i]);
      }
    }
    for (var i = 0; i < ecCount; i++) {
      for (var b = 0; b < ecBlocks.length; b++) {
        out.push(ecBlocks[b][i]);
      }
    }
    return out;
  }

  function bchDigit(n) {
    var d = 0;
    while (n !== 0) {
      d++;
      n >>>= 1;
    }
    return d;
  }

  function formatBits(mask) {
    // ECC L = 01
    var data = (1 << 3) | mask;
    var d = data << 10;
    var g15 = (1 << 10) | (1 << 8) | (1 << 5) | (1 << 4) | (1 << 2) | (1 << 1) | 1;
    while (bchDigit(d) - bchDigit(g15) >= 0) {
      d ^= g15 << (bchDigit(d) - bchDigit(g15));
    }
    return ((data << 10) | d) ^ 0x5412;
  }

  function versionBits(version) {
    var g18 = (1 << 12) | (1 << 11) | (1 << 10) | (1 << 9) | (1 << 8) | (1 << 5) | (1 << 2) | 1;
    var d = version << 12;
    while (bchDigit(d) - bchDigit(g18) >= 0) {
      d ^= g18 << (bchDigit(d) - bchDigit(g18));
    }
    return (version << 12) | d;
  }

  function maskFn(mask, r, c) {
    switch (mask) {
      case 0: return (r + c) % 2 === 0;
      case 1: return r % 2 === 0;
      case 2: return c % 3 === 0;
      case 3: return (r + c) % 3 === 0;
      case 4: return (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0;
      case 5: return ((r * c) % 2) + ((r * c) % 3) === 0;
      case 6: return (((r * c) % 2) + ((r * c) % 3)) % 2 === 0;
      case 7: return (((r + c) % 2) + ((r * c) % 3)) % 2 === 0;
      default: return false;
    }
  }

  function buildMatrix(version, stream, mask) {
    var size = version * 4 + 17;
    var mat = [];
    for (var r = 0; r < size; r++) mat.push(new Array(size).fill(null));

    function setFinder(row, col) {
      for (var dr = -1; dr <= 7; dr++) {
        for (var dc = -1; dc <= 7; dc++) {
          var r = row + dr, c = col + dc;
          if (r < 0 || r >= size || c < 0 || c >= size) continue;
          if (
            (dr >= 0 && dr <= 6 && (dc === 0 || dc === 6)) ||
            (dc >= 0 && dc <= 6 && (dr === 0 || dr === 6)) ||
            (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4)
          ) {
            mat[r][c] = true;
          } else {
            mat[r][c] = false;
          }
        }
      }
    }

    setFinder(0, 0);
    setFinder(size - 7, 0);
    setFinder(0, size - 7);

    // Alignment patterns
    var pos = ALIGN_POS[version];
    for (var i = 0; i < pos.length; i++) {
      for (var j = 0; j < pos.length; j++) {
        var r = pos[i], c = pos[j];
        if (mat[r][c] !== null) continue;
        for (var dr = -2; dr <= 2; dr++) {
          for (var dc = -2; dc <= 2; dc++) {
            mat[r + dr][c + dc] =
              Math.abs(dr) === 2 || Math.abs(dc) === 2 || (dr === 0 && dc === 0);
          }
        }
      }
    }

    // Timing patterns
    for (var i = 8; i < size - 8; i++) {
      if (mat[i][6] === null) mat[i][6] = i % 2 === 0;
      if (mat[6][i] === null) mat[6][i] = i % 2 === 0;
    }

    // Dark module
    mat[size - 8][8] = true;

    // Reserve format info
    var fbits = formatBits(mask);
    for (var i = 0; i < 15; i++) {
      var mod = ((fbits >> i) & 1) === 1;
      if (i < 6) mat[i][8] = mod;
      else if (i < 8) mat[i + 1][8] = mod;
      else mat[size - 15 + i][8] = mod;

      if (i < 8) mat[8][size - i - 1] = mod;
      else if (i < 9) mat[8][15 - i - 1 + 1] = mod;
      else mat[8][15 - i - 1] = mod;
    }

    // Version info for >= 7
    if (version >= 7) {
      var vbits = versionBits(version);
      for (var i = 0; i < 18; i++) {
        var mod = ((vbits >> i) & 1) === 1;
        mat[Math.floor(i / 3)][(i % 3) + size - 11] = mod;
        mat[(i % 3) + size - 11][Math.floor(i / 3)] = mod;
      }
    }

    // Place data bits
    var dir = -1;
    var row = size - 1;
    var bitIdx = 7;
    var byteIdx = 0;
    for (var col = size - 1; col > 0; col -= 2) {
      if (col === 6) col--;
      while (true) {
        for (var c = 0; c < 2; c++) {
          var cc = col - c;
          if (mat[row][cc] === null) {
            var dark = false;
            if (byteIdx < stream.length) {
              dark = ((stream[byteIdx] >>> bitIdx) & 1) === 1;
            }
            if (maskFn(mask, row, cc)) dark = !dark;
            mat[row][cc] = dark;
            bitIdx--;
            if (bitIdx === -1) {
              byteIdx++;
              bitIdx = 7;
            }
          }
        }
        row += dir;
        if (row < 0 || row >= size) {
          row -= dir;
          dir = -dir;
          break;
        }
      }
    }
    return mat;
  }

  function penalty(mat) {
    var n = mat.length;
    var score = 0;
    // Runs in rows/cols
    for (var r = 0; r < n; r++) {
      var runR = 1, runC = 1;
      for (var c = 1; c < n; c++) {
        if (mat[r][c] === mat[r][c - 1]) runR++;
        else { if (runR >= 5) score += 3 + (runR - 5); runR = 1; }
        if (mat[c][r] === mat[c - 1][r]) runC++;
        else { if (runC >= 5) score += 3 + (runC - 5); runC = 1; }
      }
      if (runR >= 5) score += 3 + (runR - 5);
      if (runC >= 5) score += 3 + (runC - 5);
    }
    // 2x2 blocks
    for (var r = 0; r < n - 1; r++) {
      for (var c = 0; c < n - 1; c++) {
        var v = mat[r][c];
        if (v === mat[r + 1][c] && v === mat[r][c + 1] && v === mat[r + 1][c + 1]) {
          score += 3;
        }
      }
    }
    return score;
  }

  function encodeQR(text) {
    var bytes = utf8Bytes(String(text));
    var version = chooseVersion(bytes.length);
    var cw = makeDataCodewords(bytes, version);
    var stream = interleaveBlocks(cw, version);
    var bestMat = null;
    var bestScore = Infinity;
    for (var m = 0; m < 8; m++) {
      var mat = buildMatrix(version, stream, m);
      var sc = penalty(mat);
      if (sc < bestScore) {
        bestScore = sc;
        bestMat = mat;
      }
    }
    return bestMat;
  }

  function renderQRSVG(text, sizePx, fgColor, bgColor) {
    var mat = encodeQR(text);
    var count = mat.length;
    var quiet = 4;
    var total = count + quiet * 2;
    var fg = fgColor || '#000000';
    var bg = bgColor || '#FFFFFF';
    var rects = [];
    for (var r = 0; r < count; r++) {
      for (var c = 0; c < count; c++) {
        if (mat[r][c]) {
          rects.push('<rect x="' + (c + quiet) + '" y="' + (r + quiet) + '" width="1" height="1"/>');
        }
      }
    }
    return (
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + total + ' ' + total +
      '" width="' + (sizePx || 180) + '" height="' + (sizePx || 180) + '" shape-rendering="crispEdges">' +
      '<rect width="100%" height="100%" fill="' + bg + '" rx="2"/>' +
      '<g fill="' + fg + '">' + rects.join('') + '</g></svg>'
    );
  }

  global.HotelQR = {
    encode: encodeQR,
    renderSVG: renderQRSVG
  };
})(window);
