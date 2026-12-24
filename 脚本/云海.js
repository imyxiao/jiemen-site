// 一座随镜头移动的纸上山城。远近山体分别绘制，光点、鹤翼与水影依时间重算。
(() => {
  const { PI, sin, cos, pow, sqrt } = Math,
    tau = 2 * PI;
  const clamp = (x) => Math.min(1, Math.max(0, x));
  function ease(x) {
    x = clamp(x);
    return x * x * (3 - 2 * x);
  }
  function seed(s) {
    return () => (s = (Math.imul(1664525, s) + 1013904223) >>> 0) / 4294967296;
  }
  function bitmap(w, h, draw) {
    const el = document.createElement('canvas');
    el.width = Math.ceil(w);
    el.height = Math.ceil(h);
    draw(el.getContext('2d'), w, h);
    return el;
  }
  function stops(g, colors) {
    colors.forEach((v, i) => g.addColorStop(i / (colors.length - 1), v));
    return g;
  }
  function fade(c, y, y2, ...colors) {
    return stops(c.createLinearGradient(0, y, 0, y2), colors);
  }
  function glow(c, x, y, r, color, d = 1) {
    c.save();
    c.translate(x, y);
    c.scale(1, d);
    c.fillStyle = stops(c.createRadialGradient(0, 0, 0, 0, 0, r), [color, color.slice(0, 7) + '00']);
    c.fillRect(-r, -r, 2 * r, 2 * r);
    c.restore();
  }
  function dot(c, x, y, r, color) {
    c.fillStyle = color;
    c.beginPath();
    c.arc(x, y, r, 0, tau);
    c.fill();
  }
  function line(c, x, y, X, Y, color, d = 1) {
    c.lineWidth = d;
    c.strokeStyle = color;
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(X, Y);
    c.stroke();
  }
  function path(c, d, f, s, w = 1) {
    const p = new Path2D(d);
    if (f) {
      c.fillStyle = f;
      c.fill(p);
    }
    if (s) {
      c.lineWidth = w;
      c.strokeStyle = s;
      c.stroke(p);
    }
  }
  function pine(c, x, y, h, R, ink) {
    c.save();
    c.translate(x, y);
    c.scale(h / 100, h / 100);
    let slope = R() * 25 - 13;
    c.fillStyle = ink;
    path(c, 'M-3 3 L-1 -44 L' + slope + ' -100 L3 -43 L3 3Z', ink);
    for (let i = 0; i < 15; i++) {
      let k = R() * 0.85 + 0.15,
        y = -99 * k,
        dx = slope * Math.max(0, 2 * k - 1);
      const X = dx + (1.14 - k) * 36 * (i % 2 ? 1 : -1) * (1 + R()),
        Y = y - 8 - R() * 11;
      line(c, dx, y, X, Y, ink, 1.7);
      for (let j = 0; j < 12; j++) {
        let x = X + (R() - 0.5) * 25;
        c.beginPath();
        c.ellipse(x, Y + R() * 4 - 4, 4 + R() * 6, R() * 5 + 3, R() * 0.4 - 0.2, 0, tau);
        c.fill();
      }
    }
    c.restore();
  }
  function temple(c, x, y, s, floors = 4, light = true) {
    c.save();
    c.translate(x, y);
    c.scale(s, s);
    const dark = '#10212a',
      rim = '#e4ad59';
    c.fillStyle = dark;
    c.fillRect(-54, -6, 108, 8);
    for (let k = 0; k < floors; k++) {
      let a = 1 - k * 0.1;
      c.save();
      c.translate(0, -k * 31);
      c.scale(a, 1);
      c.fillStyle = dark;
      c.fillRect(-42, -32, 84, 32);
      for (let i = -3; i < 4; i++) {
        c.fillStyle = light ? (i % 3 ? '#ffca6a' : '#ffeaaa') : '#715139';
        c.fillRect(i * 10.3 - 4.5, -22, 8, 15);
        c.fillStyle = '#965131';
        c.fillRect(i * 10.3, -22, 1.1, 15);
      }
      for (let i = -1; i <= 1; i += 2) {
        c.fillStyle = '#9a4d34';
        c.fillRect(i * 40 - 2, -26, 4, 26);
        line(c, i * 61, -32, i * 61, -18, dark, 1);
        dot(c, i * 61, -20, 3.4, '#ff9142');
        if (light) glow(c, i * 61, -20, 11, '#ff8f4977');
      }
      path(
        c,
        'M-74 -42 Q-60 -26 -18 -48 Q-7 -53 0 -63 Q7 -53 18 -48 Q60 -26 74 -42 L63 -30 Q39 -24 0 -26 Q-39 -24 -63 -30Z',
        dark
      );
      path(
        c,
        'M-74 -42 Q-60 -26 -18 -48 Q-7 -53 0 -63 Q7 -53 18 -48 Q60 -26 74 -42 M-67 -30 Q0 -24 67 -30 M-50 -4 H50',
        null,
        rim,
        1.6
      );
      for (let i = -4; i <= 4; i++) line(c, i * 4, -45, i * 9, -32, '#ddb47480', 1);
      if (light) glow(c, 0, -13, 66, '#ff92353e', 0.35);
      if (k === floors - 1) {
        line(c, 0, -58, 0, -91, rim, 2);
        dot(c, 0, -75, 4, rim);
      }
      c.restore();
    }
    c.restore();
  }
  function mountain(c, x, y, b, h, R, color, form = 0) {
    const n = 88;
    let a = 0,
      rim = [];
    for (let i = 0; i <= n; i++) {
      const k = (i / n) * 2 - 1;
      a = a * 0.74 + (R() - 0.5) * 0.058;
      let yy = y + h * (pow(Math.abs(k), form ? 1.3 : 0.65) + a + 0.025 * sin(16 * k));
      if (form) yy = y + h * (pow(Math.abs(k), 2.4) + a * 0.75 + 0.03 * sin(24 * k));
      rim.push([x + k * b, yy]);
    }
    c.save();
    c.beginPath();
    c.moveTo(x - b, y + h + 80);
    for (const p of rim) c.lineTo(...p);
    c.lineTo(x + b, y + h + 80);
    c.closePath();
    c.fillStyle = color;
    c.fill();
    c.clip();
    for (let i = 0; i < 130; i++) {
      let k = 1 + Math.floor(R() * (n - 1)),
        [u, v] = rim[k],
        dir = (u - x) / b;
      let len = (0.1 + R() * 0.9) * h,
        drift = b * dir * 0.43 + b * (R() - 0.58) * 0.36;
      c.fillStyle = R() < 0.55 ? '#0115221b' : '#f0d59413';
      c.beginPath();
      c.moveTo(u, v - 9);
      for (let j = 1; j <= 6; j++) c.lineTo(u + (drift * j) / 6 + (R() - 0.5) * b * 0.088, v + (len * j) / 6);
      c.lineTo(u + b * 0.055, v);
      c.fill();
    }
    for (let i = 0; i < 600; i++) {
      c.fillStyle = R() < 0.6 ? '#06182422' : '#ead59925';
      c.fillRect(x + (R() - 0.5) * 2 * b, y + h * R(), 1 + R() * 3, 1 + R() * 5);
    }
    c.restore();
    for (let i = 1; i < rim.length; i++) {
      const [u, v] = rim[i];
      if (i > 1 && R() < 0.7) line(c, ...rim[i - 1], u, v, '#ffe6a17a', R() * 1.4 + 0.3);
      if (i % 4 === 1 && R() > 0.38) pine(c, u, v + 3, Math.min(72, b * (0.02 + R() * 0.16)), R, color);
    }
  }
  function crane(c, x, y, s, t, roll = 0, far = false) {
    c.save();
    c.translate(x, y);
    c.rotate(roll);
    c.scale(s, s);
    const white = far ? '#223b40' : '#fff8ce',
      blue = far ? '#223b40' : '#243842';
    const wing = (d, k) => {
      const v = -sin(t + k) * 0.68 - 0.22;
      const X = -104 + d * 14,
        Y = 138 * v + 14 * d;
      const jointX = -45,
        jointY = 64 * v - 24 + 10 * d;
      c.fillStyle = white;
      c.beginPath();
      c.moveTo(-14, 3);
      c.quadraticCurveTo(-5, jointY, jointX, jointY);
      c.quadraticCurveTo(-85, jointY + 7, X, Y);
      c.lineTo(X - 13, Y + 17);
      c.quadraticCurveTo(-75, jointY + 43, -20, 10);
      c.fill();
      for (let i = 0; i < 9; i++) {
        const f = i / 9,
          ix = -42 - 42 * f,
          iy = jointY + (Y - jointY) * f;
        const endX = ix - 36 - 15 * f,
          endY = iy + 19 + 11 * cos(t + k) * f;
        c.fillStyle = i > 3 ? blue : far ? blue : '#d6d1ac';
        c.beginPath();
        c.moveTo(ix + 9, iy + 4);
        c.quadraticCurveTo(ix - 9, iy + 8, endX, endY);
        c.quadraticCurveTo(ix - 10, iy + 1, ix - 3, iy + 2);
        c.closePath();
        c.fill();
      }
    };
    wing(-1, 0.24);
    line(c, -12, 4, -99, 16, blue, 2.6);
    line(c, -12, 5, -96, 21, blue, 2);
    path(
      c,
      'M-68 8 Q-27 -11 -4 -4 Q22 -5 32 -9 C55 -14 59 -21 72 -16 L73 -10 Q53 -11 43 -6 Q25 3 10 3 Q-20 21 -47 8Z',
      white
    );
    path(c, 'M-65 12 Q-41 -4 -23 1 L-42 11Z M35 -8 Q58 -22 69 -18 L76 -12 Q45 -10 35 -8', blue);
    path(c, 'M69 -17 L115 -20 L72 -12Z', far ? blue : '#e6af58');
    dot(c, 66, -18, 3.8, far ? blue : '#d94226');
    dot(c, 71, -15, 1.4, blue);
    wing(1, 0);
    c.restore();
  }
  function paper(c, x, y, s, r = 0) {
    c.save();
    c.translate(x, y);
    c.rotate(r);
    c.scale(s, s);
    path(c, 'M-52 -31 H52 V31 H-52Z', '#f8d793', '#8d5935', 1.5);
    path(c, 'M-52 30 L-3 -8 L52 30 M-52 -31 L0 6 L52 -31', '#ffedc0', '#bf894e', 1.5);
    dot(c, 0, 4, 10, '#af3521');
    c.textAlign = 'center';
    c.fillStyle = '#ffdd9d';
    c.font = '15px brush,serif';
    c.fillText('杰', 0, 9);
    c.restore();
  }
  function scenery(W, H) {
    const deep = W / H < 1.05,
      R = seed(201609),
      U = Math.min(W, H),
      G = H * 0.748;
    const paint = (f, w = W, h = H) => bitmap(w, h, f);
    const sky = paint((c) => {
      c.fillStyle = fade(c, 0, G, '#020e1c', '#0a2536', '#225566', '#74a49a', '#fed59b');
      c.fillRect(0, 0, W, H);
      for (let i = 0; i < 340; i++) {
        let x = R() * W,
          y = R() * G;
        if (i % 30 === 0) glow(c, x, y, 30 + R() * 200, '#bfdcd915', 0.31);
        dot(c, x, y, 0.3 + R() * 1.2, '#fef1c68a');
      }
    });
    const moon = paint(
      (c, w, h) => {
        const r = w / 2;
        dot(c, r, r, r, '#ffebbd');
        c.globalCompositeOperation = 'source-atop';
        for (let i = 0; i < 1800; i++) {
          const x = R() * w,
            y = R() * h;
          dot(
            c,
            x,
            y,
            R() * R() * r * 0.27,
            sin((17 * x) / w + 5 * cos((3 * y) / h)) + sin((13 * y) / h) > 0 ? '#ad6c3912' : '#fffff31d'
          );
        }
        glow(c, 1.23 * r, 0.45 * r, 1.7 * r, '#fff9d994');
      },
      420,
      420
    );
    const fog = paint(
      (c, w, h) => {
        for (let i = 0; i < 220; i++) {
          const x = w * (0.15 + 0.7 * R()),
            y = h * (0.32 + R() * 0.4);
          glow(c, x, y, w * (0.025 + R() * 0.14), '#cff0dc20', 0.08 + R() * 0.22);
        }
      },
      770,
      160
    );
    const layers = [];
    for (let i = 0; i < 4; i++) {
      const color = ['#7a9992', '#466e70', '#254b56', '#0c2b37'][i];
      layers.push(
        paint((c) => {
          for (let k = 0; k < 15; k++) {
            let x = ((k + R()) / 15) * W,
              edge = Math.min(1, Math.abs(x / W - 0.53) * 2),
              y = H * (0.35 + i * 0.092 + (R() - 0.46) * 0.22 + (0.19 - edge * 0.3) * (i / 3));
            mountain(c, x, y, W * (0.05 + R() * 0.14), G - y + 14, R, color, i > 1);
          }
          c.fillStyle = fade(c, H * 0.4, G, '#abcabb00', i === 3 ? '#70abb13d' : '#b7d7caaa');
          c.fillRect(0, H * 0.4, W, H);
        })
      );
    }
    const city = paint((c) => {
      for (let j = 0; j < 2; j++) {
        const cx = W * (j ? 0.875 : 0.135),
          cy = H * (j ? 0.55 : 0.62),
          m = U / 900;
        mountain(c, cx, cy, W * 0.23, H * 0.38, R, '#102d36', 1);
        for (let k = 0; k < 4; k++) {
          let dir = j ? 1 : -1;
          const x = cx + (k - 1.2) * m * 74 * dir,
            y = cy + (k === 1 ? 0 : 41) * m;
          temple(c, x, y, m * (k === 1 ? 1.26 : 0.59), k === 1 ? 5 : 3);
        }
        for (let i = 0; i < 26; i++)
          pine(c, cx + (R() - 0.5) * W * 0.22, cy + R() * 57 + 17, m * (13 + R() * 24), R, '#102f37');
        for (let i = 0; i < 76; i++) {
          let u = cx + (R() - 0.5) * W * 0.22,
            v = cy + R() * 90;
          dot(c, u, v, m * (0.6 + R() * 2), '#ffcf79');
          glow(c, u, v, 14, '#ffc65944');
        }
      }
    });
    const foreground = paint((c) => {
      for (let j = 0; j < 2; j++) {
        let x = (j ? 0.98 : 0.03) * W,
          y = (j ? 0.85 : 0.78) * H;
        mountain(c, x, y, W * (j ? 0.37 : 0.25), H * 0.38, R, '#051620', 1);
        for (let i = 0; i < 8; i++)
          pine(
            c,
            x + (j ? -1 : 1) * R() * U * 0.18,
            y + R() * H * 0.06 + U * 0.032,
            30 + R() * U * 0.26,
            R,
            '#071821'
          );
      }
    });
    const v = paint((c) => {
      c.fillStyle = stops(
        c.createRadialGradient(W * 0.5, H * 0.45, U * 0.15, W * 0.5, H * 0.45, Math.max(W, H) * 0.69),
        ['#00071300', '#00061013', '#01070ee1']
      );
      c.fillRect(0, 0, W, H);
      for (let i = 0; i < (W * H) / 300; i++) {
        c.fillStyle = R() > 0.5 ? '#ffeea321' : '#0213211e';
        c.fillRect(W * R(), H * R(), R() * 2, 1);
      }
    });
    const river = paint((c) => {
      c.fillStyle = fade(c, G, H, '#7c9e99', '#29525a', '#12333c', '#031723');
      c.fillRect(0, G, W, H);
      for (let i = 0; i < 2100; i++) {
        let x = R() * W,
          y = G + R() * (H - G);
        line(c, x, y, x + R() * W * 0.055, y, '#fffcdd13', 1);
      }
    });
    return (c, t, travel = 0, mode = 0) => {
      const x = W * (0.57 - 0.069 * travel),
        y = H * (0.34 - 0.108 * travel + 0.022 * cos(t * 0.2)),
        r = U * (0.138 + 0.05 * travel);
      const layer = (image, depth) => {
        const zoom = 1.07 + (1 - travel) * depth;
        c.drawImage(
          image,
          -(zoom - 1) * W * 0.48 + W * depth * sin(t * 0.26) * 0.06,
          -(zoom - 1) * H * 0.63,
          W * zoom,
          H * zoom
        );
      };
      c.drawImage(sky, 0, 0, W, H);
      glow(c, x, y, r * 2.55, '#f6c57392');
      glow(c, x, y, r * 1.15, '#fffac1de');
      c.drawImage(moon, x - r, y - r, r * 2, r * 2);
      function mist(i, Y, a) {
        c.globalAlpha = a;
        for (let k = -1; k < 2; k++)
          c.drawImage(
            fog,
            ((t * (i % 2 ? 12 : -13) + W * (0.31 * i) + W * 10) % (W * 1.4)) + k * W * 1.4 - W * 0.33,
            Y,
            W * 1.55,
            H * 0.15
          );
        c.globalAlpha = 1;
      }
      mist(1, H * 0.19, 0.37);
      mist(4, H * 0.28, 0.42);
      for (let j = 0; j < 4; j++) {
        layer(layers[j], 0.04 + j * 0.078);
        mist(j + 3, H * (0.39 + j * 0.075), 0.59);
      }
      layer(city, 0.32);
      mist(6, H * 0.62, 0.55);
      c.drawImage(river, 0, 0, W, H);
      c.save();
      c.translate(0, G * 2);
      c.scale(1, -1);
      c.beginPath();
      c.rect(0, G - (H - G), W, H - G);
      c.clip();
      c.globalAlpha = 0.45;
      layer(city, 0.32);
      c.restore();
      glow(c, W * 0.5, G, W * 0.52, '#f8ecc54f', 0.055);
      for (let i = 0; i < 110; i++) {
        let z = i / 110,
          p = sin(i * 145.1 + t * 1.24) + sin(i * 35.3 - t * 0.5),
          X = x + r * p * 0.47 * (0.4 + z),
          Y = G + (H - G) * z;
        line(c, X, Y, X + (sin(i * 18 + 2 * t) + 1.6) * (6 + 24 * z), Y, '#ffdf8e68', 0.8 + z);
      }
      mist(7, H * 0.687, 0.39);
      layer(foreground, 0.65);
      c.drawImage(v, 0, 0, W, H);
      if (mode) {
        c.fillStyle = mode;
        c.fillRect(0, 0, W, H);
      }
    };
  }
  window.JMInk = { ease, clamp, seed, fade, glow, dot, line, path, temple, crane, paper, scenery, bitmap };
})();
