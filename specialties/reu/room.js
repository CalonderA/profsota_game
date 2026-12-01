/* Pixel-art layout for the REU electronics laboratory. */
(() => {
  'use strict';

  const C = {
    ink: '#101a27', deep: '#192536', wall: '#25354a', wallLight: '#3e536d',
    steel: '#8495a9', light: '#c4ccd0', shade: '#52657a', floor: '#45464f',
    floorLight: '#5d5e66', floorDark: '#343943', amber: '#f0a52b',
    copper: '#b67a46', cyan: '#23d4d0', green: '#68c882', red: '#d85543',
    board: '#167c51', screen: '#071b21', paper: '#ded8c4'
  };

  let g;
  let background;
  const sprites = new Map();

  function rect(x, y, w, h, color) {
    g.fillStyle = color;
    g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }

  function line(x, y, xx, yy, color, width = 1) {
    g.strokeStyle = color;
    g.lineWidth = width;
    g.beginPath();
    g.moveTo(Math.round(x) + 0.5, Math.round(y) + 0.5);
    g.lineTo(Math.round(xx) + 0.5, Math.round(yy) + 0.5);
    g.stroke();
  }

  function text(value, x, y, size = 9, color = C.light) {
    g.save();
    g.fillStyle = color === C.light ? '#f0f2e7' : color;
    g.font = `bold ${size >= 8 ? Math.max(11, size) : size}px "Trebuchet MS", sans-serif`;
    g.textAlign = 'center';
    g.textBaseline = 'alphabetic';
    g.strokeStyle = '#101820'; g.lineWidth = 2; g.lineJoin = 'round';
    g.strokeText(value, Math.round(x), Math.round(y));
    g.fillText(value, Math.round(x), Math.round(y));
    g.restore();
  }

  function panel(x, y, w, h, face = C.steel) {
    rect(x + 4, y + 5, w, h, '#080f1c99');
    rect(x, y, w, h, C.ink);
    rect(x + 1, y + 1, w - 2, h - 2, face);
    rect(x + 2, y + 2, w - 4, 2, C.light);
    rect(x + 2, y + h - 4, w - 4, 2, C.shade);
    for (const px of [x + 4, x + w - 6]) {
      for (const py of [y + 4, y + h - 6]) rect(px, py, 2, 2, C.ink);
    }
  }

  function shadow(x, y, w, h) {
    rect(x + 8, y + 7, w, h, '#080d18aa');
  }

  function lamp(x, y, w) {
    const glow = g.createRadialGradient(x + w / 2, y + 12, 4, x + w / 2, y + 35, 115);
    glow.addColorStop(0, '#ffbe5738');
    glow.addColorStop(1, '#ffbe5700');
    g.fillStyle = glow;
    g.fillRect(x - 100, y - 70, w + 200, 220);
    panel(x, y, w, 9, C.shade);
    rect(x + 6, y + 4, w - 12, 3, '#ffe4a0');
    rect(x + 11, y + 9, w - 22, 2, '#fff0bd22');
  }

  function cable(points, color = C.copper, width = 3) {
    g.save();
    g.lineJoin = 'round';
    g.lineCap = 'square';
    line(points[0][0] + 2, points[0][1] + 3, points[0][0] + 2, points[0][1] + 3, '#080f1c', width + 3);
    for (let i = 1; i < points.length; i++) {
      line(points[i - 1][0] + 2, points[i - 1][1] + 3, points[i][0] + 2, points[i][1] + 3, '#080f1c', width + 3);
      line(points[i - 1][0], points[i - 1][1], points[i][0], points[i][1], color, width);
      line(points[i - 1][0], points[i - 1][1] - 1, points[i][0], points[i][1] - 1, '#ffffff33', 1);
    }
    g.restore();
  }

  function drawer(x, y, w) {
    panel(x, y, w, 13, C.shade);
    rect(x + w * 0.35, y + 4, w * 0.3, 2, C.light);
  }

  function desk(x, y, w) {
    shadow(x, y + 24, w, 24);
    rect(x + 8, y + 18, 12, 39, C.ink);
    rect(x + w - 20, y + 18, 12, 39, C.ink);
    panel(x, y, w, 20, '#a3a99f');
    rect(x + 3, y + 3, w - 6, 4, '#d5d4c8');
    rect(x + 5, y + 17, w - 10, 4, C.shade);
    drawer(x + 11, y + 25, 45);
    drawer(x + w - 56, y + 25, 45);
    rect(x + 12, y + 56, 8, 4, C.ink);
    rect(x + w - 20, y + 56, 8, 4, C.ink);
  }

  function monitor(x, y, w = 55, h = 37, mode = 0) {
    panel(x, y, w, h, C.steel);
    rect(x + 4, y + 4, w - 8, h - 11, C.screen);
    if (mode === 0) {
      for (let i = 0; i < 6; i++) {
        rect(x + 9, y + 9 + i * 3, (w - 20) * (0.45 + (i % 3) * 0.13), 1, i % 2 ? C.cyan : C.green);
      }
    } else {
      line(x + 8, y + h / 2, x + w - 8, y + h / 2, '#235d5c');
      for (let i = 0; i < 24; i++) {
        const px = x + 7 + i * (w - 15) / 24;
        const py = y + h / 2 + Math.sin(i * 0.7 + mode) * (h * 0.27);
        rect(px, py, 2, 2, C.cyan);
      }
    }
    rect(x + w / 2 - 3, y + h, 6, 7, C.shade);
    rect(x + w / 2 - 13, y + h + 6, 26, 3, C.ink);
  }

  function scope(x, y, w = 56, h = 43, now = 0, phase = 0) {
    panel(x, y, w, h, C.shade);
    rect(x + 5, y + 5, w - 10, h - 12, C.screen);
    for (let i = 1; i < 5; i++) rect(x + 5 + i * (w - 10) / 5, y + 6, 1, h - 14, '#2b4d57');
    for (let i = 1; i < 4; i++) rect(x + 6, y + 5 + i * (h - 12) / 4, w - 12, 1, '#2b4d57');
    for (let i = 0; i < w - 14; i++) {
      const py = y + h / 2 + Math.sin(i * 0.34 + now * 0.001 + phase) * (h * 0.29);
      rect(x + 7 + i, py, 2, 2, C.cyan);
    }
    for (let i = 0; i < 3; i++) {
      rect(x + 10 + i * 14, y + h - 8, 7, 3, i === 1 ? C.amber : C.ink);
    }
  }

  function shelf(x, y, w, rows = 2) {
    shadow(x, y + 8, w, rows * 24);
    panel(x, y, w, rows * 24 + 8, C.shade);
    rect(x + 5, y + 5, w - 10, rows * 24 - 2, C.deep);
    const colors = [C.cyan, C.amber, C.green, '#d66549', '#7f94cf'];
    for (let row = 0; row < rows; row++) {
      const yy = y + 8 + row * 24;
      rect(x + 4, yy + 17, w - 8, 3, '#91a0a9');
      for (let i = 0; i < Math.floor((w - 18) / 13); i++) {
        const bx = x + 9 + i * 13;
        rect(bx, yy + 3, 9, 14, colors[(i + row * 2) % colors.length]);
        rect(bx + 1, yy, 7, 4, '#d0c8b3');
        rect(bx + 2, yy + 7, 5, 2, '#283342');
      }
    }
  }

  function board(x, y, w, h) {
    panel(x, y, w, h, C.shade);
    rect(x + 5, y + 5, w - 10, h - 10, '#0b2d26');
    for (let i = 0; i < 6; i++) {
      const px = x + 12 + i * (w - 24) / 5;
      line(px, y + 10, px, y + h - 11, '#34a675', 1);
      line(px, y + 14 + (i % 3) * 6, px + 12, y + 14 + (i % 3) * 6, '#34a675', 1);
      rect(px - 2, y + 10, 4, 4, C.amber);
      rect(px + 10, y + 12 + (i % 3) * 6, 4, 4, C.light);
    }
    rect(x + w * 0.38, y + h * 0.35, w * 0.24, h * 0.3, C.ink);
    rect(x + w * 0.4, y + h * 0.38, w * 0.2, 2, C.steel);
  }


  function chair(x, y) {
    shadow(x - 17, y + 19, 34, 9);
    line(x, y + 12, x, y + 29, C.steel, 3);
    line(x - 18, y + 29, x + 18, y + 29, C.shade, 3);
    for (const dx of [-18, 15]) rect(x + dx, y + 29, 5, 5, C.ink);
    panel(x - 18, y, 36, 15, C.deep);
    panel(x - 15, y - 20, 30, 28, '#304051');
    rect(x - 10, y - 15, 20, 2, '#617186');
    line(x - 23, y - 1, x - 23, y + 10, C.steel, 2);
    line(x + 23, y - 1, x + 23, y + 10, C.steel, 2);
  }

  function plant(x, y) {
    panel(x - 10, y, 21, 20, '#aeb7a6');
    rect(x - 7, y + 2, 15, 3, '#34392c');
    line(x, y + 2, x, y - 32, '#587b34', 3);
    for (let i = 0; i < 6; i++) {
      const direction = i % 2 ? 1 : -1;
      const yy = y - 9 - i * 4;
      line(x, yy + 5, x + direction * 13, yy - 5, '#689b38', 4);
      rect(x + direction * 13 - 3, yy - 7, 9, 5, i % 3 ? '#8bb94b' : '#b0ce60');
    }
  }

  function vent(x, y) {
    panel(x, y, 44, 20, C.shade);
    rect(x + 4, y + 4, 36, 12, C.ink);
    for (let i = 0; i < 5; i++) line(x + 6 + i * 7, y + 4, x + 3 + i * 7, y + 15, C.steel);
    line(x + 4, y + 9, x + 39, y + 9, C.shade);
  }

  function buildRoom() {
    const canvas = document.createElement('canvas');
    canvas.width = 1012;
    canvas.height = 660;
    g = canvas.getContext('2d');

    rect(0, 0, 1012, 660, C.wall);
    rect(0, 0, 1012, 178, C.deep);
    for (let x = 0; x < 1012; x += 64) {
      rect(x, 0, 3, 178, '#40516a');
      rect(x + 5, 79, 56, 2, '#101a2a');
      rect(x + 6, 82, 54, 2, '#60718a');
      for (const y of [15, 69, 151]) rect(x + 9, y, 3, 3, C.steel);
    }
    rect(0, 155, 1012, 14, C.ink);
    rect(0, 156, 1012, 3, C.steel);
    rect(0, 169, 1012, 5, '#101a27');

    for (let y = 176; y < 660; y += 44) {
      const offset = (y / 44) % 2 ? 0 : 22;
      for (let x = -44 + offset; x < 1012; x += 44) {
        rect(x + 1, y + 1, 42, 42, (x + y) % 3 ? C.floor : '#4a4b53');
        rect(x + 2, y + 2, 40, 1, '#85838a33');
        rect(x + 42, y + 2, 1, 42, C.floorDark);
        rect(x + 2, y + 42, 42, 1, '#252b35');
      }
    }

    // Main identification sign and overhead technical cabling.
    panel(254, 30, 502, 61, C.steel);
    rect(260, 36, 490, 49, C.ink);
    text('СОТА · ЛАБОРАТОРИЯ РЭУ', 505, 63, 22, '#e5e5de');
    text('11.02.16 / РАЗРАБОТКА ЭЛЕКТРОННЫХ УСТРОЙСТВ И СИСТЕМ', 505, 79, 9, C.amber);
    panel(779, 34, 134, 54, C.shade);
    rect(784, 39, 124, 44, C.deep);
    text('АСУ ТП', 846, 59, 16, '#8de8df');
    rect(814, 70, 7, 7, C.green);
    text('SCADA', 856, 78, 12, C.light);
    panel(39, 42, 45, 50, C.shade);
    scope(102, 46, 82, 42, 0, 0);
    cable([[0, 91], [90, 91], [90, 75], [226, 75]], C.copper, 4);
    cable([[742, 24], [940, 24], [940, 143]], C.steel, 4);
    cable([[992, 0], [992, 83], [968, 83], [968, 151]], C.copper, 5);
    for (const x of [180, 485, 790]) lamp(x, 92, 94);

    // Component library, schematic panel, meters and small control cabinets.
    shelf(25, 120, 142, 2);
    panel(176, 113, 120, 63, C.shade);
    rect(181, 118, 110, 53, '#112747');
    for (let i = 0; i < 5; i++) {
      const y = 128 + i * 8;
      line(192, y, 276, y, '#a6c5dc', 1);
      line(210 + (i % 2) * 22, y - 4, 210 + (i % 2) * 22, y + 4, '#a6c5dc', 1);
      rect(202 + i * 12, y - 2, 4, 4, C.cyan);
    }
    for (const x of [335, 391, 447, 661, 715]) {
      panel(x, 116, 44, 44, C.shade);
      rect(x + 5, 121, 34, 13, C.screen);
      for (let i = 0; i < 3; i++) rect(x + 7 + i * 9, 125, 5, 2, i === 1 ? C.green : C.cyan);
      for (let i = 0; i < 3; i++) {
        rect(x + 7 + i * 10, 140, 6, 7, C.ink);
        rect(x + 8 + i * 10, 141, 4, 4, [C.amber, C.red, C.green][(i + x) % 3]);
      }
    }
    panel(845, 111, 114, 55, C.shade);
    for (let i = 0; i < 3; i++) {
      rect(853 + i * 34, 120, 24, 37, C.ink);
      for (let j = 0; j < 3; j++) rect(857 + i * 34, 124 + j * 9, 16, 3, j === 1 ? C.cyan : C.steel);
    }

    // Furnishings stay inside the existing bench footprints, leaving approaches clear.
    plant(65, 228);
    plant(939, 327);
    vent(338, 360);
    vent(629, 360);
    text('БИБЛИОТЕКА', 96, 101, 12, C.paper);
    text('КОМПОНЕНТОВ', 96, 115, 12, C.paper);
    for (const [x, y] of [[288, 259], [932, 489]]) {
      panel(x, y, 13, 19, C.amber);
      rect(x + 3, y + 3, 7, 7, C.screen);
      rect(x + 5, y + 13, 4, 4, C.ink);
    }

    // Clear central approach and floor identity mark.
    line(506, 390, 506, 443, C.amber, 3);
    line(506, 443, 477, 470, C.amber, 3);
    line(477, 470, 477, 514, C.amber, 3);
    line(477, 514, 535, 514, C.amber, 3);
    line(535, 514, 535, 470, C.amber, 3);
    line(535, 470, 506, 443, C.amber, 3);
    rect(495, 467, 22, 18, C.amber);
    rect(498, 470, 16, 12, C.floorDark);
    for (let i = 0; i < 4; i++) {
      rect(491, 469 + i * 4, 4, 2, C.amber);
      rect(517, 469 + i * 4, 4, 2, C.amber);
      rect(497 + i * 5, 463, 2, 4, C.amber);
      rect(497 + i * 5, 485, 2, 4, C.amber);
    }
    text('РЭУ', 506, 506, 21, C.paper);

    // Solder reels, plant, safety gear, cartons and the existing exit area.
    for (const [x, y] of [[43, 579], [944, 561]]) {
      panel(x, y, 41, 38, C.shade);
      for (let i = 0; i < 4; i++) {
        g.strokeStyle = i % 2 ? C.light : C.copper;
        g.lineWidth = 2;
        g.beginPath();
        g.ellipse(x + 20, y + 17, 14 - i * 3, 10 - i * 2, 0, 0, Math.PI * 2);
        g.stroke();
      }
    }
    panel(895, 484, 44, 40, C.copper);
    panel(898, 480, 38, 6, C.steel);
    panel(935, 123, 21, 33, C.red);
    text('ОП', 946, 145, 8, C.light);
    for (const x of [29, 961]) {
      panel(x, 181, 22, 135, C.shade);
      for (let y = 192; y < 305; y += 18) rect(x + 6, y, 10, 2, C.steel);
    }
    rect(0, 644, 1012, 16, C.deep);
    rect(0, 644, 1012, 3, C.steel);
    for (let x = 12; x < 1012; x += 38) rect(x, 650, 24, 2, C.wallLight);
    return canvas;
  }

  function stationArt(type) {
    const canvas = document.createElement('canvas');
    canvas.width = 260;
    canvas.height = 198;
    g = canvas.getContext('2d');
    g.translate(130, 145);

    if (type === 0) {
      shadow(-102, 6, 204, 20);
      panel(-101, -5, 202, 20, C.shade);
      board(-49, -78, 98, 65);
      for (let i = 0; i < 4; i++) {
        rect(-36 + i * 21, -67, 13, 8, [C.amber, C.copper, C.light, C.cyan][i]);
        line(-30 + i * 21, -58, -30 + i * 21, -48, C.light, 2);
      }
      monitor(-88, -67, 37, 30, 0);
      monitor(51, -67, 37, 30, 1);
      rect(-67, 16, 134, 4, C.ink);
    } else if (type === 1) {
      shadow(-101, 5, 202, 18);
      panel(-98, -3, 196, 19, C.shade);
      scope(-73, -78, 74, 56, 0, 0.4);
      panel(11, -78, 68, 56, C.steel);
      rect(17, -72, 56, 22, C.screen);
      text('12.04', 45, -57, 11, C.green);
      for (let i = 0; i < 3; i++) {
        rect(18 + i * 18, -43, 10, 10, C.ink);
        rect(20 + i * 18, -41, 6, 6, i === 1 ? C.red : C.amber);
      }
      panel(-22, -15, 42, 14, C.deep);
      text('mV  /  kHz', -1, -5, 7, C.light);
      for (let i = 0; i < 3; i++) rect(-56 + i * 48, 8, 25, 4, C.ink);
    } else if (type === 2) {
      shadow(-107, 9, 214, 18);
      panel(-104, -10, 208, 22, C.shade);
      panel(-72, -91, 144, 77, C.steel);
      rect(-64, -84, 128, 62, C.deep);
      // Gantry and spindle make the fabrication cell readable as a machine.
      rect(-59, -80, 5, 52, C.shade);
      rect(53, -80, 5, 52, C.shade);
      rect(-54, -75, 108, 38, C.board);
      for (let i = 0; i < 7; i++) {
        rect(-47 + i * 15, -68 + (i % 2) * 13, 9, 8, i % 3 ? C.light : C.amber);
        line(-42 + i * 15, -59 + (i % 2) * 13, -42 + i * 15, -48, C.copper, 2);
      }
      panel(-26, -98, 52, 8, C.shade);
      panel(-53, -82, 106, 9, C.shade);
      panel(-11, -74, 22, 18, C.steel);
      rect(-3, -56, 6, 12, C.copper);
      rect(-1, -44, 2, 7, '#ffe4a0');
      panel(37, -125, 12, 26, C.ink);
      for (let i = 0; i < 3; i++) rect(40, -122 + i * 8, 6, 6, [C.red, C.amber, C.green][i]);
      for (let i = 0; i < 3; i++) rect(-19 + i * 14, -96, 7, 3, i === 1 ? C.red : C.green);
      panel(76, -71, 22, 82, C.shade);
      for (let i = 0; i < 5; i++) rect(81, -63 + i * 13, 12, 7, i % 2 ? C.cyan : C.amber);
    } else if (type === 3) {
      shadow(-106, 8, 212, 19);
      panel(-104, -7, 208, 22, C.shade);
      panel(-91, -88, 98, 61, C.shade);
      for (let i = 0; i < 7; i++) {
        const x = -80 + i * 12;
        line(x, -79, x, -42, C.light, 2);
        rect(x - 3, -67 + i % 3 * 3, 6, 16, i % 2 ? C.copper : C.steel);
        rect(x - 2, -48, 4, 7, C.ink);
      }
      board(18, -56, 69, 39);
      cable([[-28, -35], [-16, -24], [5, -24], [18, -35]], C.copper, 3);
      panel(-20, -14, 43, 11, C.deep);
      for (let i = 0; i < 3; i++) rect(-14 + i * 13, -12, 8, 6, i === 1 ? C.green : C.amber);
      line(65, -38, 53, -15, C.light, 3);
      rect(49, -16, 10, 4, C.copper);
    } else {
      shadow(-108, 8, 216, 19);
      panel(-104, -7, 208, 22, C.shade);
      desk(-89, -4, 178);
      monitor(-77, -74, 59, 42, 0);
      monitor(6, -74, 59, 42, 1);
      panel(77, -69, 27, 65, C.shade);
      for (let i = 0; i < 4; i++) rect(82, -61 + i * 14, 17, 8, i % 2 ? C.green : C.cyan);
      board(-33, -29, 62, 33);
      for (let i = 0; i < 3; i++) rect(-20 + i * 18, 9, 11, 5, i === 1 ? C.cyan : C.amber);
    }
    return canvas;
  }

  window.setupReuMap = map => {
    for (let y = 2; y < 14; y++) {
      for (let x = 1; x < 22; x++) map[y][x] = 0;
    }
    const block = (x, y, w, h) => {
      for (let yy = y; yy < y + h; yy++) {
        for (let xx = x; xx < x + w; xx++) {
          if (map[yy] && xx > 0 && xx < 22 && yy > 1 && yy < 14) map[yy][xx] = 1;
        }
      }
    };
    block(2, 2, 4, 2);
    block(9, 2, 5, 2);
    block(17, 2, 4, 2);
    block(2, 4, 5, 1);
    block(9, 3, 5, 2);
    block(16, 4, 5, 1);
    for (const station of REU_STATIONS) map[station.y][station.x] = 0;
    map[6][11] = 0;
  };

  window.drawReuFloor = () => {};
  window.drawReuWall = () => {};
  window.drawReuBackWall = () => {};
  window.drawReuProps = now => {
    if (!background) background = buildRoom();
    g = window.ctx;
    g.save();
    g.imageSmoothingEnabled = false;
    g.drawImage(background, 0, 0);
    for (const [x, y, phase] of [[372, 136, 0], [699, 132, 1], [895, 135, 2]]) {
      rect(x, y, 4, 4, Math.sin(now * 0.001 + phase) > 0 ? C.green : C.shade);
    }
    g.restore();
  };

  window.STATION_RENDERERS = window.STATION_RENDERERS || {};
  window.STATION_RENDERERS.reu = (type, done, hard, now) => {
    if (!sprites.has(type)) sprites.set(type, stationArt(type));
    g = window.ctx;
    g.save();
    // Larger equipment stays anchored to the same interactive floor tile.
    g.scale(0.75, 0.75);
    g.imageSmoothingEnabled = false;
    g.drawImage(sprites.get(type), -130, -145);
    if (type === 1) {
      scope(-68, -72, 64, 42, now, 0.7);
      rect(43, -51, 3, 3, Math.sin(now * 0.001) > 0 ? C.green : C.shade);
    } else if (type === 2) {
      rect(82, -59, 4, 4, Math.sin(now * 0.0012) > 0 ? C.green : C.shade);
      rect(40, -106, 6, 6, done || Math.sin(now * 0.002) > 0 ? C.green : '#26553c');
    } else if (type === 4) {
      rect(17, -62, 34, 3, C.cyan);
      rect(84, -55, 4, 4, Math.sin(now * 0.001) > 0 ? C.green : C.shade);
    }
    if (done) {
      rect(-51, 19, 102, 3, C.green);
      rect(-43, 16, 86, 2, '#a7f3d055');
    } else if (hard) {
      rect(-51, 19, 102, 2, C.amber);
    }
    g.restore();
  };
})();
