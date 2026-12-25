// 三阕独立分镜，时间来自曲目播放位置。寻拍、拖动、暂停均不依赖前一帧。
(() => {
  const { sin, cos, PI, abs, min, max, round, sqrt, floor, pow } = Math,
    tau = PI * 2;
  // 各版本按本地音轨低频起音估算的拍速与相位。题字据意，不逐字追唱。
  const tales = [
    ['慢半拍的某个人', '月下双笺', [103.05, 0.55], [103, 0.54], 164],
    ['主人晚安，汪汪汪', '灵犬传功', [111, 0.08], [110.1, 0.4], 166],
    ['温柔模式 OFF！', '封心一剑', [117.8, 0.37], [116.25, 0.16], 218]
  ];
  const palettes = {
    dawn: ['#4862a2', '#e69293', '#ffd999', '#dc9e94', '#985c69', '#432d4a', '#ffe2a1'],
    dusk: ['#251e4c', '#a45371', '#ffa66b', '#b76b74', '#624467', '#2f2449', '#ffe39b'],
    night: ['#071231', '#193f61', '#76bfb9', '#417c8a', '#214761', '#102544', '#fff0cd'],
    jade: ['#0c4051', '#61a59f', '#ffe3af', '#88bdaa', '#3d8384', '#105362', '#ffea97'],
    peach: ['#e8765e', '#ffa659', '#ffeabc', '#df884e', '#a34f44', '#6b3641', '#fff6c4'],
    ember: ['#260f2d', '#88213a', '#ff753d', '#992939', '#47142b', '#1a0e25', '#ffbf5c'],
    ice: ['#050a22', '#12557d', '#9ae4f9', '#3c85a4', '#164572', '#0e2043', '#d3f8ff'],
    snow: ['#344467', '#7499b6', '#fdcfae', '#909cbd', '#576392', '#28335c', '#fff6de']
  };
  const frac = (x) => x - floor(x);
  const lerp = (a, b, x) => a + (b - a) * x;
  const strokes = new Map();
  const font = getComputedStyle(document.documentElement).getPropertyValue('--kai').trim();
  const cyan = '#bbeeff',
    light = '#ffedbe',
    amber = '#efad55',
    red = '#c64036',
    dark = '#182036',
    white = '#fff8e5';
  function create(index, W = 1600, H = 900) {
    const { dot, glow, fade, temple, paper, crane, ease, clamp, seed } = window.JMInk;
    const story = tales[index];
    let c, t, beat, pulse, u, part, phase, palette;
    const tween = (a, b) => ease((u - a) / (b - a));
    const wave = (speed = 1, delay = 0) => sin(tau * (beat * speed - delay));
    function place(x, y, s, angle, fn, sy = s) {
      c.save();
      c.translate(x, y);
      if (angle) c.rotate(angle);
      c.scale(s, sy);
      fn();
      c.restore();
    }
    function alpha(a, fn) {
      if (a <= 0) return;
      c.save();
      c.globalAlpha *= min(1, a);
      fn();
      c.restore();
    }
    function fill(x, y, w, h, ink) {
      c.fillStyle = ink;
      c.fillRect(x, y, w, h);
    }
    function oval(x, y, w, h, ink, rot = 0, stroke = null, lw = 2) {
      c.beginPath();
      c.ellipse(x, y, w, h, rot, 0, tau);
      if (ink) {
        c.fillStyle = ink;
        c.fill();
      }
      if (stroke) {
        c.lineWidth = lw;
        c.strokeStyle = stroke;
        c.stroke();
      }
    }
    function ring(x, y, r, ink, w = 2) {
      oval(x, y, r, r, null, 0, ink, w);
    }
    function trace(d, ink, stroke = null, lw = 2) {
      let p;
      if (typeof d === 'string') {
        p = strokes.get(d);
        if (!p) {
          p = new Path2D(d);
          strokes.set(d, p);
        }
      } else p = d;
      if (ink) {
        c.fillStyle = ink;
        c.fill(p);
      }
      if (stroke) {
        c.lineWidth = lw;
        c.strokeStyle = stroke;
        c.stroke(p);
      }
    }
    function line(x, y, X, Y, ink, lw = 2) {
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(X, Y);
      c.strokeStyle = ink;
      c.lineWidth = lw;
      c.stroke();
    }
    function words(s, x, y, size, ink = white, maxWidth = 1460, align = 'center') {
      c.textAlign = align;
      c.textBaseline = 'middle';
      c.fillStyle = ink;
      c.font = 'bold ' + size + 'px ' + font;
      c.fillText(s, x, y, maxWidth);
    }
    function star(x, y, r, color = white, angle = 0) {
      place(x, y, r / 20, angle, () => trace('M0 -21 Q2 -2 16 0 Q2 1 0 22 Q-2 2 -16 0 Q-2 -2 0 -21Z', color));
    }
    function ribbon(x, y, dx, dy, thick, hue, offset = 0) {
      const k = sin(t * 3 + offset),
        l = cos(t * 3.8 + offset);
      const p = new Path2D();
      p.moveTo(x, y);
      p.bezierCurveTo(x + dx * 0.31, y + 65 * k, x + dx * 0.55, y + dy - 76 * l, x + dx, y + dy + 32 * l);
      p.bezierCurveTo(
        x + dx * 0.58,
        y + dy - 72 * l + thick * 0.8,
        x + dx * 0.33,
        y + 62 * k + thick,
        x,
        y + thick * 0.4
      );
      trace(p, hue);
    }
    const rand = seed(4721);
    const motes = Array.from({ length: 145 }, () => [
      rand() * 1750,
      rand() * 1030,
      0.18 + rand() * 0.82,
      rand() * tau
    ]);
    function floating(kind, count = 66, rate = 1) {
      for (let i = 0; i < count; i++) {
        const [x, y, z, r] = motes[i];
        const snow = kind === 'snow',
          flower = kind === 'flower',
          spark = kind === 'spark';
        const X = ((x + rate * t * (18 + z * 33) + 35 * sin(t * 1.7 + r)) % 1750) - 60;
        const Y = ((y + (snow || flower ? 1 : -1) * rate * t * (21 + z * 86) + 103000) % 1030) - 62;
        if (flower) {
          const a = t * 0.97 + r;
          oval(X, Y, z * 12 + 3, abs(7 * z * cos(t * 2.2 + r)) + 0.8, i % 3 ? '#ffd1c5d6' : '#f08483c2', a);
        } else if (spark) {
          line(X, Y, X - 11 * z * rate, Y + 12 * z * rate, i % 2 ? '#ff9044b8' : '#ffe48bcf', 2.7 * z);
        } else if (snow) dot(c, X, Y, 1 + 4 * z, '#effcffbf');
        else star(X, Y, max(0.4, 5 * (1 + sin(r + 2 * t))) * z, '#ffe78fe0', r / 4);
      }
    }
    // 两层山脊、第三层江岸与水面各自沿镜头方向运动。
    const ridges = [0, 1, 2].map((i) => {
      const p = new Path2D(),
        ridge = new Path2D();
      p.moveTo(-320, 1000);
      let n = 0;
      for (let x = -320; x <= 1920; x += 6) {
        const dx = x - 800;
        n = n * 0.81 + (rand() - 0.5) * 15;
        const y =
          590 +
          i * 84 -
          Math.abs(dx) * 0.16 +
          n +
          62 * cos(x * 0.012 + 3 * i) +
          39 * sin(x * 0.027 + i * 4) +
          22 * sin(0.073 * x + i);
        p.lineTo(x, y);
        if (x === -320) ridge.moveTo(x, y);
        else ridge.lineTo(x, y);
      }
      p.lineTo(1920, 1000);
      p.closePath();
      return [p, ridge];
    });
    function sky(hue, moonX = 1120, moonY = 264, r = 163) {
      const p = (palette = palettes[hue]);
      fill(-200, -200, 2000, 1300, fade(c, 0, 727, ...p.slice(0, 3)));
      for (const [x, y, z, a] of motes) {
        dot(c, x, y * 0.42, z * (2 + sin(t * 2 + a)), '#fff9ddbf');
      }
      glow(c, moonX, moonY, r * 2.6, p[6] + '80');
      dot(c, moonX, moonY, r, p[6]);
      ring(moonX, moonY, r + 10, p[6] + '80');
      ring(moonX, moonY, r + 23, p[6] + '52');
      for (let i = 0; i < 13; i++) {
        const [x, y, z, a] = motes[i];
        glow(
          c,
          ((x + t * (8 + z * 22) + i * 47) % 2100) - 240,
          150 + y * 0.45 + sin(t * 0.4 + a) * 9,
          230 + z * 195,
          '#ffd8b44d',
          0.035 + 0.055 * z
        );
      }
    }
    function valley(hue = 'night', focus = 1, lake = false, city = true) {
      const moonX = focus === 0 ? 800 : 800 + focus * 360 + 55 * (u - 0.5);
      sky(hue, moonX, 270 + 23 * cos(PI * u), hue === 'dusk' ? 200 : 152);
      for (let i = 0; i < 3; i++) {
        place((0.5 - u) * (50 + 62 * i), 0, 1, 0, () => {
          trace(ridges[i][0], palette[i + 3]);
          trace(ridges[i][1], null, palette[6] + '68', 1.7);
        });
        if (i === 1 && city) {
          for (let j = 0; j < 2; j++) {
            const x = (j ? 1423 : 207) + 60 * (0.5 - u),
              y = j ? 518 : 563;
            place(
              x,
              y,
              j ? -1.3 : 1,
              0,
              () => {
                trace(
                  'M-360 60 L-146 12 -116 20 -100 3 -66 -7 66 -7 78 11 102 13 125 76 145 92 159 124 208 178 220 313 -355 320Z',
                  palette[5]
                );
                trace('M-116 20 L-100 3 -66 -7 66 -7 78 11 102 13 125 76', null, palette[6], 2);
                trace('M-56 -4 L23 1 38 55 9 124 6 59Z M42 1 L77 17 103 84 72 55Z', '#ffedbc2b');
                for (let k = 0; k < 6; k++) {
                  const X = -179 + k * 23,
                    Y = 22 - 16 * sin(k),
                    h = 44 + 26 * sin(k * 3);
                  const p = new Path2D();
                  p.moveTo(X, Y - h);
                  p.lineTo(X + 17, Y);
                  p.lineTo(X - 17, Y);
                  trace(p, palette[5]);
                }
              },
              1
            );
            temple(c, x, y, j ? 1.76 : 1.48, j ? 4 : 5);
          }
        }
        if (i < 2) glow(c, 705 + 95 * i, 550 + i * 73, 1120, palette[2] + '79', 0.116);
      }
      if (lake) {
        fill(-150, 646, 1900, 500, fade(c, 647, 940, palette[4], palette[5], dark));
        glow(c, moonX, 662, 393, palette[6] + '66', 0.17);
        for (let i = 0; i < 108; i++) {
          const z = i / 108,
            k = sin(109 * i + t) + cos(t * 2 + i * 3);
          const x = moonX + (z + 0.5) * k * 70;
          line(
            x,
            646 + z * 255,
            x + 13 + z * 32 + 16 * sin(t * 3 + i),
            647 + z * 255,
            palette[6] + '80',
            1 + z * 2
          );
          line(motes[i][0], 646 + z * 255, motes[i][0] + 45 + 40 * sin(i + t * 2), 646 + z * 255, '#dff9ff31', 2);
        }
      }
    }
    function portico(tone = dark, floorY = 713) {
      fill(-200, floorY, 2000, 350, fade(c, floorY, 947, '#694036', '#170f21'));
      for (let i = -6; i < 7; i++) line(800 + i * 175, floorY, 800 + i * 246, 960, '#ffdb8838', 3);
      for (let i = 0; i < 5; i++) line(-100, floorY + 9 * i * i, 1700, floorY + 9 * i * i, '#ffb9732e', 3);
      for (let i = 0; i < 12; i++) {
        const x = i * 152 - 36;
        fill(x, 597, 15, floorY - 595, tone);
        fill(x - 6, 584, 27, 14, tone);
        line(x - 3, 584, x + 19, 584, amber, 2);
      }
      fill(-100, 621, 1800, 13, tone);
      fill(-100, 664, 1800, 8, tone);
      line(-100, 621, 1700, 621, amber, 1.4);
      for (const x of [44, 1508]) {
        fill(x, -50, 48, floorY + 50, tone);
        fill(x + 7, -40, 7, floorY + 35, '#fed99649');
        fill(x - 17, floorY - 40, 81, 40, tone);
        line(x - 17, floorY - 40, x + 63, floorY - 40, amber, 4);
      }
    }
    function lantern(x, y, s, sw = 0) {
      place(x, y, s, sw, () => {
        line(0, -650, 0, 0, '#392322', 4);
        glow(c, 0, 70, 184, '#ffb44971');
        oval(0, 70, 59, 67, fade(c, 6, 138, '#c43d29', '#ffae47', '#be271d'), 0, '#fbc269', 3);
        oval(0, 70, 34, 65, null, 0, '#ae4534', 2);
        line(0, 4, 0, 140, '#a6382e', 2);
        fill(-29, -2, 58, 13, dark);
        fill(-29, 131, 58, 11, dark);
        for (let i = -2; i <= 2; i++) line(0, 140, 5 * i, 217, amber, 4);
        dot(c, 0, 157, 9, red);
      });
    }
    function frameHall() {
      for (let i = 0; i < 2; i++) {
        lantern(170 + 1260 * i, -10, 0.93, 0.13 * sin(t * 1.5 + i));
        lantern(283 + 1034 * i, -20, 0.62, 0.17 * sin(t * 1.6 + i));
      }
      fill(0, -10, 1600, 49, dark);
      fill(0, 38, 1600, 4, amber);
    }
    function lotus(x, y, s, z) {
      place(x, y, s, z, () => {
        for (let i = -2; i <= 2; i++) oval(i * 14, -5, 10, 27, i % 2 ? '#ff8d8a' : '#ffc5a8', i * 0.51);
        dot(c, 0, 2, 14, '#ffe89d');
        glow(c, 0, 0, 66, '#fff7a587');
      });
    }
    function lens(x, y, r, angle) {
      place(x, y, r / 210, angle, () => {
        line(0, 183, 0, 384, amber, 25);
        for (let j = 0; j < 12; j++) {
          const a = (j * tau) / 12;
          dot(c, 212 * cos(a), 212 * sin(a), 10, amber);
        }
        ring(0, 0, 204, '#73382c', 24);
        ring(0, 0, 211, amber, 5);
        ring(0, 0, 193, light, 4);
        dot(c, 0, 0, 190, '#d6f7f62c');
        trace('M-159 88 Q-134 -105 57 -154 Q-150 -190 -159 88Z', '#ffffff66');
      });
    }
    function cup(x, y, s, label = '又', angle = 0) {
      place(x, y, s, angle, () => {
        glow(c, 0, -45, 182, '#fcd7715b');
        oval(0, 12, 147, 24, '#eee0bd', 0, '#874836', 5);
        oval(0, 9, 117, 13, null, 0, '#508e8e', 4);
        trace('M88 -116 C182 -147 167 -45 62 -28', null, light, 22);
        trace(
          'M-102 -128 Q-100 13 -35 9 H35 Q100 13 102 -128Z',
          fade(c, -130, 15, white, '#f6e7c3', '#c6b497'),
          '#8c553c',
          4
        );
        oval(0, -128, 103, 23, white, 0, '#b4894f', 5);
        oval(0, -125, 93, 16, '#653124');
        oval(0, -126, 72, 8, null, 0, '#e8a566', 3);
        trace('M-92 -77 Q-67 -90 -47 -50 Q-75 -54 -92 -77 M92 -77 Q67 -90 47 -50 Q75 -54 92 -77', '#317c81');
        ring(0, -58, 37, '#317c81', 3);
        words(label, 0, -56, 56, '#9b3b2b', 62);
        for (let i = -1; i <= 1; i++) {
          const p = new Path2D();
          p.moveTo(i * 44, -150);
          for (let j = 0; j <= 52; j++)
            p.lineTo(i * 44 + (5 + j * 0.47) * sin(j * 0.146 + t * 2 + i * 3), -149 - j * 3.9);
          trace(p, null, fade(c, -155, -350, '#ffffe9b1', '#ffffee00'), 6);
        }
      });
    }
    function sigil(x, y, r, angle, hue) {
      place(x, y, r / 230, angle, () => {
        for (const j of [151, 187, 193, 222, 230]) ring(0, 0, j, hue, j === 222 ? 4 : 2);
        for (let i = 0; i < 36; i++) {
          place(0, 0, 1, (i * tau) / 36, () => {
            line(0, 199, 0, 214, hue, i % 3 ? 1.8 : 6);
            if (i % 6 === 0) {
              trace('M0 -177 L145 87 L-145 87Z', null, hue, 1.1);
              star(0, -170, 16, hue);
            }
          });
        }
      });
    }
    function burst(x, y, k, ink = light, r = 360) {
      if (k < 0 || k > 1) return;
      alpha(1 - k, () => {
        ring(x, y, k * r + 3, ink, 11 * (1 - k) + 1);
        for (let i = 0; i < 25; i++) {
          const a = (tau * i) / 25,
            v = r * sqrt(k) * (0.55 + 0.75 * motes[i][2]);
          line(
            x + v * cos(a),
            y + v * sin(a),
            x + v * 1.32 * cos(a),
            y + v * 1.32 * sin(a),
            ink,
            1 + 4 * motes[i][2]
          );
        }
      });
    }

    // 一对虚构的镜中仙，衣色、发饰与飘带为镜头中的辨识标记。
    function sword(x, y, s, a, hot = false) {
      place(x, y, s, a, () => {
        const blade = hot ? '#ffad44' : '#85f4ff';
        line(-61, 0, 21, 0, '#54262a', 13);
        for (let i = -55; i < 0; i += 9) line(i, -6, i - 3, 6, amber, 3);
        trace('M22 -14 L268 -9 315 0 268 9 22 14Z', white, blade, 3);
        trace('M24 0 H309 L258 9 22 14Z', blade);
        trace('M38 -39 L25 -12 40 0 25 12 38 39 6 19 0 0 6 -19Z', amber, '#843e29', 2);
        dot(c, 18, 0, 8, hot ? red : '#216587');
        star(268, 0, 14 + 10 * pulse, white);
      });
    }
    function hero(x, y, s, face = 1, girl = false, pose = {}) {
      const {
        dance = false,
        delay = 0,
        strike,
        fly = 0,
        letter = false,
        lean = 0,
        bow = 0,
        reach = false,
        hot = false
      } = pose;
      const high = girl ? '#fff3d6' : '#48607e',
        mid = girl ? '#8ad3c3' : '#263852',
        low = girl ? '#358985' : '#141d36';
      const silk = girl ? '#f2887a' : '#e14b36',
        skin = '#ffd4ad',
        hair = '#111729';
      const step = dance ? sin(PI * (beat - delay)) : 0,
        raise = dance ? max(0, wave(0.5, delay * 0.5)) : 0;
      place(
        x,
        y,
        s * face,
        0,
        () => {
          // 双足交替承重，袖、肩与头各有自己的节拍。
          for (const dir of [-1, 1]) {
            const X = dir * (31 + 17 * step) - fly * (dir === 1 ? 0 : 92),
              Y = -4 - 31 * max(0, dir * step) - fly * (dir === 1 ? 60 : 120);
            line(dir * 16, -136, X, Y - 14, low, 24);
            line(X - 11, Y - 4, X + 24, Y - 4, dark, 17);
            line(X - 15, Y + 2, X + 28, Y + 2, amber, 3);
          }
          place(0, -168 - abs(step) * 7, 1, lean - 0.035 * step, () => {
            const hem = fly * 102;
            ribbon(-20, -122, -181 - 100 * fly, 38 - 65 * fly, 36, hair, 2.2);
            if (girl) ribbon(-10, -162, -124, 212, 67, hair, 1);
            const skirt = new Path2D();
            skirt.moveTo(-29, -39);
            skirt.lineTo(-92 - hem, 116 - hem * 0.94);
            skirt.quadraticCurveTo(-11 - hem, 149 - hem * 0.36, 72, 123 - hem * 0.53);
            skirt.lineTo(28, -39);
            trace(skirt, fade(c, -43, 135, mid, low), amber, 2);
            trace('M-22 -38 Q-26 62 -62 113 L-13 117 6 7 33 114 58 110 26 -38Z', high);
            trace('M-38 -133 Q-20 -152 14 -148 L39 -125 27 -33 -31 -33Z', mid, light, 2);
            trace('M-8 -157 L27 -111 35 -132 18 -159Z', skin);
            trace('M-24 -147 L20 -104 30 -116 29 -95 4 -52 -16 -49 13 -97Z', high, light, 2);
            fill(-34, -49, 65, 21, low);
            line(-34, -45, 31, -45, amber, 3);
            dot(c, 10, -38, 7, amber);
            ribbon(-19, -38, -175, 114 - fly * 90, 14, silk, 1);
            function arm(a, elbow, near) {
              place(near ? -17 : 21, -112 - (near ? raise * 12 : 0), 1, a, () => {
                trace('M-15 -18 Q17 -29 72 -15 L83 25 46 61 Q-20 23 -15 -18Z', near ? mid : low, light, 1.5);
                place(63, 0, 1, elbow, () => {
                  line(34, 0, 79, 0, skin, 14);
                  trace('M-18 -15 L52 -23 61 40 -3 68 -27 9Z', near ? high : mid, light, 2);
                  trace('M46 -20 L54 41 -1 62', null, amber, 4);
                  dot(c, 74, 0, 9, skin);
                  if (near && strike !== undefined) sword(74, 0, 0.96, -0.13, hot);
                  if (near && letter) paper(c, 84, 0, 0.63, -a - elbow + 0.12);
                });
              });
            }
            arm(fly ? 2.99 : 1.13 + step * 0.8, fly ? 0.34 : -0.5, false);
            ribbon(-8, -145, -191 - 104 * fly, 80 - 79 * fly, 25, silk);
            ribbon(-1, -141, -171 - 127 * fly, 57 - 90 * fly, 16, girl ? '#fff0db' : '#ffc169', 2);
            trace('M-37 -132 Q3 -111 37 -138 L32 -152 -17 -149Z', silk);
            place(0, -174, 1, bow + step * 0.08 + sin(t * 1.26) * 0.035, () => {
              oval(-6, -10, 43, 46, hair);
              oval(-31, -44, 22, 19, hair);
              line(-56, -46, -7, -58, amber, 3);
              ribbon(-33, -40, -131, 25, 20, hair, 1.8);
              trace('M-19 -28 Q3 -45 29 -31 L36 -8 43 1 35 4 Q32 29 17 29 L-9 17 -21 -2Z', skin, '#955c45', 1);
              trace(
                'M-36 -6 Q-36 -61 12 -48 Q40 -42 48 -13 Q32 -17 20 -28 L23 -16 8 -25 Q-14 -9 -11 27 Q-32 8 -32 -10Z',
                hair
              );
              trace('M-26 -25 Q-10 -49 17 -37 M-43 -11 Q-27 0 -32 55', null, '#394157', 3);
              const blink = sin(t * 2.8 + delay) > 0.974 || bow > 0.24;
              if (!blink) {
                oval(21, -2, 3.8, 5.6, '#3e3032');
                dot(c, 22, -4, 1.4, white);
              }
              trace(blink ? 'M14 1 Q20 6 29 1' : 'M12 -5 Q19 -9 28 -5', null, hair, 2);
              trace('M25 13 Q28 16 33 12', null, '#a64138', 1.5);
              oval(12, 7, 7, 3, '#f6816e97');
              if (girl) {
                lotus(-27, -28, 0.47, 0.33);
                line(-17, -10, -18 + sin(t * 3) * 5, 22, amber, 2);
                dot(c, -18 + sin(t * 3) * 5, 22, 5, '#96ffdc');
              } else {
                trace('M-40 -37 H-10 L-13 -48 -31 -43 -42 -56Z', amber);
                star(-23, -41, 7, white);
              }
            });
            arm(
              strike !== undefined
                ? strike
                : reach
                  ? 0.34
                  : dance
                    ? 1.1 - raise * 1.87
                    : 1.05 + sin(t * 1.2) * 0.1,
              strike !== undefined ? 0.14 : reach ? -0.76 : dance ? -0.72 : -1.34,
              true
            );
          });
        },
        s
      );
    }
    const fur = ['#eb923e', '#8e5d48', '#eac88e', '#6f8292', '#ebac8a'];
    function pup(x, y, s, id = 0, mood = 'happy', jump = 1) {
      const color = fur[id % fur.length],
        edge = '#5a2b23',
        milk = '#fff4d5',
        hide = mood === 'sleep';
      const spring = hide ? 0 : jump * max(0, sin(PI * frac(beat - 0.063 * id)));
      const bark = mood === 'bark';
      place(x, y - 52 * s * spring, s, 0.025 * wave(0.5, id / 10), () => {
        place(54, -70, 1, 0.42 * sin(t * 10 + id), () => {
          trace('M-8 25 Q87 7 54 -52 Q25 -95 -19 -44 Q31 -54 11 -15Z', color, edge, 4);
          trace('M10 -61 Q-6 -59 -19 -44 Q30 -52 14 -15 Q48 -38 10 -61Z', milk);
        });
        oval(0, -81, 73, 81, color, 0, edge, 4);
        oval(0, -61, 57, 56, milk);
        for (const j of [-1, 1]) {
          oval(j * 46, -16, 34, 23, milk, j * 0.28, edge, 4);
          line(j * 53, -12, j * 54, -4, edge, 2);
          line(j * 43, -12, j * 44, -4, edge, 2);
          const lift = hide ? 0 : bark ? 49 * spring : 25 * (1 + wave(0.5, 0.2 * j));
          oval(j * (65 + 0.45 * lift), -70 - lift, 24, 30, milk, 0.2 * j, edge, 4);
          oval(j * (65 + 0.45 * lift), -63 - lift, 10, 8, '#f2977d');
        }
        trace('M-74 -139 Q0 -91 74 -139 L62 -100 Q0 -66 -62 -100Z', red, edge, 3);
        dot(c, 0, -92, 19, amber);
        ring(0, -92, 16, '#a65526', 2);
        words('杰', 0, -92, 22, edge);
        place(0, -199 - (hide ? 0 : 6 * wave(1, id / 10)), 1, hide ? 0.16 : 0.11 * wave(0.25, id / 8), () => {
          for (const j of [-1, 1]) {
            place(
              j * 61,
              -41,
              j,
              0.2 * j * spring,
              () => {
                trace('M-40 -10 Q40 -96 47 -78 Q67 -38 48 49Z', color, edge, 5);
                trace('M-4 -22 L37 -55 38 5Z', '#fa9582');
              },
              1
            );
          }
          trace(
            'M-101 -27 Q-70 -93 0 -88 Q83 -91 103 -25 L121 20 111 19 Q122 69 50 83 Q-30 103 -90 60 L-120 25 -112 24Z',
            color,
            edge,
            5
          );
          trace('M-112 19 Q-64 43 -16 2 L0 -15 18 2 Q54 38 110 20 Q93 87 0 84 Q-99 77 -112 19Z', milk);
          for (const j of [-1, 1]) {
            const X = j * 48;
            oval(j * 70, 31, 18, 8, '#ff957e');
            if (hide || sin(t * 3 + id) > 0.97 || bark) {
              place(X, 0, j, hide ? PI : 0, () => trace('M-15 4 Q0 -13 15 4', null, edge, 6), 1);
            } else {
              oval(X, 0, 12, 16, '#311f26');
              dot(c, X - 4, -5, 4.9, white);
            }
            oval(j * 44, -26, 13, 5, milk, j * 0.17);
          }
          oval(0, 14, 15, 10, '#41252a');
          if (bark) {
            oval(0, 45, 20, 11 + 13 * pulse, edge);
            oval(0, 50 + 7 * pulse, 12, 6 + 6 * pulse, '#f86f6b');
          } else trace('M-25 28 Q-14 42 0 27 Q14 42 25 28', null, edge, 4);
          star(0, -48, 13, light);
          if (id % 3 === 1) {
            fill(-63, -86, 126, 13, '#2a4154');
            fill(-35, -116, 70, 39, '#2a4154');
            star(0, -92, 15, amber);
          }
          if (id % 3 === 2) lotus(-49, -74, 0.75, -0.55);
        });
      });
    }
    function paw(x, y, s, a, hue) {
      place(x, y, s, a, () => {
        for (let i = 0; i < 4; i++)
          oval((i - 1.5) * 14, i === 0 || i === 3 ? -10 : -19, 6, 9, hue, (i - 1.5) * 0.29);
        trace('M-19 9 Q0 -23 19 9 Q27 31 2 22 Q-25 30 -19 9Z', hue);
      });
    }
    function disciple(x, y, s, id, convert) {
      const k = ease(convert * 5);
      if (k < 1)
        place(x, y, s, -0.1 * sin(beat * PI + id), () => {
          const coat = [red, '#347781', '#4b4574', '#ab793d'][id % 4];
          oval(0, -80, 72, 82, coat, 0, dark, 6);
          trace('M-52 -114 L17 -62 55 -112 M-53 -49 H53', null, light, 11);
          for (let j of [-1, 1]) {
            oval(j * 49, -13, 28, 14, dark);
            line(j * 51, -94, j * 93, -94 - 43 * pulse, coat, 43);
            dot(c, j * 99, -94 - 43 * pulse, 18, '#ffc59b');
          }
          dot(c, 0, -288, 37, dark);
          fill(-36, -280, 72, 10, amber);
          oval(0, -202, 113, 95, dark);
          oval(0, -184, 90, 77, '#ffdab1');
          trace('M-94 -163 Q-79 -182 -19 -218 Q10 -185 89 -202 L61 -261 H-75Z', dark);
          for (const j of [-1, 1]) oval(j * 43, -177, 8, 13, dark);
          oval(0, -144, 12, 7 + 9 * pulse, '#762f34');
        });
      if (k > 0) pup(x, y, s * (0.6 + k * 0.4), id, 'bark', 0.68);
      if (convert > 0 && convert < 0.45) burst(x, y - 174 * s, convert / 0.45, light, 288 * s);
    }

    function flight(k = 1, n = 4) {
      for (let i = 0; i < n; i++) {
        const z = i / n;
        crane(
          c,
          (-176 + u * (2060 + 260 * z) - 168 * z) * k + (1 - k) * 800,
          284 + 140 * z + 53 * sin(u * tau + i),
          0.87 - 0.54 * z,
          t * 4 + i * 0.72,
          0.12 * cos(u * tau + i)
        );
      }
    }
    function envelope(x0, y0, x1, y1, h, s = 1.25) {
      const k = ease(u);
      for (let j = 0; j < 23; j++) {
        const v = k - 0.006 * j;
        if (v < 0) break;
        star(lerp(x0, x1, v), lerp(y0, y1, v) - h * sin(PI * v) + 7 * sin(j * 1.27), 9 - j * 0.34, light);
      }
      const x = lerp(x0, x1, k),
        y = lerp(y0, y1, k) - h * sin(PI * k);
      glow(c, x, y, 110 * s, '#ffcb6c8a');
      paper(c, x, y, s * (0.7 + 0.3 * sin(PI * u)), 0.26 * sin(3 * PI * u));
    }
    function countSteps(delay = 0) {
      const k = frac((beat - delay) / 4) * 4;
      for (let i = 0; i < 4; i++) {
        const size = max(0, 1 - abs(k - i - 0.24) * 2);
        const x = 560 + i * 160;
        dot(c, x, 166, 49 + 10 * size, '#141e3ccc');
        ring(x, 166, 49 + 10 * size, amber, 2);
        if (size > 0) glow(c, x, 168, 104 * size, '#fff5ae99');
        words('五六七八'[i], x, 168 - 14 * size, 51 + 32 * size, size ? light : '#efe8d9bf');
      }
    }
    function thread(x1, y1, x2, y2, k = 1) {
      const p = new Path2D();
      for (let i = 0; i <= round(160 * k); i++) {
        const z = i / 160,
          x = lerp(x1, x2, z),
          y = lerp(y1, y2, z) + (78 + 24 * sin(3 * t + tau * z)) * sin(PI * z);
        if (i === 0) p.moveTo(x, y);
        else p.lineTo(x, y);
        if (i % 20 === 0) star(x, y, 7, light);
      }
      trace(p, null, '#fc6042', 6);
      trace(p, null, '#ffd686', 2);
    }
    function closeHero(girl, s = 2.8, pose = {}) {
      hero(girl ? 939 : 667, 389 + 340 * s, s, girl ? -1 : 1, girl, pose);
    }
    function danceDuo(k) {
      portico();
      countSteps();
      for (let i = 0; i < 2; i++) {
        const x = 545 + 510 * i;
        oval(x, 725, 116, 14, '#020d2288');
        hero(x, 724, 1.13, i ? -1 : 1, !!i, { dance: true, delay: i ? 0 : k });
        const phase = frac(beat - (i ? 0 : k));
        oval(x, 727, 48 + phase * 106, 3 + phase * 12, null, 0, '#ffd98696', 3 * (1 - phase) + 0.4);
      }
      frameHall();
    }
    const duet = [
      [
        0,
        '',
        () => {
          valley('night', 1, true);
          for (let j = 0; j < 10; j++)
            lotus(180 + 150 * j + 23 * sin(t + j), 700 + (j % 3) * 59, 0.71 + (j % 4) * 0.22, sin(t + j) * 0.06);
          flight(1, 3);
          floating('light');
        }
      ],
      [
        0.043,
        '五年灯下练，一镜照春秋',
        () => {
          valley('night', -1);
          portico();
          for (let i = 0; i < 5; i++) lantern(276 + i * 262, -30, 0.6 + 0.11 * i, 0.08 * sin(t * 2 + i));
          hero(735 + 120 * sin(u * PI), 731, 1.39, 1, false, { dance: true });
          floating('light');
        }
      ],
      [
        0.093,
        '曲终灯已尽，足下尚留声',
        () => {
          valley('ice', 0, true, false);
          c.save();
          c.beginPath();
          c.arc(800, 415, 302, 0, tau);
          c.clip();
          fill(375, 56, 850, 718, '#1f3649bc');
          hero(793, 774, 1.36, 1, false, { dance: true, bow: 0.15 });
          c.restore();
          lens(800, 415, 327, 0.09 * sin(t));
          floating('snow', 42, 0.52);
        }
      ],
      [
        0.145,
        '隔着一方镜，也有人数着拍子',
        () => {
          valley('jade', 1);
          portico();
          hero(1228 - 185 * ease(u), 745, 1.29, -1, true, { dance: true });
          hero(396, 891, 1.65, 1, false, { bow: -0.08 });
          lens(1016, 442, 307, 0.18 * cos(t * 0.7));
          frameHall();
          floating('flower');
        }
      ],
      [
        0.197,
        '五六七八　你一笑我就慢半拍',
        () => {
          valley('dusk', 0);
          danceDuo(0.5 * tween(0.08, 0.24));
          floating('light');
        }
      ],
      [
        0.252,
        '我的运都用来遇到某个人了',
        () => {
          valley('night', -1, true);
          sigil(493, 334, 237 + 9 * wave(0.25), t * 0.14, '#fadd989e');
          for (let i = 0; i < 9; i++) {
            const a = (i * tau) / 9 + t * 0.82,
              r = (1 - tween(0.1, 0.86)) * 290;
            star(493 + r * cos(a), 334 + r * sin(a), 14 + 4 * sin(t * 6 + i), light, a);
          }
          closeHero(true, 2.1, { bow: 0.05 + 0.22 * tween(0.4, 0.7) });
          burst(493, 334, (u - 0.73) * 4);
          floating('light');
        }
      ],
      [
        0.309,
        '念到「某个人」，你怎么先笑了',
        () => {
          valley('dawn', 0, true, false);
          flight(1, 6);
          envelope(140, 610, 1460, 480, 275, 1.72);
          floating('flower', 34);
        }
      ],
      [
        0.356,
        '我也曾对着镜子练转身',
        () => {
          valley('jade', -1);
          portico();
          frameHall();
          for (let i = 3; i > 0; i--)
            alpha(0.105, () => hero(835 + 58 * i, 725, 1.4, -1, true, { dance: true, delay: i * 0.24 }));
          hero(834, 725, 1.4, -1, true, { dance: true });
          floating('flower', 84, 1.2);
        }
      ],
      [
        0.41,
        '牛姐又送来一杯咖啡',
        () => {
          valley('peach', -1);
          portico();
          frameHall();
          hero(1153, 862, 1.8, -1, true, { bow: 0.27, reach: true });
          fill(-60, 655, 1800, 256, '#623735');
          fill(-60, 651, 1800, 12, amber);
          cup(310 + 336 * tween(0.05, 0.64), 634, 1.56, '昨');
          envelope(80, 480, 905, 504, 226, 1.36);
        }
      ],
      [
        0.461,
        '听到那个「又」，我就知道是谁',
        () => {
          valley('dusk', 0, true);
          fill(-20, 643, 1680, 277, '#402139');
          cup(535, 638, 1.26, '昨');
          cup(996, 638 - 430 * (1 - tween(0.01, 0.26)), 1.7, '又');
          burst(990, 457, (u - 0.27) * 2.5, light);
          alpha(tween(0.26, 0.5), () => {
            glow(c, 965, 211, 209, '#d2531ee1');
            c.save();
            c.shadowColor = '#7d2810';
            c.shadowBlur = 15;
            words('又', 965, 222 + 8 * wave(0.25), 174 + 13 * pulse, light);
            c.restore();
          });
          floating('light');
        }
      ],
      [
        0.513,
        '整个直播间，属你最好找',
        () => {
          valley('night', 0);
          portico();
          alpha(0.22 + 0.56 * pow(sin(PI * u), 2), () =>
            hero(548, 727, 1.2, 1, false, { letter: true, bow: 0.22 })
          );
          const x = 451 + 96 * ease(u);
          fill(x - 90, 163, 275, 562, '#0b213663');
          line(x - 90, 163, x - 90, 722, amber, 8);
          line(x + 185, 163, x + 185, 722, amber, 8);
          hero(1249 - 143 * ease(u), 748, 1.31, -1, true, { reach: true, bow: -0.13 });
          for (let i = 0; i < 3; i++) star(555 + i * 65, 191 + 32 * sin(t * 3 + i), 17, light);
          frameHall();
          floating('light');
        }
      ],
      [
        0.562,
        '你叫我转过镜头看看晚霞',
        () => {
          valley('dusk', 1, true, false);
          flight(1, 4);
          hero(395, 960, 1.82, 1, true, { reach: true, bow: -0.15 });
          lens(968 + 155 * tween(0.03, 0.7), 401 - 81 * ease(u), 258 + 55 * ease(u), 0.17 + 0.15 * sin(t * 0.8));
          floating('flower');
        }
      ],
      [
        0.613,
        '自己却在弹幕里问我累不累呀',
        () => {
          valley('night', 1, true);
          closeHero(false, 2.82, { letter: true, bow: 0.16 + 0.06 * sin(t * 2) });
          envelope(843, 593, 1565, 239, 142, 1.65);
          floating('light');
        }
      ],
      [
        0.66,
        '你看晚霞　我看你看晚霞',
        () => {
          valley('dusk', 0, true, false);
          for (let i = 0; i < 8; i++)
            lotus(186 + 171 * i + 9 * sin(t + i), 720 + 43 * sin(i * 3), i % 2 ? 1 : 0.7, 0.14 * sin(t + i));
          hero(373, 781, 1.14, 1, false, { bow: -0.08 });
          hero(1084 + 73 * u, 772, 1.18, 1, true, { bow: -0.18 });
          flight(1, 2);
          floating('flower', 52);
        }
      ],
      [
        0.706,
        '说好只等这一口，竟等到两点半',
        () => {
          valley('night', 1);
          portico();
          frameHall();
          const a = -PI / 2 + tween(0.05, 0.75) * PI * 3;
          ring(540, 369, 206, light, 5);
          ring(540, 369, 219, amber, 2);
          for (let j = 0; j < 12; j++)
            dot(c, 540 + 185 * cos((j * PI) / 6), 369 + 185 * sin((j * PI) / 6), 6, light);
          line(540, 369, 540 + 158 * cos(a), 369 + 158 * sin(a), light, 8);
          line(540, 369, 540 + 112 * cos(a / 12 - 0.915), 369 + 112 * sin(a / 12 - 0.915), amber, 11);
          hero(1083, 732, 1.28, -1, false, { bow: 0.22 + 0.1 * wave(0.25) });
          cup(865, 707, 0.88, '等');
          floating('light');
        }
      ],
      [
        0.755,
        '以前总怕慢了，没人会等',
        () => {
          valley('snow', -1, true, false);
          hero(812 - 310 * u, 751, 1.18, -1, false, { dance: true, bow: 0.33 });
          floating('snow', 105);
          envelope(1550, 445, 701, 381, 183, 1.56);
        }
      ],
      [
        0.801,
        '今天我把第八拍，留给那个人',
        () => {
          valley('dawn', 1);
          portico();
          hero(1163, 731, 1.27, -1, true, { reach: true });
          hero(309 + 253 * tween(0.15, 0.89), 731, 1.27, 1, false, { reach: true });
          thread(1023, 394, 448 + 253 * tween(0.15, 0.89), 394, tween(0.02, 0.56));
          frameHall();
          floating('flower');
        }
      ],
      [
        0.855,
        '五六七八　这一次我们慢半拍',
        () => {
          valley('peach', 0);
          danceDuo(0.5 * (1 - tween(0.12, 0.57)));
          floating('flower', 92);
        }
      ],
      [
        0.91,
        '再数一遍　我们从头再来',
        () => {
          valley('night', 0, true);
          hero(597, 766, 1.12, 1, false, { reach: true });
          hero(1003, 766, 1.12, -1, true, { reach: true });
          thread(722, 461, 878, 461);
          flight(1, 3);
          floating('light', 110);
        }
      ],
      [
        0.962,
        '主播　早点睡吧',
        () => {
          valley('night', 0, true);
          for (let i = 0; i < 7; i++)
            lotus(214 + i * 204 + 49 * u, 720 + 19 * sin(t + i), 0.8 + (i % 2), 0.13 * sin(i + t));
          floating('light');
          envelope(633, 626, 823, 344, 112, 1.46);
        }
      ]
    ];

    function barkMarks(x, y, s) {
      const k = frac(beat / 4) * 4;
      for (let i = 0; i < 3; i++) {
        const z = clamp((k - i) * 3.9);
        if (!z) continue;
        const X = x + (i - 1) * 221 * s,
          Y = y + (i === 1 ? 0 : 62) + 13 * sin(beat * 3 + i);
        place(X, Y, z * s, (i - 1) * 0.24, () => {
          star(0, 0, 113, red, PI / 4);
          words('汪', 0, 0, 103 + 13 * pulse, light);
        });
      }
    }
    function litter(n, s, y, row = 0, turns = false) {
      for (let i = 0; i < n; i++) {
        const id = row * n + i,
          j = (i + 0.5) / n,
          x = 1600 * j;
        oval(x, y + 6, 103 * s, 14 * s, '#0b132644');
        if (turns) disciple(x, y, s, id, 1.9 * u - j - row * 0.17);
        else pup(x, y, s, id, 'bark', 0.8);
      }
    }
    function ledger(x, y, w, s1, s2 = '') {
      place(x, y, 1, 0.019 * wave(0.25), () => {
        fill(-w, -129, 2 * w, 258, '#ffebbc');
        fill(-w, -141, 2 * w, 9, amber);
        fill(-w, 132, 2 * w, 9, amber);
        for (const i of [-1, 1]) {
          fill(w * i - 19, -163, 38, 326, '#753536');
          fill(w * i - 15, -147, 30, 294, red);
          fill(w * i - 9, -146, 7, 292, amber);
        }
        words(s1, 0, s2 ? -39 : 0, 84, '#692d29', w * 1.83);
        if (s2) words(s2, 0, 54, 55, '#a64e30', w * 1.78);
      });
    }
    function trail(n, z) {
      for (let i = 0; i < n; i++) {
        const k = clamp((z * n - i) * 1.3);
        if (k) paw(94 + 150 * i, 537 + 57 * (i % 2) + 42 * sin(i), k * 1.35, 0.92, light);
      }
    }
    const comedy = [
      [
        0,
        '',
        () => {
          valley('peach', 1);
          portico();
          pup(1160, 733, 1.72, 0, 'happy', 0.63);
          frameHall();
          floating('flower');
        }
      ],
      [
        0.043,
        '今夜点卯，怎么多了一条尾巴',
        () => {
          valley('jade', 0);
          portico();
          for (let i = 0; i < 6; i++) disciple(192 + i * 240, 696, 0.88, i, -1);
          fill(-10, 685, 1620, 256, '#602e32');
          pup(308 + 953 * u, 913 - 136 * sin(PI * u), 1.27);
          frameHall();
        }
      ],
      [
        0.095,
        '堂主问，右下角是谁家的小狗',
        () => {
          valley('peach', -1);
          portico();
          ledger(669, 347, 461, '灵 兽 名 册', '右下角，报上名来');
          pup(1286, 823 - 144 * ease(u), 1.1, 0, 'happy', 0.42);
          frameHall();
        }
      ],
      [
        0.145,
        '名字未改，狗牌先到了',
        () => {
          sky('peach', 800, 437, 301);
          sigil(800, 418, 325, t * 0.45, '#ffec98df');
          place(800, 403, 1 + 0.1 * pulse, 0.16 * wave(0.33), () => {
            line(-91, -535, 0, -161, red, 19);
            line(91, -535, 0, -161, red, 19);
            ring(0, -155, 33, '#8b4326', 16);
            dot(c, 0, 0, 153, '#a9472b');
            ring(0, 0, 147, amber, 14);
            ring(0, 0, 132, light, 4);
            words('杰', 0, 0, 186, light);
            star(99, -94, 31 + 13 * pulse, white);
          });
          paw(300, 395, 3, 0.4 * sin(t), light);
          paw(1300, 395, 3, -0.4 * sin(t), light);
        }
      ],
      [
        0.19,
        '此法不难，听为师数到三',
        () => {
          valley('night', 0);
          portico();
          hero(449, 749, 1.35, 1, false, { reach: true });
          pup(1078, 720, 1.09, 0, 'happy', 0);
          for (let i = 0; i < 3; i++) {
            const j = frac(beat / 4) * 4;
            if (j > i) words('一二三'[i], 828 + i * 177, 212, 116 + 12 * pulse, '#f7784a');
          }
          frameHall();
          floating('light');
        }
      ],
      [
        0.24,
        '主人晚安　汪汪汪',
        () => {
          valley('peach', 0);
          portico();
          barkMarks(800, 177, 1.2);
          pup(800, 768, 1.34, 0, 'bark');
          pup(342, 733, 0.83, 1);
          pup(1258, 733, 0.83, 2);
          frameHall();
        }
      ],
      [
        0.294,
        '传功第一式　隐去身形',
        () => {
          valley('night', 1);
          portico();
          trail(10, u);
          alpha(1 - 0.89 * tween(0.06, 0.3), () => pup(196 + 1170 * ease(u), 765, 1.16));
          frameHall();
          floating('light');
        }
      ],
      [
        0.341,
        '隐得了身，藏不住尾巴',
        () => {
          valley('jade', -1);
          portico();
          pup(758 + 24 * wave(0.15), 733, 1.6, 0, 'bark', 0.2);
          fill(259, 133, 558, 618, '#69373b');
          fill(275, 147, 526, 600, '#ffdeb1');
          fill(289, 159, 498, 574, '#235867');
          words('隐', 539, 451, 238, light);
          paw(538, 633, 1.7, 0.09, amber);
          for (let j = 0; j < 3; j++) star(1178, 352 + j * 83, 20 + 8 * wave(1, j / 3), light);
          frameHall();
        }
      ],
      [
        0.387,
        '传功第二式　按时下值',
        () => {
          valley('peach', 1);
          portico();
          ledger(600, 324, 404, '今日已到额度', '明日继续');
          pup(1221, 740, 1.15, 1, 'happy', 0.47);
          for (let i = 0; i < 5; i++) {
            const x = 153 + i * 149;
            const k = ease(2.5 * u - i * 0.32);
            dot(c, x, 656 + 265 * k, 51, '#ffc864');
            ring(x, 656 + 265 * k, 42, '#cb682c', 5);
            words('翅', x, 656 + 265 * k, 49, '#7b3029');
          }
          frameHall();
        }
      ],
      [
        0.441,
        '传功第三式　只说走，不说去哪儿',
        () => {
          valley('jade', 1);
          portico();
          pup(760 + 936 * sin(PI * u), 737, 1.19, 0, 'happy', 1.44);
          for (let i = 0; i < 2; i++) if (u > i * 0.56) ledger(327 + i * 434, 253 + i * 263, 218, '我走了');
          frameHall();
          floating('flower');
        }
      ],
      [
        0.49,
        '十三秒后，还是这只',
        () => {
          valley('night', 1, true);
          sigil(800, 374, 253, -t * 0.42, '#ffe9989e');
          words(String(13 - floor(13 * tween(0, 0.58))), 800, 368, 157, light);
          pup(801, 1160 - 425 * tween(0.47, 0.68), 1.45, 0, 'bark');
          burst(800, 396, (u - 0.55) * 3);
          floating('light');
        }
      ],
      [
        0.539,
        '祖师只教了三声',
        () => {
          sky('peach', 800, 358, 258);
          for (let i = 0; i < 28; i++) {
            const a = (tau * i) / 28;
            line(
              800 + 353 * cos(a),
              399 + 353 * sin(a),
              800 + 950 * cos(a),
              399 + 950 * sin(a),
              '#ffdb7f99',
              6 + pulse * 5
            );
          }
          pup(800, 849, 1.83, 0, 'bark', 0.4);
          barkMarks(800, 173, 0.96);
        }
      ],
      [
        0.589,
        '前排已经会了',
        () => {
          valley('dawn', 0);
          portico();
          litter(5, 0.94, 710, 0, true);
          frameHall();
          barkMarks(800, 168, 0.93);
          floating('light');
        }
      ],
      [
        0.641,
        '后山听说不点名，全来了',
        () => {
          valley('night', -1, true);
          flight(1, 3);
          for (let i = 0; i < 4; i++) {
            const x = -220 + ease(u) * (1280 + i * 129) + i * 405;
            const y = 590 - i * 91 + 24 * wave(0.25, i / 5);
            const X = x - 330;
            sword(X, y, 1.2, -0.14);
            pup(X + 153, y - 28, 0.46 + i * 0.03, i, 'bark', 0.36);
          }
          floating('light');
        }
      ],
      [
        0.69,
        '长老拍案　成何体统',
        () => {
          valley('peach', -1);
          portico();
          frameHall();
          disciple(763, 779, 1.71, 1, -1);
          fill(-40, 662, 1680, 294, '#5a3029');
          fill(-30, 661, 1680, 10, amber);
          cup(1053, 647 - 38 * pulse, 1.18, '静', 0.06 * wave());
          burst(576, 662, frac(beat / 2), light, 171);
        }
      ],
      [
        0.735,
        '案还没落，长老也学会了',
        () => {
          valley('dawn', 1);
          portico();
          disciple(759, 774, 1.33, 1, u - 0.15);
          frameHall();
          barkMarks(786, 172, 0.91);
          floating('flower');
        }
      ],
      [
        0.784,
        '一声传前殿，两声过山梁',
        () => {
          valley('jade', 0);
          portico();
          litter(9, 0.54, 468, 0, true);
          litter(7, 0.73, 601, 1, true);
          litter(5, 0.95, 773, 2, true);
          frameHall();
          floating('light');
        }
      ],
      [
        0.834,
        '第三声，全宗门都姓杰了',
        () => {
          valley('peach', 0);
          portico();
          litter(9, 0.53, 512);
          litter(6, 0.78, 635, 1);
          litter(3, 1.12, 793, 2);
          barkMarks(800, 149, 0.85);
          frameHall();
          floating('flower', 112, 1.7);
        }
      ],
      [
        0.89,
        '掌灯的也困了，今晚就到这里',
        () => {
          valley('night', 1);
          portico();
          frameHall();
          for (let i = 0; i < 4; i++) pup(363 + i * 288, 750, 0.96, i, 'sleep', 0);
          lantern(800, 43 + 33 * wave(0.14), 1.53, sin(t) * 0.096);
          floating('light');
        }
      ],
      [
        0.949,
        '主人晚安　汪汪汪',
        () => {
          valley('night', 0, true);
          pup(800, 733, 1.09, 0, 'sleep', 0);
          for (let i = 0; i < 3; i++) {
            const f = frac(t * 0.25 + i / 3);
            alpha(1 - f, () => words('汪', 972 + 166 * f, 476 - 318 * f, 65 - 21 * f, light));
          }
          for (let i = 0; i < 6; i++) lotus(130 + i * 255 + 58 * u, 782 + 25 * sin(i + t), 0.87, 0);
          floating('light');
        }
      ]
    ];

    // 脊骨依波相连续弯曲，鳞与背鳍顺切线转动。颚、须、鬃毛独立摆动。
    function dragon(x, y, s, dir = -1, fire = false, tilt = 0) {
      const main = fire ? '#912d32' : '#1e5575',
        rim = fire ? '#ff9744' : '#84e8ff',
        horn = fire ? light : '#d6fdff';
      place(
        x,
        y,
        dir * s,
        tilt,
        () => {
          const spine = (a) => [-a * 1180, 119 * sin(PI * 3.4 * a - t * 2.4) * sin(PI * a) + 121 * a];
          for (let i = 39; i >= 0; i--) {
            const a = i / 40,
              [X, Y] = spine(a),
              [b, d] = spine(a + 0.0125);
            place(X, Y, 1 - a * 0.8, Math.atan2(Y - d, X - b), () => {
              trace('M-44 -30 L-68 -91 14 -46 27 -12Z', rim);
              oval(0, 0, 52, 53, main, 0, rim, 2);
              trace('M-31 21 Q-12 63 35 33 L40 46 Q-12 69 -34 40Z', horn);
              trace('M-7 -41 L4 -17 22 -11 -1 -4 -11 17 -21 -18Z', rim);
            });
          }
          place(0, 0, 1, 0.1 * sin(t * 3), () => {
            for (const sign of [-1, 1]) {
              place(-59, -31, 1, 0.42 * sign, () => {
                trace('M21 22 Q-114 8 -150 -102 L-68 -48 -74 -95 -34 -27 34 -8Z', horn, main, 4);
              });
              ribbon(-69, -7, -284, sign * 110, 73, rim, sign);
            }
            trace('M-116 -42 Q-60 -98 36 -50 L86 -9 145 -9 Q169 11 140 30 L43 25 -37 48 -114 19Z', main, rim, 5);
            place(-22, 24, 1, 0.2 + 0.33 * abs(wave(0.5)), () => {
              trace('M0 0 Q58 21 160 17 Q139 56 49 51 L-7 21Z', main, rim, 4);
              trace('M119 21 L123 -9 141 19Z', white);
            });
            trace('M68 27 L81 62 93 27 M31 31 L46 55 56 28', white);
            trace('M-65 -40 L5 -27 38 -7 -13 -12Z', horn);
            dot(c, 7, -19, 8, dark);
            glow(c, 0, -25, 52, fire ? '#ffd179bf' : '#93feffb5');
            trace('M-91 -65 L-18 -45 30 -27 -15 -57Z', rim);
            dot(c, 131, 3, 7, dark);
            ribbon(133, 7, -302, 87, 7, horn, 1.4);
            ribbon(138, 3, -273, -83, 6, horn, 2.6);
          });
        },
        s
      );
    }
    function ice(x, y, r, k = 0) {
      place(x, y, r / 244, 0, () => {
        for (let i = 0; i < 12; i++) {
          const a = (tau * i) / 12;
          const d = k * (220 + 144 * motes[i][2]);
          place(d * cos(a), d * sin(a) + k * k * 245, 1, a + k * ((i % 3) - 1) * 2.1, () => {
            trace(
              'M0 0 L80 -3 98 -29 231 -62 262 -12 216 58 99 22 66 27Z',
              i % 2 ? '#49ccffc2' : '#99def8be',
              '#cefdff',
              2
            );
            trace('M71 27 L160 -43 231 -62 131 40Z', '#deffff8c');
          });
        }
        if (k < 0.2)
          alpha(1 - k * 5, () => {
            ring(0, 0, 174, white, 3);
            words('温柔', 0, 0, 105, dark);
          });
      });
    }
    function volley(n, angle, hot = false) {
      for (let i = 0; i < n; i++) {
        const [x, y, z, a] = motes[i];
        const k = frac(beat * 0.18 + a);
        const X = ((x + 700 * k * cos(angle) + 2020) % 2000) - 200,
          Y = -242 + 1370 * k;
        line(X, Y, X - 210 * cos(angle), Y - 210 * sin(angle), hot ? '#ff9c4e8e' : '#a7f6ffad', 2 + z * 5);
        sword(X, Y, 0.23 + z * 0.26, angle, hot);
      }
    }
    function slash(x, y, r, k, hot = false) {
      if (k < 0 || k >= 1) return;
      const p = new Path2D(),
        a = -2.25 + k * 4.8;
      p.arc(x, y, r, a - 1.8, a);
      p.arc(x, y, r - 55 * sin(PI * k), a, a - 1.8, true);
      trace(p, hot ? '#ffcb53b0' : '#9ceaffb9', white, 3);
      star(x + r * cos(a), y + r * sin(a), 49, white, a);
    }
    function lines(k) {
      for (let i = 0; i < 70; i++) {
        const [x, y, z, a] = motes[i],
          X = 800 + cos(a) * 1380,
          Y = 431 + sin(a) * 860;
        const f = 0.4 + frac(z + t * 1.1) * 0.5;
        line(lerp(800, X, f), lerp(431, Y, f), X, Y, i % 3 ? '#efe9ff42' : '#ffd3954f', z * k * 6);
      }
    }
    function duel(hot = false, hit = 0.54) {
      const k = tween(0.12, hit),
        ret = tween(hit, 0.95),
        a = sin(PI * k);
      const x = 219 + 521 * k - 388 * ret;
      valley(hot ? 'ember' : 'ice', 0, true, false);
      dragon(1360 - 315 * k + 290 * ret, 395 + 117 * cos(PI * u), 1.06, -1, !hot, -0.13 + 0.22 * ret);
      hero(x, 686 - a * 214 + 44 * ret, 1.04, 1, false, {
        fly: 0.7 * a,
        strike: -1.14 + 0.92 * k + ret * 0.7,
        hot,
        lean: 0.28 * a
      });
      slash(x + 22, 396 - a * 197, 381, (u - hit + 0.23) * 2.4, hot);
      burst(964, 333, (u - hit) * 3.1, hot ? light : cyan, 489);
      floating(hot ? 'spark' : 'snow', 92, 1.6);
      lines(a);
    }
    const saga = [
      [
        0,
        '',
        () => {
          valley('ice', 1, true);
          hero(1160, 736, 1.27, 1, false, { strike: 0.56, bow: 0.24 });
          floating('snow', 128);
        }
      ],
      [
        0.034,
        '今日封心，立雪为誓',
        () => {
          valley('snow', -1);
          portico();
          hero(783, 739, 1.54, 1, false, { strike: 1.21 - tween(0.14, 0.74) * 2.28, bow: 0.22 * (1 - u) });
          sigil(844, 413, 262 + 91 * ease(u), t * 0.25, '#cbf8ff9a');
          floating('snow', 126);
        }
      ],
      [
        0.079,
        '所以以后　不会再温柔模式了',
        () => {
          valley('ice', 0, true, false);
          sigil(800, 420, 351, -t * 0.3, '#c4faffce');
          ice(800, 420, 239 * tween(0, 0.25) + 9 * pulse);
          burst(800, 420, (u - 0.19) * 2.7, cyan);
          floating('snow', 135, 1.7);
        }
      ],
      [
        0.125,
        '诀起，万剑归鞘',
        () => {
          valley('ice', 0, true);
          for (let i = 0; i < 15; i++) {
            const a = (tau * i) / 15 + t * 0.28,
              r = 440 - 211 * ease(u);
            sword(800 + r * cos(a), 414 + r * sin(a), 0.82, a);
          }
          hero(800, 710, 1.12, 1, false, { strike: -1.19, bow: 0.16 });
          floating('snow');
        }
      ],
      [
        0.165,
        '偏有一念，不肯受封',
        () => {
          sky('ember', 1117, 273, 225);
          dragon(1340 - 621 * u, 359 + 84 * sin(t * 1.7), 1.73, -1, true, 0.16 * cos(t * 2));
          floating('spark', 124, 2);
          lines(0.48);
        }
      ],
      [0.207, '山河动，第一剑斩牵挂', () => duel(false, 0.56)],
      [
        0.252,
        '剑入霜云，霜云化雨',
        () => {
          valley('night', 0, true, false);
          volley(37, 1.97);
          hero(703, 689 + 46 * wave(0.25), 1.16, 1, false, { fly: 1, strike: -0.47 + 0.43 * wave(0.25) });
          lines(0.6);
          floating('snow', 104, 2.45);
        }
      ],
      [
        0.292,
        '一封旧笺，竟比剑快',
        () => {
          valley('dusk', -1, true, false);
          hero(1134, 776, 1.31, -1, false, { reach: true, strike: 0.39 - tween(0.43, 0.87) * 0.92 });
          envelope(-73, 508, 932, 388, 242, 1.94);
          floating('spark', 47);
        }
      ],
      [
        0.334,
        '拆，还是不拆',
        () => {
          valley('night', 1, true);
          closeHero(false, 2.69, { letter: true, bow: 0.11 + 0.19 * tween(0.15, 0.72) });
          glow(c, 1058, 635, 191, '#efd88285');
          floating('light');
        }
      ],
      [
        0.371,
        '不拆。起第二阵',
        () => {
          sky('ice', 800, 388, 212);
          sigil(800, 406, 373, t * 0.6, '#edfbffe7');
          sword(800, 649, 1.73, -PI / 2);
          for (let i = 0; i < 8; i++) {
            const a = (tau * i) / 8 - t * 0.54;
            star(800 + 285 * cos(a), 405 + 285 * sin(a), 18 + 14 * pulse, white, a);
          }
          floating('snow', 138, 2);
          burst(800, 404, frac(beat / 6), cyan, 312);
        }
      ],
      [
        0.414,
        '第二剑斩惦念',
        () => {
          valley('ember', -1, true, false);
          dragon(512 + 128 * sin(t * 1.6), 331 + 78 * cos(t), 1.17, 1, true);
          hero(1344 - 336 * ease(u), 677 - 224 * sin(PI * u), 1.1, -1, false, {
            strike: -0.4 + wave(0.125),
            fly: 0.88,
            lean: 0.35
          });
          slash(946, 351, 330, frac(beat / 4));
          floating('spark', 104, 2.4);
          lines(0.72);
        }
      ],
      [
        0.457,
        '念若能断，何来回声',
        () => {
          valley('night', 0, true, false);
          const k = tween(0.05, 0.63);
          for (let i = 0; i < 8; i++)
            oval(
              800,
              662,
              25 + 410 * frac(k + i / 8 + t * 0.2),
              2 + 48 * frac(k + i / 8 + t * 0.2),
              null,
              0,
              '#cff7ff85',
              2.6
            );
          sword(800, 60 + k * 356, 1.03, PI / 2);
          floating('light');
          burst(800, 655, (u - 0.53) * 2.7, cyan);
        }
      ],
      [
        0.493,
        '九霄降雪，炉火未熄',
        () => {
          valley('ice', 0, true);
          dragon(372 + 324 * ease(u), 358 + 97 * sin(t * 1.6), 0.92, 1, true);
          dragon(1231 - 321 * ease(u), 386 + 92 * cos(t * 1.6), 0.96, -1, false);
          sigil(800, 427, 160 + 31 * wave(0.25), t * 0.74, light);
          floating('snow');
          floating('spark', 95, 1.68);
        }
      ],
      [
        0.539,
        '第三剑，斩谁',
        () => {
          valley('ember', 0);
          closeHero(false, 2.34, {
            hot: true,
            strike: -0.72 + 0.66 * tween(0.1, 0.7),
            bow: 0.23 - 0.35 * ease(u)
          });
          floating('spark', 122, 2);
          lines(0.35);
        }
      ],
      [0.582, '我这一剑，先开天门', () => duel(true, 0.47)],
      [
        0.627,
        '万人听令，退至山门之外',
        () => {
          valley('ember', 0, true);
          for (let i = 0; i < 5; i++) {
            const k = frac(t * 0.19 + i / 5);
            sword(-390 + 2430 * k, 649 - 433 * sin(PI * k) + 41 * i, 0.83 + i * 0.17, -0.3, true);
          }
          volley(13, 1.17, true);
          floating('spark', 126, 1.8);
        }
      ],
      [
        0.674,
        '只留一人，守住封印',
        () => {
          sky('ice', 800, 329, 269);
          ice(800, 404, 301);
          hero(438 + 131 * u, 781, 1.37, 1, false, { strike: -0.8 + 0.68 * ease(u), hot: true });
          floating('snow', 122, 1.41);
          floating('spark', 39);
        }
      ],
      [
        0.718,
        '阵外忽然有人叹了口气',
        () => {
          valley('night', -1, true);
          hero(921, 750, 1.35, -1, false, {
            bow: 0.17 * tween(0.27, 0.57),
            strike: -1.04 + 1.2 * tween(0.24, 0.69)
          });
          for (let i = 0; i < 4; i++) {
            const k = frac(u * 1.2 + i * 0.25);
            alpha(1 - k, () => ring(-31, 413, k * 1313, light, 9 * (1 - k)));
          }
          floating('snow', 66, 0.47);
        }
      ],
      [
        0.76,
        '不许叹气',
        () => {
          sky('ember', 800, 426, 321);
          sigil(800, 419, 359, -t * 0.41, light);
          for (let i = 0; i < 4; i++) {
            const k = ease((u - 0.083 * i) * 8);
            if (k > 0) words('不许叹气'[i], 422 + i * 254, 420, k * 213, dark);
          }
          burst(800, 412, (u - 0.36) * 2.1);
          lines(0.8);
          floating('spark', 99, 2);
        }
      ],
      [
        0.796,
        '话音未落，冰封先破',
        () => {
          valley('ice', 0, true, false);
          ice(800, 422, 261, tween(0.16, 0.85));
          sword(196 + 448 * tween(0, 0.25), 422, 1.39, -0.07, true);
          slash(639, 451, 298, tween(0.05, 0.65), true);
          burst(800, 399, (u - 0.21) * 2.15, light, 620);
          floating('snow', 105, 1.91);
        }
      ],
      [
        0.841,
        '原来最难斩的，是这一声惦记',
        () => {
          valley('dawn', -1, true, false);
          flight(1, 4);
          hero(991, 731, 1.12, -1, false, { strike: 0.26 + tween(0.02, 0.78) * 0.67, bow: 0.24 });
          floating('flower', 99);
        }
      ],
      [
        0.882,
        '收剑。下山',
        () => {
          valley('jade', 1);
          portico();
          frameHall();
          hero(268 + 825 * u, 739, 1.12, 1, false, { dance: true });
          lantern(1290, 137, 1.42, 0.13 * sin(t));
          floating('flower', 64);
        }
      ],
      [
        0.921,
        '山下茶寮，照常开门',
        () => {
          valley('peach', -1);
          portico();
          frameHall();
          ledger(1125, 322, 304, '牛 姐 茶 寮');
          hero(437, 846, 1.63, 1, false, { letter: true, bow: 0.2 });
          fill(723, 579, 962, 325, '#713d2b');
          fill(723, 577, 962, 12, amber);
          cup(1095, 555, 1.14, '又');
          floating('light');
        }
      ],
      [
        0.96,
        '牛姐…今天有咖啡了吗',
        () => {
          valley('dusk', 1, true, false);
          fill(0, 640, 1600, 370, '#412734');
          fill(0, 636, 1600, 11, amber);
          sword(415, 679, 2.15, -0.027);
          cup(796, 589, 2.1, '又');
          floating('light');
          frameHall();
        }
      ]
    ];

    const cuts = [duet, comedy, saga][index];
    let lastDuration = 0,
      bpm,
      offset,
      marks;
    function setTrack(duration) {
      lastDuration = duration;
      const second = index === 0 ? duration < story[4] : duration > story[4];
      [bpm, offset] = story[second ? 3 : 2];
      const pair = 120 / bpm;
      marks = cuts.map(([ratio], i) => (i ? offset + pair * round((duration * ratio - offset) / pair) : 0));
      marks.push(duration);
    }
    function credits(opening, caption) {
      fill(0, 0, 1600, 900, fade(c, 655, 902, '#03091a00', '#060d239d', '#020a19ed'));
      if (opening) {
        fill(0, 0, 1600, 900, fade(c, 0, 900, '#040c1e70', '#060e2429', '#070c224d'));
        const shift = 46 * (1 - tween(0.03, 0.46));
        glow(c, 520, 433, 642, '#030e24eb', 0.52);
        words('杰 门 琴 歌   ·   ' + story[1], 509, 309 + shift, 40, light, 676);
        line(261, 350 + shift, 747, 350 + shift, amber, 2);
        star(506, 350 + shift, 15, light);
        words(story[0], 512, 457 + shift, 113, white, 848);
        const hint = ['双镜隔云海，两心同一拍', '今夜三声起，明朝满座同', '长剑封心易，一杯忘情难'][index];
        words(hint, 510, 573 + shift, 43, light, 729);
      } else if (caption) {
        const last = part === cuts.length - 1;
        alpha((0.24 + 0.76 * tween(0, 0.1)) * (last ? 1 : 1 - 0.8 * tween(0.93, 1)), () => {
          const y = last ? 769 : 786;
          c.save();
          c.shadowColor = '#030a1b';
          c.shadowBlur = 13;
          c.shadowOffsetY = 3;
          words(caption, 800, y + 14 * (1 - tween(0, 0.11)), last ? 71 : 59, white, 1440);
          c.restore();
          if (last) {
            line(490, 836, 681, 836, amber, 1.6);
            line(919, 836, 1110, 836, amber, 1.6);
            words('终　曲', 800, 838, 31, light);
          }
        });
      }
      fill(0, 0, 1600, 23, '#030a15');
      fill(0, 877, 1600, 24, '#030a15');
    }
    return function drawFrame(ctx, seconds, duration) {
      const dur = Number.isFinite(duration) && duration > 12 ? duration : [168.96, 161.2, 196.92][index];
      if (lastDuration !== dur) setTrack(dur);
      t = clamp((Number(seconds) || 0) / dur) * dur;
      beat = ((t - offset) * bpm) / 60;
      pulse = pow((1 + cos(tau * beat)) * 0.5, 3);
      part = 0;
      while (part + 1 < cuts.length && marks[part + 1] <= t) part++;
      phase = t - marks[part];
      u = clamp(phase / max(0.001, marks[part + 1] - marks[part]));
      c = ctx;
      c.save();
      c.scale(W / 1600, H / 900);
      c.globalAlpha = 1;
      c.lineJoin = 'round';
      c.lineCap = 'round';
      c.globalCompositeOperation = 'source-over';
      fill(0, 0, 1600, 900, '#061025');
      const zoom = 1.005 + 0.064 * (part % 2 ? u : 1 - u);
      const hit = index === 2 && [5, 14, 19].includes(part);
      const shake = hit ? 9 * pow(max(0, 1 - abs(u - 0.51) * 8), 2) : 0;
      c.save();
      c.translate(800 * (1 - zoom) + sin(76 * t) * shake, 450 * (1 - zoom) + cos(51 * t) * shake);
      c.scale(zoom, zoom);
      cuts[part][2]();
      c.restore();
      if (part > 0 && phase < 0.34) {
        alpha((1 - ease(phase / 0.34)) * 0.54, () => fill(0, 0, 1600, 900, index === 1 ? '#76362c' : '#061126'));
      }
      credits(part === 0, cuts[part][1]);
      c.restore();
    };
  }
  window.JMMusic = { create };
})();
