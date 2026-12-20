export const ASSET_BASE = 'https://tt-sensei.github.io/navi-character-/assets/web/fantasy';
export const BADGE_BASE = 'https://tt-sensei.github.io/edu-assets/assets/web';

export const CHARACTERS = [
  { id:'sora', name:'そら', job:'剣士', stand:'sora-swordsman.webp', action:'sora-swordsman' },
  { id:'riku', name:'りく', job:'忍者', stand:'riku-ninja.webp', action:'riku-ninja' },
  { id:'kai', name:'かい', job:'魔導士', stand:'kai-mage.webp', action:'kai-mage' },
  { id:'tsuki', name:'つき', job:'アーチャー', stand:'tsuki-archer.webp', action:'tsuki-archer' },
  { id:'nami', name:'なみ', job:'守護騎士', stand:'nami-guardian-knight.webp', action:'nami-knight' },
  { id:'saku', name:'さく', job:'僧侶', stand:'saku-cleric-healer.webp', action:'saku-cleric' }
];

// 2025年12月22日 内閣告示第4号の本表を表示形の基準にする。
// accepts はPC入力として受け付ける別つづり。表示用と判定用を分離している。
export const ROMAJI = {
  'あ':{show:'a', accepts:['a']}, 'い':{show:'i', accepts:['i']}, 'う':{show:'u', accepts:['u']}, 'え':{show:'e', accepts:['e']}, 'お':{show:'o', accepts:['o']},
  'か':{show:'ka', accepts:['ka']}, 'き':{show:'ki', accepts:['ki']}, 'く':{show:'ku', accepts:['ku','cu','qu']}, 'け':{show:'ke', accepts:['ke']}, 'こ':{show:'ko', accepts:['ko','co']},
  'さ':{show:'sa', accepts:['sa']}, 'し':{show:'shi', accepts:['shi','si','ci']}, 'す':{show:'su', accepts:['su']}, 'せ':{show:'se', accepts:['se','ce']}, 'そ':{show:'so', accepts:['so']},
  'た':{show:'ta', accepts:['ta']}, 'ち':{show:'chi', accepts:['chi','ti']}, 'つ':{show:'tsu', accepts:['tsu','tu']}, 'て':{show:'te', accepts:['te']}, 'と':{show:'to', accepts:['to']},
  'な':{show:'na', accepts:['na']}, 'に':{show:'ni', accepts:['ni']}, 'ぬ':{show:'nu', accepts:['nu']}, 'ね':{show:'ne', accepts:['ne']}, 'の':{show:'no', accepts:['no']},
  'は':{show:'ha', accepts:['ha']}, 'ひ':{show:'hi', accepts:['hi']}, 'ふ':{show:'fu', accepts:['fu','hu']}, 'へ':{show:'he', accepts:['he']}, 'ほ':{show:'ho', accepts:['ho']},
  'ま':{show:'ma', accepts:['ma']}, 'み':{show:'mi', accepts:['mi']}, 'む':{show:'mu', accepts:['mu']}, 'め':{show:'me', accepts:['me']}, 'も':{show:'mo', accepts:['mo']},
  'や':{show:'ya', accepts:['ya']}, 'ゆ':{show:'yu', accepts:['yu']}, 'よ':{show:'yo', accepts:['yo']},
  'ら':{show:'ra', accepts:['ra']}, 'り':{show:'ri', accepts:['ri']}, 'る':{show:'ru', accepts:['ru']}, 'れ':{show:'re', accepts:['re']}, 'ろ':{show:'ro', accepts:['ro']},
  'わ':{show:'wa', accepts:['wa']}, 'を':{show:'wo', accepts:['wo','o']}, 'ん':{show:'n', accepts:['n','nn']}, 'ー':{show:'-', accepts:['-']},
  'が':{show:'ga', accepts:['ga']}, 'ぎ':{show:'gi', accepts:['gi']}, 'ぐ':{show:'gu', accepts:['gu']}, 'げ':{show:'ge', accepts:['ge']}, 'ご':{show:'go', accepts:['go']},
  'ざ':{show:'za', accepts:['za']}, 'じ':{show:'ji', accepts:['ji','zi']}, 'ず':{show:'zu', accepts:['zu']}, 'ぜ':{show:'ze', accepts:['ze']}, 'ぞ':{show:'zo', accepts:['zo']},
  'だ':{show:'da', accepts:['da']}, 'ぢ':{show:'ji', accepts:['ji','zi','di']}, 'づ':{show:'zu', accepts:['zu','du']}, 'で':{show:'de', accepts:['de']}, 'ど':{show:'do', accepts:['do']},
  'ば':{show:'ba', accepts:['ba']}, 'び':{show:'bi', accepts:['bi']}, 'ぶ':{show:'bu', accepts:['bu']}, 'べ':{show:'be', accepts:['be']}, 'ぼ':{show:'bo', accepts:['bo']},
  'ぱ':{show:'pa', accepts:['pa']}, 'ぴ':{show:'pi', accepts:['pi']}, 'ぷ':{show:'pu', accepts:['pu']}, 'ぺ':{show:'pe', accepts:['pe']}, 'ぽ':{show:'po', accepts:['po']},
  'きゃ':{show:'kya', accepts:['kya']}, 'きゅ':{show:'kyu', accepts:['kyu']}, 'きょ':{show:'kyo', accepts:['kyo']},
  'しゃ':{show:'sha', accepts:['sha','sya']}, 'しゅ':{show:'shu', accepts:['shu','syu']}, 'しょ':{show:'sho', accepts:['sho','syo']},
  'ちゃ':{show:'cha', accepts:['cha','tya','cya']}, 'ちゅ':{show:'chu', accepts:['chu','tyu','cyu']}, 'ちょ':{show:'cho', accepts:['cho','tyo','cyo']},
  'にゃ':{show:'nya', accepts:['nya']}, 'にゅ':{show:'nyu', accepts:['nyu']}, 'にょ':{show:'nyo', accepts:['nyo']},
  'ひゃ':{show:'hya', accepts:['hya']}, 'ひゅ':{show:'hyu', accepts:['hyu']}, 'ひょ':{show:'hyo', accepts:['hyo']},
  'みゃ':{show:'mya', accepts:['mya']}, 'みゅ':{show:'myu', accepts:['myu']}, 'みょ':{show:'myo', accepts:['myo']},
  'りゃ':{show:'rya', accepts:['rya']}, 'りゅ':{show:'ryu', accepts:['ryu']}, 'りょ':{show:'ryo', accepts:['ryo']},
  'ぎゃ':{show:'gya', accepts:['gya']}, 'ぎゅ':{show:'gyu', accepts:['gyu']}, 'ぎょ':{show:'gyo', accepts:['gyo']},
  'じゃ':{show:'ja', accepts:['ja','jya','zya']}, 'じゅ':{show:'ju', accepts:['ju','jyu','zyu']}, 'じょ':{show:'jo', accepts:['jo','jyo','zyo']},
  'びゃ':{show:'bya', accepts:['bya']}, 'びゅ':{show:'byu', accepts:['byu']}, 'びょ':{show:'byo', accepts:['byo']},
  'ぴゃ':{show:'pya', accepts:['pya']}, 'ぴゅ':{show:'pyu', accepts:['pyu']}, 'ぴょ':{show:'pyo', accepts:['pyo']}
};

export const KANA_RANGES = {
  vowels:['あ','い','う','え','お'],
  kToN:['か','き','く','け','こ','さ','し','す','せ','そ','た','ち','つ','て','と','な','に','ぬ','ね','の'],
  hToW:['は','ひ','ふ','へ','ほ','ま','み','む','め','も','や','ゆ','よ','ら','り','る','れ','ろ','わ','を'],
  voiced:['が','ぎ','ぐ','げ','ご','ざ','じ','ず','ぜ','ぞ','だ','ぢ','づ','で','ど','ば','び','ぶ','べ','ぼ','ぱ','ぴ','ぷ','ぺ','ぽ'],
  small:['きゃ','きゅ','きょ','しゃ','しゅ','しょ','ちゃ','ちゅ','ちょ','にゃ','にゅ','にょ','ひゃ','ひゅ','ひょ','みゃ','みゅ','みょ','りゃ','りゅ','りょ','ぎゃ','ぎゅ','ぎょ','じゃ','じゅ','じょ','びゃ','びゅ','びょ','ぴゃ','ぴゅ','ぴょ','ん','きって','ざっし','がっこう']
};

export const WORDS = [
  // やさしい（50語）
  {kana:'ねこ', level:'easy', theme:'どうぶつ'}, {kana:'いぬ', level:'easy', theme:'どうぶつ'}, {kana:'すし', level:'easy', theme:'たべもの'}, {kana:'そら', level:'easy', theme:'しぜん'}, {kana:'うみ', level:'easy', theme:'しぜん'},
  {kana:'やま', level:'easy', theme:'しぜん'}, {kana:'かさ', level:'easy', theme:'もの'}, {kana:'ほし', level:'easy', theme:'しぜん'}, {kana:'みず', level:'easy', theme:'しぜん'}, {kana:'くも', level:'easy', theme:'しぜん'},
  {kana:'はな', level:'easy', theme:'しぜん'}, {kana:'たこ', level:'easy', theme:'どうぶつ'}, {kana:'あめ', level:'easy', theme:'しぜん'}, {kana:'ゆき', level:'easy', theme:'しぜん'}, {kana:'つき', level:'easy', theme:'しぜん'},
  {kana:'かぜ', level:'easy', theme:'しぜん'}, {kana:'もり', level:'easy', theme:'しぜん'}, {kana:'かわ', level:'easy', theme:'しぜん'}, {kana:'さくら', level:'easy', theme:'しぜん'}, {kana:'いえ', level:'easy', theme:'まち'},
  {kana:'まち', level:'easy', theme:'まち'}, {kana:'はし', level:'easy', theme:'まち'}, {kana:'へや', level:'easy', theme:'いえ'}, {kana:'いす', level:'easy', theme:'いえ'}, {kana:'ほん', level:'easy', theme:'がっこう'},
  {kana:'かみ', level:'easy', theme:'がっこう'}, {kana:'くつ', level:'easy', theme:'もの'}, {kana:'ぼうし', level:'easy', theme:'もの'}, {kana:'てぶくろ', level:'easy', theme:'もの'}, {kana:'もも', level:'easy', theme:'たべもの'},
  {kana:'なし', level:'easy', theme:'たべもの'}, {kana:'ぶどう', level:'easy', theme:'たべもの'}, {kana:'みかん', level:'easy', theme:'たべもの'}, {kana:'すいか', level:'easy', theme:'たべもの'}, {kana:'とまと', level:'easy', theme:'たべもの'},
  {kana:'たまご', level:'easy', theme:'たべもの'}, {kana:'さとう', level:'easy', theme:'たべもの'}, {kana:'しお', level:'easy', theme:'たべもの'}, {kana:'うさぎ', level:'easy', theme:'どうぶつ'}, {kana:'かめ', level:'easy', theme:'どうぶつ'},
  {kana:'とり', level:'easy', theme:'どうぶつ'}, {kana:'さる', level:'easy', theme:'どうぶつ'}, {kana:'くま', level:'easy', theme:'どうぶつ'}, {kana:'しか', level:'easy', theme:'どうぶつ'}, {kana:'うし', level:'easy', theme:'どうぶつ'},
  {kana:'うま', level:'easy', theme:'どうぶつ'}, {kana:'ひつじ', level:'easy', theme:'どうぶつ'}, {kana:'ぶた', level:'easy', theme:'どうぶつ'}, {kana:'ねずみ', level:'easy', theme:'どうぶつ'}, {kana:'かえる', level:'easy', theme:'どうぶつ'},
  // ふつう（50語）
  {kana:'くるま', level:'normal', theme:'のりもの'}, {kana:'たぬき', level:'normal', theme:'どうぶつ'}, {kana:'でんしゃ', level:'normal', theme:'のりもの'}, {kana:'さかな', level:'normal', theme:'どうぶつ'}, {kana:'ともだち', level:'normal', theme:'がっこう'},
  {kana:'ひまわり', level:'normal', theme:'しぜん'}, {kana:'かがみ', level:'normal', theme:'いえ'}, {kana:'じてんしゃ', level:'normal', theme:'のりもの'}, {kana:'きつね', level:'normal', theme:'どうぶつ'}, {kana:'しんぶん', level:'normal', theme:'もの'},
  {kana:'りんご', level:'normal', theme:'たべもの'}, {kana:'にわとり', level:'normal', theme:'どうぶつ'}, {kana:'せんせい', level:'normal', theme:'がっこう'}, {kana:'がくせい', level:'normal', theme:'がっこう'}, {kana:'としょかん', level:'normal', theme:'がっこう'},
  {kana:'たいいくかん', level:'normal', theme:'がっこう'}, {kana:'こうえん', level:'normal', theme:'まち'}, {kana:'ひこうき', level:'normal', theme:'のりもの'}, {kana:'ふね', level:'normal', theme:'のりもの'}, {kana:'ばす', level:'normal', theme:'のりもの'},
  {kana:'いしゃ', level:'normal', theme:'しごと'}, {kana:'かんごし', level:'normal', theme:'しごと'}, {kana:'けいさつ', level:'normal', theme:'しごと'}, {kana:'あさごはん', level:'normal', theme:'たべもの'}, {kana:'ひるごはん', level:'normal', theme:'たべもの'},
  {kana:'ばんごはん', level:'normal', theme:'たべもの'}, {kana:'おにぎり', level:'normal', theme:'たべもの'}, {kana:'やさい', level:'normal', theme:'たべもの'}, {kana:'くだもの', level:'normal', theme:'たべもの'}, {kana:'いちご', level:'normal', theme:'たべもの'},
  {kana:'めろん', level:'normal', theme:'たべもの'}, {kana:'れもん', level:'normal', theme:'たべもの'}, {kana:'きゅうり', level:'normal', theme:'たべもの'}, {kana:'とうもろこし', level:'normal', theme:'たべもの'}, {kana:'かぼちゃ', level:'normal', theme:'たべもの'},
  {kana:'じゃがいも', level:'normal', theme:'たべもの'}, {kana:'たまねぎ', level:'normal', theme:'たべもの'}, {kana:'ほうれんそう', level:'normal', theme:'たべもの'}, {kana:'きのこ', level:'normal', theme:'たべもの'}, {kana:'たけのこ', level:'normal', theme:'たべもの'},
  {kana:'あたま', level:'normal', theme:'からだ'}, {kana:'かお', level:'normal', theme:'からだ'}, {kana:'みみ', level:'normal', theme:'からだ'}, {kana:'くち', level:'normal', theme:'からだ'}, {kana:'あし', level:'normal', theme:'からだ'},
  {kana:'ゆび', level:'normal', theme:'からだ'}, {kana:'かた', level:'normal', theme:'からだ'}, {kana:'せなか', level:'normal', theme:'からだ'}, {kana:'おなか', level:'normal', theme:'からだ'}, {kana:'こころ', level:'normal', theme:'からだ'},
  // むずかしい（50語：促音・拗音・長音・ん）
  {kana:'きって', level:'hard', theme:'もの'}, {kana:'がっこう', level:'hard', theme:'がっこう'}, {kana:'きょうしつ', level:'hard', theme:'がっこう'}, {kana:'しゃしん', level:'hard', theme:'もの'}, {kana:'ざっし', level:'hard', theme:'もの'},
  {kana:'ちょきん', level:'hard', theme:'もの'}, {kana:'りょこう', level:'hard', theme:'まち'}, {kana:'きゅうしょく', level:'hard', theme:'がっこう'}, {kana:'ちょうちょ', level:'hard', theme:'どうぶつ'}, {kana:'はっぴょう', level:'hard', theme:'がっこう'},
  {kana:'しゅくだい', level:'hard', theme:'がっこう'}, {kana:'じゃんけん', level:'hard', theme:'あそび'}, {kana:'きっぷ', level:'hard', theme:'のりもの'}, {kana:'いっしょ', level:'hard', theme:'ことば'}, {kana:'しっかり', level:'hard', theme:'ことば'},
  {kana:'びっくり', level:'hard', theme:'ことば'}, {kana:'ずっと', level:'hard', theme:'ことば'}, {kana:'もっと', level:'hard', theme:'ことば'}, {kana:'やっぱり', level:'hard', theme:'ことば'}, {kana:'がっき', level:'hard', theme:'おんがく'},
  {kana:'にっぽん', level:'hard', theme:'ちめい'}, {kana:'ほっかいどう', level:'hard', theme:'ちめい'}, {kana:'とうきょう', level:'hard', theme:'ちめい'}, {kana:'きょうと', level:'hard', theme:'ちめい'}, {kana:'おおさか', level:'hard', theme:'ちめい'},
  {kana:'さっぽろ', level:'hard', theme:'ちめい'}, {kana:'おきなわ', level:'hard', theme:'ちめい'}, {kana:'らーめん', level:'hard', theme:'たべもの'}, {kana:'かれー', level:'hard', theme:'たべもの'}, {kana:'こーひー', level:'hard', theme:'たべもの'},
  {kana:'けーき', level:'hard', theme:'たべもの'}, {kana:'じゅーす', level:'hard', theme:'たべもの'}, {kana:'ちーず', level:'hard', theme:'たべもの'}, {kana:'ばたー', level:'hard', theme:'たべもの'}, {kana:'よーぐると', level:'hard', theme:'たべもの'},
  {kana:'ちょこれーと', level:'hard', theme:'たべもの'}, {kana:'しょうがっこう', level:'hard', theme:'がっこう'}, {kana:'ちゅうがっこう', level:'hard', theme:'がっこう'}, {kana:'きょうかしょ', level:'hard', theme:'がっこう'}, {kana:'おんがく', level:'hard', theme:'がっこう'},
  {kana:'たいいく', level:'hard', theme:'がっこう'}, {kana:'どうとく', level:'hard', theme:'がっこう'}, {kana:'とんぼ', level:'hard', theme:'どうぶつ'}, {kana:'てんとうむし', level:'hard', theme:'どうぶつ'}, {kana:'かまきり', level:'hard', theme:'どうぶつ'},
  {kana:'くわがた', level:'hard', theme:'どうぶつ'}, {kana:'かぶとむし', level:'hard', theme:'どうぶつ'}, {kana:'ほたる', level:'hard', theme:'どうぶつ'}, {kana:'ふくろう', level:'hard', theme:'どうぶつ'}, {kana:'ぺんぎん', level:'hard', theme:'どうぶつ'},
];

const BADGE_IMAGES = [
  'badges/common/first-step','badges/common/clear','badges/common/combo','badges/common/speed','badges/common/accuracy',
  'badges/common/challenger','badges/common/keep-going','badges/common/comeback','badges/common/growth','badges/common/mastery',
  'badges/common/practice-master','badges/common/review-master','badges/common/new-skill','badges/common/never-give-up','badges/common/new-skill',
  'badges/japanese/language-rhythm','badges/japanese/word-sprout','badges/japanese/word-tree','badges/japanese/word-weaver','badges/japanese/words-connect',
  'collections/fantasy/common/dragon','collections/fantasy/common/fairy','collections/fantasy/common/golem','collections/fantasy/common/griffin','collections/fantasy/common/phoenix'
];

const specials = [
  ['first-battle','はじめの一歩','初めてバトルを終える','plays',1],
  ['kana-clear','かなの剣','かなバトルを終える','mode:kana',1],
  ['word-clear','ことばの連撃','ことばバトルを終える','mode:word',1],
  ['master-clear','思い出す力','マスターバトルを終える','mode:master',1],
  ['combo-10','10コンボ','最大10コンボを達成','combo',10],
  ['combo-20','20コンボ','最大20コンボを達成','combo',20],
  ['no-damage','鉄壁','ノーダメージで終える','noDamage',1],
  ['retry-clear','学び直しの星','ヒント後に自力で克服','retryClear',1],
  ['sokuon-10','つまる音名人','促音を10回成功','sokuon',10],
  ['youon-10','小さいやゆよ名人','拗音を10回成功','youon',10],
  ['record','記録更新','ハイスコアを更新','records',1]
];

export const BADGES = [
  ...specials.map((b,i)=>({id:b[0],name:b[1],desc:b[2],metric:b[3],need:b[4],image:`${BADGE_BASE}/${BADGE_IMAGES[i% BADGE_IMAGES.length]}/badge.webp`})),
  ...Array.from({length:139},(_,i)=>{
    const need=(i+1)*100;
    return {id:`keys-${need}`,name:`${need}キーの足あと`,desc:`正しい入力を累計${need}キー`,metric:'totalKeys',need,image:`${BADGE_BASE}/${BADGE_IMAGES[(i+11)%BADGE_IMAGES.length]}/badge.webp`};
  })
];

export const MODE_INFO = {
  kana:{name:'かなバトル',desc:'ローマ字を見ながら文字を打とう'},
  word:{name:'ことばバトル',desc:'ローマ字を見ながら言葉を打とう'},
  master:{name:'マスターバトル',desc:'ローマ字を見ないで挑戦！'},
  grandmaster:{name:'グランドマスター',desc:'文章をローマ字あり／なしで挑戦！'}
};
