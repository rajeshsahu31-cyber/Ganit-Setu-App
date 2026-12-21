(() => {
'use strict';
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const dateFmt=v=>v?new Date(v+'T00:00:00').toLocaleDateString('hi-IN'):'निर्धारित नहीं';
const parse=v=>{try{const x=JSON.parse(v||'');return x&&x.gs_homework_v===1?x:null;}catch{return null;}};
async function load(){
 const box=document.getElementById('homeworkList'),sid=sessionStorage.getItem('ganit_setu_student_id');
 if(!sid){box.innerHTML='<section class="work-card work-empty">विद्यार्थी लॉगिन नहीं मिला। कृपया दोबारा लॉगिन करें।</section>';return;}
 try{
  const {data:assigned,error}=await supabaseClient.from('teacher_homework_students').select('homework_id,status,checked_at,created_at').eq('student_id',sid).order('created_at',{ascending:false});
  if(error)throw error;if(!assigned?.length){box.innerHTML='<section class="work-card work-empty">अभी शिक्षक ने कोई गृहकार्य नहीं दिया है।</section>';return;}
  const ids=assigned.map(x=>x.homework_id);
  const {data:homeworks,error:he}=await supabaseClient.from('teacher_homework').select('id,title,class_level,due_date,instructions,created_at,status').in('id',ids).eq('status','published');
  if(he)throw he;const map=new Map((homeworks||[]).map(h=>[h.id,h]));
  box.innerHTML=assigned.map(a=>{
   const h=map.get(a.homework_id);if(!h)return '';
   const meta=parse(h.instructions),isNew=!!meta;
   const submitted=a.status==='submitted',done=a.status==='completed';
   const note=isNew?(meta.note||''):'';
   const url=isNew?meta.url:(h.title.toLowerCase().includes('पाठ्यपुस्तक')?'textbook-solutions.html':h.title.toLowerCase().includes('प्रश्नपत्र')?'previous-papers.html':'chapter-test.html');
   let taskDetail='';
   if(meta?.type==='free_test') taskDetail=`Free Test में अध्याय ${esc(meta.meta.chapter_from)} से अध्याय ${esc(meta.meta.chapter_to)} तक का टेस्ट करें।`;
   else if(meta?.type==='textbook') taskDetail=`पाठ्यपुस्तक के हल में अध्याय ${esc(meta.meta.chapter)} का अभ्यास ${esc(meta.meta.exercise)} पूरा करें।`;
   else if(meta?.type==='previous_paper') taskDetail=`पिछले सत्र के पेपर में ${esc(meta.meta.year)} का Set ${esc(meta.meta.paper_set)} हल करें।`;
   return `<section class="work-card"><h2>${esc(h.title)}</h2>
   <div class="work-meta">कक्षा ${esc(h.class_level)} • जारी: ${dateFmt(h.created_at?.slice(0,10))} • जमा: ${dateFmt(h.due_date)}</div>
   <div class="work-note">${isNew?'ऐप में नीचे दिए गए बटन से सामग्री खोलें और कार्य पूरा करें।':'शिक्षक द्वारा दिया गया पुराना गृहकार्य।'}</div>
   ${taskDetail?`<div class="work-note"><b>आपको यह करना है:</b> ${taskDetail}</div>`:''}
   ${note?`<div class="work-note"><b>शिक्षक के निर्देश:</b> ${esc(note)}</div>`:''}
   <p><span class="work-status ${done?'done':submitted?'submitted':''}">${done?'✓ शिक्षक ने पूर्णता की पुष्टि की':submitted?'✓ आपने पूरा करने की सूचना दी':'अभी पूरा करना बाकी है'}</span></p>
   <a class="work-open" href="${esc(url)}">${isNew?'ऐप में सामग्री खोलें':'गृहकार्य देखें'} →</a>
   ${!done&&!submitted?`<button class="work-complete" data-homework="${esc(h.id)}">मैंने गृहकार्य पूरा कर लिया</button>`:submitted?'<p class="work-meta">शिक्षक की पुष्टि बाकी है।</p>':''}
   </section>`;
  }).join('')||'<section class="work-card work-empty">अभी कोई सक्रिय गृहकार्य नहीं है।</section>';
  box.querySelectorAll('.work-complete').forEach(btn=>btn.addEventListener('click',async()=>{
   if(!confirm('क्या आपने यह गृहकार्य पूरा कर लिया है?'))return;
   btn.disabled=true;const {error}=await supabaseClient.from('teacher_homework_students').update({status:'submitted'}).eq('homework_id',btn.dataset.homework).eq('student_id',sid);
   if(error){alert('सूचना भेजी नहीं जा सकी: '+error.message);btn.disabled=false;return;}await load();
  }));
 }catch(e){console.error(e);box.innerHTML=`<section class="work-card work-empty">गृहकार्य लोड नहीं हो सका: ${esc(e.message)}</section>`;}
}
document.addEventListener('DOMContentLoaded',load);
})();