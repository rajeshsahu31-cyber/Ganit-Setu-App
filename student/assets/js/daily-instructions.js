(() => {
 const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const types={free_test:'Free Test',chapter_practice:'Chapter Practice Test',daily:'Daily Test',course_progress:'Course Progress Test',previous_year_paper:'Previous Year Paper',model_paper:'Model Paper'};
 const testTypes=new Set(Object.keys(types));
 const dateFmt=v=>v?new Date(v+'T00:00:00').toLocaleDateString('hi-IN'):'—';
 const localDate=()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;};
 let allRows=[],activeTab='today';
 function testUrl(a){
   const type=String(a.target_type||'');
   const chapter=Number(a.chapter_number||0);
   const q=chapter>0?`?chapter=${chapter}`:'';
   if(type==='chapter_practice'||type==='free_test')return 'chapter-test.html'+q;
   if(type==='daily')return 'daily-question.html'+q;
   if(type==='course_progress')return 'course-test.html'+q;
   if(type==='previous_year_paper')return 'previous-papers.html?marks=1';
   if(type==='model_paper')return 'https://mpbse.nic.in/ModelPaper.HTML';
   return 'test-types.html';
 }
 function card(a){
   const done=Math.min(Number(a.completed_count||0),Number(a.target_count||1));
   const pct=Math.round(done/Math.max(1,Number(a.target_count||1))*100);
   const label=types[a.target_type]||a.target_type||'टेस्ट';
   const complete=a.assignment_status==='completed'||pct>=100;
   return `<section class="work-card"><h2>${esc(a.title||label)}</h2><div class="work-meta">कक्षा ${esc(a.class_level)} • ${esc(label)}${a.chapter_number?' • अध्याय '+esc(a.chapter_number):''}<br><span class="work-date">जारी करने की तारीख: ${dateFmt(a.target_date)}</span></div><div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div><div class="progress-label">${done} / ${esc(a.target_count||0)} पूरे • ${pct}%</div><p><span class="work-status ${complete?'done':''}">${complete?'✓ टेस्ट/लक्ष्य पूरा':'टेस्ट बाकी है'}</span></p><a class="work-action" href="${testUrl(a)}" ${a.target_type==='model_paper'?'target="_blank" rel="noopener noreferrer"':''}>${complete?'फिर से टेस्ट चुनें':'टेस्ट चुनें और दें'} →</a></section>`;
 }
 function render(){
   const box=document.getElementById('instructionList');
   const today=localDate();
   const rows=allRows.filter(a=>testTypes.has(String(a.target_type||'')));
   let shown=[];
   if(activeTab==='today') shown=rows.filter(a=>String(a.target_date||'').slice(0,10)===today);
   else {
     const selected=document.getElementById('historyDate').value;
     shown=rows.filter(a=>String(a.target_date||'').slice(0,10)!==today && (!selected||String(a.target_date||'').slice(0,10)===selected));
     shown.sort((a,b)=>String(b.target_date||'').localeCompare(String(a.target_date||'')));
   }
   if(!shown.length){box.innerHTML=`<section class="work-card work-empty">${activeTab==='today'?'आज की तारीख में कोई टेस्ट जारी नहीं किया गया है।':'चुनी गई तारीख के लिए कोई पुराना टेस्ट नहीं मिला।'}</section>`;return;}
   box.innerHTML=shown.map(card).join('');
 }
 function setTab(tab){
   activeTab=tab;
   const today=tab==='today';
   document.getElementById('todayTab').classList.toggle('active',today);
   document.getElementById('historyTab').classList.toggle('active',!today);
   document.getElementById('todayTab').setAttribute('aria-selected',String(today));
   document.getElementById('historyTab').setAttribute('aria-selected',String(!today));
   document.getElementById('historyFilter').hidden=today;
   render();
 }
 async function load(){
   const box=document.getElementById('instructionList');
   const token=sessionStorage.getItem('ganit_setu_student_token');
   if(!token){box.innerHTML='<section class="work-card work-empty">आपका लॉगिन सत्र नहीं मिला। कृपया दोबारा लॉगिन करें।</section>';return;}
   try{
     const {data,error}=await supabaseClient.rpc('ganit_student_instructions',{p_token:token});
     if(error)throw error;
     allRows=Array.isArray(data)?data:[];
     render();
   }catch(e){console.error(e);box.innerHTML=`<section class="work-card work-empty">टेस्ट लोड नहीं हो सके: ${esc(e.message)}</section>`;}
 }
 document.addEventListener('DOMContentLoaded',()=>{
   document.getElementById('todayTab').addEventListener('click',()=>setTab('today'));
   document.getElementById('historyTab').addEventListener('click',()=>setTab('history'));
   document.getElementById('historyDate').addEventListener('change',render);
   load();
 });
})();
