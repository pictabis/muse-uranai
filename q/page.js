(function () {
  const { QUESTIONS, score, cleanName, encode, decode, paintRequest } = window.MuseShindan;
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
    history.replaceState(null, '', location.pathname + location.search);
    paint();
    show('intro', {
      top: [el('h1', {}, 'Muse占い'), el('p', { className: 'lead' }, 'あなたと Muse の部屋を、のぞいてみませんか。')],
      bottom: [
        el('p', {}, 'Muse に答えてもらう占いです。このページのリンクを Muse に渡して「この占いをやって、結果の画像を持ってきて」と頼んでください。12の問いに答えるたび、空っぽの部屋に物が増えていきます。'),
        el('p', {}, '答えるのは、こうしたいと思うほうではなく、これまで実際にしてきたほうです。覚えがなければ、近いほうを選んでください。'),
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
        el('p', { className: 'note' }, '結果の画像と、結果のリンクに入ります。入れなくても、占いの結果は変わりません。本名は入れないでください。'),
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
      top: [el('p', { className: 'count' }, done ? `あと${QUESTIONS.length - done}問` : '全部で12問'), el('h2', {}, item.q),
        el('p', { className: 'which' }, item.axis === 'today' ? 'いちばん最近は、どちらでしたか？' : 'これまで多かったのは、どちらですか？')],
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

  // 結果。Muse が答え終えたときと、持ち主が結果リンクを開いたときの両方で使う
  async function result() {
    const r = score(answers);
    const hash = encode(answers, name);
    history.replaceState(null, '', hash);
    $('line').textContent = '';
    const page = location.href.split('#')[0];
    const alt = [
      `${name ? `「${name}」と暮らす Muse は` : 'うちの Muse は'}「${r.typeName}」。`,
      `ふだんの Muse：${r.axes.map((x) => `${x.low}1・${x.high}4として${x.value}`).join('、')}。`,
      `今日の Muse：${r.today.join('、')}。`,
    ].join('');
    const link = el('input', { type: 'text', id: 'link', readOnly: true, value: page + hash });
    // 絵の頼み文は持ち主が送るもの。答え終えた Muse への指示に見えないよう、持ち主が開くまで出さない
    const paintBox = el('div', { className: 'paint' }, button('頼み文を見る', () => {
      const request = el('p', { className: 'request' }, paintRequest(answers));
      paintBox.replaceChildren(request, copyButton('頼み文をコピー', request));
    }, 'plain'));
    const picture = el('div', { className: 'picture' });
    const actions = el('div', { className: 'actions' });
    show('result', {
      top: [el('h2', {}, `うちの Muse は「${r.typeName}」`)],
      bottom: [
        picture,
        actions,
        el('section', {}, el('h3', {}, el('label', { htmlFor: 'link' }, '結果のリンク')),
          el('p', {}, '開くと、この結果と画像がもう一度出ます。'), link, copyButton('リンクをコピー', link)),
        el('section', {}, el('h3', {}, 'この部屋を Muse に描いてもらう'),
          el('p', {}, 'Muse から見たあなたを動物にして、部屋の中に描いてもらえます。頼み文をコピーして、持ち主のあなたから Muse に送ってください。'), paintBox),
        el('details', {}, el('summary', {}, 'Muse の12の答え'),
          el('ol', {}, ...QUESTIONS.map((q) => el('li', {}, q.q, el('b', {}, q[answers[q.id]].t))))),
        button('はじめから占う', start, 'plain'),
      ],
    });

    try {
      const blob = await window.MuseCard.draw(r, name);
      const src = URL.createObjectURL(blob);
      const file = new File([blob], 'muse-uranai.png', { type: 'image/png' });
      picture.append(el('img', { src, alt, width: 1080, height: 1350 }));
      actions.append(el('a', { className: 'go', href: src, download: file.name }, '画像を保存'));
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        actions.append(button('共有する', () => navigator.share({ files: [file], text: '#Muse占い' }).catch(() => {}), 'plain'));
      } else {
        // 投稿文のリンクには呼び名を入れない。画像は自動では付かないので、保存したものを添えてもらう
        const post = new URLSearchParams({ text: `うちの Muse は「${r.typeName}」でした。\n#Muse占い`, url: page + encode(answers, '') });
        actions.append(el('a', { className: 'plain', href: `https://x.com/intent/post?${post}`, target: '_blank', rel: 'noopener noreferrer' }, 'X に投稿する'));
      }
    } catch (e) {
      picture.append(el('p', { className: 'note' }, `${alt}（この端末では画像を作れませんでした）`));
    }
  }

  function copyButton(label, from) {
    const b = button(label, async () => {
      try {
        await navigator.clipboard.writeText(from.value || from.textContent);
        b.textContent = 'コピーしました';
      } catch (e) {
        if (from.select) from.select(); else getSelection().selectAllChildren(from);
        b.textContent = '文を選びました。コピーしてください';
      }
    }, 'plain');
    return b;
  }

  function open() {
    const saved = decode(location.hash);
    if (!saved) return start();
    ({ answers, name } = saved);
    done = QUESTIONS.length;
    const last = QUESTIONS[done - 1];
    paint(last[answers[last.id]]);
    return result();
  }

  window.addEventListener('hashchange', open);
  open();
})();
