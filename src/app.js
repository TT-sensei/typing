import { ASSET_BASE, BADGES, CHARACTERS, KANA_RANGES, MODE_INFO, WORDS } from './data.js';
import { SENTENCES } from './sentence-data.js';
import { BATTLE_BACKGROUNDS, MONSTER_POOLS } from './monster-data.js';
import { makeQuestion, typeKey } from './romaji.js';
import { Storage, enqueueReview, recordQuestion, reviewSuccess } from './storage.js';
import { AudioSystem } from './audio.js';

const app=document.querySelector('#app');
let data=Storage.load();
const audio=new AudioSystem(data.sound);
let setup={mode:'kana',character:data.selectedCharacter,range:'vowels',grandmasterRomaji:true};
let game=null;
let lastBackground='';

const escapeHtml=(s)=>String(s).replace(/[&<>'"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c]));
const characterById=id=>CHARACTERS.find(c=>c.id===id)||CHARACTERS[0];
const charUrl=(c,state='stand')=> state==='stand' ? `${ASSET_BASE}/${c.stand}` : `${ASSET_BASE}/${state}/${c.action}-${state}.webp`;
const monsterUrl=monster=>`${ASSET_BASE}/monsters/${monster.category==='evolved'?'zako-evolved':monster.category}/${monster.id}.webp`;
const beginnerProgress=()=>data.beginnerProgress||{lesson:0,step:0,completed:[]};
function weakEntries(limit=20){
  return Object.entries(data.romajiStats||{}).map(([key,stat])=>{
    const attempts=stat.attempts||0, successes=stat.successes||0, hints=stat.hints||0;
    const rate=attempts?successes/attempts:1;
    return {key,kana:stat.kana||key,attempts,successes,hints,rate,score:(1-rate)*80+hints*8+Math.min(15,attempts)};
  }).filter(x=>x.attempts&&(x.rate<.85||x.hints)).sort((a,b)=>b.score-a.score).slice(0,limit);
}
function roadSteps(){
  const bp=beginnerProgress();
  const done=[(bp.completed||[]).length>=7,data.modePlays.kana>0,data.modePlays.word>0,data.modePlays.master>0,data.modePlays.grandmaster>0];
  const labels=['練習','かな','ことば','マスター','グランド'];
  const next=done.findIndex(x=>!x);
  return labels.map((label,i)=>({label,done:done[i],next:i===next}));
}

function rangeOptions(mode) {
  if(mode==='grandmaster') return [['all','ランダムに出題']];
  if(mode==='kana') return [
    ['vowels','母音（あいうえお）｜練習'],['kToN','か行〜な行'],['hToW','は行〜わ行'],
    ['voiced','濁音・半濁音（点と丸）'],['small','小さい「や・ゆ・よ」／「っ」／「ん」'],['all','ぜんぶ']
  ];
  return [['easy','やさしい'],['normal','ふつう'],['hard','むずかしい'],['all','ぜんぶ']];
}

function renderStart() {
  game?.destroy(); game=null;
  const acquired=new Set(data.badges);
  const training=trainingQuestions();
  app.innerHTML=`
    <section class="screen start-screen">
      <div class="start-shell">
        <header class="hero">
          <div class="hero-copy"><p class="eyebrow">NAVI FANTASY</p><h1>ローマ字<br>タイピングバトル</h1><p>見て、打って、覚える。きみの入力が攻撃になる！</p></div>
          <img class="hero-art" src="${ASSET_BASE}/groups/group-fantasy-battle.webp" alt="" aria-hidden="true">
        </header>
        <div class="toolbar">
          <span class="total-record">累計 ${data.totals.totalKeys.toLocaleString()} キー</span>
          <span class="toolbar-actions"><button class="sound-button" id="open-record">📖 学習の記録</button><button class="sound-button" id="sound-toggle" aria-pressed="${data.sound}">${data.sound?'🔊 音 ON':'🔇 音 OFF'}</button></span>
        </div>
        <nav class="roadmap" aria-label="上達の道すじ">${roadSteps().map((step,i)=>`<span class="road-step ${step.done?'done':''} ${step.next?'next':''}"><b>${step.done?'✓':i+1}</b>${step.label}${step.next?'<small>おすすめ</small>':''}</span>${i<4?'<span class="road-arrow" aria-hidden="true">→</span>':''}`).join('')}</nav>
        <div class="mode-grid practice-grid" aria-label="練習を選ぶ">
          <button class="mode-card practice-card" id="start-practice"><span class="mode-label">練習</span><span class="mode-desc">ホームポジションからタイピングの基本を練習</span><span class="best">${(beginnerProgress().completed||[]).length>=7?'全部できたよ！もう一度':beginnerProgress().lesson>0||beginnerProgress().step>0?`つづきから（ステップ${(beginnerProgress().lesson||0)+1}）`:'基本からスタート'}</span></button>
          <button class="mode-card weakness-card" id="start-training"><span class="mode-label">苦手特訓</span><span class="mode-desc">${training.fallback?'まずは基礎からスタート':`苦手候補 ${training.weakCount}こを仲間と特訓`}</span><span class="best">時間制限なし</span></button>
        </div>
        <p class="section-label battle-section-label">バトルを選ぶ</p>
        <div class="mode-grid battle-grid" aria-label="バトルを選ぶ">
          ${Object.entries(MODE_INFO).map(([id,m])=>`<button class="mode-card" data-mode="${id}" aria-pressed="${setup.mode===id}"><span class="mode-label">${m.name}</span><span class="mode-desc">${m.desc}</span><span class="best">BEST ${data.bests[id].score.toLocaleString()}</span></button>`).join('')}
        </div>
        <section class="setup-panel">
          <div class="setup-row">
            <div><span class="section-label">主人公をえらぶ</span><div class="characters">
              ${CHARACTERS.map(c=>`<button class="character" data-character="${c.id}" aria-label="${c.name}・${c.job}" aria-pressed="${setup.character===c.id}"><img src="${charUrl(c)}" alt=""><span>${c.name}｜${c.job}</span></button>`).join('')}
            </div></div>
            <div class="range-picker">
              <span class="section-label">${setup.mode==='grandmaster'?'ローマ字表示':'学習する範囲'}</span>
              ${setup.mode==='grandmaster'
                ? `<div class="range-options" aria-label="ローマ字表示">${[['shown','ローマ字あり'],['hidden','ローマ字なし']].map(([v,l])=>`<button type="button" class="range-card" data-grandmaster-romaji="${v}" aria-pressed="${setup.grandmasterRomaji===(v==='shown')}"><span class="range-card-title">${l}</span></button>`).join('')}</div>`
                : `<div class="range-options" aria-label="学習する範囲">${rangeOptions(setup.mode).map(([v,l])=>{const parts=l.split('｜');return `<button type="button" class="range-card" data-range="${v}" aria-pressed="${setup.range===v}"><span class="range-card-title">${escapeHtml(parts[0])}</span>${parts[1]?`<span class="range-card-note">${escapeHtml(parts[1])}</span>`:''}</button>`;}).join('')}</div>`}
            </div>
          </div>
          <button class="start-button" id="start-game">${setup.mode==='grandmaster'?'120秒バトル START!':'60秒バトル START!'}</button>
        </section>

        <details class="collection">
          <summary><span>🏅 バッジコレクション</span><span>${acquired.size} / ${BADGES.length}</span></summary>
          <div class="badge-grid">${BADGES.map(b=>{const got=acquired.has(b.id);return `<div class="badge ${got?'':'locked'}" title="${escapeHtml(b.desc)}"><div class="badge-frame">${got?`<img loading="lazy" src="${b.image}" alt="${escapeHtml(b.name)}">`:'<span class="badge-silhouette" aria-hidden="true">?</span>'}</div><span class="badge-name">${got?escapeHtml(b.name):'？？？'}</span></div>`;}).join('')}</div>
        </details>
      </div>
    </section>`;

  app.querySelectorAll('[data-mode]').forEach(btn=>btn.onclick=()=>{
    setup.mode=btn.dataset.mode;
    setup.range=setup.mode==='kana'?'vowels':setup.mode==='grandmaster'?'all':'easy';
    renderStart();
  });
  app.querySelectorAll('[data-character]').forEach(btn=>btn.onclick=()=>{ setup.character=btn.dataset.character; data.selectedCharacter=setup.character; Storage.save(data); renderStart(); });
  if(setup.mode==='grandmaster') {
    app.querySelectorAll('[data-grandmaster-romaji]').forEach(btn=>btn.onclick=()=>{ setup.grandmasterRomaji=btn.dataset.grandmasterRomaji==='shown'; renderStart(); });
  } else {
    app.querySelectorAll('[data-range]').forEach(btn=>btn.onclick=()=>{ setup.range=btn.dataset.range; renderStart(); });
  }
  app.querySelector('#sound-toggle').onclick=()=>{ data.sound=!data.sound; audio.setEnabled(data.sound); Storage.save(data); renderStart(); };
  app.querySelector('#start-game').onclick=()=>{ audio.ensure(); startGame(); };
  app.querySelector('#start-practice').onclick=()=>{ const bp=beginnerProgress(); window.location.href=`beginner/?lesson=${bp.lesson||0}&step=${bp.step||0}`; };
  app.querySelector('#open-record').onclick=()=>renderRecord();
  app.querySelector('#start-training').onclick=()=>{ audio.ensure(); startTraining({...training,modeLabel:'苦手特訓',startMessage:training.fallback?'基礎からスタート！':'苦手をいっしょに克服しよう！'}); };
}

function questionPool() {
  if(setup.mode==='kana') {
    const keys=setup.range==='all' ? Object.keys(KANA_RANGES).flatMap(k=>KANA_RANGES[k]) : KANA_RANGES[setup.range];
    return [...new Set(keys)].map(k=>makeQuestion(k,{kind:'kana'}));
  }
  if(setup.mode==='grandmaster') return SENTENCES.map(s=>makeQuestion(s.kana,{kind:'sentence',text:s.text}));
  const words=WORDS.filter(w=>setup.range==='all'||w.level===setup.range).map(w=>makeQuestion(w.kana,{kind:'word',level:w.level,theme:w.theme}));
  if(setup.mode==='master'&&(setup.range==='hard'||setup.range==='all')) {
    const shortSentences=SENTENCES.filter(s=>s.kana.length>=7&&s.kana.length<=16).map(s=>makeQuestion(s.kana,{kind:'sentence',text:s.text}));
    return [...words,...shortSentences];
  }
  return words;
}

function trainingQuestions() {
  const allKana=[...new Set([...Object.values(KANA_RANGES).flat(),...WORDS.map(w=>w.kana)])];
  const all=allKana.map(kana=>makeQuestion(kana,{kind:'training'}));
  const byKana=new Map(all.map(q=>[q.kana,q]));
  const byDisplay=new Map(all.map(q=>[q.display,q]));
  const picked=new Map();

  for(const item of data.reviewQueue) {
    const q=byKana.get(item.kana)||makeQuestion(item.kana,{kind:'training'});
    picked.set(q.id,{q,score:100+(item.needs||0)*10});
  }
  for(const [display,stat] of Object.entries(data.romajiStats)) {
    const attempts=stat.attempts||0;
    if(!attempts) continue;
    const rate=(stat.successes||0)/attempts;
    if(rate>=.85 && !(stat.hints||0)) continue;
    const q=(stat.kana&&byKana.get(stat.kana))||byDisplay.get(display);
    if(!q) continue;
    const score=(1-rate)*80+(stat.hints||0)*8+Math.min(15,attempts);
    const old=picked.get(q.id);
    if(!old||score>old.score) picked.set(q.id,{q,score});
  }

  const weak=[...picked.values()].sort((a,b)=>b.score-a.score).slice(0,20).map(x=>x.q);
  if(weak.length) return {pool:weak,weakCount:weak.length,fallback:false};
  const basics=['し','ち','つ','ふ','じ','しゃ','ちゃ','きって','がっこう','でんしゃ'];
  return {pool:basics.map(kana=>makeQuestion(kana,{kind:'training'})),weakCount:0,fallback:true};
}

function startGame() {
  const character=characterById(setup.character);
  preloadBattleAssets(character);
  game=new Battle({mode:setup.mode,range:setup.range,character,pool:questionPool(),showRomaji:setup.mode==='grandmaster'?setup.grandmasterRomaji:setup.mode!=='master'});
  game.render();
  game.countdown();
}

function startTraining(selection=trainingQuestions()) {
  const character=characterById(setup.character);
  const partners=CHARACTERS.filter(c=>c.id!==character.id);
  const partner=partners[Math.floor(Math.random()*partners.length)];
  preloadBattleAssets(character);
  preloadBattleAssets(partner);
  game=new Training({character,partner,...selection});
  game.render();
}

function preloadBattleAssets(character) {
  ['stand','attack','damage','special'].forEach(state=>{const image=new Image();image.decoding='async';image.src=charUrl(character,state);});
}

function shuffled(items) {
  const result=[...items];
  for(let i=result.length-1;i>0;i--) {
    const j=Math.floor(Math.random()*(i+1));
    [result[i],result[j]]=[result[j],result[i]];
  }
  return result;
}

class Training {
  constructor(config) {
    Object.assign(this,config);
    this.queue=shuffled(this.pool); this.index=0; this.seen={}; this.question=null; this.typed='';
    this.correctKeys=0; this.mistypes=0; this.clears=0; this.streak=0; this.rescues=0; this.overcome=[]; this.practiced=new Map();
    this.guided=false; this.rescued=false; this.questionMisses=0; this.running=true; this.locked=false; this.timer=0;
    this.keyHandler=e=>this.onKey(e);
  }
  render() {
    const background=BATTLE_BACKGROUNDS[Math.floor(Math.random()*BATTLE_BACKGROUNDS.length)]||BATTLE_BACKGROUNDS[0];
    app.innerHTML=`<section class="screen battle-screen training-screen">
      <header class="hud training-hud">
        <div class="hud-stat"><span class="hud-label">MODE</span><span class="hud-value">${this.modeLabel||'苦手特訓'}</span></div>
        <div class="hud-stat"><span class="hud-label">CLEAR</span><span id="training-clears" class="hud-value">0</span></div>
        <div class="hud-stat"><span class="hud-label">れんぞく</span><span id="training-streak" class="hud-value">0</span></div>
        <div class="hud-stat"><span class="hud-label">もんだい</span><span class="hud-value">${this.pool.length}こ</span></div>
      </header>
      <div class="arena training-arena" style="background-image:url('${ASSET_BASE}/backgrounds/${background}.webp')">
        <div class="battle-ground" aria-hidden="true"></div>
        <div class="player-slot training-player" id="training-player"><img src="${charUrl(this.character)}" alt="${this.character.name}・${this.character.job}"></div>
        <div class="training-partner" id="training-partner"><img src="${charUrl(this.partner)}" alt="特訓相手の${this.partner.name}・${this.partner.job}"><span>${this.partner.name}と特訓！</span></div>
        <div class="typing-keyboard training-keyboard notranslate" id="training-keyboard" aria-label="指ごとに色分けしたキーボード図" translate="no"></div>
        <div class="problem-card training-problem" id="problem-card">
          <span class="mode-chip">時間制限なし</span>
          <div class="kana" id="kana"></div><div class="romaji notranslate" id="romaji" translate="no"></div><div class="input-progress notranslate" id="input" translate="no"></div>
          <div class="hint-note" id="hint"></div>
          <button class="training-stop" id="stop-training">まとめを見て終わる</button>
        </div>
        <div class="training-message" id="training-message">${this.startMessage||(this.fallback?'基礎データからスタート！':'苦手をいっしょに克服しよう！')}</div>
      </div>
    </section>`;
    this.el={card:app.querySelector('#problem-card'),kana:app.querySelector('#kana'),romaji:app.querySelector('#romaji'),input:app.querySelector('#input'),hint:app.querySelector('#hint'),clears:app.querySelector('#training-clears'),streak:app.querySelector('#training-streak'),player:app.querySelector('#training-player'),partner:app.querySelector('#training-partner'),keyboard:app.querySelector('#training-keyboard'),message:app.querySelector('#training-message')};
    this.buildKeyboard();
    app.querySelector('#stop-training').onclick=()=>this.stop();
    window.addEventListener('keydown',this.keyHandler);
    this.nextQuestion();
    this.timer=setTimeout(()=>{if(this.el.message)this.el.message.textContent='';},1800);
  }
  nextQuestion() {
    if(!this.running) return;
    if(this.index>=this.queue.length) {this.queue=shuffled(this.pool);this.index=0;}
    this.question=this.queue[this.index++]; this.typed=''; this.guideOffset=0; this.questionMisses=0; this.rescued=false; this.locked=false;
    this.guided=!(this.seen[this.question.id]>0); this.seen[this.question.id]=(this.seen[this.question.id]||0)+1;
    this.el.card.classList.remove('shake','training-clear');
    this.el.player.classList.remove('training-cheer'); this.el.partner.classList.remove('training-cheer');
    this.el.kana.textContent=this.question.text||this.question.kana;
    this.el.romaji.textContent=this.guided?this.question.display:'';
    this.el.hint.textContent=this.guided?'まずは見ながら打ってみよう':'思い出して打ってみよう（3回まちがえると答えが出るよ）';
    this.updateInput();
    this.updateKeyboard();
  }
  onKey(e) {
    if(!this.running||this.locked||e.ctrlKey||e.metaKey||e.altKey||e.isComposing) return;
    if(e.key.length!==1||!/[a-z'-]/i.test(e.key)) return;
    e.preventDefault();
    const result=typeKey(this.question,this.typed,e.key);
    if(!result.ok) {
      this.mistypes++; data.totals.mistypes++; this.questionMisses++; this.streak=0; this.el.streak.textContent='0'; audio.miss();
      this.el.card.classList.remove('shake'); void this.el.card.offsetWidth; this.el.card.classList.add('shake');
      if(!this.guided&&!this.rescued&&this.questionMisses>=3) {
        this.rescued=true; this.rescues++; data.totals.hints++;
        this.el.romaji.textContent=this.question.display; this.el.hint.textContent='答えを見ながら、最後まで自分で打とう！'; this.updateKeyboard();
      }
      Storage.save(data); return;
    }
    this.typed=result.value; this.guideOffset=result.guideOffset; this.correctKeys++; data.totals.totalKeys++; audio.key(); this.updateInput(); this.updateKeyboard(); Storage.save(data);
    if(result.complete) this.completeQuestion();
  }
  buildKeyboard(){
    const rows=[
      [['Q',1],['W',2],['E',3],['R',4],['T',4],['Y',4],['U',4],['I',3],['O',2],['P',1]],
      [['A',1],['S',2],['D',3],['F',4],['G',4],['H',4],['J',4],['K',3],['L',2],["'",1]],
      [['Z',1],['X',2],['C',3],['V',4],['B',4],['N',4],['M',4],['-',1]]
    ];
    this.el.keyboard.innerHTML=rows.map(row=>'<div class="typing-key-row">'+row.map(([key,finger])=>'<span class="typing-key finger-'+finger+'" data-key="'+key+'">'+(key==="'"?"'":key)+'</span>').join('')+'</div>').join('')+
      '<div class="typing-finger-legend"><span><i class="finger-dot finger-1"></i>小指</span><span><i class="finger-dot finger-2"></i>薬指</span><span><i class="finger-dot finger-3"></i>中指</span><span><i class="finger-dot finger-4"></i>人差し指</span></div>';
    this.keyboardKeys=[...this.el.keyboard.querySelectorAll('[data-key]')];
  }
  updateKeyboard(){
    if(!this.keyboardKeys) return;
    const typed=(this.typed||'').toLowerCase();
    const showGuide=this.guided||this.rescued;
    const nextKeys=showGuide?new Set((this.question?.accepts||[]).filter(word=>word.startsWith(typed)).map(word=>word[typed.length]?.toUpperCase()).filter(Boolean)):new Set();
    this.keyboardKeys.forEach(key=>key.classList.toggle('next-key',nextKeys.has(key.dataset.key)));
  }
  updateInput() {
    const showRemaining=this.guided||this.rescued;
    const remaining=showRemaining?this.question.display.slice(Math.min(this.guideOffset??this.typed.length,this.question.display.length)):'';
    this.el.input.innerHTML=`<span class="typed">${escapeHtml(this.typed)}</span><span class="remaining">${escapeHtml(remaining)}</span>`;
  }
  completeQuestion() {
    this.locked=true; this.clears++; this.streak++; this.el.clears.textContent=this.clears; this.el.streak.textContent=this.streak;
    recordQuestion(data,this.question,true,this.rescued);
    if(this.question.kana.includes('っ')) data.totals.sokuon++;
    if(/[ゃゅょ]/.test(this.question.kana)) data.totals.youon++;
    this.practiced.set(this.question.id,this.question);
    const retryCleared=!this.guided&&!this.rescued&&reviewSuccess(data,this.question);
    if(retryCleared&&!this.overcome.some(q=>q.id===this.question.id)) this.overcome.push(this.question);
    this.el.card.classList.add('training-clear'); this.el.player.classList.add('training-cheer'); this.el.partner.classList.add('training-cheer');
    this.el.hint.textContent=retryCleared?'RETRY CLEAR! 苦手をひとつ克服！':this.rescued?'できた！次は答えなしで挑戦！':'NICE!';
    audio.defeat(); Storage.save(data);
    this.timer=setTimeout(()=>this.nextQuestion(),520);
  }
  stop() {
    if(!this.running) return;
    this.running=false; clearTimeout(this.timer); window.removeEventListener('keydown',this.keyHandler);
    awardBadges(); Storage.save(data); renderTrainingResult(this);
  }
  destroy() {this.running=false;clearTimeout(this.timer);window.removeEventListener('keydown',this.keyHandler);}
}

class Battle {
  constructor(config) {
    Object.assign(this,config);
    this.duration=config.mode==='grandmaster'?120000:60000; this.hp=5; this.score=0; this.combo=0; this.maxCombo=0; this.correctKeys=0; this.mistypes=0; this.kills=0; this.hints=0; this.hits=0;
    this.usedHint=false; this.hintStage=0; this.typed=''; this.lastQuestion=null; this.learned=[]; this.sessionWeak=new Map(); this.questionMistypes=0; this.running=false; this.locked=true; this.newBadges=[];
    this.startedAt=0; this.qStartedAt=0; this.qDuration=0; this.qStartX=0; this.qTargetX=0; this.raf=0; this.timer=0; this.lastVisualFrame=0; this.lastTimePaint=0;
    this.monsterGroup={kana:1,word:2,master:3,grandmaster:3}[this.mode]; this.lastMonsterId=''; this.monster=null; this.queuedMonster=null;
    this.queueMonster(1);
    this.keyHandler=e=>this.onKey(e);
  }
  render() {
    const choices=BATTLE_BACKGROUNDS.filter(id=>id!==lastBackground);
    const background=choices[Math.floor(Math.random()*choices.length)]||BATTLE_BACKGROUNDS[0];
    lastBackground=background;
    app.innerHTML=`<section class="screen battle-screen">
      <header class="hud">
        <div class="hud-stat"><span class="hud-label">HP</span><span id="hp" class="hud-value hp-hearts">♥ ♥ ♥ ♥ ♥</span></div>
        <div class="hud-stat"><span class="hud-label">SCORE</span><span id="score" class="hud-value">0</span></div>
        <div class="hud-stat"><span class="hud-label">COMBO</span><span id="combo" class="hud-value">0</span></div>
        <div class="hud-stat"><span class="hud-label">TIME</span><span id="time" class="hud-value">${this.duration/1000}.0</span></div>
        <button id="exit" class="exit-button">やめる</button>
      </header>
      <div class="arena" id="arena" style="background-image:url('${ASSET_BASE}/backgrounds/${background}.webp')">
        <div class="battle-ground" aria-hidden="true"></div>
        <div class="enemy-slot" id="enemy"><img alt="敵モンスター"></div>
        <div class="problem-card" id="problem-card"><span class="mode-chip">${MODE_INFO[this.mode].name}</span><div class="kana" id="kana">準備</div><div class="romaji notranslate" id="romaji" translate="no"></div><div class="input-progress notranslate" id="input" translate="no"></div><div class="hint-note" id="hint"></div></div>
        <div class="typing-keyboard" id="typing-keyboard" aria-label="指ごとに色分けしたキーボード図"></div>
        <div class="player-slot" id="player"><img src="${charUrl(this.character)}" alt="${this.character.name}・${this.character.job}"></div>
        <div class="battle-message countdown" id="message">3</div>
      </div>
    </section>`;
    this.el={arena:app.querySelector('#arena'),enemy:app.querySelector('#enemy'),enemyImg:app.querySelector('#enemy img'),player:app.querySelector('#player'),playerImg:app.querySelector('#player img'),card:app.querySelector('#problem-card'),kana:app.querySelector('#kana'),romaji:app.querySelector('#romaji'),input:app.querySelector('#input'),keyboard:app.querySelector('#typing-keyboard'),hint:app.querySelector('#hint'),message:app.querySelector('#message'),hp:app.querySelector('#hp'),score:app.querySelector('#score'),combo:app.querySelector('#combo'),time:app.querySelector('#time')};
    this.buildKeyboard();
    app.querySelector('#exit').onclick=()=>this.finish('END');
    window.addEventListener('keydown',this.keyHandler);
  }
  buildKeyboard(){
    const rows=[
      [['Q',1],['W',2],['E',3],['R',4],['T',4],['Y',4],['U',4],['I',3],['O',2],['P',1]],
      [['A',1],['S',2],['D',3],['F',4],['G',4],['H',4],['J',4],['K',3],['L',2],["'",1]],
      [['Z',1],['X',2],['C',3],['V',4],['B',4],['N',4],['M',4],['-',1]]
    ];
    this.el.keyboard.innerHTML=rows.map(row=>'<div class="typing-key-row">'+row.map(([key,finger])=>'<span class="typing-key finger-'+finger+'" data-key="'+key+'">'+(key==="'"?"'":key)+'</span>').join('')+'</div>').join('')+
      '<div class="typing-finger-legend"><span><i class="finger-dot finger-1"></i>小指</span><span><i class="finger-dot finger-2"></i>薬指</span><span><i class="finger-dot finger-3"></i>中指</span><span><i class="finger-dot finger-4"></i>人差し指</span></div>';
    this.keyboardKeys=[...this.el.keyboard.querySelectorAll('[data-key]')];
  }
  updateKeyboard(){
    if(!this.keyboardKeys) return;
    const typed=(this.typed||'').toLowerCase();
    const showGuide=this.showRomaji||this.usedHint;
    const nextKeys=showGuide?new Set((this.question?.accepts||[]).filter(word=>word.startsWith(typed)).map(word=>word[typed.length]?.toUpperCase()).filter(Boolean)):new Set();
    this.keyboardKeys.forEach(key=>key.classList.toggle('next-key',nextKeys.has(key.dataset.key)));
  }
  countdown() {
    let n=3;
    const tick=()=>{
      if(n>0){this.el.message.textContent=n--; audio.tone(360,.08,'sine',.035); this.timer=setTimeout(tick,650);}
      else {this.el.message.textContent='START!'; audio.tone(720,.14,'triangle',.05); this.timer=setTimeout(()=>{this.el.message.remove(); this.el.message=null; this.begin();},500);}
    };
    tick();
  }
  begin(){ this.running=true; this.locked=false; this.startedAt=performance.now(); this.nextQuestion(); this.frame(); }
  chooseQuestion(){
    const due=data.reviewQueue.find(x=>x.dueAt<=this.kills && this.pool.some(q=>q.id===x.id));
    if(due) return this.pool.find(q=>q.id===due.id);
    let choices=this.pool.filter(q=>q.id!==this.lastQuestion?.id);
    if(!choices.length) choices=this.pool;
    return choices[Math.floor(Math.random()*choices.length)];
  }
  monsterCategory(encounter){ return encounter%10===0?'boss':encounter%5===0?'evolved':'zako'; }
  pickMonster(encounter){
    const category=this.monsterCategory(encounter);
    const group=(category!=='boss'&&Math.random()<.3)?5:this.monsterGroup;
    const pool=MONSTER_POOLS[group][category].length?MONSTER_POOLS[group][category]:MONSTER_POOLS[this.monsterGroup][category];
    const choices=pool.filter(id=>id!==this.lastMonsterId);
    const ids=choices.length?choices:pool;
    return {id:ids[Math.floor(Math.random()*ids.length)],category};
  }
  preloadMonster(monster){
    const image=new Image(); image.decoding='async'; image.src=monsterUrl(monster);
  }
  queueMonster(encounter){
    this.queuedMonster=this.pickMonster(encounter);
    this.preloadMonster(this.queuedMonster);
  }
  nextQuestion(same=false){
    if(!this.running) return;
    if(!same) {
      this.question=this.chooseQuestion(); this.hintStage=0; this.usedHint=false;
      this.monster=this.queuedMonster||this.pickMonster(this.kills+1);
      this.lastMonsterId=this.monster.id;
      this.queueMonster(this.kills+2);
    }
    this.lastQuestion=this.question; this.typed=''; this.guideOffset=0; this.locked=false; this.questionMistypes=0;
    this.el.enemyImg.src=monsterUrl(this.monster); this.el.enemyImg.alt='迫ってくるモンスター';
    this.el.enemy.className='enemy-slot';
    if(this.monster.category==='evolved') this.el.enemy.classList.add('evolved');
    if(this.monster.category==='boss') this.el.enemy.classList.add('boss');
    this.el.player.className='player-slot';
    this.el.playerImg.src=charUrl(this.character);
    this.el.kana.textContent=this.question.text||this.question.kana;
    this.el.romaji.textContent=this.showRomaji?this.question.display:'';
    this.el.hint.textContent='';
    if(same&&this.mode==='master'&&this.hintStage) this.showHint(this.hintStage);
    this.updateInput();
    const arenaRect=this.el.arena.getBoundingClientRect();
    const playerRect=this.el.player.getBoundingClientRect();
    const enemyWidth=this.el.enemy.offsetWidth;
    const length=this.question.display.length;
    this.qStartX=arenaRect.width-enemyWidth*1.15;
    this.qTargetX=playerRect.right-arenaRect.left-enemyWidth*.43;
    const baseDuration=Math.min(14000,4800+length*850);
    const speedFactor=Math.max(.78,1-this.kills*.01)*(this.monster.category==='boss'?.92:this.monster.category==='evolved'?.96:1);
    this.qDuration=Math.round(baseDuration*speedFactor);
    this.qStartedAt=performance.now(); this.positionEnemy(0);
  }
  frame(now=performance.now()){
    if(!this.running) return;
    if(now-this.lastVisualFrame<33){this.raf=requestAnimationFrame(t=>this.frame(t));return;}
    this.lastVisualFrame=now;
    const elapsed=now-this.startedAt, left=Math.max(0,this.duration-elapsed);
    if(now-this.lastTimePaint>90){this.el.time.textContent=(left/1000).toFixed(1);this.lastTimePaint=now;}
    if(left<=0){this.finish('TIME UP!');return;}
    if(!this.locked) {
      const p=Math.min(1,(now-this.qStartedAt)/this.qDuration);
      this.positionEnemy(p);
      if(!this.showRomaji && this.hintStage===0 && p>.42) this.showHint(2);
      if(p>=1) this.enemyReached();
    }
    this.raf=requestAnimationFrame(t=>this.frame(t));
  }
  positionEnemy(p){
    const x=this.qStartX+(this.qTargetX-this.qStartX)*p;
    this.el.enemy.style.setProperty('--enemy-x',`${x}px`);
    this.el.enemy.style.setProperty('--enemy-scale','1');
  }
  showHint(stage){
    if(!this.usedHint){this.hints++; this.markWeak(2);}
    this.hintStage=2; this.usedHint=true;
    this.el.romaji.textContent=this.question.display;
    this.el.hint.textContent='ヒント：見ながら最後まで打てば大丈夫！';
    this.updateInput();
  }
  markWeak(points=1){
    if(!this.question) return;
    const old=this.sessionWeak.get(this.question.id)||{question:this.question,points:0};
    old.points+=points; this.sessionWeak.set(this.question.id,old);
  }
  onKey(e){
    if(!this.running||this.locked||e.ctrlKey||e.metaKey||e.altKey||e.isComposing) return;
    if(e.key.length!==1||!/[a-z'-]/i.test(e.key)) return;
    e.preventDefault();
    const result=typeKey(this.question,this.typed,e.key);
    if(!result.ok){this.mistypes++; this.questionMistypes++; this.combo=0; this.el.combo.textContent='0'; this.markWeak(1); audio.miss(); this.el.card.classList.remove('shake'); void this.el.card.offsetWidth; this.el.card.classList.add('shake'); this.el.hint.textContent='だいじょうぶ。ゆっくり、つぎのキーをよく見よう。'; return;}
    this.typed=result.value; this.guideOffset=result.guideOffset; this.correctKeys++; audio.key(); this.updateInput();
    if(result.complete) this.completeQuestion();
  }
  updateInput(){
    const reference=this.question?.display||'';
    const remaining=this.showRomaji?reference.slice(Math.min(this.guideOffset??this.typed.length,reference.length)):'';
    this.el.input.innerHTML=`<span class="typed">${escapeHtml(this.typed)}</span><span class="remaining">${escapeHtml(remaining)}</span>`;
    this.updateKeyboard();
  }
  completeQuestion(){
    this.locked=true; this.combo++; this.maxCombo=Math.max(this.maxCombo,this.combo); this.kills++;
    const comboMultiplier=this.usedHint&&(this.mode==='master'||this.mode==='grandmaster')?1:Math.min(2,1+this.combo*.1);
    const accuracyFactor=Math.max(.5,1-this.questionMistypes*.1);
    const multiplier=comboMultiplier*accuracyFactor;
    const gained=Math.round(this.typed.length*10*multiplier);
    this.score+=gained; this.el.score.textContent=this.score.toLocaleString(); this.el.combo.textContent=this.combo;
    recordQuestion(data,this.question,true,this.usedHint);
    if(this.question.kana.includes('っ')) data.totals.sokuon++;
    if(/[ゃゅょ]/.test(this.question.kana)) data.totals.youon++;
    const retryCleared=!this.usedHint&&reviewSuccess(data,this.question);
    if(retryCleared){this.learned.unshift(`${this.question.kana}＝${this.question.display}`); this.learned=this.learned.slice(0,3); this.flash('RETRY CLEAR!');}
    this.el.enemy.classList.add('hit');
    const state=this.combo>=10&&this.combo%5===0?'special':'attack';
    this.playerAction(state);
    this.slashEffect(state==='special');
    state==='special'?audio.special():audio.attack(); audio.defeat(); this.floatScore(gained,multiplier);
    const feedbackTime=state==='special'?820:650;
    this.timer=setTimeout(()=>this.nextQuestion(),feedbackTime);
  }
  playerAction(state){
    this.el.playerImg.src=charUrl(this.character,state);
    this.el.player.classList.remove('action','special-action','damage');
    this.el.player.classList.add(state==='damage'?'damage':state==='special'?'special-action':'action');
  }
  slashEffect(special=false){
    const arenaRect=this.el.arena.getBoundingClientRect(), enemyRect=this.el.enemy.getBoundingClientRect();
    const words=['SMASH!!','SLASH!!','POW!!','CRASH!!','ZAP!!','WHAM!!'];
    const wordIndex=Math.floor(Math.random()*words.length);
    const el=document.createElement('div');
    el.className=`slash-burst comic-${wordIndex}${special?' special':''}`;
    el.style.left=`${enemyRect.left-arenaRect.left+enemyRect.width*.5}px`;
    el.style.top=`${enemyRect.top-arenaRect.top+enemyRect.height*.46}px`;
    el.innerHTML=`<span>${words[wordIndex]}</span>`;
    this.el.arena.append(el); setTimeout(()=>el.remove(),480);
  }
  floatScore(score,multiplier){
    const el=document.createElement('div'); el.className='float-score'; el.textContent=`+${score}  ×${multiplier.toFixed(1)}`; this.el.arena.append(el); setTimeout(()=>el.remove(),600);
  }
  flash(text){
    const el=document.createElement('div'); el.className='battle-message'; el.textContent=text; this.el.arena.append(el); setTimeout(()=>el.remove(),650);
  }
  enemyReached(){
    this.locked=true; this.hp--; this.hits++; this.combo=0; this.el.combo.textContent='0'; this.el.hp.textContent=Array.from({length:5},(_,i)=>i<this.hp?'♥':'♡').join(' ');
    this.el.enemy.classList.add('attack'); audio.damage(); this.playerAction('damage');
    this.markWeak(3); recordQuestion(data,this.question,false,this.usedHint); if(this.mode!=='grandmaster') enqueueReview(data,this.question,this.kills+3+Math.floor(Math.random()*3));
    if(this.mode==='master'||this.mode==='grandmaster') this.showHint(2);
    this.typed=''; this.guideOffset=0; this.updateInput();
    if(this.hp<=0){this.timer=setTimeout(()=>this.finish('GAME OVER'),500);return;}
    this.timer=setTimeout(()=>this.nextQuestion(true),480);
  }
  finish(reason){
    if(!this.running && !this.startedAt){ this.destroy(); renderStart(); return; }
    this.running=false; this.locked=true; cancelAnimationFrame(this.raf); clearTimeout(this.timer); window.removeEventListener('keydown',this.keyHandler);
    const total=this.correctKeys+this.mistypes, accuracy=total?Math.round(this.correctKeys/total*100):0;
    const ranked=!(this.mode==='kana'&&this.range==='vowels');
    const oldBest=data.bests[this.mode]; const isRecord=ranked&&this.score>oldBest.score;
    if(ranked) data.bests[this.mode]={score:Math.max(oldBest.score,this.score),maxCombo:Math.max(oldBest.maxCombo,this.maxCombo),accuracy:Math.max(oldBest.accuracy,accuracy)};
    data.totals.totalKeys+=this.correctKeys; data.totals.mistypes+=this.mistypes; data.totals.hints+=this.hints;
    if(reason!=='END') {
      data.totals.plays++;
      if(this.hits===0&&this.startedAt) data.totals.noDamage++;
      data.modePlays[this.mode]++;
    }
    if(isRecord) data.totals.records++;
    this.newBadges=awardBadges(); Storage.save(data);
    if(isRecord) audio.record(); else if(this.newBadges.length) audio.badge();
    renderResult({reason,accuracy,isRecord});
  }
  destroy(){ this.running=false; cancelAnimationFrame(this.raf); clearTimeout(this.timer); window.removeEventListener('keydown',this.keyHandler); }
}

function metricValue(b) {
  if(b.metric.startsWith('mode:')) return data.modePlays[b.metric.split(':')[1]]||0;
  if(b.metric==='combo') return Math.max(...Object.values(data.bests).map(x=>x.maxCombo));
  return data.totals[b.metric]||0;
}

function awardBadges(){
  const owned=new Set(data.badges), fresh=[];
  for(const b of BADGES) if(!owned.has(b.id)&&metricValue(b)>=b.need){owned.add(b.id);fresh.push(b);}
  data.badges=[...owned]; return fresh;
}

function renderResult({reason,accuracy,isRecord}) {
  const g=game, badge=g.newBadges[0], practice=g.mode==='kana'&&g.range==='vowels'; const sessionWeak=[...(g.sessionWeak?.values()||[])].sort((a,b)=>b.points-a.points).slice(0,5);
  app.innerHTML=`<section class="screen result-screen"><div class="result-card">
    <p class="eyebrow">${MODE_INFO[g.mode].name}</p><h2 class="result-title">${reason}</h2>
    ${isRecord?'<div class="new-record">NEW RECORD!</div>':''}<div class="score-big">${g.score.toLocaleString()}</div>
    ${practice?'<div class="practice-note">母音は練習モードのため、BEST SCOREには入りません</div>':''}
    <div class="result-grid">
      <div class="result-stat"><b>BEST SCORE</b><span>${practice?'対象外':data.bests[g.mode].score.toLocaleString()}</span></div>
      <div class="result-stat"><b>正しく入力</b><span>${g.correctKeys} キー</span></div>
      <div class="result-stat"><b>撃破数</b><span>${g.kills}</span></div>
      <div class="result-stat"><b>最大コンボ</b><span>${g.maxCombo}</span></div>
      <div class="result-stat"><b>ミスタイプ</b><span>${g.mistypes}</span></div>
      <div class="result-stat"><b>ヒント使用</b><span>${g.hints}</span></div>
      <div class="result-stat"><b>正確率</b><span>${accuracy}%</span></div>
    </div>
    ${g.learned.length?`<div class="learned"><b>今回できるようになったローマ字</b><div>${g.learned.map(escapeHtml).join('　')}</div></div>`:''}
    ${sessionWeak.length?`<div class="learned weak-result"><b>苦手だったローマ字</b><div>${sessionWeak.map(x=>`${escapeHtml(x.question.kana)}＝${escapeHtml(x.question.display)}`).join('　')}</div><p>特訓で、ゆっくり思い出してみよう。</p></div>`:''}
    ${badge?`<div class="new-badge"><img src="${badge.image}" alt=""><div><p class="eyebrow">NEW BADGE!</p><strong>${escapeHtml(badge.name)}</strong><div>${g.newBadges.length>1?`ほか ${g.newBadges.length-1}個`:''}</div></div></div>`:''}
    <div class="result-actions"><button class="primary" id="again">もう一回</button>${sessionWeak.length?'<button class="secondary" id="to-training">苦手特訓へ</button>':''}<button class="secondary" id="home">スタートへ</button></div>
  </div></section>`;
  app.querySelector('#again').onclick=()=>startGame(); app.querySelector('#home').onclick=()=>renderStart();
  const trainingButton=app.querySelector('#to-training');
  if(trainingButton) trainingButton.onclick=()=>startTraining({pool:sessionWeak.map(x=>x.question),weakCount:sessionWeak.length,fallback:false,modeLabel:'苦手特訓',startMessage:'苦手をいっしょに克服しよう！'});
}

function renderTrainingResult(training){
  const total=training.correctKeys+training.mistypes;
  const accuracy=total?Math.round(training.correctKeys/total*100):0;
  const practiced=[...training.practiced.values()];
  app.innerHTML=`<section class="screen result-screen"><div class="result-card">
    <p class="eyebrow">苦手特訓</p><h2 class="result-title">特訓のまとめ</h2>
    <div class="score-big">${training.clears}<small class="score-unit">こ クリア</small></div>
    <div class="result-grid">
      <div class="result-stat"><b>正しく入力</b><span>${training.correctKeys} キー</span></div>
      <div class="result-stat"><b>正確率</b><span>${accuracy}%</span></div>
      <div class="result-stat"><b>答えを見た回数</b><span>${training.rescues}</span></div>
    </div>
    ${training.overcome.length?`<div class="learned"><b>克服したローマ字</b><div>${training.overcome.map(q=>`${escapeHtml(q.kana)}＝${escapeHtml(q.display)}`).join('　')}</div></div>`:'<div class="learned"><b>よくがんばったね</b><div>次はバトルで試してみよう。</div></div>'}
    ${practiced.length?`<div class="learned weak-result"><b>練習したローマ字</b><div>${practiced.slice(0,12).map(q=>`${escapeHtml(q.kana)}＝${escapeHtml(q.display)}`).join('　')}</div></div>`:''}
    <div class="result-actions"><button class="primary" id="training-again">もう少し特訓</button><button class="secondary" id="training-home">スタートへ</button></div>
  </div></section>`;
  app.querySelector('#training-again').onclick=()=>startTraining();
  app.querySelector('#training-home').onclick=()=>renderStart();
}

function renderRecord(){
  game?.destroy(); game=null;
  const weak=weakEntries(20);
  const mastered=Object.keys(data.mastered||{});
  const bp=beginnerProgress();
  app.innerHTML=`<section class="screen record-screen"><div class="record-card">
    <div class="record-head"><div><p class="eyebrow">LEARNING RECORD</p><h2>学習の記録</h2></div><button class="secondary record-back" id="record-home">スタートへ</button></div>
    <div class="result-grid record-summary">
      <div class="result-stat"><b>累計キー</b><span>${data.totals.totalKeys.toLocaleString()}</span></div>
      <div class="result-stat"><b>克服したローマ字</b><span>${mastered.length}こ</span></div>
      <div class="result-stat"><b>バッジ</b><span>${data.badges.length} / ${BADGES.length}</span></div>
      <div class="result-stat"><b>練習の進み具合</b><span>${(bp.completed||[]).length} / 7</span></div>
      <div class="result-stat"><b>特訓の候補</b><span>${data.reviewQueue.length}こ</span></div>
      <div class="result-stat"><b>バトルの回数</b><span>${data.totals.plays}回</span></div>
    </div>
    <h3>モード別の記録</h3>
    <div class="record-modes">${Object.entries(MODE_INFO).map(([id,m])=>`<div class="record-mode"><b>${m.name}</b><span>BEST ${data.bests[id].score.toLocaleString()}</span><span>最大コンボ ${data.bests[id].maxCombo}</span><span>正確率 ${data.bests[id].accuracy}%</span><span>${data.modePlays[id]||0}回</span></div>`).join('')}</div>
    <h3>苦手なローマ字</h3>
    ${weak.length?`<div class="weak-list">${weak.map(x=>`<div class="weak-item"><b>${escapeHtml(x.kana)}</b><span>${x.attempts}回中 ${x.successes}回成功</span><span>ヒント ${x.hints}回</span></div>`).join('')}</div>`:'<p class="record-empty">まだ苦手の記録はないよ。バトルで試してみよう。</p>'}
    ${mastered.length?`<h3>克服したローマ字</h3><p class="mastered-list">${mastered.slice(0,40).map(escapeHtml).join('　')}</p>`:''}
    <div class="result-actions record-actions"><button class="primary" id="record-training">苦手特訓へ</button><button class="secondary" id="record-practice">練習のつづきから</button></div>
  </div></section>`;
  app.querySelector('#record-home').onclick=()=>renderStart();
  app.querySelector('#record-training').onclick=()=>startTraining();
  app.querySelector('#record-practice').onclick=()=>{window.location.href=`beginner/?lesson=${bp.lesson||0}&step=${bp.step||0}`;};
}

renderStart();
