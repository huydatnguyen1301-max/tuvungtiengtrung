const lesson = document.querySelector('#lesson');
const card = document.querySelector('#card');
const coverage = document.querySelector('#coverage');
const storageKey = 'vocab204-progress';
let stats = {};
try { stats = JSON.parse(localStorage.getItem(storageKey)) || {}; } catch {}
let mode = 'choice';
let queue, index, session, locked, revealed;
const modes = {choice:'Chọn nghĩa tiếng Việt',blank:'Điền chữ Hán vào chỗ trống',type:'Gõ chữ Hán theo nghĩa tiếng Việt',flash:'Tự nhớ nghĩa rồi lật thẻ'};
lesson.add(new Option('Tất cả các bài','all'));
document.querySelector('#total').textContent = words.length;
const lessonTitles = {21:'找对象',22:'金项链',23:'第一次出国',24:'夏令营日记',25:'上海的变化',26:'染发',27:'摔茶壶'};
for (const number of new Set(words.map(word => word.lesson))) {
 lesson.add(new Option(lessonTitles[number] ? 'Bài '+number+' — '+lessonTitles[number] : 'Bài '+number,String(number)));
}
lesson.add(new Option('Từ cần ôn','review'));
function shuffle(items) {
 const copy = [...items];
 for (let i=copy.length-1;i>0;i--) {
  const j=Math.floor(Math.random()*(i+1));
  [copy[i],copy[j]]=[copy[j],copy[i]];
 }
 return copy;
}
const normalize = value => value.normalize('NFKC').toLowerCase().replace(/[\s，。！？、,.!?·]/g,'');
const statsKey = word => mode+'|'+word.id;
function start() {
 queue=shuffle(words.filter(word => (mode!=='blank' || word.example || word.lesson<=10) && (lesson.value==='all' || String(word.lesson)===lesson.value ||
  (lesson.value==='review' && Object.keys(modes).some(key=>['wrong','unsure'].includes(stats[key+'|'+word.id]))))));
 index=0; session={right:0, wrong:0, unsure:0};
 render();
}
function render() {
 locked=false; revealed=false;
 document.querySelectorAll('[data-mode]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.mode===mode)));
 coverage.textContent='Trắc nghiệm đã làm: '+words.filter(word=>stats['choice|'+word.id]).length+'/'+words.length+' mục';
 if(index>=queue.length) {
  card.innerHTML=queue.length
   ? '<h2 id="instruction">Hoàn thành lượt ôn</h2><p>'+(mode==='flash'?'Đã nhớ':'Đúng')+' '+session.right+' · '+(mode==='flash'?'Quên':'Sai')+' '+session.wrong+(mode==='flash'?' · Phân vân '+session.unsure:'')+'</p><button class="primary" id="repeat">Ôn lại</button>'
   : '<h2 id="instruction">Chưa có từ cần ôn</h2><p>Những từ trả lời sai hoặc tự đánh dấu chưa nhớ sẽ xuất hiện ở đây.</p>';
  card.querySelector('#repeat')?.addEventListener('click',start);
  return;
 }
 const word=queue[index];
 const prompt=mode==='blank' ? (word.example ? word.example.replace('~','＿＿') : '＿＿') : mode==='type' ? word.vi : word.han;
 card.innerHTML='<p class="meta">Bài '+word.lesson+' · Câu '+(index+1)+' / '+queue.length+'</p><progress aria-label="Tiến độ lượt ôn" value="'+index+'" max="'+queue.length+'"></progress><p id="instruction">'+modes[mode]+'</p><h2 class="prompt" id="prompt"></h2><div id="answer"></div><div class="feedback" id="feedback" role="status"></div><div class="actions" id="actions"></div>';
 card.querySelector('#prompt').textContent=prompt;
 if(mode!=='type') card.querySelector('#prompt').lang='zh';
 const answer=card.querySelector('#answer');
 const actions=card.querySelector('#actions');
 if(mode==='choice') {
  answer.className='options';
  const different=[...new Set(shuffle(words).filter(item=>item.han!==word.han).map(item=>item.vi).filter(vi=>vi!==word.vi))];
  shuffle([word.vi,...different.slice(0,3)]).forEach(vi=>{
   const button=document.createElement('button');
   button.textContent=vi;
   button.addEventListener('click',()=>{
    answer.querySelectorAll('button').forEach(option=>{
     option.disabled=true;
     if(option.textContent===word.vi) option.classList.add('correct');
    });
    if(vi!==word.vi) button.classList.add('incorrect');
    finish(word,vi===word.vi?'right':'wrong');
   });
   answer.append(button);
  });
 } else if(mode==='flash') {
  actions.innerHTML='<button id="flip" class="primary">Lật thẻ</button>';
  actions.querySelector('#flip').onclick=()=>{
   if(revealed)return;
   revealed=true;
   showAnswer(word);
   actions.innerHTML='<button data-score="wrong">Quên</button><button data-score="unsure">Còn ngập ngừng</button><button data-score="right" class="primary">Đã nhớ</button>';
   actions.querySelectorAll('button').forEach(button=>button.onclick=()=>{record(word,button.dataset.score);next();});
   actions.querySelector('button').focus();
  };
 } else {
  if(mode==='blank') {
   const hint=document.createElement('p'); hint.className='hint';hint.textContent='Nghĩa cần điền: '+word.vi;answer.append(hint);
  }
  answer.insertAdjacentHTML('beforeend','<form><input required aria-label="Đáp án chữ Hán" lang="zh" autocomplete="off" spellcheck="false" placeholder="Nhập chữ Hán"><button class="primary">Kiểm tra</button></form>');
  const form=answer.querySelector('form');
  form.onsubmit=event=>{
   event.preventDefault();
   const input=form.querySelector('input');
   if(!normalize(input.value)||locked)return;
   form.querySelectorAll('input,button').forEach(el=>el.disabled=true);
   finish(word,word.answer.some(item=>normalize(item)===normalize(input.value))?'right':'wrong');
  };
 }
}
function record(word,result) {
 session[result]++;
 stats[statsKey(word)]=result;
 try {localStorage.setItem(storageKey,JSON.stringify(stats));} catch {}
}
function showAnswer(word,prefix='') {
 const feedback=card.querySelector('#feedback');
 feedback.textContent=prefix+word.han+' · '+word.pinyin+' · '+word.vi;
 if(word.example) {
  const example=document.createElement('div');example.lang='zh';
  example.textContent=word.example.replace('~',word.answer.at(-1));
  feedback.append(example);
 }
}
function finish(word,result) {
 if(locked)return;
 locked=true;
 record(word,result);
 showAnswer(word,result==='right'?'Đúng! ':'Đáp án: ');
 const button=document.createElement('button');button.className='primary';
 button.textContent=index+1===queue.length?'Xem kết quả':'Câu tiếp theo';
 button.onclick=next;card.querySelector('#actions').append(button);button.focus();
}
function next(){index++;render();card.querySelector('input,button')?.focus();}
lesson.onchange=start;
document.querySelectorAll('[data-mode]').forEach(button=>button.onclick=()=>{if(mode!==button.dataset.mode){mode=button.dataset.mode;start();}});
start();
