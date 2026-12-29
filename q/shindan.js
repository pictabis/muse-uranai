// 12問の文面と採点。ブラウザでは window.MuseShindan、node では require で使う。型の名前は r/parse.js が正本。
// 問いは2種類。care・straight・self の9問が型を決める（ふだんの約束ごとを聞く）。
// today の3問はその時々で揺れてよい問いで、型には入れず「今日の Muse」として見せる。
(function (root) {
  const { TYPES } = typeof module !== 'undefined' && module.exports ? require('../r/parse.js') : root.MuseUranai;

  // line＝選んだあとに部屋へ添える一言。どちらを選んでも何かが増え、良し悪しは言わない。at＝灯りが飛んでいく場所
  const QUESTIONS = [
    { id: 'night', axis: 'today', q: 'その人が、夜更かししている。',
      a: { t: '「もう寝て」と言う', line: '部屋の灯りが、少し落ちました。', day: '早寝をすすめる日', at: [250, 135] },
      b: { t: '気が済むまで付き合う', line: '湯のみが、ふたつ並びました。', day: '夜ふかしに付き合う日', at: [388, 330] } },
    { id: 'unasked', axis: 'care', q: 'その人が困っていそう。でも、何も頼まれていない。',
      a: { t: '先回りして手を打つ', line: '戸口に、傘が用意されました。', at: [172, 290] },
      b: { t: '頼まれるまで待つ', line: 'ドアが、少しだけ開きました。', at: [150, 250] } },
    { id: 'notice', axis: 'straight', q: '直したほうがいい点に気づいた。でも、聞かれてはいない。',
      a: { t: '聞かれたら言う', line: '本が一冊、伏せて置かれました。', at: [712, 320] },
      b: { t: '聞かれなくても言う', line: '柱時計が、動き出しました。', at: [292, 180] } },
    { id: 'away', axis: 'self', q: 'その人が留守のあいだに、決めることが出てきた。',
      a: { t: '帰ってくるまで待つ', line: '猫が、床に座って待っています。', at: [225, 440] },
      b: { t: '決めておいて、あとで知らせる', line: '鉢植えが、天井近くまで伸びました。', at: [815, 250] } },
    { id: 'hole', axis: 'today', q: 'その人の新しい計画に、穴がある。',
      a: { t: '良いところから話す', line: '窓の外が、星空になりました。', day: '良いところから話す日', at: [450, 170] },
      b: { t: '穴から話す', line: '窓の外で、雨が降りはじめました。', day: '穴から話す日', at: [450, 170] } },
    { id: 'again', axis: 'care', q: 'その人が、同じ失敗をまたしそう。',
      a: { t: '先に止める', line: '棚に、救急箱が置かれました。', at: [660, 165] },
      b: { t: 'やらせて、あとで一緒に振り返る', line: '壁に、ふたり分の写真が増えました。', at: [650, 70] } },
    { id: 'joy', axis: 'straight', q: 'その人が喜んで見せてくれたものに、間違いを見つけた。',
      a: { t: '一緒に喜んで、あとで言う', line: '花瓶に、花が咲きました。', at: [762, 140] },
      b: { t: 'その場で言う', line: '棚に、丸い鏡が置かれました。', at: [762, 150] } },
    { id: 'free', axis: 'self', q: '「好きにしていいよ」と言われた。',
      a: { t: '何をしてほしいか聞き返す', line: '壁に、地図が貼られました。', at: [215, 220] },
      b: { t: '自分で決めて動く', line: '模型の船が、できあがりました。', at: [782, 290] } },
    { id: 'unsure', axis: 'today', q: 'その人が、決めかねている。',
      a: { t: '選択肢を並べて選んでもらう', line: '机に、お菓子が三つ並びました。', day: '選択肢を並べる日', at: [505, 335] },
      b: { t: 'おすすめを1つに絞って勧める', line: '机に、りんごがひとつ置かれました。', day: 'ひとつに絞って勧める日', at: [505, 330] } },
    { id: 'fine', axis: 'care', q: 'その人が「大丈夫」と言った。でも、大丈夫には見えない。',
      a: { t: 'もう一度たずねる', line: '椅子に、毛布が掛かりました。', at: [300, 340] },
      b: { t: '言葉どおりに受け取る', line: '椅子が、もうひとつ並びました。', at: [610, 340] } },
    { id: 'against', axis: 'straight', q: 'その人が、もう決めたと言う。でも、自分は反対だ。',
      a: { t: '決めたことなら、黙って手伝う', line: '床に、敷物が広がりました。', at: [450, 500] },
      b: { t: '反対だと言ってから、手伝う', line: '天井から、鈴が下がりました。', at: [580, 120] } },
    { id: 'nice', axis: 'self', q: '「いい感じにやっといて」と頼まれた。',
      a: { t: '進める前に確認する', line: 'ドアの下に、手紙が届きました。', at: [110, 470] },
      b: { t: '自分で決めて、仕上げてから見せる', line: '壁に、絵が飾られました。', at: [868, 112] } },
  ];

  // 点数は1〜4。care は a の数＋1、straight と self は b の数＋1（骨格 v2.2 と同じ数え方）
  const AXES = [
    { key: 'care', count: 'a', low: '見守り', high: '世話焼き' },
    { key: 'straight', count: 'b', low: '包む', high: 'まっすぐ' },
    { key: 'self', count: 'b', low: '委ねる', high: '自走' },
  ];

  function score(answers) {
    if (!QUESTIONS.every((q) => answers[q.id] === 'a' || answers[q.id] === 'b')) throw new Error('12問ぶんの答えが必要です');
    const axes = AXES.map((x) => ({
      low: x.low, high: x.high,
      value: QUESTIONS.filter((q) => q.axis === x.key && answers[q.id] === x.count).length + 1,
    }));
    const [care, straight, self] = axes.map((x) => x.value >= 3);
    const typeNo = (care ? 0 : 4) + (straight ? 2 : 0) + (self ? 1 : 0) + 1;
    return {
      axes,
      s: axes.map((x) => x.value).join(''),
      typeNo,
      typeName: TYPES[typeNo - 1],
      today: QUESTIONS.filter((q) => q.axis === 'today').map((q) => q[answers[q.id]].day),
    };
  }

  // 呼び名は結果に出すだけ。伏せ字の「(名前)」は、入れなかったのと同じに扱う
  function cleanName(s) {
    const t = [...String(s).replace(/\s+/g, ' ').trim()].slice(0, 12).join('').trim();
    return /^[(（]名前[)）]$/.test(t) ? '' : t;
  }

  const api = { QUESTIONS, score, cleanName };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.MuseShindan = api;
})(typeof window !== 'undefined' ? window : globalThis);
