(() => {
'use strict';
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const dateFmt=v=>v?new Date(v+'T00:00:00').toLocaleDateString('hi-IN'):'निर्धारित नहीं';
const parse=v=>{try{const x=JSON.parse(v||'');return x&&x.gs_homework_v===1?x:null;}catch{return null;}};
let allItems=[];
let activeFilter='all';
function getState(h,todayKey){
 const done=h.status==='completed',submitted=h.status==='submitted';
 const expired=!done&&!submitted&&!!h.due_date&&h.due_date<todayKey;
 return done?'completed':submitted?'submitted':expired?'expired':'pending';
}
function statusInfo(state){
 return {
  completed:{label:'पूरा किया',icon:'✓',className:'done',detail:'शिक्षक ने आपके गृहकार्य की पूर्णता की पुष्टि कर दी है।'},
  submitted:{label:'पुष्टि बाकी',icon:'◷',className:'submitted',detail:'आपकी पूर्णता की सूचना शिक्षक को भेज दी गई है। शिक्षक की पुष्टि बाकी है।'},
  expired:{label:'समय समाप्त',icon:'!',className:'expired',detail:'अंतिम तारीख निकल चुकी है। यह गृहकार्य अब समय-सीमा से बाहर है।'},
  pending:{label:'बाकी है',icon:'○',className:'pending',detail:'सामग्री पूरी करने के बाद नीचे दिए बटन से पूर्णता की सूचना दें।'}
 }[state];
}
function render(){
 const box=document.getElementById('homeworkList');
 const todayKey=new Date().getFullYear()+'-'+String(new Date().getMonth()+1).padStart(2,'0')+'-'+String(new Date().getDate()).padStart(2,'0');
 const items=allItems.map(h=>({...h,state:getState(h,todayKey)}));
 const counts={all:items.length,pending:0,submitted:0,completed:0,expired:0};
 items.forEach(h=>counts[h.state]++);
 const filters=[
  ['all','सभी',counts.all],
  ['pending','बाकी है',counts.pending],
  ['submitted','पुष्टि बाकी',counts.submitted],
  ['completed','पूरा किया',counts.completed],
  ['expired','समय समाप्त',counts.expired]
 ];
 const visible=activeFilter==='all'?items:items.filter(h=>h.state===activeFilter);
 if(!items.length){
  box.innerHTML='<section class="hw-empty-state"><div class="hw-empty-icon">📚</div><h2>अभी कोई गृहकार्य नहीं है</h2><p>आपके शिक्षक जैसे ही गृहकार्य जारी करेंगे, वह यहाँ दिखाई देगा।</p></section>';
  return;
 }
 const toolbar=`<section class="hw-overview">
   <div class="hw-overview-top"><div><span class="hw-eyebrow">STUDENT WORKSPACE</span><h2>आपका गृहकार्य</h2><p>दिए गए कार्य और उनकी प्रगति एक ही जगह देखें।</p></div><div class="hw-total"><strong>${items.length}</strong><span>कुल कार्य</span></div></div>
   <div class="hw-progress-summary"><div><b>${counts.completed}</b><span>पूरा</span></div><div><b>${counts.pending}</b><span>बाकी</span></div><div><b>${counts.submitted}</b><span>पुष्टि बाकी</span></div><div><b>${counts.expired}</b><span>समय समाप्त</span></div></div>
  </section>
  <div class="hw-filter-heading"><b>गृहकार्य सूची</b><span>${visible.length} कार्य दिख रहे हैं</span></div>
  <div class="hw-filter-tabs" role="group" aria-label="गृहकार्य स्थिति के अनुसार छाँटें">${filters.map(([key,label,count])=>`<button type="button" class="hw-filter ${activeFilter===key?'active':''}" data-filter="${key}" aria-pressed="${activeFilter===key}">${label}<span>${count}</span></button>`).join('')}</div>`;
 const cards=visible.map((h,index)=>{
  const meta=parse(h.instructions),isNew=!!meta;
  const info=statusInfo(h.state);
  const note=isNew?(meta.note||''):'';
  const url=meta?.type==='free_test'?`chapter-test.html?homework_id=${encodeURIComponent(h.homework_id)}`:(isNew?meta.url:(h.title.toLowerCase().includes('पाठ्यपुस्तक')?'textbook-solutions.html':h.title.toLowerCase().includes('प्रश्नपत्र')?'previous-year-paper.html':'chapter-test.html'));
  const typeLabel=meta?.type==='free_test'?'Free Test':meta?.type==='textbook'?'पाठ्यपुस्तक के हल':meta?.type==='previous_paper'?'पिछले सत्र का प्रश्नपत्र':(h.title.toLowerCase().includes('पाठ्यपुस्तक')?'पाठ्यपुस्तक के हल':h.title.toLowerCase().includes('प्रश्नपत्र')?'पिछले सत्र का प्रश्नपत्र':'Free Test');
  let taskDetail='';
  if(meta?.type==='free_test') taskDetail=`अध्याय ${esc(meta.meta.chapter_from)} से ${esc(meta.meta.chapter_to)} तक प्रत्येक अध्याय के 10 प्रश्नों का टेस्ट क्रम से पूरा करें। सभी अध्याय Submit होने पर गृहकार्य अपने-आप शिक्षक की पुष्टि के लिए भेज दिया जाएगा।`;
  else if(meta?.type==='textbook') taskDetail=`पाठ्यपुस्तक के हल में अध्याय ${esc(meta.meta.chapter)} का अभ्यास ${esc(meta.meta.exercise)} पूरा करें।`;
  else if(meta?.type==='previous_paper') taskDetail=`पिछले सत्र के पेपर में ${esc(meta.meta.year)} का Set ${esc(meta.meta.paper_set)} हल करें।`;
  const issued=(h.created_at_homework||h.created_at||'').slice(0,10);
  const due=h.due_date?dateFmt(h.due_date):'निर्धारित नहीं';
  const deadlineText=h.state==='expired'?'समय-सीमा समाप्त':h.state==='completed'?'कार्य पूरा':`अंतिम तारीख: ${due}`;
  return `<article class="hw-assignment-card state-${h.state}">
   <div class="hw-card-top"><span class="hw-class-chip">कक्षा ${esc(h.class_level)}</span><span class="hw-state-chip ${info.className}"><i>${info.icon}</i>${info.label}</span></div>
   <div class="hw-title-row"><span class="hw-type-chip">${esc(typeLabel)}</span></div><h3>${esc(h.title)}</h3>
   <div class="hw-date-row"><span><small>जारी किया गया</small><b>${dateFmt(issued)}</b></span><span><small>जमा करने की तारीख</small><b>${due}</b></span></div>
   <div class="hw-task-box"><span class="hw-task-icon">📘</span><div><b>आपको यह करना है</b><p>${taskDetail||'शिक्षक द्वारा दिया गया गृहकार्य ऐप में उपलब्ध संबंधित सामग्री से पूरा करें।'}</p></div></div>
   ${note?`<div class="hw-teacher-note"><b>शिक्षक के निर्देश</b><p>${esc(note)}</p></div>`:''}
   <div class="hw-card-footer"><p class="hw-state-detail">${info.detail}</p><div class="hw-card-actions"><a class="hw-open-content" href="${esc(url)}"><span>📖</span> सामग्री खोलें <span>→</span></a>
   ${h.state==='pending' && meta?.type!=='free_test'?`<button class="hw-submit-done" type="button" data-homework="${esc(h.homework_id)}">✓ मैंने पूरा कर लिया</button>`:''}
   </div></div>
  </article>`;
 }).join('');
 box.innerHTML=toolbar+(cards||'<div class="hw-filter-empty">इस स्थिति में कोई गृहकार्य नहीं है।</div>');
 box.querySelectorAll('.hw-filter').forEach(btn=>btn.addEventListener('click',()=>{activeFilter=btn.dataset.filter;render();}));
 box.querySelectorAll('.hw-submit-done').forEach(btn=>btn.addEventListener('click',async()=>{
  if(!confirm('क्या आपने यह गृहकार्य पूरा कर लिया है?'))return;
  btn.disabled=true;btn.textContent='भेजा जा रहा है…';
  const token=sessionStorage.getItem('ganit_setu_student_token');
  const {error}=await supabaseClient.rpc('ganit_homework_student_submit',{p_token:token,p_homework_id:btn.dataset.homework});
  if(error){alert('सूचना भेजी नहीं जा सकी: '+error.message);btn.disabled=false;btn.textContent='✓ मैंने पूरा कर लिया';return;}
  await load();
 }));
}
async function load(){
 const box=document.getElementById('homeworkList');
 const token=sessionStorage.getItem('ganit_setu_student_token');
 if(!token){box.innerHTML='<section class="hw-empty-state"><div class="hw-empty-icon">🔐</div><h2>लॉगिन आवश्यक है</h2><p>गृहकार्य देखने के लिए कृपया दोबारा लॉगिन करें।</p></section>';return;}
 box.innerHTML='<section class="hw-empty-state"><div class="hw-empty-icon">⏳</div><h2>गृहकार्य लोड हो रहा है</h2><p>आपकी सूची तैयार की जा रही है…</p></section>';
 try{
  const {data,error}=await supabaseClient.rpc('ganit_homework_student_list',{p_token:token});
  if(error)throw error;
  allItems=Array.isArray(data)?data:[];
  render();
 }catch(e){console.error(e);box.innerHTML=`<section class="hw-empty-state"><div class="hw-empty-icon">⚠️</div><h2>गृहकार्य लोड नहीं हो सका</h2><p>${esc(e.message)}</p></section>`;}
}
document.addEventListener('DOMContentLoaded',load);
})();
