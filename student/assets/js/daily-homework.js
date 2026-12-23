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
  completed:{label:'पूरा किया',icon:'✓',className:'done',detail:'आपने निर्धारित सभी अध्यायों के टेस्ट सफलतापूर्वक Submit कर दिए हैं।'},
  submitted:{label:'पुष्टि बाकी',icon:'◷',className:'submitted',detail:'आपकी पूर्णता की सूचना शिक्षक को भेज दी गई है। शिक्षक की पुष्टि बाकी है।'},
  expired:{label:'समय समाप्त',icon:'!',className:'expired',detail:'अंतिम तारीख निकल चुकी है। यह गृहकार्य अब समय-सीमा से बाहर है।'},
  pending:{label:'बाकी है',icon:'○',className:'pending',detail:'सामग्री पूरी करने के बाद नीचे दिए बटन से पूर्णता की सूचना दें।'}
 }[state];
}
function dateKey(v){
 if(!v)return '';
 const d=new Date(v);
 if(Number.isNaN(d.getTime())) return String(v).slice(0,10);
 return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
}
let activeTab='today';
let historyDate='';
function render(){
 const box=document.getElementById('homeworkList');
 const now=new Date();
 const todayKey=now.getFullYear()+'-'+String(now.getMonth()+1).padStart(2,'0')+'-'+String(now.getDate()).padStart(2,'0');
 const items=allItems.map(h=>({...h,state:getState(h,todayKey),issuedKey:dateKey(h.created_at_homework||h.created_at||h.assigned_at)}));
 const todayItems=items.filter(h=>h.issuedKey===todayKey);
 const historyItems=items.filter(h=>h.issuedKey && h.issuedKey<todayKey);
 const shown=activeTab==='today'?todayItems:(historyDate?historyItems.filter(h=>h.issuedKey===historyDate):historyItems);
 const counts={completed:shown.filter(h=>h.state==='completed'||h.state==='submitted').length,pending:shown.filter(h=>h.state==='pending').length,expired:shown.filter(h=>h.state==='expired').length};
 const fmtDate=v=>v?new Date(v+'T00:00:00').toLocaleDateString('hi-IN'):'—';
 if(!items.length){
  box.innerHTML='<section class="hw-empty-state"><div class="hw-empty-icon">📚</div><h2>अभी कोई गृहकार्य नहीं है</h2><p>आपके शिक्षक जैसे ही गृहकार्य जारी करेंगे, वह यहाँ दिखाई देगा।</p></section>';
  return;
 }
 const historyDates=[...new Set(historyItems.map(h=>h.issuedKey))].sort().reverse();
 const todayDone=todayItems.filter(h=>h.state==='completed'||h.state==='submitted').length;
 const todayPending=todayItems.filter(h=>h.state==='pending').length;
 const todayExpired=todayItems.filter(h=>h.state==='expired').length;
 const toolbar=`<div class="hw-main-tabs" role="tablist" aria-label="गृहकार्य टैब">
   <button type="button" class="hw-main-tab ${activeTab==='today'?'active':''}" data-tab="today" role="tab" aria-selected="${activeTab==='today'}">आज के टेस्ट <span class="hw-tab-count">${todayItems.length}</span></button>
   <button type="button" class="hw-main-tab ${activeTab==='history'?'active':''}" data-tab="history" role="tab" aria-selected="${activeTab==='history'}">टेस्ट हिस्ट्री <span class="hw-tab-count">${historyItems.length}</span></button>
  </div>
  ${activeTab==='today'?`<section class="hw-overview" aria-label="मेरा गृहकार्य">
    <div class="hw-overview-top"><div><span class="hw-eyebrow">STUDENT WORKSPACE</span><h2>मेरा गृहकार्य</h2><p>आज के शिक्षक द्वारा दिए गए टेस्ट की प्रगति</p></div><div class="hw-total"><strong>${todayItems.length}</strong><span>आज के टेस्ट</span></div></div>
    <div class="hw-progress-summary"><div><b>${todayItems.length}</b><span>कुल टेस्ट</span></div><div><b>${todayDone}</b><span>पूरे</span></div><div><b>${todayPending}</b><span>बाकी</span></div><div><b>${todayExpired}</b><span>समय समाप्त</span></div></div>
   </section>`:''}
  ${activeTab==='history'?`<div class="hw-history-filter"><label for="hwHistoryDate">तारीख के अनुसार देखें</label><div><input id="hwHistoryDate" type="date" value="${esc(historyDate)}" max="${todayKey}"><button type="button" id="hwClearDate">सभी पुरानी तारीखें</button></div></div>`:''}
  <div class="hw-filter-heading"><b>${activeTab==='today'?'आज जारी किए गए टेस्ट':'पुराने टेस्ट'}</b><span>${shown.length} कार्य दिख रहे हैं</span></div>`;
 const cards=shown.map(h=>{
  const meta=parse(h.instructions),isNew=!!meta;
  const info=statusInfo(h.state==='submitted'?'completed':h.state);
  const note=isNew?(meta.note||''):'';
  const title=String(h.title||'');
  const url=meta?.type==='free_test'?`chapter-test.html?homework_id=${encodeURIComponent(h.homework_id)}`:(isNew?meta.url:(title.includes('पाठ्यपुस्तक')?'textbook-solutions.html':title.includes('प्रश्नपत्र')?'previous-year-paper.html':'chapter-test.html'));
  const typeLabel=meta?.type==='free_test'?'Free Test':meta?.type==='textbook'?'पाठ्यपुस्तक के हल':meta?.type==='previous_paper'?'पिछले सत्र का प्रश्नपत्र':(title.includes('पाठ्यपुस्तक')?'पाठ्यपुस्तक के हल':title.includes('प्रश्नपत्र')?'पिछले सत्र का प्रश्नपत्र':'Free Test');
  let taskDetail='';
  if(meta?.type==='free_test') taskDetail=`अध्याय ${esc(meta.meta?.chapter_from)} से ${esc(meta.meta?.chapter_to)} तक प्रत्येक अध्याय के 10 प्रश्नों का टेस्ट क्रम से पूरा करें। सभी अध्यायों के टेस्ट Submit होते ही गृहकार्य अपने-आप पूरा हो जाएगा।`;
  else if(meta?.type==='textbook') taskDetail=`पाठ्यपुस्तक के हल में अध्याय ${esc(meta.meta?.chapter)} का अभ्यास ${esc(meta.meta?.exercise)} पूरा करें।`;
  else if(meta?.type==='previous_paper') taskDetail=`पिछले सत्र के पेपर में ${esc(meta.meta?.year)} का Set ${esc(meta.meta?.paper_set)} हल करें।`;
  const issued=h.issuedKey;
  const due=h.due_date?dateFmt(h.due_date):'निर्धारित नहीं';
  const deadlineText=h.state==='expired'?'समय-सीमा समाप्त':h.state==='completed'||h.state==='submitted'?'कार्य पूरा':`अंतिम तारीख: ${due}`;
  return `<article class="hw-assignment-card state-${h.state==='submitted'?'completed':h.state}">
   <div class="hw-card-top"><span class="hw-class-chip">कक्षा ${esc(h.class_level)}</span><span class="hw-state-chip ${info.className}"><i>${info.icon}</i>${info.label}</span></div>
   <div class="hw-title-row"><span class="hw-type-chip">${esc(typeLabel)}</span></div><h3>${esc(title)}</h3>
   <div class="hw-date-row"><span><small>जारी किया गया</small><b>${fmtDate(issued)}</b></span><span><small>जमा करने की तारीख</small><b>${due}</b></span></div>
   <div class="hw-task-box"><span class="hw-task-icon">📘</span><div><b>आपको यह करना है</b><p>${taskDetail||'शिक्षक द्वारा दिया गया गृहकार्य ऐप में उपलब्ध संबंधित सामग्री से पूरा करें।'}</p></div></div>
   ${note?`<div class="hw-teacher-note"><b>शिक्षक के निर्देश</b><p>${esc(note)}</p></div>`:''}
   <div class="hw-card-footer"><p class="hw-state-detail">${info.detail}</p><div class="hw-card-actions"><a class="hw-open-content" href="${esc(url)}"><span>📖</span> ${activeTab==='history'?'पुराना टेस्ट खोलें':'टेस्ट खोलें'} <span>→</span></a>
   ${h.state==='pending' && meta?.type!=='free_test'?`<button class="hw-submit-done" type="button" data-homework="${esc(h.homework_id)}">✓ मैंने पूरा कर लिया</button>`:''}
   </div></div>
  </article>`;
 }).join('');
 box.innerHTML=toolbar+(cards||`<div class="hw-filter-empty">${activeTab==='today'?'आज की तारीख में कोई टेस्ट जारी नहीं किया गया है।':'चुनी गई तारीख में कोई पुराना टेस्ट नहीं मिला।'}</div>`);
 box.querySelectorAll('.hw-main-tab').forEach(btn=>btn.addEventListener('click',()=>{activeTab=btn.dataset.tab;historyDate='';render();}));
 const dateInput=box.querySelector('#hwHistoryDate');
 if(dateInput)dateInput.addEventListener('change',()=>{historyDate=dateInput.value;render();});
 const clear=box.querySelector('#hwClearDate');
 if(clear)clear.addEventListener('click',()=>{historyDate='';render();});
 box.querySelectorAll('.hw-submit-done').forEach(btn=>btn.addEventListener('click',async()=>{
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
