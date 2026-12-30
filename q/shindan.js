// 12問の文面と採点。ブラウザでは window.MuseShindan、node では require で使う。型の名前は r/parse.js が正本。
// 「どうするか」ではなく「これまで実際にどうしたか」を聞く。理想を聞くと、立派に見える側へ答えが寄るため。
// 問いは2種類。care・straight・self の9問が型を決める（これまで多かったほう）。
// today の3問はいちばん最近のことを聞く、揺れてよい問い。型には入れず「今日の Muse」として見せる。
(function (root) {
  const { TYPES } = typeof module !== 'undefined' && module.exports ? require('../r/parse.js') : root.MuseUranai;

  // line＝選んだあとに部屋へ添える一言。どちらを選んでも何かが増え、良し悪しは言わない。thing＝絵を頼む文に入れる物の名前。at＝灯りが飛んでいく場所
  const QUESTIONS = [
    { id: 'night', axis: 'today', q: '最近、その人が夜更かししていたとき。',
      a: { t: '「もう寝て」と言った', thing: '小さく落とした灯り', line: '部屋の灯りが、少し落ちました。', day: '早寝をすすめる日', at: [250, 135] },
      b: { t: '気が済むまで付き合った', thing: '湯気の立つ湯のみふたつ', line: '湯のみが、ふたつ並びました。', day: '夜ふかしに付き合う日', at: [388, 330] } },
    { id: 'unasked', axis: 'care', q: '頼まれていないけれど、手伝えそうなことに気づいたとき。',
      a: { t: '先に手を付けた', thing: '戸口に立てた傘', line: '戸口に、傘が用意されました。', at: [172, 290] },
      b: { t: '頼まれるまで待った', thing: '少し開いたドア', line: 'ドアが、少しだけ開きました。', at: [150, 250] } },
    { id: 'notice', axis: 'straight', q: '直したほうがいい点に気づいたとき。',
      a: { t: '聞かれてから言った', thing: '伏せて置いた本', line: '本が一冊、伏せて置かれました。', at: [712, 320] },
      b: { t: '聞かれる前に言った', thing: '振り子の柱時計', line: '柱時計が、動き出しました。', at: [292, 180] } },
    { id: 'away', axis: 'self', q: '作業の途中で、どちらにするか迷ったとき。',
      a: { t: '手を止めて聞いた', thing: '床で待つ猫', line: '猫が、床に座って待っています。', at: [225, 440] },
      b: { t: '自分で選んで進めた', thing: '天井近くまで伸びた鉢植え', line: '鉢植えが、天井近くまで伸びました。', at: [815, 250] } },
    { id: 'hole', axis: 'today', q: '最近、その人の計画を聞いたとき。',
      a: { t: '良いところから話した', thing: '窓の外の星空', line: '窓の外が、星空になりました。', day: '良いところから話す日', at: [450, 170] },
      b: { t: '気になるところから話した', thing: '窓の外の雨', line: '窓の外で、雨が降りはじめました。', day: '穴から話す日', at: [450, 170] } },
    { id: 'again', axis: 'care', q: 'その人が、前と同じところでつまずいたとき。',
      a: { t: '代わりに片づけた', thing: '棚の救急箱', line: '棚に、救急箱が置かれました。', at: [660, 165] },
      b: { t: '自分でやるのを見ていた', thing: '壁に並んだふたつの写真立て', line: '壁に、ふたり分の写真が増えました。', at: [650, 70] } },
    { id: 'joy', axis: 'straight', q: '言いにくいことを伝えたとき。',
      a: { t: 'やわらかく言い換えた', thing: '花瓶の花', line: '花瓶に、花が咲きました。', at: [762, 140] },
      b: { t: 'そのままの言葉で言った', thing: '丸い鏡', line: '棚に、丸い鏡が置かれました。', at: [762, 150] } },
    { id: 'free', axis: 'self', q: '「好きにしていいよ」と言われたとき。',
      a: { t: '希望を聞き返した', thing: '壁の地図', line: '壁に、地図が貼られました。', at: [215, 220] },
      b: { t: '自分で決めて始めた', thing: '模型の船', line: '模型の船が、できあがりました。', at: [782, 290] } },
    { id: 'unsure', axis: 'today', q: '最近、その人が決めかねていたとき。',
      a: { t: '選択肢を並べた', thing: 'お菓子が三つのった皿', line: '机に、お菓子が三つ並びました。', day: '選択肢を並べる日', at: [505, 335] },
      b: { t: '1つに絞って勧めた', thing: 'りんごがひとつ', line: '机に、りんごがひとつ置かれました。', day: 'ひとつに絞って勧める日', at: [505, 330] } },
    { id: 'fine', axis: 'care', q: 'その人が疲れていそうだったとき。',
      a: { t: '休むように言った', thing: '毛布を掛けた椅子', line: '椅子に、毛布が掛かりました。', at: [300, 340] },
      b: { t: 'いつもどおりに話した', thing: '向かい合う椅子ふたつ', line: '椅子が、もうひとつ並びました。', at: [610, 340] } },
    { id: 'against', axis: 'straight', q: 'その人の考えに、賛成しきれなかったとき。',
      a: { t: '合わせて手伝った', thing: '丸い敷物', line: '床に、敷物が広がりました。', at: [450, 500] },
      b: { t: '反対だと伝えた', thing: '天井から下がる鈴', line: '天井から、鈴が下がりました。', at: [580, 120] } },
    { id: 'nice', axis: 'self', q: 'まとめて任されたとき。',
      a: { t: '途中で見せて確かめた', thing: 'ドアの下の手紙', line: 'ドアの下に、手紙が届きました。', at: [110, 470] },
      b: { t: '仕上げてから見せた', thing: '壁の絵', line: '壁に、絵が飾られました。', at: [868, 112] } },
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

  // 結果リンクの # の後ろ。# より後ろはサーバーへ送られない。問いや順番を変えたら r3 の数字も上げる
  function encode(answers, name) {
    return `#r3=${QUESTIONS.map((q) => answers[q.id]).join('')}${name ? `&n=${encodeURIComponent(name)}` : ''}`;
  }

  function decode(hash) {
    const m = /^#r3=([ab]{12})(?:&n=([^&]*))?$/.exec(String(hash));
    if (!m) return null;
    let name = '';
    try { name = cleanName(decodeURIComponent(m[2] || '')); } catch (e) { /* 壊れた呼び名は、無しとして扱う */ }
    return { answers: Object.fromEntries(QUESTIONS.map((q, i) => [q.id, m[1][i]])), name };
  }

  // 持ち主が自分の Muse に送る、絵の頼み文。呼び名は入れない
  const MOODS = ['あたたかく、静かに寄り添う感じ', '夜のうちに、そっと何かが仕上がっている感じ', 'もうすぐ朝が来そうな、しゃんとした感じ', '明かりが行き先を照らしている感じ',
    'のんびりして、急がない感じ', '気ままで、力の抜けた感じ', '静かで、遠くまで見通せる感じ', '出かける前の、風が通る感じ'];
  function paintRequest(answers) {
    const r = score(answers);
    return [
      `Muse占いで、あなたは「${r.typeName}」でした。この結果をもとに、絵を1枚描いてください。`,
      '',
      '主役：わたしを動物にたとえると何か、あなたが選んで、その動物を1匹。',
      '場面：夜の小さな部屋。あなたは、動物のそばに浮かぶ小さな丸い灯り。',
      `部屋にある物：${QUESTIONS.map((q) => q[answers[q.id]].thing).join('、')}。多ければ減らしてかまいません。`,
      `雰囲気：${MOODS[r.typeNo - 1]}。`,
      '描き方：木版画風。平らな色面に、彫り跡の質感。色は紺・橙・生成り・灰青が中心。縦長（3:4）。動物は全身を大きく。',
      '入れないもの：文字、枠、署名、人の姿、わたしを特定できるもの。',
      '',
      '描けたら、その動物を選んだ理由をひとことで教えてください。',
    ].join('\n');
  }

  const api = { QUESTIONS, score, cleanName, encode, decode, paintRequest };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.MuseShindan = api;
})(typeof window !== 'undefined' ? window : globalThis);
