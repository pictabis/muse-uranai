// 結果の画像（1080×1350 の PNG）を、ページの中だけで描く。画像生成も外部の部品も使わない
(function () {
  const C = { bg: '#0A1633', fg: '#F3E6D2', dim: '#B9C3CF', accent: '#EBAE7E' };
  const MIN = '"Shippori Mincho B1", "Hiragino Mincho ProN", "Yu Mincho", "BIZ UDPMincho", "Noto Serif CJK JP", serif';
  const GO = '"Hiragino Sans", "Yu Gothic UI", "Meiryo", "Noto Sans CJK JP", sans-serif';

  // 画面の部屋を写し取る。画面の CSS は画像の中に届かないので、いま見えている状態を属性に書き直す
  function roomImage() {
    const svg = document.getElementById('scene').cloneNode(true);
    svg.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    svg.setAttribute('width', 900);
    svg.setAttribute('height', 600);
    svg.querySelectorAll('[data-on]:not(.on)').forEach((g) => g.remove());
    if (svg.classList.contains('ajar')) svg.querySelector('.door').setAttribute('transform', 'translate(52 0) scale(.62 1) translate(-52 0)');
    if (svg.classList.contains('dim')) svg.querySelector('.lampglow').setAttribute('opacity', '.2');
    return new Promise((ok, ng) => {
      const img = new Image();
      img.onload = () => ok(img);
      img.onerror = () => ng(new Error('部屋の絵を画像にできませんでした'));
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(svg));
    });
  }

  async function draw(r, name) {
    const room = await roomImage();
    const cv = Object.assign(document.createElement('canvas'), { width: 1080, height: 1350 });
    const c = cv.getContext('2d');
    const text = (s, x, y, font, color = C.fg, align = 'left') => {
      c.font = font; c.fillStyle = color; c.textAlign = align; c.fillText(s, x, y);
    };
    c.fillStyle = C.bg; c.fillRect(0, 0, 1080, 1350);
    text(name ? `「${name}」と暮らす Muse は` : 'うちの Muse は', 540, 100, `600 42px ${MIN}`, C.fg, 'center');
    text(r.typeName, 540, 222, `700 108px ${MIN}`, C.fg, 'center');

    c.fillStyle = C.fg; c.fillRect(60, 276, 960, 640);
    c.drawImage(room, 70, 286, 940, 620);

    text('ふだんの Muse', 60, 996, `700 36px ${MIN}`);
    r.axes.forEach((x, i) => {
      const y = 1070 + i * 66;
      const low = x.value <= 2;
      text(x.low, 160, y, `${low ? 700 : 400} 32px ${GO}`, low ? C.fg : C.dim, 'right');
      text(x.high, 450, y, `${low ? 400 : 700} 32px ${GO}`, low ? C.dim : C.fg);
      c.fillStyle = C.dim; c.fillRect(186, y - 13, 238, 3);
      c.fillStyle = C.accent; c.beginPath(); c.arc(198 + (x.value - 1) * 71.3, y - 11, 15, 0, Math.PI * 2); c.fill();
    });
    text('今日の Muse', 650, 996, `700 36px ${MIN}`);
    r.today.forEach((t, i) => text(t, 650, 1070 + i * 66, `400 32px ${GO}`));

    text('Muse が12の問いに答えてできた部屋', 60, 1300, `400 28px ${GO}`, C.dim);
    text('#Muse占い', 1020, 1300, `700 34px ${MIN}`, C.accent, 'right');
    return new Promise((ok, ng) => cv.toBlob((b) => (b ? ok(b) : ng(new Error('画像を書き出せませんでした'))), 'image/png'));
  }

  window.MuseCard = { draw };
})();
