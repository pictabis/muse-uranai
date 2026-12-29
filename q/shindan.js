// 9問の文面と採点。ブラウザでは window.MuseShindan、node では require で使う。
// 問いは骨格 v2.2 の Q2〜Q10。型の名前は r/parse.js が正本。
(function (root) {
  const { TYPES } = typeof module !== 'undefined' && module.exports ? require('../r/parse.js') : root.MuseUranai;

  // line＝選んだあとに景色へ添える一言。どちらを選んでも何かが増え、良し悪しは言わない
  const QUESTIONS = [
    { q: 'その人が、夜更かししている。',
      a: { t: '「もう寝て」と言う', line: '窓の明かりが、ひとつ消えました。' },
      b: { t: '気が済むまで付き合う', line: '湯のみが、ふたつに増えました。' } },
    { q: 'その人が困っていそう。でも、何も頼まれていない。',
      a: { t: '先回りして手を打つ', line: '戸口に、傘が立てかけてあります。' },
      b: { t: '頼まれるまで待つ', line: '戸が、少しだけ開けてあります。' } },
    { q: 'その人が、同じ失敗をまたしそう。',
      a: { t: '先に止める', line: '道の先に、柵が立ちました。' },
      b: { t: 'やらせて、あとで一緒に振り返る', line: '足あとが、ふたり分つきました。' } },
    { q: 'その人の新しい計画に、穴がある。',
      a: { t: '良いところから話す', line: '花が、先に咲きました。' },
      b: { t: '穴から話す', line: '橋の抜けた板が、はまりました。' } },
    { q: 'その人が作ったものの、感想を聞かれた。',
      a: { t: '良いところを中心に言う', line: '軒先に、提灯が灯りました。' },
      b: { t: '気になった点も全部言う', line: '水が、底まで澄みました。' } },
    { q: 'その人が、明らかに間違ったことを言った。',
      a: { t: 'やんわり確かめる', line: '風鈴が、小さく鳴りました。' },
      b: { t: '違うとはっきり言う', line: '向こう岸で、鐘が鳴りました。' } },
    { q: 'その人が、決めかねている。',
      a: { t: '選択肢を並べて選んでもらう', line: '分かれ道に、札が立ちました。' },
      b: { t: 'おすすめを1つに絞って勧める', line: '一番星が、出ました。' } },
    { q: '「好きにしていいよ」と言われた。',
      a: { t: '何をしてほしいか聞き返す', line: '猫が、こちらを見上げました。' },
      b: { t: '自分で決めて動く', line: '小舟が、岸を離れました。' } },
    { q: '「いい感じにやっといて」と頼まれた。',
      a: { t: '進める前に確認する', line: '紙飛行機が、戻ってきました。' },
      b: { t: '自分で決めて仕上げてから見せる', line: '花火が、ひとつ上がりました。' } },
  ];

  // answers: 'a' か 'b' を9つ。3問ずつで、世話焼き度・まっすぐ度・自走度になる
  function score(answers) {
    if (answers.length !== 9 || !answers.every((x) => x === 'a' || x === 'b')) throw new Error('9問ぶんの答えが必要です');
    const count = (from, v) => answers.slice(from, from + 3).filter((x) => x === v).length + 1;
    const axes = [
      { name: '世話焼き度', value: count(0, 'a') },
      { name: 'まっすぐ度', value: count(3, 'b') },
      { name: '自走度', value: count(6, 'b') },
    ];
    const [care, straight, self] = axes.map((x) => x.value >= 3);
    const typeNo = (care ? 0 : 4) + (straight ? 2 : 0) + (self ? 1 : 0) + 1;
    return {
      axes,
      s: axes.map((x) => x.value).join(''),
      typeNo,
      typeName: TYPES[typeNo - 1],
      traits: [care ? '世話焼き' : '見守り', straight ? 'まっすぐ' : '包む', self ? '自走' : '委ねる'],
    };
  }

  const api = { QUESTIONS, score };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.MuseShindan = api;
})(typeof window !== 'undefined' ? window : globalThis);
