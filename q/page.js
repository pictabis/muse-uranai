(function () {
  const { QUESTIONS, score } = window.MuseShindan;
  const $ = (id) => document.getElementById(id);
  const scene = $('scene'), panel = $('panel'), caption = $('caption');
  let answers = [];

  function el(tag, props, ...kids) {
    const n = Object.assign(document.createElement(tag), props);
    n.append(...kids);
    return n;
  }

  function show(...kids) {
    panel.replaceChildren(...kids);
    panel.scrollTop = 0;
    const h = panel.querySelector('h1, h2');
    h.tabIndex = -1;
    h.focus({ preventScroll: true });
  }

  // 景色は答えだけで決まる。日は1問ごとに沈み、選んだほうの物が増える
  function paint() {
    scene.style.setProperty('--n', answers.length / QUESTIONS.length);
    scene.querySelectorAll('[data-on]').forEach((g) => {
      const [i, v] = g.dataset.on.split('');
      g.classList.toggle('on', answers[i - 1] === v);
    });
    const last = answers.length - 1;
    caption.textContent = last < 0 ? '' : QUESTIONS[last][answers[last]].line;
  }

  function progress() {
    return el('p', { className: 'count' }, `${Math.min(answers.length + 1, 9)} / 9`);
  }

  function ask() {
    const item = QUESTIONS[answers.length];
    const choice = (v) => el('button', { type: 'button', className: 'choice', onclick: () => { answers.push(v); paint(); reply(); } }, item[v].t);
    show(progress(), el('h2', {}, item.q), el('p', { className: 'sub' }, 'Muse なら、どっち？'), choice('a'), choice('b'));
  }

  function reply() {
    const i = answers.length - 1, done = answers.length === QUESTIONS.length;
    show(
      el('p', { className: 'count' }, `${i + 1} / 9`),
      el('h2', {}, QUESTIONS[i].q),
      el('p', { className: 'picked' }, el('small', {}, 'Muse の答え'), QUESTIONS[i][answers[i]].t),
      el('button', { type: 'button', className: 'main', onclick: done ? result : ask }, done ? '結果を見る' : '次の問いへ'),
    );
  }

  function result() {
    const r = score(answers);
    caption.textContent = '';
    const axes = el('dl', { className: 'axes' }, ...r.axes.flatMap((a) => [
      el('dt', {}, a.name),
      el('dd', {}, el('span', { className: 'dots', ariaHidden: 'true' }, ...[1, 2, 3, 4].map((v) => el('i', { className: v <= a.value ? 'fill' : '' }))), `${a.value} / 4`),
    ]));
    const list = el('ol', { className: 'answers' }, ...QUESTIONS.map((q, i) => el('li', {}, q.q, el('b', {}, q[answers[i]].t))));
    show(
      el('p', { className: 'sub' }, 'うちの Muse は'),
      el('h2', { className: 'type' }, r.typeName),
      el('p', { className: 'traits' }, r.traits.join('・')),
      axes,
      el('h3', {}, 'Muse の9つの答え'),
      list,
      el('button', { type: 'button', className: 'main', onclick: start }, 'もう一度はじめる'),
    );
  }

  function start() {
    answers = [];
    paint();
    show(
      el('h1', {}, 'Muse占い'),
      el('p', { className: 'lead' }, 'あなたの Muse は、何型？'),
      el('p', {}, 'Muse に答えてもらう占いです。このページのリンクを Muse に渡して「この占いやって」と頼み、隣で景色を眺めていてください。'),
      el('p', {}, '問いは9つ。どちらかを選ぶたびに、景色に何かが増えます。問いに出てくる「その人」は、Muse がいつも話しているあなたのことです。'),
      el('button', { type: 'button', className: 'main', onclick: ask }, '占いをはじめる'),
      el('p', { className: 'note' }, '答えはこのページの中だけで数えます。どこにも送りません。'),
    );
  }

  start();
})();
