(function () {
  const { QUESTIONS, score, cleanName } = window.MuseShindan;
  const $ = (id) => document.getElementById(id);
  const HOME = [450, 335];
  let answers = {}, done = 0, name = '', shownAt = 0;

  function el(tag, props, ...kids) {
    const n = Object.assign(document.createElement(tag), props);
    n.append(...kids.filter(Boolean));
    return n;
  }

  function show(mode, parts) {
    $('stage').className = mode;
    ['top', 'left', 'right', 'bottom'].forEach((id) => $(id).replaceChildren(...(parts[id] || [])));
    shownAt = performance.now();
    window.scrollTo(0, 0);
  }

  // 画面が替わった直後は押せなくする。二度押しで、次の画面の同じ位置まで押してしまうのを防ぐ
  const button = (text, act, className = 'go') => el('button', { type: 'button', className, onclick: () => { if (performance.now() - shownAt > 350) act(); } }, text);

  // 部屋は答えだけで決まる。灯りは、いちばん新しい物のところにいる
  function paint(last) {
    document.querySelectorAll('#scene [data-on]').forEach((g) => {
      const [id, v] = g.dataset.on.split(' ');
      g.classList.toggle('on', answers[id] === v);
    });
    $('scene').classList.toggle('ajar', answers.unasked === 'b');
    $('scene').classList.toggle('dim', answers.night === 'a');
    const [x, y] = last ? last.at : HOME;
    $('muse').style.transform = `translate(${x}px, ${y}px)`;
    $('line').textContent = last ? last.line : '';
  }

  function start() {
    answers = {}; done = 0; name = '';
    paint();
    show('intro', {
      top: [el('h1', {}, 'Muse占い'), el('p', { className: 'lead' }, 'あなたと Muse の部屋を、のぞいてみませんか。')],
      bottom: [
        el('p', {}, 'Muse に答えてもらう占いです。このページのリンクを Muse に渡して「この占いやって」と頼んでください。Muse が12の問いに答えるたび、空っぽの部屋に物が増えていきます。'),
        button('部屋に入る', askName),
        el('p', { className: 'note' }, '答えはこのページの中だけで数えます。どこにも送らず、保存もしません。'),
      ],
    });
  }

  function askName() {
    const input = el('input', { type: 'text', id: 'name', maxLength: 24, autocomplete: 'off', placeholder: '例：相棒' });
    const go = () => { name = cleanName(input.value); ask(); };
    input.onkeydown = (e) => { if (e.key === 'Enter' && !e.isComposing) go(); };
    show('intro', {
      top: [el('h2', {}, el('label', { htmlFor: 'name' }, 'Muse は、ユーザーをふだん何と呼んでいますか？'))],
      bottom: [
        input,
        button('この呼び名で始める', go),
        button('呼び名を入れずに始める', () => { name = ''; ask(); }, 'plain'),
        el('p', { className: 'note' }, '結果の画面に出すためだけに使います。入れなくても、占いの結果は変わりません。本名は入れないでください。'),
      ],
    });
  }

  function ask() {
    const item = QUESTIONS[done];
    const card = (v) => button(item[v].t, () => {
      answers[item.id] = v;
      done += 1;
      paint(item[v]);
      if (done < QUESTIONS.length) ask(); else finished();
    }, 'fuda');
    show('ask', {
      top: [el('p', { className: 'count' }, done ? `あと${QUESTIONS.length - done}問` : '全部で12問'), el('h2', {}, item.q)],
      left: [card('a')],
      right: [card('b')],
    });
  }

  function finished() {
    show('intro', {
      top: [el('h2', {}, '部屋ができました。')],
      bottom: [button('この部屋の Muse を占う', result)],
    });
  }

  function result() {
    const r = score(answers);
    $('line').textContent = '';
    const scale = (x) => el('li', { ariaLabel: `${x.value <= 2 ? x.low : x.high}寄り（${x.low}を1、${x.high}を4として${x.value}）` },
      el('span', { className: x.value <= 2 ? 'near' : '' }, x.low),
      el('i', { className: `at${x.value}` }),
      el('span', { className: x.value >= 3 ? 'near' : '' }, x.high));
    show('result', {
      top: [el('p', { className: 'whose' }, name ? `「${name}」と暮らす Muse は` : 'うちの Muse は'), el('h2', { className: 'type' }, r.typeName)],
      bottom: [
        el('section', {}, el('h3', {}, 'ふだんの Muse'), el('ul', { className: 'scales' }, ...r.axes.map(scale))),
        el('section', {}, el('h3', {}, '今日の Muse'), el('ul', { className: 'today' }, ...r.today.map((t) => el('li', {}, t))),
          el('p', { className: 'note' }, 'その時々で変わるところです。型には入れていません。')),
        el('details', {}, el('summary', {}, 'Muse の12の答え'),
          el('ol', {}, ...QUESTIONS.map((q) => el('li', {}, q.q, el('b', {}, q[answers[q.id]].t))))),
        button('はじめからやり直す', start, 'plain'),
      ],
    });
  }

  start();
})();
