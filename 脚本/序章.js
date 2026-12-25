(() => {
  const { clamp, ease, glow, dot, line, fade, crane, scenery, paper, seed } = JMInk;
  const { sin, cos, PI } = Math;
  function create(W, H) {
    const sky = scenery(W, H),
      U = Math.min(W, H),
      vertical = H > W,
      K = U / 900;
    const rand = seed(1224),
      stars = Array.from({ length: 162 }, () => [rand(), rand(), rand(), rand()]);
    const font = getComputedStyle(document.documentElement).getPropertyValue('--kai').trim();
    function flight(t) {
      const k = clamp((t - 3.6) / 5.3);
      return [
        W * (-0.18 + 1.41 * k),
        H * (0.51 + 0.16 * cos(k * PI * 2) - 0.04 * sin(4 * k * PI)),
        K * (0.62 + 0.6 * sin(k * PI)),
        -0.34 * sin(k * PI * 2) - 0.09
      ];
    }
    function label(c, str, x, y, size, gap, a, col = '#ffeac0', family = font) {
      if (a < 0.005) return;
      c.save();
      c.globalAlpha = clamp(a);
      c.textBaseline = 'middle';
      c.textAlign = 'center';
      c.font = size + 'px ' + family;
      c.shadowBlur = size * 0.34;
      c.shadowColor = '#00080c';
      c.fillStyle = col;
      [...str].forEach((s, i) => c.fillText(s, x + (size + gap) * (i - 0.5 * (str.length - 1)), y));
      c.restore();
    }
    function draw(c, t) {
      const travel = ease(t / 12),
        party = ease((t - 5) / 3),
        curtain = ease((t - 8.1) / 1.1);
      sky(c, t, travel);
      const shade = fade(c, 0, H, '#020b1666', '#06242900', '#00051008', '#02121bd0');
      c.fillStyle = shade;
      c.fillRect(0, 0, W, H);
      for (let j = 0; j < 6; j++) {
        let x = W * (0.06 + t * 0.062 + j * 0.063);
        crane(
          c,
          x,
          H * (0.325 + 0.045 * sin(j * 4.7) - 0.009 * t),
          (0.12 + 0.025 * sin(j)) * K,
          t * 3.7 + j * 0.81,
          -0.1,
          true
        );
      }
      if (t > 3.4 && t < 10) {
        for (let j = 0; j < 3; j++) {
          c.beginPath();
          for (let k = 0; k < 92; k++) {
            const q = t - 1.55 + (1.55 * k) / 91;
            let [x, y] = flight(q);
            c.lineTo(x - 25 * K, y + sin(q * 6 + j * 1.5) * 12 * K * (1 - k / 91));
          }
          const end = flight(t)[0],
            g = c.createLinearGradient(end - W * 0.48, 0, end, 0);
          g.addColorStop(0, '#ffda7100');
          g.addColorStop(1, '#ffe3a7bb');
          c.lineWidth = K * (1 + j * 0.7);
          c.strokeStyle = g;
          c.stroke();
        }
        for (let i = 0; i < stars.length; i++) {
          let [u, v, w, z] = stars[i],
            p = (u + t * 0.64) % 1,
            [x, y] = flight(t - p * 1.5);
          c.globalAlpha = 1 - p;
          dot(c, x + (z - 0.6) * 32 * K, y + (v - 0.5) * 90 * p * K, w * 3 * K, '#fff0a5');
        }
        c.globalAlpha = 1;
        const [x, y, s, r] = flight(t);
        glow(c, x, y, U * 0.22, '#ffd79959');
        crane(c, x, y, s, t * 4, r);
        c.save();
        c.translate(x, y);
        c.rotate(r);
        paper(c, s * 109, -s * 8, s * 0.34, 0.1 * sin(t * 6));
        c.restore();
      }
      if (t < 5.24) {
        const a = ease((t - 0.24) / 0.7) - ease((t - 4.25) / 0.86);
        c.save();
        c.globalAlpha = a;
        glow(c, W * 0.5, H * 0.65, U * 0.55, '#03101dde', 0.35);
        c.restore();
        const q = people[0].qs[0];
        label(c, '「' + q[3] + '」', W * 0.5, H * 0.636, Math.min(U * 0.056, W / 16), 2 * K, a);
        label(c, '杰哥　·　' + q[1].slice(5, 16), W * 0.5, H * 0.703, U * 0.027, K * 3, a, '#ffda92');
      }
      c.fillStyle = 'rgba(2,12,21,' + 0.45 * curtain + ')';
      c.fillRect(0, 0, W, H);
      for (let i = 0; i < 18; i++) {
        const [u, v, w, z] = stars[i],
          a = clamp(t - 5.8 - u * 2.08),
          scale = K * (0.45 + w * 0.55);
        if (a <= 0) continue;
        const x = W * (0.027 + i * 0.0546 + 0.016 * sin(t * 0.73 + v * 13)),
          y = H * (0.9 - 0.033 * (t - 5.8) * (0.78 + v) - 0.3 * z);
        c.save();
        c.globalAlpha = a * (1 - curtain * 0.3);
        c.translate(x, y);
        c.scale(scale, scale);
        c.rotate(0.1 * sin(t + i));
        glow(c, 0, 0, 42, '#ff9327ad');
        c.fillStyle = fade(c, -14, 12, '#ec7b28', '#ffb331', '#fff6b0');
        c.beginPath();
        c.moveTo(-8, -14);
        c.lineTo(9, -14);
        c.lineTo(7, 9);
        c.lineTo(-6, 9);
        c.closePath();
        c.fill();
        line(c, -6, 9, 7, 9, '#9b341e', 2);
        c.restore();
      }
      for (const [u, v, w, z] of stars) {
        const x = W * u + sin(t * 0.61 + z * 80) * 16 * K,
          y = H * (1 - ((v + t * 0.018 * (0.43 + w)) % 1));
        const a = 0.32 + 0.27 * sin(t * 2.6 + z * 57) + 0.36 * party;
        c.globalAlpha = a;
        if (z > 0.82) glow(c, x, y, 11 * K, '#ffa63369');
        dot(c, x, y, (0.6 + 2 * w) * K, '#ffdc87');
      }
      c.globalAlpha = 1;
      if (t > 8.3) {
        const k = ease((t - 8.3) / 1.22);
        c.save();
        c.globalAlpha = k;
        glow(c, W * 0.5, H * 0.478, U * 0.74, '#010a10f8', 0.36);
        c.restore();
        const S = U * (vertical ? 0.155 : 0.171),
          Y = H * 0.455,
          chars = '杰门群英录';
        label(c, '丙 午　·　冬', W * 0.5, Y - S * 0.92, U * 0.025, 4 * K, ease((t - 9) / 0.7), '#f5ca82');
        for (let i = 0; i < 5; i++) {
          const a = ease((t - 8.5 - i * 0.215) / 0.66);
          let x = W * 0.5 + (i - 2) * S * (1.036 + (1 - a) * 0.18);
          const gold = fade(c, Y - 0.46 * S, Y + 0.5 * S, '#ffe8aa', '#fff8d9', '#fccb74');
          label(c, chars[i], x, Y + (1 - a) * S * 0.19, S * (1 + 0.36 * (1 - a)), 0, a, gold, 'brush,' + font);
        }
        const poemY = Y + S * 0.89;
        label(c, '一语出无名', W * 0.5 - U * 0.159, poemY, 0.041 * U, 0.01 * U, ease((t - 9.96) / 1.35));
        label(c, '万山皆有声', W * 0.5 + U * 0.159, poemY, 0.041 * U, 0.01 * U, ease((t - 11.8) / 1.25));
        if (t > 12.06) {
          const a = ease((t - 12.06) / 0.42);
          c.save();
          c.globalAlpha = a;
          c.translate(W * 0.5, poemY + U * 0.094);
          c.rotate(-0.08);
          c.scale(K * (2.2 - a * 1.2), K * (2.2 - a * 1.2));
          c.fillStyle = '#a13320';
          c.fillRect(-24, -30, 48, 60);
          c.strokeStyle = '#ffc992';
          c.lineWidth = 1.6;
          c.strokeRect(-21, -27, 42, 54);
          label(c, '贰', 0, -11, 24, 0, a);
          label(c, '卷', 0, 12, 24, 0, a);
          c.restore();
        }
      }
      if (t > 5.25 && t < 8.8)
        label(
          c,
          '谁知，满山都学会了。',
          W * 0.5,
          H * 0.832,
          U * 0.042,
          U * 0.006,
          Math.min(ease((t - 5.25) / 0.47), ease((8.8 - t) / 0.53))
        );
      let alpha = 1 - ease(t / 0.53) + ease((t - 14.52) / 0.48);
      if (alpha > 0) {
        c.fillStyle = 'rgba(3,13,20,' + alpha + ')';
        c.fillRect(0, 0, W, H);
      }
    }
    return draw;
  }
  window.JMOpening = { create };
})();
