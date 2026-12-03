// Draws the page's pictures. Each one goes wherever the page has <div data-picture="...">:
//   mean    a price moving around its rising mean
//   band    a line, then a band opening to the right
//   grid    a grid of lit cells
//   curve   one curve crossing a level line
// Add data-small for the small version. mean also takes data-wide, for a picture two columns across.
// A picture carries no words and no numbers unless the page hands it words (see "word" below).
// The public pages hand it none. Every shape is made up.
(function () {
  var NS = 'http://www.w3.org/2000/svg';
  var count = 0;
  var MUTED = '#c4c4c4';

  function make(name, attrs, text) {
    var node = document.createElementNS(NS, name);
    for (var key in attrs) node.setAttribute(key, attrs[key]);
    if (text) node.textContent = text;
    return node;
  }

  // A word the page chose to print on a picture, such as data-foot="...". Empty on the public pages.
  function word(host, name) {
    return host.getAttribute('data-' + name) || '';
  }

  function frame(host, W, H) {
    var svg = make('svg', { viewBox: '0 0 ' + W + ' ' + H });
    var label = word(host, 'label');
    if (label) {
      svg.setAttribute('role', 'img');
      svg.setAttribute('aria-label', label);
    } else {
      svg.setAttribute('aria-hidden', 'true');
    }
    return svg;
  }

  function size(host) {
    return host.hasAttribute('data-small') ? 190 : 280;
  }

  // ---------- mean ----------

  // The price, as steps away from its mean. Each is a share of the picture's height. Minus is up.
  var AWAY = [0.02, -0.05, 0.03, 0.10, 0.19, 0.11, 0.04, -0.03, 0.02, -0.07, -0.15,
              -0.20, -0.11, -0.05, 0.03, 0.09, 0.17, 0.08, 0.02, -0.03, 0];
  // The steps where the price is furthest from its mean.
  var FAR = [4, 11, 16];

  function mean(host) {
    var wide = host.hasAttribute('data-wide');
    var W = wide ? 640 : 400;
    var H = wide ? 230 : size(host);
    var mark = word(host, 'mark');
    var n = (count += 1);
    var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var svg = frame(host, W, H);
    var x0 = 10;
    var x1 = W - 10;
    var y0 = H * 0.72;
    var y1 = H * 0.30;
    var half = H * 0.12;
    function meanAt(x) { return y0 + (y1 - y0) * (x - x0) / (x1 - x0); }

    var defs = make('defs', {});
    var clip = make('clipPath', { id: 'mean-reveal-' + n });
    var rect = make('rect', { x: 0, y: 0, width: still ? W : 0, height: H });
    if (!still) {
      rect.appendChild(make('animate', {
        attributeName: 'width', from: 0, to: W, dur: '1.8s', begin: '0.3s', fill: 'freeze',
        calcMode: 'spline', keyTimes: '0;1', keySplines: '0.3 0.4 0.4 1'
      }));
    }
    clip.appendChild(rect);
    // If the browser never runs the reveal, show the whole picture anyway.
    setTimeout(function () {
      rect.setAttribute('width', W);
      while (rect.firstChild) rect.removeChild(rect.firstChild);
    }, 2400);
    defs.appendChild(clip);
    svg.appendChild(defs);

    // The band the price lives in, and the mean down its middle.
    svg.appendChild(make('path', {
      d: 'M' + x0 + ' ' + (y0 - half) + ' L' + x1 + ' ' + (y1 - half) +
         ' L' + x1 + ' ' + (y1 + half) + ' L' + x0 + ' ' + (y0 + half) + ' Z',
      fill: 'rgba(126, 203, 227, 0.16)'
    }));
    svg.appendChild(make('line', {
      x1: x0, y1: y0, x2: x1, y2: y1,
      stroke: '#7ecbe3', 'stroke-width': 1.8, 'stroke-dasharray': '6 5'
    }));
    if (mark) {
      svg.appendChild(make('text', {
        x: x1, y: y1 - half - 8, 'text-anchor': 'end', 'font-size': 12, fill: '#7ecbe3'
      }, mark));
    }

    var step = (x1 - x0) / (AWAY.length - 1);
    var points = AWAY.map(function (away, i) {
      var x = x0 + i * step;
      return { x: x, y: meanAt(x) + away * H };
    });
    var drawn = make('g', { 'clip-path': 'url(#mean-reveal-' + n + ')' });
    FAR.forEach(function (i) {
      var p = points[i];
      drawn.appendChild(make('line', {
        x1: p.x, y1: p.y, x2: p.x, y2: meanAt(p.x),
        stroke: '#ff6700', 'stroke-width': 1.4, 'stroke-dasharray': '3 4'
      }));
    });
    drawn.appendChild(make('polyline', {
      points: points.map(function (p) { return p.x + ',' + p.y; }).join(' '),
      fill: 'none', stroke: '#fff', 'stroke-width': 2.4,
      'stroke-linejoin': 'round', 'stroke-linecap': 'round'
    }));
    FAR.forEach(function (i) {
      var p = points[i];
      drawn.appendChild(make('circle', { cx: p.x, cy: p.y, r: 4, fill: '#ff6700' }));
    });
    var last = points[points.length - 1];
    drawn.appendChild(make('circle', { cx: last.x, cy: last.y, r: 5, fill: '#fff', stroke: '#7ecbe3', 'stroke-width': 2 }));
    svg.appendChild(drawn);
    host.appendChild(svg);
  }

  // ---------- band ----------

  // Where each edge of the band ends, as a share of the picture's height. Minus is up.
  var EDGES = [-0.47, -0.33, -0.19, -0.06, 0.07];
  var BAND_FILLS = [
    'rgba(126, 203, 227, 0.16)',
    'rgba(126, 203, 227, 0.34)',
    'rgba(126, 203, 227, 0.34)',
    'rgba(126, 203, 227, 0.16)'
  ];
  // The line before the band, as steps below the point where the band starts.
  var LINE = [0.30, 0.24, 0.28, 0.19, 0.22, 0.12, 0.15, 0.06, 0.09, 0.02, 0];

  function band(host) {
    var W = 400;
    var H = size(host);
    var mark = word(host, 'mark');
    var foot = mark ? H - 24 : H - 8;
    var startY = H * 0.60;
    var startX = 190;
    var endX = W - 8;
    var n = (count += 1);
    var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var svg = frame(host, W, H);

    function edge(rise) {
      return {
        cx: startX + (endX - startX) * 0.30,
        cy: startY + rise * H * 0.62,
        ex: endX,
        ey: startY + rise * H
      };
    }

    var defs = make('defs', {});
    var clip = make('clipPath', { id: 'band-reveal-' + n });
    var rect = make('rect', { x: startX, y: 0, width: still ? W - startX : 0, height: H });
    if (!still) {
      rect.appendChild(make('animate', {
        attributeName: 'width', from: 0, to: W - startX, dur: '1.4s', begin: '0.3s', fill: 'freeze',
        calcMode: 'spline', keyTimes: '0;1', keySplines: '0.2 0.7 0.3 1'
      }));
    }
    clip.appendChild(rect);
    // If the browser never runs the reveal, show the whole picture anyway.
    setTimeout(function () {
      rect.setAttribute('width', W - startX);
      while (rect.firstChild) rect.removeChild(rect.firstChild);
    }, 2000);
    defs.appendChild(clip);
    var shade = make('linearGradient', { id: 'band-shade-' + n, x1: 0, y1: 0, x2: 0, y2: 1 });
    shade.appendChild(make('stop', { offset: '0', 'stop-color': '#fff', 'stop-opacity': 0.16 }));
    shade.appendChild(make('stop', { offset: '1', 'stop-color': '#fff', 'stop-opacity': 0 }));
    defs.appendChild(shade);
    svg.appendChild(defs);

    var step = (startX - 10) / (LINE.length - 1);
    var line = LINE.map(function (below, i) { return (10 + i * step) + ',' + (startY + below * H); }).join(' ');

    svg.appendChild(make('polygon', {
      points: '10,' + foot + ' ' + line + ' ' + startX + ',' + foot,
      fill: 'url(#band-shade-' + n + ')'
    }));
    svg.appendChild(make('line', {
      x1: startX, y1: 12, x2: startX, y2: foot,
      stroke: '#6a6a6a', 'stroke-width': 1, 'stroke-dasharray': '4 5'
    }));
    if (mark) {
      svg.appendChild(make('text', { x: startX, y: H - 7, 'text-anchor': 'middle', 'font-size': 12, fill: MUTED }, mark));
    }

    var fan = make('g', { 'clip-path': 'url(#band-reveal-' + n + ')' });
    for (var i = 0; i < EDGES.length - 1; i += 1) {
      var a = edge(EDGES[i]);
      var b = edge(EDGES[i + 1]);
      fan.appendChild(make('path', {
        d: 'M' + startX + ' ' + startY + ' Q' + a.cx + ' ' + a.cy + ' ' + a.ex + ' ' + a.ey +
           ' L' + b.ex + ' ' + b.ey + ' Q' + b.cx + ' ' + b.cy + ' ' + startX + ' ' + startY + ' Z',
        fill: BAND_FILLS[i]
      }));
    }
    var mid = edge(EDGES[2]);
    fan.appendChild(make('path', {
      d: 'M' + startX + ' ' + startY + ' Q' + mid.cx + ' ' + mid.cy + ' ' + mid.ex + ' ' + mid.ey,
      fill: 'none', stroke: '#fff', 'stroke-width': 1.8, 'stroke-dasharray': '6 5'
    }));
    svg.appendChild(fan);

    svg.appendChild(make('polyline', {
      points: line, fill: 'none', stroke: '#fff', 'stroke-width': 2.4,
      'stroke-linejoin': 'round', 'stroke-linecap': 'round'
    }));
    svg.appendChild(make('circle', { cx: startX, cy: startY, r: 5, fill: '#ff6700', stroke: '#fff', 'stroke-width': 2 }));
    host.appendChild(svg);
  }

  // ---------- grid ----------

  function grid(host) {
    var small = host.hasAttribute('data-small');
    var W = 400;
    var H = size(host);
    var side = word(host, 'side');
    var footWord = word(host, 'foot');
    var cols = small ? 12 : 14;
    var rows = small ? 6 : 9;
    var left = side ? 24 : 4;
    var bottom = footWord ? 24 : 4;
    var gap = 3;
    var cw = (W - left - 4 - gap * (cols - 1)) / cols;
    var ch = (H - bottom - 4 - gap * (rows - 1)) / rows;
    var svg = frame(host, W, H);
    var markC = cols - 4;
    for (var c = 0; c < cols; c += 1) {
      // The bright path climbs from the bottom left to the top right.
      var path = (rows - 1) * (0.88 - 0.76 * c / (cols - 1));
      for (var r = 0; r < rows; r += 1) {
        var bright = Math.exp(-Math.pow(r - path, 2) / 1.6);
        var other = Math.max(0, Math.sin(c * 1.3 + r * 2.1) * Math.cos(c * 0.7 - r * 1.1)) * (1 - bright);
        var fill = bright >= other
          ? 'rgba(126, 203, 227, ' + (0.10 + 0.85 * bright).toFixed(2) + ')'
          : 'rgba(255, 103, 0, ' + (0.10 + 0.60 * other).toFixed(2) + ')';
        var cell = make('rect', {
          x: left + c * (cw + gap), y: 4 + r * (ch + gap), width: cw, height: ch, rx: 3,
          fill: fill, 'class': 'cell', style: '--c:' + c
        });
        if (c === markC && r === Math.round(path)) {
          cell.setAttribute('stroke', '#fff');
          cell.setAttribute('stroke-width', 2);
        }
        svg.appendChild(cell);
      }
    }
    if (side) {
      svg.appendChild(make('text', {
        x: 12, y: (H - bottom) / 2, 'text-anchor': 'middle', 'font-size': 12, fill: MUTED,
        transform: 'rotate(-90 12 ' + (H - bottom) / 2 + ')'
      }, side));
    }
    if (footWord) {
      svg.appendChild(make('text', {
        x: left + (W - left) / 2, y: H - 6, 'text-anchor': 'middle', 'font-size': 12, fill: MUTED
      }, footWord));
    }
    host.appendChild(svg);
  }

  // ---------- curve ----------

  function curve(host) {
    var W = 400;
    var H = size(host);
    var markA = word(host, 'mark-a');
    var markB = word(host, 'mark-b');
    var k = H / 280;
    var y0 = H * 0.60;
    var foot = (markA || markB) ? H - 24 : H - 8;
    function at(x, dy) { return x + ' ' + (y0 + dy * k); }
    var svg = frame(host, W, H);
    svg.appendChild(make('path', {
      d: 'M10 ' + y0 + ' L' + at(10, 60) + ' C' + at(80, 72) + ' ' + at(110, 40) + ' ' + at(150, 0) + ' Z',
      fill: 'rgba(255, 103, 0, 0.24)'
    }));
    svg.appendChild(make('path', {
      d: 'M' + at(150, 0) + ' C' + at(190, -40) + ' ' + at(240, -84) + ' ' + at(290, -88) +
         ' C' + at(340, -92) + ' ' + at(360, -62) + ' ' + at(390, -52) + ' L390 ' + y0 + ' Z',
      fill: 'rgba(126, 203, 227, 0.30)'
    }));
    svg.appendChild(make('line', { x1: 10, y1: y0, x2: 390, y2: y0, stroke: '#6a6a6a', 'stroke-width': 1 }));
    svg.appendChild(make('line', {
      x1: 150, y1: 12, x2: 150, y2: foot, stroke: MUTED, 'stroke-width': 1, 'stroke-dasharray': '4 5'
    }));
    // Where the dot sits on the curve: walk the second bend until x reaches 232.
    var dotX = 232;
    var dotY = y0;
    for (var t = 0; t <= 1; t += 0.01) {
      var u = 1 - t;
      var x = u * u * u * 150 + 3 * u * u * t * 190 + 3 * u * t * t * 240 + t * t * t * 290;
      if (x >= dotX) {
        dotY = y0 + k * (3 * u * u * t * -40 + 3 * u * t * t * -84 + t * t * t * -88);
        break;
      }
    }
    svg.appendChild(make('line', {
      x1: dotX, y1: dotY, x2: dotX, y2: foot, stroke: '#6a6a6a', 'stroke-width': 1, 'stroke-dasharray': '4 5'
    }));
    svg.appendChild(make('path', {
      d: 'M' + at(10, 60) + ' C' + at(80, 72) + ' ' + at(110, 40) + ' ' + at(150, 0) +
         ' C' + at(190, -40) + ' ' + at(240, -84) + ' ' + at(290, -88) +
         ' C' + at(340, -92) + ' ' + at(360, -62) + ' ' + at(390, -52),
      fill: 'none', stroke: '#fff', 'stroke-width': 2.4, 'stroke-linecap': 'round'
    }));
    svg.appendChild(make('circle', { cx: dotX, cy: dotY, r: 5, fill: '#ff6700', stroke: '#fff', 'stroke-width': 2 }));
    if (markA) svg.appendChild(make('text', { x: 150, y: H - 7, 'text-anchor': 'middle', 'font-size': 12, fill: MUTED }, markA));
    if (markB) svg.appendChild(make('text', { x: dotX, y: H - 7, 'text-anchor': 'middle', 'font-size': 12, fill: MUTED }, markB));
    host.appendChild(svg);
  }

  var DRAWERS = { mean: mean, band: band, grid: grid, curve: curve };
  Array.prototype.forEach.call(document.querySelectorAll('[data-picture]'), function (host) {
    var drawer = DRAWERS[host.getAttribute('data-picture')];
    if (drawer) drawer(host);
  });
})();
