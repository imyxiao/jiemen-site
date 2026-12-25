// 小传卷首。立绘用静置的宗门画册，法器、山雾和星火在右侧独立绘制。
(() => {
  'use strict';
  const info = document.getElementById('inner');
  const panel = document.getElementById('panel');
  if (!panel || !info || window.JMEntrance) return;

  // 分镜以 UID 定位，席次变动时不串人。判词为演义，不作原话。
  const cast = {
    989610: ['swords', '万剑归宗卷八荒', '袖中抢答一声汪', '#ffd89c', '#224661'],
    1959059: ['fans', '五扇同开五处春', '封封只写一心人', '#ffb5a8', '#632f3c'],
    1873302: ['ink', '笔蘸松烟照古今', '半行留白待回音', '#a8e7de', '#20505a'],
    5941343: ['phoenix', '火凤冲霄烟未收', '炉边白羽慢悠悠', '#ffbd8f', '#6c3222'],
    142202974: ['snow', '双剑横斜雪满楼', '欲藏心事鼠探头', '#c7edff', '#224968'],
    28478604: ['flags', '四面青旗动九霄', '药箱才启剑归鞘', '#9decc5', '#10564d'],
    1264107: ['ruler', '朱尺敲开第一关', '小钩一跃上云端', '#ffc4b2', '#51313a'],
    32137528: ['dragon', '一螺传遍海云间', '回首船犹系故湾', '#ffbb7d', '#6b2f30'],
    132461678: ['thunder', '惊雷一响茶犹暖', '转眼同窗坐讲坛', '#ffde98', '#414269'],
    1012229: ['barks', '铜铃未动客初临', '三啸先传迎客音', '#a9d7ff', '#254c72'],
    16536: ['call', '五剑穿云齐点名', '师尊还欠五声应', '#ccd4ff', '#394679'],
    140713931: ['bell', '半梦摇铃叩朱门', '两厢同问一篇文', '#d2c9ff', '#41335d'],
    3089539: ['wall', '一鳞跃水听澜动', '墙外先将下句诵', '#ffda95', '#175365'],
    1509183: ['compass', '雾锁千峰路未开', '罗盘一转高德来', '#dbedaa', '#394b34'],
    1489865: ['kitchen', '帚扫炊烟笼盖跳', '侯爷未至八戒叫', '#ffdcaa', '#604134'],
    1220511: ['paper', '一纸乘风过石桥', '先锋当日最能逃', '#b5edff', '#265579'],
    21679303: ['broom', '十五灵石换金装', '一帚归来扫两廊', '#ffe896', '#574529'],
    51542735: ['rich', '金珠万斛滚成行', '财神开口三声汪', '#ffe198', '#20467e'],
    2650126: ['dipper', '七盏星灯才点亮', '寿星一到又重来', '#a7daff', '#283e75'],
    19835248: ['plume', '满座争听天下计', '独君打听扇何名', '#ffce79', '#5d3d29'],
    1988007: ['gavel', '惊堂一响风雷起', '三朵梅花落案头', '#cfc2ff', '#403568'],
    1229036: ['catBell', '三声清响铜铃暖', '满格归来一只猫', '#a1edd1', '#155650']
  };
  const scenes = new WeakMap(),
    seen = new Set();
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const key = 'jiemen.entrance.mute';
  const off = () => reduce.matches || document.documentElement.classList.contains('still');
  let muted = false,
    active = null,
    audio,
    air;
  try {
    muted = localStorage.getItem(key) === '1';
  } catch {}

  const pi = Math.PI,
    tau = 2 * pi,
    sin = Math.sin,
    cos = Math.cos;
  const limit = (x) => Math.min(1, Math.max(0, x));
  const ease = (x) => 1 - (1 - limit(x)) ** 3;
  const pulse = (x) => (x < 0 ? 0 : Math.exp(-x * 4.5));
  const gold = '#ffdc94',
    white = '#fff0cf',
    night = '#0a2028',
    cinnabar = '#ee6545';
  const paths = new Map();
  const duration = 4.2;
  // 司尘道人的新帚，登场与机缘簿共用。膳堂那柄闻风扫帚仍由雪绒执掌。
  function gildedBroom(c) {
    c.save();
    c.lineCap = c.lineJoin = 'round';
    function metal(width) {
      const g = c.createLinearGradient(-width, 0, width, 0);
      for (const [stop, color] of [[0,'#a6550f'],[0.16,'#ffd14e'],[0.31,'#fff9b6'],[0.52,'#ffcf33'],[0.78,'#d3810c'],[1,'#ffdf6a']]) {
        g.addColorStop(stop, color);
      }
      return g;
    }
    function draw(shape, fill, edge = '#fff0a2', width = 0.9) {
      if (!paths.has(shape)) paths.set(shape, new Path2D(shape));
      const outline = paths.get(shape);
      if (fill) {
        c.fillStyle = fill;
        c.fill(outline);
      }
      c.strokeStyle = edge;
      c.lineWidth = width;
      c.stroke(outline);
    }
    const handle = metal(3), cuff = metal(10);
    draw('M-2.5 -48H2.5V7H-2.5Z', handle);
    draw('M0 -58L5 -52 0 -46 -5 -52Z', cuff);
    draw('M0 -55L2 -52 0 -49 -2 -52Z', '#197669');
    draw('M-4 -45H4V-42H-4ZM-4 -20H4V-17H-4Z', '#d78b17');
    draw('M-4 -36L4 -33M-4 -31L4 -28M-4 -26L4 -23', null, '#9a5016', 1.5);
    draw('M-7 1Q-8 24 -27 44Q-3 56 27 44Q9 22 7 1Z', metal(27), '#ffe381', 1.6);
    for (let i = -6; i <= 6; i++) {
      c.beginPath();
      c.moveTo(i * 1.2, 8);
      c.quadraticCurveTo(i * 1.95, 30, i * 4, 49 - 0.13 * i * i);
      c.lineWidth = i % 2 ? 0.95 : 1.25;
      c.strokeStyle = i % 2 ? '#c17608' : '#fff394';
      c.stroke();
    }
    draw('M-10 -3Q0 -6 10 -3L12 10Q0 15 -12 10Z', cuff);
    draw('M-11 0Q0 3 11 0L12 6Q0 10 -12 6Z', '#a22a16');
    draw('M0 -3L6 4 0 11 -6 4Z', '#12786c', '#fff0b0', 1.6);
    draw('M-13 16Q0 21 13 16M-15 20Q0 26 15 20', null, '#a35a0d', 1.6);
    draw('M9 3Q26 1 23 13T32 25M10 4Q17 8 16 16T21 32', null, '#f3653e', 2.8);
    draw('M-1 -50L0 -59 1 -51 7 -50 1 -49 0 -43 -1 -49 -6 -50Z', '#fffdd8', '#fff8be', 0.4);
    c.restore();
  }
  function picture(canvas, kind, tint, name) {
    const c = canvas.getContext('2d');
    const turn = (x, y, angle, size, paint) => {
      c.save();
      c.translate(x, y);
      c.rotate(angle);
      c.scale(size, size);
      paint();
      c.restore();
    };
    function trace(shape, fill, stroke, width = 1) {
      if (fill) {
        c.fillStyle = fill;
        c.fill(shape);
      }
      if (stroke) {
        c.strokeStyle = stroke;
        c.lineWidth = width;
        c.stroke(shape);
      }
    }
    function path(key, fill, stroke, width) {
      if (!paths.has(key)) paths.set(key, new Path2D(key));
      trace(paths.get(key), fill, stroke, width);
    }
    function line(points, stroke, width = 1) {
      c.beginPath();
      c.moveTo(points[0], points[1]);
      for (let i = 2; i < points.length; i += 2) c.lineTo(points[i], points[i + 1]);
      c.lineWidth = width;
      c.strokeStyle = stroke;
      c.stroke();
    }
    function disk(x, y, r, fill, stroke, width = 1) {
      if (r <= 0) return;
      c.beginPath();
      c.arc(x, y, r, 0, tau);
      if (fill) {
        c.fillStyle = fill;
        c.fill();
      }
      if (stroke) {
        c.strokeStyle = stroke;
        c.lineWidth = width;
        c.stroke();
      }
    }
    const markFont = getComputedStyle(document.documentElement).getPropertyValue('--kai').trim();
    function mark(x, y, glyph, size, color, family = markFont) {
      c.font = 'bold ' + size + 'px ' + family;
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillStyle = color;
      c.fillText(glyph, x, y);
    }
    function alpha(a, draw) {
      const saved = c.globalAlpha;
      c.globalAlpha *= limit(a);
      if (c.globalAlpha > 0.001) draw();
      c.globalAlpha = saved;
    }
    function shine(x, y, r, tone = gold) {
      const g = c.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, tone + 'aa');
      g.addColorStop(0.25, tone + '44');
      g.addColorStop(1, tone + '00');
      c.fillStyle = g;
      c.fillRect(x - r, y - r, r * 2, r * 2);
    }
    function glint(x, y, scale, color = white) {
      turn(x, y, 0, scale, () => path('M0 -8 Q1 0 6 0 Q1 0 0 8 Q-1 0 -6 0 Q-1 0 0 -8Z', color));
    }
    function burst(x, y, k, tone) {
      if (k < 0 || k > 1) return;
      alpha(1 - k, () => {
        for (let i = 0; i < 23; i++) {
          const a = i * 2.4,
            d = ease(k) * (27 + (i % 6) * 6);
          line([x + cos(a) * d, y + sin(a) * d, x + cos(a) * (d - 5), y + sin(a) * (d - 5)], tone, 1.4);
        }
      });
    }
    function blade() {
      path('M0 -51L5 -36L4 16H-4L-5 -36Z', '#b4d5df', white, 1.2);
      path('M0 -50V16H-4L-5 -36Z', '#fffdeb');
      path('M-4 16H4L3 37H-3Z', '#954337', gold);
      path('M-15 10L0 15L15 10L12 17L0 21L-12 17Z', '#cc8a43', white);
      disk(0, 16, 3, night, white);
      disk(0, 38, 3.2, gold);
    }
    function dog() {
      path('M-18 3Q-20 -17 -1 -17T18 3Q18 18 0 18T-18 3Z', '#edb368', white, 1.4);
      for (const sign of [-1, 1]) {
        turn(sign * 14, -9, sign * 0.4, 1, () =>
          path('M-6 1Q0 -13 8 1Q12 18 4 18Q0 17 -6 1Z', '#ad5e32', '#feb868')
        );
        disk(sign * 7, -1, 2.5, '#2c2526');
        disk(sign * 7 - 0.7, -1.7, 0.8, white);
      }
      disk(0, 8, 9, '#fff1d2');
      path('M-3 10Q0 19 3 10Z', '#fe8475', '#a85b38');
      path('M-5 4Q0 0 5 4Q3 8 0 8T-5 4Z', '#332321');
      line([-5, 9, -3, 10, 0, 8, 3, 10, 5, 9], '#8b4d36');
    }
    function paw() {
      path('M-9 5Q-6 -3 0 -3T9 5Q11 12 0 9Q-11 12 -9 5Z', gold);
      for (const s of [-1, 1]) {
        disk(s * 4, -9, 3.3, gold);
        disk(s * 10, -4, 2.7, gold);
      }
    }
    function broom() {
      path('M-2 -55H2V6H-2Z', '#b87538', gold);
      path('M-5 0H5Q9 23 23 45Q0 54 -23 45Q-9 23 -5 0Z', '#daa454', white, 1.5);
      for (let i = -3; i <= 3; i++) line([i, 2, i * 6, 46], i % 2 ? '#95612d' : '#ffe6a7', 1.4);
      path('M-8 0H8V7H-8ZM-9 9H9V13H-9Z', '#ba3924', gold);
    }
    function bell() {
      path('M-22 16Q-16 14 -16 0Q-16 -21 0 -21T16 0Q16 14 22 16V20H-22Z', '#a06131', gold, 2);
      path('M-13 10Q-15 -15 -2 -17Q-8 -7 -7 10Z', gold);
      line([-16, 9, 16, 9], gold, 2);
      disk(0, -24, 4, night, gold, 2);
      disk(0, 23, 4, gold);
    }
    function vapour(x, y, t, color) {
      for (let q = 0; q < 3; q++) {
        const v = (t * 0.85 + q / 3) % 1;
        alpha(sin(v * pi), () =>
          turn(x + sin(v * 7) * 3, y - v * 18, 0, 0.7 + v * 0.3, () => {
            path('M0 0Q-7 -5 0 -11T-2 -22', null, color, 1.5);
          })
        );
      }
    }
    function flames(x, y, size, t) {
      turn(x, y, 0, size, () => {
        for (let i = -4; i <= 4; i++) {
          const a = Math.abs(i);
          turn(i * 6, -a, sin(t * 7 + i) * 0.18 + i * 0.08, 1.1 - a * 0.11 + 0.17 * sin(t * 9 + i * 3), () =>
            path('M-8 0Q-11 -10 -3 -21Q-3 -12 0 -13Q8 -18 4 -31Q20 -7 8 0Z', a > 2 ? '#eb5c29' : '#fe9b2f')
          );
        }
        path('M-15 0Q-12 -6 -12 -15Q-4 -12 -3 -5L5 -22Q16 -8 12 0Z', '#ffe58c');
      });
    }
    function swords(t) {
      const k = ease(t / 1.35);
      alpha(0.8, () => {
        for (let i = 0; i < 27; i++) {
          const a = (tau * i) / 27 + 0.4,
            k2 = ease((t - (i % 4) * 0.08) / 1.6);
          const r = 36 + (1 - k2) * 124;
          turn(cos(a) * r, sin(a) * r, a - pi / 2, 0.19 + (i % 3) * 0.05, blade);
        }
      });
      turn(0, -65 * (1 - k), 0.64 * (1 - k), 1.08, blade);
      burst(0, 0, (t - 1.06) * 1.45, white);
      const move = ease((t - 1.65) / 0.68);
      turn(29, 41, 0.12, 1, () => {
        path('M-31 -8Q-50 -13 -70 6L12 17L15 -10Z', '#e6edf0', white);
        line([-42, -6, -52, 10], cinnabar, 3);
        path('M-16 -10Q2 -26 15 -9L11 15L-18 13Z', night, gold);
        if (move) turn(3, 6 - 21 * move, -0.18 + 0.15 * sin(t * 6), move * 0.91, dog);
        path('M-18 1Q-3 10 14 2L12 17L-18 14Z', '#e9e5d3', white);
      });
    }
    function fans(t) {
      for (let i = -2; i <= 2; i++) {
        const n = i + 2,
          u = ease((t - n * 0.24) / 0.8);
        if (!u) continue;
        const x = i * 38,
          y = -19 + i * i * 8;
        c.beginPath();
        c.moveTo(0, 47);
        c.bezierCurveTo(-i * 12, 20 + 4 * sin(t * 6), x + 16 * cos(t * 3 + n), y + 42, x, y + 16);
        c.strokeStyle = '#f86559';
        c.lineWidth = 1.7;
        c.stroke();
        turn(x, y + 14, i * 0.21, u, () => {
          path(
            'M0 0 L-23 -25 Q0 -44 23 -25Z',
            ['#386d8b', '#a73742', '#2e9077', '#90476e', '#8e5725'][n],
            gold,
            1.6
          );
          for (let j = -3; j <= 3; j++) line([0, 0, Math.sin(j * 0.22) * 32, -Math.cos(j * 0.22) * 32], gold, 0.8);
          disk(0, 0, 2.5, white);
        });
      }
      turn(0, 46, pi / 4, 1, () => path('M-6 -6H6V6H-6Z', cinnabar, gold, 1.5));
      if (t > 1.7) glint(0, 43, 1 + sin(t * 5) * 0.4);
    }
    function ink(t) {
      const strokes = [
        [-28, -19, 26, -19],
        [0, -35, 0, 11],
        [-2, -19, -12, -3, -32, 10],
        [2, -19, 14, -5, 32, 7],
        [-21, 23, -29, 36],
        [-7, 21, -6, 35],
        [8, 21, 13, 34],
        [23, 20, 32, 32]
      ];
      const stage = limit(t / 2.85) * 8;
      let bx = -28,
        by = -19;
      disk(0, 0, 51, '#e4d0a2', gold, 1.5);
      for (let i = 0; i < stage; i++) {
        const a = strokes[i],
          f = limit(stage - i);
        c.save();
        c.setLineDash([145, 145]);
        c.lineDashOffset = 145 * (1 - f);
        line(a, '#1a3135', 5);
        c.restore();
        bx = a[0] + (a[a.length - 2] - a[0]) * f;
        by = a[1] + (a[a.length - 1] - a[1]) * f;
      }
      const k = ease((t - 2.75) / 0.75);
      turn(bx + (50 - bx) * k, by + (28 - by) * k, 0.65 - k * 0.35, 1, () => {
        path('M0 0Q-10 -8 -5 -23H5Q8 -13 0 0', '#151e21', white);
        path('M-3 -23V-79H3V-23Z', '#914d2d', gold);
        line([-4, -28, 4, -28], gold, 3);
      });
    }
    function phoenix(t) {
      const p = ease(t / 1.25),
        wing = sin(t * 4.7) * 0.22;
      shine(0, 10, 64, '#ff6824');
      turn(-8, 37 - 52 * p, 0, 0.94 * p, () => {
        for (const side of [-1, 1]) {
          c.save();
          c.scale(side, 1);
          for (let j = 0; j < 7; j++) {
            turn(0, 3, -0.32 + j * 0.15 + wing, 1 - j * 0.05, () => {
              path('M0 0Q41 -8 76 -31Q59 0 0 7Z', j % 2 ? '#c63c1d' : '#ff712d', gold, 1.45);
            });
          }
          c.restore();
        }
        path(
          'M-11 5 Q-4 -8 -7 -24 Q-7 -36 9 -29L18 -24L7 -23 Q-3 -22 9 -8 Q20 9 -17 29Q-7 9 -11 5',
          '#f48735',
          gold,
          1.6
        );
        disk(4, -27, 1.6, night);
        for (let i = 0; i < 3; i++) line([-6, -27, -11 - i * 3, -34 + i * 3], gold, 1.6);
      });
      flames(-9, 41, 0.8, t);
      const k = ease((t - 1.9) / 0.65);
      turn(100 - 55 * k, 46 + sin(5 * t) * 1.9, 0, k, () => {
        path(
          'M15 -3Q-17 6 -26 -25L-13 -23Q-9 -35 -4 -34Q4 -34 2 -26Q-8 -18 -2 -15Q8 -24 26 -17Q22 -13 24 -9Z',
          white,
          '#ffe6ae'
        );
        path('M-10 -27L-20 -26L-10 -32Z', '#ff8737', gold);
        path('M-2 -15Q10 -17 17 -13Q7 -2 -2 -15', '#dae5dd', '#bdbb9b');
        disk(-5, -30, 1.3, night);
        line([2, -4, 2, 0, -3, 2], cinnabar, 2);
        line([9, -4, 12, 1, 8, 3], cinnabar, 2);
      });
    }
    function snow(t) {
      const k = ease(t / 1.25);
      disk(0, -17, 35, '#b2e0ee32', tint, 0.8);
      for (const x of [-1, 1]) turn(x * (18 + 65 * (1 - k)), -1, x * (0.7 + 2 * (1 - k)), 1.22, blade);
      turn(0, 4, 0, k, () => {
        path('M-8 -12 Q-22 -9 -24 11L-13 17L-21 39Q1 55 27 42Q13 21 19 7L26 11Q26 -6 9 -12Z', '#f2eee0', white);
        path('M5 -8Q14 9 12 40L22 38Q10 19 17 3Z', '#a5c5cd');
        disk(0, -22, 11.5, '#1c303a', white);
        disk(1, -34, 5, night, gold);
        line([-10, -31, 10, -33], gold, 2);
        path('M-9 -22Q-14 4 -30 7Q-6 5 -5 10L0 -20', '#14252a');
        line([-13, 8, 14, 9], '#467484', 3);
      });
      for (let i = 0; i < 41; i++) {
        const y = ((t * (12 + (i % 5) * 5) + i * 31) % 124) - 62;
        disk(sin(i * 13) * 87 + cos(t + i) * 12, y, 0.6 + (i % 4) * 0.32, '#e6f8ffb8');
      }
      turn(87 - 44 * ease((t - 1.6) / 1.2), 41, 0, 0.88, () => {
        path('M5 3Q31 6 20 -5Q14 -9 19 -14', null, '#fea5a7', 2);
        disk(1, -3, 11, '#8f98ae', white);
        disk(-6, -16, 7, '#a4aec5', white);
        disk(-6, -16, 4, '#f2b2b3');
        path('M2 -6L-18 -5L-7 -15L-3 -15', '#a4aec5', white);
        disk(-17, -5, 2, '#f79b9e');
        disk(-10, -10, 1.4, night);
      });
    }
    function flags(t) {
      for (let i = 0; i < 4; i++) {
        const k = ease((t - 0.4 * i) / 0.45);
        turn(-71 + 40 * i, 65 - (i == 1 || i == 2 ? 110 : 91) * k, 0, k, () => {
          line([0, -4, 0, 68], gold, 1.8);
          disk(0, -4, 2.2, gold);
          turn(0, 0, 0, 1, () => {
            c.scale(1 + sin(t * 6 + i) * 0.055, 1);
            path('M0 0Q11 7 30 1L25 19L31 37Q17 32 0 37Z', '#23846b', '#8aeccc', 1.4);
            path('M15 10L21 18L15 26L8 18Z', '#154431', gold, 1.3);
            disk(15, 18, 2, gold);
          });
        });
      }
      turn(0, 30 + 42 * (1 - ease((t - 1.6) / 0.52)), 0, 1, () => {
        path('M-28 -6H28V19H-28Z', '#fbf1d5', gold, 1.8);
        line([0, -1, 0, 14], cinnabar, 5);
        line([-8, 7, 8, 7], cinnabar, 5);
        turn(-29, -8, -0.48 * ease((t - 2.1) / 0.6), 1, () => path('M0 0H58V-9H0Z', '#b43427', white));
        const hop = 19 * ease((t - 2.4) / 0.45);
        disk(25, -11 - hop, 5, '#e16e5d', gold);
      });
    }
    function ruler(t) {
      const hit = 1.45,
        k = ease((t - 0.42) / 1.04);
      mark(-2, 9, t < hit ? 'j' : 'J', 102, t < hit ? white : tint, 'Georgia,serif');
      turn(0, -114 + 86 * k - 12 * ease((t - hit) / 0.6), -0.18 * (1 - k), 1, () => {
        path('M-65 -8H65V8H-65Z', '#a43525', gold, 1.4);
        for (let i = -11; i <= 11; i++) line([i * 5, -6, i * 5, i % 5 ? -3 : 0], gold, 1);
        disk(-59, 0, 2.8, night, gold);
      });
      burst(0, -24, (t - hit) * 1.2, gold);
      if (t > hit) glint(17, -20, 0.9 + sin(t * 5) * 0.22);
    }
    function dragon(t) {
      const u = ease(t / 1.86);
      path('M-98 44L-53 4L-44 15L-21 -20L14 34L46 10L99 52Z', '#481f24', '#c77243');
      flames(-18, 50, 0.98, t);
      const x = (a) => -87 + a * 122 + 43 * sin(a * 6.1 + t * 1.2);
      const y = (a) => 56 - a * 92 + sin(a * 8 + t * 2) * 9;
      const phase = t * 1.2;
      for (let i = 1; i <= u * 85; i++) {
        const a = i / 85,
          r = 1 + a * 8;
        disk(x(a), y(a), r, '#ab3926', i % 6 ? '#ed5f38' : gold, 0.9);
        if (i % 5 === 0) disk(x(a) - 0.3 * r, y(a) - r, 1 + 2 * a, gold);
      }
      turn(x(u), y(u), 0.15 * sin(phase), u, () => {
        path('M-18 6Q-9 1 -21 -18L-6 -11L-10 -23L8 -9L21 -1L20 6H-1L15 10L11 15L-7 11Z', '#c64a28', gold, 1.5);
        path('M-10 -10L-24 -16L-2 -14M-8 -11L-11 -24L-2 -13', null, gold, 2.2);
        path('M-6 -7L5 -4L2 0Z', white);
        disk(2, -3, 1, night);
        path('M16 2Q38 -11 39 10Q40 15 43 8M14 4Q18 20 37 18', null, white, 1.15);
      });
    }
    function thunder(t) {
      const h = ease((t - 1.32) / 0.8);
      if (t > 1.25 && t < 1.93) {
        alpha(pulse(t - 1.25) * 1.6, () => {
          for (const sign of [-1, 1]) {
            line([sign * 60, -67, sign * 23, -41, sign * 47, -41, 0, 26], '#e1d7ff', 4);
            line([sign * 40, -45, sign * 53, -16, sign * 76, -12, sign * 79, 4], white, 1.6);
          }
        });
      }
      shine(0, 1, 38 + 18 * h, '#ffb250');
      path('M-48 25V-22H48V25H-48Z', '#643022', gold);
      path('M-62 -32Q-22 -28 0 -53Q30 -27 62 -32L51 -21H-51Z', '#495266', gold, 2);
      path('M-37 24V-16H37V24Z', '#ffce88', white);
      for (const a of [-1, 1]) {
        c.save();
        c.scale(a, 1);
        c.translate(h * 32, 0);
        path('M0 -16H34V24H0Z', '#922f25', gold);
        disk(7, 5, 2, gold);
        c.restore();
      }
      burst(0, 20, (t - 1.25) * 1.8, tint);
      turn(0, -88 + 125 * limit((t - 0.54) / 0.75) ** 3, 0.1 * (1 - h), 1, () => {
        path('M-41 -7H41V9H-41Z', '#7e3921', gold, 1.6);
        path('M-41 -7L-34 -13H49L41 -7Z', '#ca8b46', gold);
        path('M41 -7L49 -13V4L41 9Z', '#592921', gold);
      });
    }
    function barks(t) {
      path('M-51 -34Q-22 -32 0 -48Q22 -32 51 -34L43 -25H-43Z', '#523432', gold);
      for (let i = 0; i < 3; i++) {
        const x = i * 36 - 36,
          v = t - 0.5 - i * 0.64;
        line([x, -25, x, -18], gold);
        turn(x, -6, pulse(v) * 0.8 * sin(v * 15), 0.45, bell);
        if (v >= 0) turn(x, 25 - 8 * pulse(v), -0.25 + i * 0.25, ease(v / 0.36), paw);
      }
    }
    function call(t) {
      for (let i = 0; i < 5; i++) {
        const a = i * 0.45 - 0.9,
          j = [3, 1, 0, 2, 4][i],
          k = ease((t - j * 0.41) / 0.45);
        if (!k) continue;
        turn(sin(a) * 50, 48 - 53 * cos(a) - 72 * (1 - k), a, k * 0.77, blade);
        mark(sin(a) * 102, 54 - 105 * cos(a), '杰', 17, gold);
        burst(sin(a) * 25, 41, (t - j * 0.41 - 0.22) * 2, tint);
      }
    }
    function chime(t) {
      path('M-41 -28A48 48 0 1 0 39 28A52 52 0 0 1 -41 -28Z', '#ffdd9660', gold);
      const swing = 0.58 * sin(t * 6) * Math.exp(-0.5 * t);
      turn(0, -42, 0, 1, () => {
        turn(0, 0, swing, 1.1, () => {
          line([0, 3, 0, -20], gold, 1.4);
          turn(0, 34, 0, 1, bell);
        });
      });
      for (let i = 0; i < 4; i++) {
        const v = t - 0.34 - i * 0.73;
        if (v >= 0 && v < 1.2) alpha(1 - v / 1.2, () => disk(0, 9, v * 71, null, tint, 1.25));
      }
    }
    function wall(t) {
      const k = ease((t - 0.65) / 1.05);
      turn(19, 33 - k * 37, 0, 1, () => {
        disk(0, 0, 23, '#edb17a', white);
        disk(0, -16, 23, '#21242e', gold);
        disk(0, -42, 9, night, gold);
        line([-10, -34, 10, -34], gold, 3);
        path('M-16 -9Q-8 -18 1 -10Q9 -12 16 -14L16 6H-16Z', '#edb17a');
        for (const x of [-8, 8]) disk(x - 2, -2, 2, night);
      });
      path('M-75 7H75V43H-75Z', '#694d47', gold);
      for (let y = 7; y < 40; y += 12) {
        line([-75, y, 75, y], '#c0946b');
        for (let x = -75 + (y === 19 ? 14 : 0); x < 75; x += 30) line([x, y, x, y + 12], '#c0946b');
      }
      path('M-81 3H81V10H-81Z', '#344e52', gold, 1.6);
      const v = limit((t - 0.45) / 2.34);
      turn(-88 + 55 * v, 15 - 50 * sin(v * 2.4), -0.96 + v, 1, () => {
        path('M16 -1Q7 -14 -9 -6L-23 -11L-18 0L-23 10L-10 5Q7 13 16 -1', '#ff814a', gold);
        disk(11, -2, 1.5, night);
        path('M3 -7Q-3 0 5 6', null, white, 4);
      });
    }
    function compass(t) {
      for (let i = 0; i < 24; i++) {
        const a = (i * pi) / 12,
          r = i % 3 ? 45 : 39;
        line([r * sin(a), r * cos(a), 49 * sin(a), 49 * cos(a)], gold, i % 3 ? 0.9 : 2);
      }
      disk(0, 0, 52, null, gold, 2);
      disk(0, 0, 34, '#264845', '#b0884d');
      for (let j = 0; j < 4; j++) mark(24 * sin((j * pi) / 2), -24 * cos((j * pi) / 2), '北东南西'[j], 11, white);
      turn(0, 0, -pi * 4 + 4.24 * pi * ease(t / 2.72), 1, () => {
        path('M0 -38L6 0L-6 0Z', '#e45638', white);
        path('M0 38L-6 0H6Z', gold, white);
        disk(0, 0, 4, night, gold, 1.5);
      });
      if (t > 2.4) glint(34, -36, 1.3);
    }
    function kitchen(t) {
      turn(-25, 6, 1.1 * sin(t * 5) * (1 - limit(t / 2)) + 0.34, 0.95, broom);
      for (let i = 0; i < 8; i++)
        turn(-50 + ((i * 39 + t * 31) % 107), 32 + 7 * sin(i + t * 4), t * 3 + i, 0.9, () =>
          path('M-6 0Q0 -6 6 0Q0 5 -6 0', '#dc8838')
        );
      const k = ease((t - 1.3) / 0.67);
      turn(30, 25, 0, 1, () => {
        path('M-27 -6H27V9Q0 20 -27 9Z', '#a46533', gold);
        for (let i = -1; i <= 1; i++) {
          disk(i * 14, -11, 8.5, white, gold);
          line([i * 14 - 2, -18, i * 14, -14, i * 14 + 2, -18], '#d5a377');
        }
        turn(0, -14 - 31 * k, -0.3 * k, 1, () => path('M-28 0V-10H-7V-13H7V-10H28V0Z', '#ae763c', gold));
        if (k) for (let i = 0; i < 2; i++) vapour(-14 + i * 26, -18, t + i * 0.33, white);
      });
    }
    function paper(t) {
      path('M-93 24Q-5 -16 88 23V45H39Q-2 -15 -39 45H-93Z', '#48616b', gold);
      path('M-90 18Q0 -24 85 17', null, white, 2);
      for (let x = -72; x <= 72; x += 18) line([x, (x * x) / 182 - 9, x, (x * x) / 182 + 1], gold, 2);
      for (let j = 0; j < 3; j++) {
        const k = ease((t - j * 0.4) / 2.7);
        const x = -119 + k * (160 - j * 26),
          y = 27 - (55 - j * 9) * sin(k * pi * 0.67);
        if (k)
          turn(x, y, -0.8 + 0.7 * k - 0.17 * j, 1.1 - j * 0.23, () => {
            path('M-25 -10L26 -1L-10 3ZM-25 10L26 -1L-6 4Z', '#e8f3ff', white);
            path('M-9 3L22 0L-3 8L-8 15Z', '#89aac8', white);
            line([-29, 0, -48, 0], tint, 1);
          });
      }
    }
    function weapon(t) {
      const v = ease((t - 1.57) / 0.62);
      for (let i = 0; i < 16; i++) {
        const a = (i * pi) / 8 + t * 0.27;
        alpha((1 - v) * 0.94, () => line([4 * cos(a), 4 * sin(a), 76 * cos(a), 76 * sin(a)], gold, i % 2 ? 1 : 3));
      }
      shine(0, 0, 47 + sin(t * 4) * 10);
      alpha(1 - v, () => turn(0, 2, -0.4, 1.1, blade));
      if (v) {
        for (let i = 0; i < 15; i++) {
          const phase = (i * tau) / 15 + t * 0.24;
          glint(65 * cos(phase), 48 * sin(phase), v * (0.53 + 0.29 * sin(i + 6 * t)), '#ffdf69');
        }
        turn(6, 2, 0.47 + 0.25 * (1 - v), 1.05 * v, () => gildedBroom(c));
        glint(31, -45, 0.82 + 0.3 * sin(t * 5));
      }
      burst(0, 0, (t - 1.58) * 1.48, gold);
      turn(-53, 15, -0.14, v * 0.8, () => {
        path('M-9 0V-7A9 9 0 0 1 9 -7V0', null, gold, 4);
        path('M-14 -1H14V18H-14Z', '#d59943', white, 1.7);
        disk(0, 7, 3, night);
        line([0, 7, 0, 13], night, 2);
      });
    }
    function rich(t) {
      for (let i = 0; i < 19; i++) {
        const x = sin(i * 23) * 85,
          y = ((t * (38 + (i % 4) * 13) + 37 * i) % 140) - 70;
        turn(x, y, t * 0.9, 0.48 + 0.32 * (i % 3), () => {
          disk(0, 0, 7, '#d28a2d', white);
          disk(0, 0, 5.5, null, '#ffbf42');
          path('M-2 -2H2V2H-2Z', night, gold);
        });
      }
      turn(0, -9, -0.1, ease(t / 0.6), () => {
        path('M-53 -30H53V30H-53Z', '#5d3020', gold, 2);
        for (let j = -4; j <= 4; j++) {
          line([j * 11, -27, j * 11, 27], '#efb973', 1.2);
          for (let i = 0; i < 5; i++) {
            const move = ease((t - 0.5 - 0.11 * (j + 4)) / 0.4);
            const y = i < 1 ? -24 + 10 * move : (i - 1) * 6 + 5 - (i % 3 === 0 ? 0 : move * (5 + cos(j) * 4));
            turn(j * 11, y, 0, 1, () =>
              path('M-5 0Q-5 -4 0 -4T5 0Q5 3 0 3T-5 0Z', j % 2 ? '#ffdd86' : '#ec9e36', '#422d23', 0.8)
            );
          }
        }
        line([-51, -8, 51, -8], gold, 2);
      });
      for (let i = 0; i < 3; i++) {
        const v = t - 1.94 - i * 0.43;
        if (v > 0) turn((i - 1) * 28, 40 - 7 * pulse(v), 0.25 * (i - 1), ease(v / 0.23), paw);
      }
    }
    // 七星道人。灯依斗柄次第点起，寿星吹灭一排，护灯的人又悄悄点了回来。
    function dipper(t) {
      const points = [[-68, 3],[-46, -15],[-19, -8],[6, -23],[46, -28],[56, 9],[20, 19]];
      alpha(ease(t / 1.4), () => line([...points.flat(), ...points[3]], '#95d9ff8f', 1.4));
      points.forEach(([x, y], j) => {
        const age = t - .16 - j * .19;
        const gust = t - 1.72 - (x + 68) * .004;
        const light = ease(age / .29) * (1 - ease(gust / .18) + ease((t - 2.7 - j * .12) / .5));
        turn(x, y, 0, ease(age / .26), () => {
          path('M-3 6L-3 13L-8 17H8L3 13V6Z','#a66430',gold);
          path('M-12 0Q-1 5 12 0Q8 11 0 10Q-9 10 -12 0Z','#903735',gold,1.3);
          path('M-11 0Q0 -4 11 0Q0 4 -11 0Z','#fed491',white);
          disk(0,0,1.5,night);
          if (light > .02) {
            shine(0,-7,22 * light,'#ffad43');
            turn(0,0,.11 * sin(t * 10 + j) + .94 * pulse(gust),light,() => {
              path('M0 0Q-10 -4 1 -20Q0 -13 5 -8Q8 -1 0 0Z','#ff9c39',gold);
              path('M0 0Q-5 -3 1 -11Q6 -2 0 0Z',white);
            });
          }
          alpha(pulse(gust - .12), () => path('M0 -3Q15 -8 4 -14T12 -24',null,white,1.5));
        });
      });
      for (let i=0; i<3; i++) {
        const k = limit((t - 1.58 - i*.11)/.86);
        alpha(sin(pi*k), () => turn(246*k-125,-25+i*16,0,1,() =>
          path('M-55 0Q-12 -6 22 1C50 8 37 -16 29 -8Q25 -4 32 -3',null,'#e4faff',1.7)));
      }
      burst(0, -12, (t-2.65)/.9, gold);
    }
    // 问扇道人。九翎徐展，铜钱作扇钉，橘子从扇后滚出来。
    function plume(t) {
      const unfold = ease((t - .34) / .98);
      turn(0, 23, -.7*(1-unfold)+.14*sin(7*t)*pulse((t-1.26)*.28), 1, () => {
        path('M-3 -25H3L4 25Q0 31 -4 25Z','#803728',gold,1.5);
        for (const j of [-4,4,-3,3,-2,2,-1,1,0]) {
          turn(0,0,j*.284*unfold,1-.044*Math.abs(j),() => {
            path('M0 0C-4 -15 -18 -36 -10 -52L-5 -55L-9 -56Q-6 -67 1 -75Q18 -51 11 -38L6 -32L10 -34Q7 -15 0 0Z',
              j%2 ? '#8ccac0' : '#ffedc0','#614e32',1);
            path('M0 2Q4 -35 1 -67',null,'#906b44',1.2);
            for(let k=0;k<4;k++) line([-8,-35-k*6,2,-26-k*6,10,-40-k*6],'#38636283',.8);
            glint(1,-72,.52);
          });
        }
        disk(0,1,8,'#b74926',gold,1.5);
        disk(0,1,3,white);
        line([0,9,0,20],gold,2);
      });
      for(let j=0;j<3;j++) {
        const k=limit((t-1.62-j*.32)/1.22);
        turn(60-(12+j*21)*ease(k),27+13*k-40*Math.abs(sin(tau*k))*(1-k),-k*6.12,ease(k*3),()=>{
          disk(0,0,10,'#ed8123','#ffdd8a');
          path('M-6 -4Q-4 -8 0 -6',null,white,1.7);
          path('M0 -8Q2 -18 13 -15Q9 -8 0 -8Z','#68bc7d','#bedd93');
        });
      }
    }
    function kitten(t) {
      const blink = Math.abs(t - 3.13) < .11;
      path('M-29 -3L-28 -27Q-27 -31 -10 -17Q0 -20 10 -17Q27 -31 28 -27L29 -3Q37 24 0 24T-29 -3Z','#f6d5a1',white,1.5);
      path('M-12 13Q-12 0 0 0T12 13Q7 21 0 21T-12 13Z',white);
      for (const j of [-1,1]) {
        c.save();
        c.scale(j,1);
        path('M15 -16L25 -24L25 -9Z','#cd7966');
        line([16,8,35,5],'#943d31',1.2);
        line([17,12,34,15],'#943d31',1.2);
        if(blink) path('M7 1Q12 -4 17 1', null, night, 1.8);
        else {disk(12,0,3.6,night);disk(11,-1,1.1,white);}
        path('M0 7Q4 14 8 8',null,'#753f36',1.3);
        c.restore();
      }
      path('M-3 4H3L0 8Z','#83382a');
    }
    // 隐灾哥。醒木惊雷之后，所谓的反扑只在案上留了三枚猫爪印。
    function gavel(t) {
      const strike = 1.18, u = limit((t - .76)/.42);
      const jolted = pulse(t-strike) * sin(52*(t-strike));
      alpha(pulse((t-strike)*.61), () => {
        shine(0,0,84,tint);
        for(const j of [-1,1]) line([j*28,-61,j*12,-39,j*21,-41,0,0],white,2.6);
      });
      turn(0,14 - 43*sin(pi*limit(t/1.52))*(1-u*u) - Math.abs(jolted)*6,.25*(u-1),1,()=>{
        path('M-50 -10L-39 -20H49L41 -10Z','#ba6342',gold);
        path('M41 -10L49 -20V3L41 11Z','#562525',gold);
        path('M-50 -10H41V11H-50Z','#8b322a',gold,1.6);
        line([-43,0,-24,0,-20,-4,-16,0,-20,4,-24,0],gold);
        line([34,0,15,0,11,-4,7,0,11,4,15,0],gold);
        mark(-4,0,'令',16,white);
      });
      burst(0,18,(t-strike)/.79,gold);
      for(let j=0;j<3;j++) {
        const v=t-1.84-j*.36;
        if(v>0)turn((j-1)*29,41-(j%2)*6,.32*(j-1),.86*ease(v/.23),paw);
      }
      const rise = ease((t-2.6)/.67);
      if (rise) turn(0, -18 + 18*(1-rise), -.15, .81*rise, () => kitten(t));
    }
    // 充电宝。铃响三次，点亮三格，猫刚好醒来。
    function catBell(t) {
      const k=ease((t-1.55)/.8);
      turn(0,-15-(1-k)*15,.09*sin(t*6),k,() => kitten(t));
      turn(0,-12+39*k, .49*sin(t*9)*(1-.7*k),1-.44*k,()=>{
        line([0,-23,0,-51+23*k],cinnabar,3);
        bell();
      });
      for(let j=0;j<3;j++) {
        const v=t-.46-j*.67;
        const x=(j-1)*14;
        turn(x,49,0,1,()=>path('M-5 -3H5V3H-5Z',v>0?'#94f7b6':night,white));
        if(v>0) {
          shine(x,49,8,'#67edb1');
          alpha(pulse(v*.86),() => disk(0,-12+39*k,16+ease(v)*40,null,gold,2));
        }
      }
      for(const j of [-1,1]) {
        const v=t-2.6-(j+1)*.22;
        if(v>0)turn(j*45,8 - 8*pulse(v),.33*j,ease(v/.3),paw);
      }
    }
    // 新席有独立分镜之前，以名印入场。补齐专属分镜后，沿用同一个 UID。
    function seal(t) {
      const k = ease(t / .85);
      turn(0,-52*(1-k),.17*(1-k),k,()=>{
        path('M-34 -34H34V34H-34Z','#a73a31',gold,2);
        path('M-29 -29H29V29H-29Z',null,white,1.4);
        const glyphs=Array.from(name).slice(0,4);
        glyphs.forEach((glyph,i) => mark((i%2)*25-12.5, Math.floor(i/2)*25-12.5,glyph,21,white));
      });
      burst(0,0,t-.73,gold);
    }
    const show = {
      swords,
      fans,
      ink,
      phoenix,
      snow,
      flags,
      ruler,
      dragon,
      thunder,
      barks,
      call,
      bell: chime,
      wall,
      compass,
      kitchen,
      paper,
      broom: weapon,
      rich, dipper, plume, gavel, catBell, seal
    }[kind];
    let width = 0,
      height = 0,
      scale = 1,
      ratio = 1;
    function fit() {
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      ratio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      scale = Math.min(width / 210, height / 125);
    }
    function paint(t) {
      if (!width || !height || !show) return;
      c.setTransform(ratio, 0, 0, ratio, 0, 0);
      c.clearRect(0, 0, width, height);
      c.translate(width / 2, height / 2);
      c.scale(scale, scale);
      c.lineCap = 'round';
      c.lineJoin = 'round';
      const reach = width / (2 * scale);
      for (let j = 0; j < 3; j++) {
        c.beginPath();
        c.moveTo(-reach, 70);
        for (let x = -reach; x <= reach + 4; x += 4) {
          c.lineTo(
            x,
            51 +
              j * 8 -
              (0.3 + Math.abs(x) / reach) *
                (15 + 12 * sin(x * 0.064 + j * 1.44) + 6 * sin(x * 0.17 + j * 4) + 3 * sin(x * 0.51))
          );
        }
        c.lineTo(reach, 75);
        c.closePath();
        c.fillStyle = ['#102a307a', '#102023a6', '#061317cc'][j];
        c.fill();
        c.strokeStyle = tint + '28';
        c.lineWidth = 0.6;
        c.stroke();
      }
      alpha(0.5, () => shine(0, 0, 75, tint));
      for (let i = 0; i < 36; i++) {
        const x = sin(38 * i) * reach,
          y = 64 - ((i * 19 + t * (3 + (i % 6))) % 123);
        alpha(0.54 + sin(i + t * 3) * 0.37, () => {
          if (i % 6) disk(x, y, 0.7 + (i % 3) * 0.21, i % 3 ? tint : gold);
          else glint(x, y, 0.38 + (i % 5) * 0.09);
        });
      }
      alpha(0.46 * ease(t / 0.5), () => {
        disk(0, 0, 54, null, tint + '85', 0.7);
        c.setLineDash([1, 4]);
        c.lineDashOffset = t * 6;
        disk(0, 0, 59, null, gold, 1.4);
        c.setLineDash([]);
      });
      for (const sign of [-1, 1]) {
        const len = Math.min(42, reach - 76);
        line([sign * 71, 0, sign * (69 + len), 0], gold + '69', 0.8);
        glint(sign * (74 + len), 0, 0.68);
      }
      const growth = ease(t / 0.45);
      if (growth) turn(0, 0, 0, growth, () => show(t));
    }
    return { paint, fit };
  }

  // 本地合成短促拟音。独立增益控制，跳过、切换人物或关闭时立即淡出。
  function otherTrack() {
    return (
      document.hidden ||
      document.querySelector('dialog.jmCinema[open]') ||
      [...document.querySelectorAll('audio,video')].some((el) => !el.paused && !el.muted) ||
      document.getElementById('sound')?.getAttribute('aria-pressed') === 'true'
    );
  }
  function sound(kind) {
    if (muted || otherTrack()) return;
    try {
      const A = window.AudioContext || window.webkitAudioContext;
      if (!A) return;
      audio ||= new A();
      if (audio.state !== 'running') audio.resume().catch(() => {});
      const bus = audio.createGain(),
        time = audio.currentTime + 0.018,
        nodes = [];
      bus.gain.value = 0.11;
      bus.connect(audio.destination);
      function voice(node, t, vol, d, filter) {
        const g = audio.createGain();
        g.gain.setValueAtTime(0.0001, time + t);
        g.gain.exponentialRampToValueAtTime(vol, time + t + 0.01);
        g.gain.exponentialRampToValueAtTime(0.0001, time + t + d);
        (filter ? node.connect(filter) : node).connect(g).connect(bus);
        node.start(time + t);
        node.stop(time + t + d + 0.005);
        nodes.push(node);
      }
      function tone(t, f, d = 0.4, v = 0.42, to = f, type = 'sine') {
        const osc = audio.createOscillator();
        osc.type = type;
        osc.frequency.setValueAtTime(f, time + t);
        osc.frequency.exponentialRampToValueAtTime(to, time + t + d * 0.9);
        voice(osc, t, v, d);
      }
      function noise(t, f, d = 0.3, v = 0.44) {
        if (!air) {
          air = audio.createBuffer(1, audio.sampleRate, audio.sampleRate);
          const b = air.getChannelData(0);
          for (let i = 0; i < b.length; i++) b[i] = Math.random() * 2 - 1;
        }
        const n = audio.createBufferSource(),
          filter = audio.createBiquadFilter();
        n.buffer = air;
        filter.type = 'bandpass';
        filter.Q.value = 1.1;
        filter.frequency.value = f;
        voice(n, t, v, d, filter);
      }
      function strike(t, f) {
        tone(t, f, 0.84, 0.54);
        tone(t, f * 2.014, 0.53, 0.2);
        tone(t, f * 3.12, 0.35, 0.12);
      }
      function woof(t, f = 330) {
        const osc = audio.createOscillator(),
          band = audio.createBiquadFilter();
        osc.type = 'sawtooth';
        band.type = 'lowpass';
        band.frequency.value = 1600;
        osc.frequency.setValueAtTime(f * 0.73, time + t);
        osc.frequency.exponentialRampToValueAtTime(f * 1.22, time + t + 0.047);
        osc.frequency.exponentialRampToValueAtTime(f * 0.53, time + t + 0.19);
        voice(osc, t, 0.92, 0.22, band);
        noise(t + 0.035, 870, 0.18, 0.45);
      }
      const hits = (n, fn) => {
        for (let i = 0; i < n; i++) fn(i);
      };
      switch (kind) {
        case 'swords':
          noise(0.05, 2400, 0.83);
          strike(1.04, 616);
          woof(1.96);
          break;
        case 'fans':
          hits(5, (i) => {
            noise(0.21 * i, 2300, 0.22, 0.36);
            tone(0.21 * i + 0.06, [392, 494, 587, 659, 784][i]);
          });
          strike(1.83, 990);
          break;
        case 'ink':
          hits(8, (i) => noise(i * 0.35, 1700 - i * 68, 0.19, 0.24));
          tone(2.88, 234, 0.4, 0.45, 142);
          break;
        case 'phoenix':
          noise(0.06, 510, 0.97, 0.88);
          tone(0.62, 469, 0.8, 0.33, 1460);
          tone(2.08, 354, 0.38, 0.5, 249, 'triangle');
          break;
        case 'snow':
          noise(0.09, 2370, 0.94, 0.35);
          strike(0.8, 880);
          tone(2.28, 1300, 0.14, 0.2, 860);
          break;
        case 'flags':
          hits(4, (i) => tone(0.05 + i * 0.4, 150 + i * 26, 0.19, 0.58, 87));
          noise(2.02, 1860, 0.14);
          strike(2.46, 790);
          break;
        case 'ruler':
          noise(0.54, 1480, 0.41);
          tone(1.45, 203, 0.21, 0.8, 70);
          noise(1.45, 810, 0.24, 0.56);
          strike(1.67, 660);
          break;
        case 'dragon':
          hits(3, (i) => noise(0.13 + i * 0.48, 320 + i * 210, 0.9, 0.65));
          tone(0.78, 105, 1.05, 0.5, 55, 'triangle');
          break;
        case 'thunder':
          noise(1.25, 235, 0.99, 1.1);
          tone(1.27, 152, 0.75, 1.31, 43);
          noise(1.28, 1690, 0.21, 0.7);
          strike(1.9, 388);
          break;
        case 'barks':
          hits(3, (i) => {
            strike(0.5 + i * 0.64, 1076);
            woof(0.63 + i * 0.64, 336 + i * 20);
          });
          break;
        case 'call':
          hits(5, (i) => {
            noise(i * 0.41, 2450, 0.24);
            strike(i * 0.41 + 0.19, [330, 392, 440, 494, 659][i]);
          });
          break;
        case 'bell':
          hits(4, (i) => strike(0.34 + i * 0.73, 912 - i * 12));
          break;
        case 'wall':
          hits(3, (i) => tone(0.2 + i * 0.16, 242, 0.18, 0.54, 157));
          noise(1.35, 530, 0.6);
          tone(2, 672, 0.38, 0.3, 1222);
          break;
        case 'compass':
          hits(10, (i) => tone(0.02 + i * i * 0.025, 630 - i * 18, 0.08, 0.32, 440));
          strike(2.42, 594);
          break;
        case 'kitchen':
          hits(3, (i) => noise(i * 0.57, 1250, 0.58, 0.5));
          tone(1.61, 390, 0.4, 0.56, 198);
          noise(2, 2900, 0.79, 0.38);
          break;
        case 'paper':
          hits(3, (i) => noise(0.1 + i * 0.48, 670 + i * 650, 0.64, 0.44));
          tone(2, 641, 0.54, 0.28, 975);
          break;
        case 'broom':
          strike(0.2, 471);
          strike(0.58, 706);
          noise(1.56, 1530, 0.65, 0.61);
          tone(2.36, 168, 0.26, 0.72, 82);
          break;
        case 'dipper':
          hits(7, (i) => noise(.16 + i*.19, 2800, .11, .18));
          noise(1.63, 760, .94, .98);
          strike(2.82, 812);
          break;
        case 'plume':
          noise(.33, 3300, .86, .52);
          hits(3, (i) => tone(2.24 + i*.32, 175, .15, .42, 90));
          break;
        case 'gavel':
          noise(1.17, 1300, .22, .94);
          tone(1.18, 186, .46, .8, 61);
          hits(3, (i) => noise(1.84 + i*.36, 840, .16, .36));
          break;
        case 'catBell':
          hits(3, (i) => strike(.46 + i*.67, 1250));
          break;
        case 'seal':
          noise(.73, 760, .34, .59);
          break;
        case 'rich':
          hits(8, (i) => strike(0.12 + i * 0.175, [1046, 1174, 1318, 1568][i % 4]));
          hits(3, (i) => woof(1.94 + i * 0.43, 320 + i * 42));
          break;
      }
      return () => {
        const t = audio.currentTime;
        bus.gain.setTargetAtTime(0, t, 0.009);
        for (const n of nodes)
          try {
            n.stop(t + 0.04);
          } catch {}
        setTimeout(() => bus.disconnect(), 70);
      };
    } catch {
      return null;
    }
  }

  const icons = {
    play: 'M18 6a8 8 0 1 0 1.3 10M18 2v5h-5M10 9l5 3-5 3z',
    skip: 'M5 5l10 7-10 7zM18 5v14',
    muted: 'M4 9h4l5-4v14l-5-4H4zM17 10l5 5M22 10l-5 5',
    sound: 'M3 9h4l5-4v14l-5-4H3zM16 9a5 5 0 0 1 0 6M18 5a10 10 0 0 1 0 14',
    motion: 'M3 8h11a3 3 0 1 0-3-3M2 12h17a2 2 0 1 0-2-2M5 16h10a3 3 0 1 1-3 3'
  };
  const sym = (name) => '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + icons[name] + '"/></svg>';
  function update(scene) {
    const { mute, play, motion, playing } = scene;
    mute.innerHTML = sym(muted ? 'muted' : 'sound') + (muted ? '静音' : '音效');
    mute.setAttribute('aria-pressed', String(!muted));
    mute.setAttribute('aria-label', muted ? '开启登场音效' : '关闭登场音效');
    motion.innerHTML = sym('motion') + (off() ? '静态' : '动效');
    motion.setAttribute('aria-pressed', String(!off()));
    motion.setAttribute('aria-label', off() ? '开启动效' : '关闭动效');
    play.innerHTML = sym(playing ? 'skip' : 'play') + (playing ? '跳过' : '重播');
    play.setAttribute('aria-label', playing ? '跳过登场' : '重播登场');
    scene.host.dataset.playing = String(playing);
  }
  function event(s, phase) {
    document.dispatchEvent(
      new CustomEvent('jm:cast', {
        detail: {
          index: s.person.i,
          uid: s.person.uid,
          phase,
          manual: s.manual
        }
      })
    );
  }
  function drawAt(s, t) {
    s.time = t;
    s.painter.paint(t);
    if (s.kind === 'swords') s.art.style.filter = t < 1.65 ? 'grayscale(' + limit(1 - t / 1.65) + ')' : '';
    s.host.style.setProperty('--cast-progress', t < duration ? t / duration : 0);
    s.lines.forEach((el, i) => {
      const f = ease((t - 0.17 - i * 0.86) / 0.88);
      el.style.clipPath = 'inset(0 ' + (100 - f * 100) + '% 0 0)';
      el.style.opacity = String(0.15 + 0.85 * f);
    });
  }
  function end(s, phase = 'skip') {
    if (!s?.playing) return;
    s.playing = false;
    cancelAnimationFrame(s.raf);
    clearTimeout(s.timeout);
    s.stop?.();
    s.stop = null;
    drawAt(s, duration);
    update(s);
    event(s, phase);
  }
  function start(s, manual) {
    end(s);
    seen.add(s.person.uid);
    s.playing = true;
    s.manual = manual;
    s.stop = sound(s.kind);
    const begin = performance.now();
    let previous = -Infinity;
    const tick = (now) => {
      if (s !== active || !s.playing) return;
      if (!panel.open || !s.host.isConnected || document.hidden || document.querySelector('dialog.jmCinema[open]'))
        return end(s);
      const t = (now - begin) / 1000;
      if (t >= duration) return end(s, 'finish');
      if (now - previous > 1000 / 40) {
        drawAt(s, t);
        previous = now;
      }
      s.raf = requestAnimationFrame(tick);
    };
    drawAt(s, 0);
    update(s);
    s.raf = requestAnimationFrame(tick);
    s.timeout = setTimeout(() => end(s, 'finish'), duration * 1000 + 90);
    event(s, 'start');
  }
  function setMuted(disabled) {
    muted = Boolean(disabled);
    try {
      localStorage.setItem(key, muted ? '1' : '0');
    } catch {}
    if (!active) return;
    if (muted) {
      active.stop?.();
      active.stop = null;
    } else if (active.playing) start(active, true);
    update(active);
  }
  function create(host, person) {
    const poem = (person.poem || '').split('/');
    const [kind, line1, line2, tint, sky] = cast[person.uid] ||
      ['seal', poem[0] || '门前新印初沾墨', poem[1] || '且听来人报姓名', '#ffd69c', '#185454'];
    const block = document.createElement('section');
    block.className = 'jmCast';
    block.dataset.uid = person.uid;
    block.dataset.scene = kind;
    block.setAttribute('aria-label', person.title + ' · 登场判词');
    block.style.setProperty('--cast-ink', tint);
    block.style.setProperty('--cast-sky', sky);
    const ink = kind === 'ink';
    // pic 对未配立绘的新席会退回原头像。这一层只接收专绘，绝不取真实头像。
    const painted = !ink && (person.i < 17 || /^头像\/\d+-portrait\.(?:png|webp|jpg)$/.test(person.portrait));
    const artwork = painted
      ? '<div class="jmCastPortrait">' + pic(person.i) + '</div>'
      : '<div class="jmCastScribe">' + esc(person.dao) + '</div>';
    block.innerHTML =
      '<div class="jmCastView">' +
      artwork +
      '<div class="jmCastArt" aria-hidden="true"><canvas></canvas></div>' +
      '<div class="jmCastVerse"><span>' +
      esc(line1) +
      '</span><span>' +
      esc(line2) +
      '</span></div></div>' +
      '<div class="jmCastDeck"><div class="jmCastTitle"><small>' +
      esc(person.abode) +
      '</small>' +
      esc(person.gong) +
      '</div>' +
      '<div class="jmCastBar"><button type="button" data-en="mute"></button>' +
      '<button type="button" data-en="motion"></button><button type="button" data-en="play"></button></div></div>';
    host.prepend(block);
    const s = {
      person,
      host: block,
      kind,
      art: block.querySelector('.jmCastArt'),
      playing: false,
      time: duration,
      manual: false,
      lines: [...block.querySelectorAll('.jmCastVerse span')],
      mute: block.querySelector('[data-en=mute]'),
      motion: block.querySelector('[data-en=motion]'),
      play: block.querySelector('[data-en=play]'),
      painter: picture(block.querySelector('canvas'), kind, tint, person.dao || person.title)
    };
    s.play.onclick = () => {
      if (s.playing) end(s);
      else {
        info.scrollTop = 0;
        start(s, true);
      }
    };
    s.mute.onclick = () => setMuted(!muted);
    s.motion.onclick = () => document.getElementById('motion')?.click();
    scenes.set(host, s);
    return s;
  }
  const resize = new ResizeObserver(() => {
    if (active) {
      active.painter.fit();
      drawAt(active, active.time);
    }
  });
  function sync(autoplay = true) {
    const holder = panel.open && info.querySelector(':scope > .profile');
    if (holder && active && active.host.parentElement === holder) return active;
    resize.disconnect();
    end(active);
    active = null;
    if (!holder) return null;
    const p = people[focusId];
    if (!p) return null;
    const s = (active = scenes.get(holder) || create(holder, p));
    s.painter.fit();
    resize.observe(s.host.querySelector('.jmCastArt'));
    if (autoplay && !seen.has(p.uid) && !off() && !document.hidden && info.scrollTop < 10) start(s, false);
    else {
      drawAt(s, duration);
      update(s);
    }
    return s;
  }
  const observer = new MutationObserver(() => sync());
  observer.observe(info, { childList: true });
  observer.observe(panel, { attributes: true, attributeFilter: ['open'] });
  new MutationObserver(() => {
    if (active) {
      if (off()) end(active);
      update(active);
    }
  }).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  info.addEventListener(
    'click',
    (e) => {
      if (e.target.closest('[data-jump]')) end(active);
    },
    true
  );
  info.addEventListener(
    'scroll',
    () => {
      if (active?.playing && info.scrollTop >= active.host.offsetHeight) end(active);
    },
    { passive: true }
  );
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) end(active);
  });
  document.addEventListener('play', () => end(active), true);
  window.addEventListener('pagehide', () => end(active));
  window.JMEntrance = {
    goldenProp() {
      const canvas = document.createElement('canvas');
      canvas.className = 'jmEggBroom';
      canvas.width = 200;
      canvas.height = 300;
      const c = canvas.getContext('2d');
      c.setTransform(2.5, 0, 0, 2.5, 100, 158);
      gildedBroom(c);
      return canvas;
    },
    play(index) {
      if (!Number.isInteger(index) || !people[index]) return false;
      if (!panel.open || focusId !== index || !info.querySelector(':scope > .profile')) profile(index);
      info.scrollTop = 0;
      const s = sync(false);
      if (!s) return false;
      start(s, true);
      return true;
    },
    skip() {
      end(active);
    },
    mute: setMuted,
    get muted() {
      return muted;
    },
    get playing() {
      return !!active?.playing;
    }
  };
  sync();
})();
