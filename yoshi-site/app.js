'use strict';
const byId=(id)=>document.getElementById(id);
const examples={pickup:'お迎え完了！これから帰るよ。着くのは○時ごろです。',shopping:'帰りに○○を買ってきてもらえる？ 家にある分はあと○個です。',handoff:'引き継ぎメモ：最後に○○したのは○時ごろ。次にお願いしたいのは○○です。'};
const template=byId('template-text');
document.querySelectorAll('[data-template]').forEach(btn=>btn.addEventListener('click',()=>{document.querySelectorAll('[data-template]').forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));template.value=examples[btn.dataset.template];byId('copy-status').textContent='';}));
byId('copy').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(template.value);byId('copy-status').textContent='コピーしました。';}catch{template.focus();template.select();byId('copy-status').textContent='文章を選択しました。端末のメニューからコピーしてください。';}});
const stages=[{"stage": "離乳初期", "age": "5〜6か月頃", "texture": "なめらかにすりつぶす", "scene": "はじめのひとさじ", "emoji": "🥄", "hint": "まだ、かまずに飲みこむ練習をする時期だよ。"}, {"stage": "離乳中期", "age": "7〜8か月頃", "texture": "舌でつぶせる固さ", "scene": "舌でつぶす練習", "emoji": "🥣", "hint": "ヒントは「舌」。歯ぐきを使う段階の前だよ。"}, {"stage": "離乳後期", "age": "9〜11か月頃", "texture": "歯ぐきでつぶせる固さ", "scene": "歯ぐきでつぶす練習", "emoji": "🍽️", "hint": "舌の次は歯ぐき。「噛む」より前の段階だよ。"}, {"stage": "離乳完了期", "age": "12〜18か月頃", "texture": "歯ぐきで噛める固さ", "scene": "歯ぐきで噛む練習", "emoji": "🍴", "hint": "ヒントは「噛める」。このゲームでは最後のマスだよ。"}];
const stage=byId('question'), track=byId('food-track'), progress=byId('food-progress');
const quiz=byId('food-quiz'), study=byId('food-study');
let step=0, kind='age';
const shuffle=(list)=>{const a=[...list];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
function drawRoute(){
 track.replaceChildren();
 stages.forEach((s,i)=>{
  const t=document.createElement('li');t.className='track-tile '+(i<step?'done':i===step?'now':'waiting');
  if(i===step)t.setAttribute('aria-current','step');
  t.innerHTML='<span class="tile-icon" aria-hidden="true">'+(i<step?'✓':i===step?'●':s.emoji)+'</span><strong>'+s.stage+'</strong><small>'+(i<step?s.age:i===step?'いまここ':'これから')+'</small>';
  track.append(t);
 });
 progress.textContent=step+' / 4 マス クリア';
}
function makeQuestion(focus=false){
 drawRoute();
 if(step>=stages.length){
  stage.innerHTML='<p class="dish" aria-hidden="true">🏁</p><h3 id="food-question" tabindex="-1">ゴール！ 4つの時期を覚えたね</h3><p>今度は早見表で、時期と固さをまとめておさらい。</p><div class="food-actions"><button type="button" class="button primary" id="food-open-guide">早見表をひらく</button><button type="button" class="quiet" id="food-replay">もう一度</button></div>';
  byId('food-open-guide').addEventListener('click',()=>setMode(true,true));byId('food-replay').addEventListener('click',()=>reset(true));if(focus)byId('food-question').focus();return;
 }
 const s=stages[step], ageQ=kind==='age';
 const question=ageQ?'何か月頃が目安？':'どの固さが目安？';
 const choices=shuffle(stages);
 stage.innerHTML='<p class="food-round">'+(step+1)+'マス目・'+(ageQ?'時期':'固さ')+'クイズ</p><div class="food-prompt"><span aria-hidden="true">'+s.emoji+'</span><div><p><strong>'+s.stage+'</strong>　'+(ageQ?s.scene:s.age)+'</p><h3 id="food-question" tabindex="-1">'+question+'</h3></div></div><div class="food-choices"></div><p class="food-feedback" id="food-feedback" aria-live="polite"></p><div class="food-actions"><button type="button" class="quiet" id="food-hint">ヒント</button><button type="button" class="button primary" id="food-next" hidden>'+(ageQ?'固さクイズへ':step===3?'ゴールへ':'次のマスへ')+'</button></div>';
 const group=stage.querySelector('.food-choices'), feedback=byId('food-feedback'),next=byId('food-next');
 const hint=ageQ?['4つの時期のうち、いちばん早いよ。','5〜6か月頃の次だよ。','7〜8か月頃の次だよ。','4つの時期のうち、いちばん後だよ。'][step]:s.hint;
 let solved=false;
 for(const o of choices){
  const b=document.createElement('button');b.type='button';b.textContent=o[kind];
  b.addEventListener('click',()=>{
   if(solved||b.getAttribute('aria-disabled')==='true')return;
   if(o!==s){b.classList.add('retry');b.setAttribute('aria-disabled','true');feedback.textContent='もう一度。'+hint;return;}
   solved=true;b.classList.add('right');for(const x of group.children)x.setAttribute('aria-disabled','true');
   feedback.textContent=ageQ?'正解！ '+s.stage+'は'+s.age+'が目安。':'正解！ '+s.age+'の目安は「'+s.texture+'」。';
   next.hidden=false;next.focus();
  });group.append(b);
 }
 byId('food-hint').addEventListener('click',()=>{if(!solved)feedback.textContent='ヒント：'+hint;});
 next.addEventListener('click',()=>{if(ageQ)kind='texture';else{step++;kind='age';}makeQuestion(true);});
 if(focus)byId('food-question').focus();
}
function reset(focus=false){step=0;kind='age';makeQuestion(focus);}
function setMode(showStudy,focus=false){quiz.setAttribute('aria-pressed',String(!showStudy));study.setAttribute('aria-pressed',String(showStudy));byId('quiz-panel').hidden=showStudy;byId('study-panel').hidden=!showStudy;if(focus)study.focus();}
quiz.addEventListener('click',()=>setMode(false));study.addEventListener('click',()=>setMode(true));
reset();
