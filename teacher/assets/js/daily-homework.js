(() => {
'use strict';
const $=id=>document.getElementById(id);
const teacherCode=sessionStorage.getItem('ganit_setu_teacher_dise_code')||'';
const teacherId=sessionStorage.getItem('ganit_setu_teacher_id')||'';
let students=[], sourceMeta={};
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const msg=(id,t)=>$(id).textContent=t;
const today=()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;};
function chapterOptions(){const max=Number($('hwClass').value)===9?12:14;return Array.from({length:max},(_,i)=>`<option value="${i+1}">अध्याय ${i+1}</option>`).join('');}
async function loadStudents(){
 const {data,error}=await supabaseClient.from('students').select('student_id,full_name,class_level,school_dise_code,status').eq('school_dise_code',teacherCode).eq('class_level',Number($('hwClass').value)).eq('status','active').order('full_name');
 if(error)throw error;students=data||[];
 $('studentPicker').innerHTML='<b>विद्यार्थी चुनें</b>'+students.map(s=>`<label style="display:flex;gap:8px;padding:7px 0"><input type="checkbox" value="${esc(s.student_id)}">${esc(s.full_name)}</label>`).join('')||'इस कक्षा में विद्यार्थी नहीं मिले।';
}
async function renderDetails(){
 const type=$('hwType').value, cls=Number($('hwClass').value), host=$('hwDetails');
 sourceMeta={};
 if(type==='free_test'){
  host.innerHTML=`<div class="hw-field"><label for="hwFrom">किस अध्याय से</label><select id="hwFrom">${chapterOptions()}</select></div><div class="hw-field"><label for="hwTo">किस अध्याय तक</label><select id="hwTo">${chapterOptions()}</select></div>`;
  return;
 }
 if(type==='textbook'){
  const {data,error}=await supabaseClient.from('textbook_solutions').select('chapter_number,chapter_title,exercise_number').eq('class_level',cls).eq('is_published',true).order('chapter_number').order('exercise_number');
  if(error)throw error;
  const rows=data||[], chapters=[...new Map(rows.map(r=>[String(r.chapter_number),r])).values()];
  host.innerHTML=`<div class="hw-field"><label for="hwChapter">अध्याय</label><select id="hwChapter">${chapters.map(r=>`<option value="${esc(r.chapter_number)}">${esc(r.chapter_title||'अध्याय '+r.chapter_number)}</option>`).join('')}</select></div><div class="hw-field"><label for="hwExercise">अभ्यास</label><select id="hwExercise"></select></div>`;
  const fill=()=>{const c=$('hwChapter').value, ex=[...new Set(rows.filter(r=>String(r.chapter_number)===c).map(r=>String(r.exercise_number)).filter(Boolean))];$('hwExercise').innerHTML=ex.map(x=>`<option value="${esc(x)}">अभ्यास ${esc(x)}</option>`).join('')||'<option value="">अभ्यास उपलब्ध नहीं</option>';};
  $('hwChapter').onchange=fill;fill();sourceMeta={rows};return;
 }
 const [o,w]=await Promise.all([
  supabaseClient.from('objective_questions').select('exam_year,paper_set,medium,maths_level').eq('class_level',cls).eq('status','published').eq('is_active',true),
  supabaseClient.from('written_questions').select('exam_year,paper_set,medium,maths_level').eq('class_level',cls).in('marks',[2,3,4]).eq('status','published').eq('is_active',true)
 ]);
 if(o.error)throw o.error;if(w.error)throw w.error;
 const rows=[...(o.data||[]),...(w.data||[])], years=[...new Set(rows.map(r=>String(r.exam_year||'')).filter(Boolean))].sort((a,b)=>Number(b)-Number(a));
 host.innerHTML=`<div class="hw-field"><label for="hwYear">सत्र</label><select id="hwYear">${years.map(y=>`<option value="${esc(y)}">${esc(y)}</option>`).join('')}</select></div><div class="hw-field"><label for="hwSet">पेपर सेट</label><select id="hwSet"></select></div>`;
 const fill=()=>{const year=$('hwYear').value,sets=[...new Set(rows.filter(r=>String(r.exam_year)===year).map(r=>String(r.paper_set||'')).filter(Boolean))].sort();$('hwSet').innerHTML=sets.map(s=>`<option value="${esc(s)}">${esc(/^set\s/i.test(s)?s:'Set '+s)}</option>`).join('')||'<option value="">सेट उपलब्ध नहीं</option>';};
 $('hwYear').onchange=fill;fill();sourceMeta={rows};
}
function sourceInfo(){
 const type=$('hwType').value,cls=$('hwClass').value;
 if(type==='free_test'){let a=Number($('hwFrom').value),b=Number($('hwTo').value);if(a>b)throw new Error('अंतिम अध्याय, शुरुआती अध्याय से कम नहीं हो सकता।');return {type,label:`Free Test — अध्याय ${a} से ${b} तक`,url:'chapter-test.html',meta:{chapter_from:a,chapter_to:b}};}
 if(type==='textbook'){const c=$('hwChapter').value,e=$('hwExercise').value;if(!c||!e)throw new Error('अध्याय और अभ्यास चुनें।');return {type,label:`पाठ्यपुस्तक के हल — अध्याय ${c}, अभ्यास ${e}`,url:'textbook-solutions.html',meta:{chapter:c,exercise:e}};}
 const y=$('hwYear').value,s=$('hwSet').value;if(!y||!s)throw new Error('सत्र और पेपर सेट चुनें।');return {type,label:`पिछले सत्र का प्रश्नपत्र — ${y}, सेट ${s}`,url:'previous-papers.html',meta:{year:y,paper_set:s}};
}
async function publish(){
 try{
  const info=sourceInfo(), cls=Number($('hwClass').value);
  let target=students;
  if($('hwAudience').value==='selected'){const ids=[...$('studentPicker').querySelectorAll('input:checked')].map(x=>x.value);if(!ids.length)throw new Error('कम से कम एक विद्यार्थी चुनें।');target=students.filter(s=>ids.includes(s.student_id));}
  const title=info.label;
  const instructions=JSON.stringify({gs_homework_v:1,type:info.type,meta:info.meta,url:info.url,note:$('hwNote').value.trim()});
  $('publishHomework').disabled=true;
  const {data:hw,error}=await supabaseClient.from('teacher_homework').insert({title,class_level:cls,school_dise_code:teacherCode,teacher_id:teacherId,due_date:$('hwDate').value||null,instructions,status:'published'}).select('id').single();
  if(error)throw error;
  const recipients=target.map(s=>({homework_id:hw.id,student_id:s.student_id,student_name:s.full_name,class_level:s.class_level,status:'assigned'}));
  const r=await supabaseClient.from('teacher_homework_students').insert(recipients);if(r.error)throw r.error;
  msg('hwMessage',`गृहकार्य जारी हो गया। ${recipients.length} विद्यार्थियों को दिया गया।`);
  await loadAssignments();
 }catch(e){console.error(e);msg('hwMessage','गृहकार्य जारी नहीं हुआ: '+e.message);}
 finally{$('publishHomework').disabled=false;}
}
function parseInstructions(raw){try{const x=JSON.parse(raw||'');return x&&x.gs_homework_v===1?x:null;}catch{return null;}}
async function loadAssignments(){
 try{
  const {data,error}=await supabaseClient.from('teacher_homework').select('id,title,class_level,due_date,created_at,teacher_homework_students(student_id,student_name,status,checked_at)').eq('school_dise_code',teacherCode).order('created_at',{ascending:false}).limit(30);
  if(error)throw error;
  const todayKey=today();
  $('homeworkList').innerHTML=(data||[]).map(h=>{
   const rows=h.teacher_homework_students||[];
   const state=x=>x.status==='completed'?'completed':(h.due_date&&h.due_date<todayKey?'expired':x.status==='submitted'?'submitted':'assigned');
   const done=rows.filter(x=>state(x)==='completed').length;
   const submitted=rows.filter(x=>state(x)==='submitted').length;
   const expired=rows.filter(x=>state(x)==='expired').length;
   const pending=rows.filter(x=>state(x)==='assigned').length;
   return `<article class="hw-assignment">
    <div class="hw-assignment-title"><b>${esc(h.title)}</b></div>
    <div class="hw-assignment-meta">कक्षा ${h.class_level} • जारी: ${h.created_at?new Date(h.created_at).toLocaleDateString('hi-IN'):'—'} • अंतिम तारीख: ${h.due_date||'निर्धारित नहीं'}</div>
    <div class="hw-stats"><span class="hw-pill">${rows.length} विद्यार्थी</span><span class="hw-pill done">${done} पूरा किया</span><span class="hw-pill sent">${submitted} पुष्टि बाकी</span><span class="hw-pill wait">${pending} बाकी है</span><span class="hw-pill expired">${expired} समय समाप्त</span></div>
    <details><summary>विद्यार्थियों की स्थिति देखें</summary><div class="hw-table-wrap"><table><thead><tr><th>विद्यार्थी</th><th>स्थिति</th><th>कार्रवाई</th></tr></thead><tbody>${rows.map(x=>{
      const st=state(x);
      const label=st==='completed'?'पूरा किया':st==='submitted'?'पुष्टि बाकी':st==='expired'?'समय समाप्त':'बाकी है';
      const action=st==='submitted'?`<button class="hw-btn" onclick="markDone('${h.id}','${esc(x.student_id)}',true)">पूर्णता की पुष्टि करें</button>`:st==='completed'?`<button class="hw-btn secondary" onclick="markDone('${h.id}','${esc(x.student_id)}',false)">पुष्टि वापस लें</button>`:'—';
      return `<tr><td>${esc(x.student_name)}</td><td>${label}</td><td>${action}</td></tr>`;
    }).join('')}</tbody></table></div></details>
   </article>`;
  }).join('')||'<div class="hw-empty">अभी कोई गृहकार्य जारी नहीं किया गया है।</div>';
 }catch(e){$('homeworkList').textContent='रिकॉर्ड लोड नहीं हुए: '+e.message;}
}
async function markDone(hid,sid,done){const {error}=await supabaseClient.from('teacher_homework_students').update({status:done?'completed':'assigned',checked_at:done?new Date().toISOString():null}).eq('homework_id',hid).eq('student_id',sid);if(error){alert('स्थिति अपडेट नहीं हुई: '+error.message);return;}loadAssignments();}
window.markDone=markDone;
document.addEventListener('DOMContentLoaded',async()=>{
 if(!teacherCode){alert('Teacher login session नहीं मिली।');location.href='index.html';return;}
 $('teacherName').textContent=sessionStorage.getItem('ganit_setu_teacher_name')||'शिक्षक';$('hwDate').value=today();
 $('hwType').addEventListener('change',()=>renderDetails().catch(e=>msg('hwMessage',e.message)));
 document.querySelectorAll('.hw-class-tab').forEach(tab=>tab.addEventListener('click',()=>{
  const cls=tab.dataset.class;
  $('hwClass').value=cls;
  document.querySelectorAll('.hw-class-tab').forEach(item=>{
   const active=item===tab;
   item.classList.toggle('active',active);
   item.setAttribute('aria-selected',String(active));
  });
  $('studentPicker').innerHTML='';
  loadStudents().catch(e=>msg('hwMessage',e.message));
  renderDetails().catch(e=>msg('hwMessage',e.message));
 }));
 $('hwAudience').addEventListener('change',()=>$('studentPicker').hidden=$('hwAudience').value!=='selected');
 $('publishHomework').onclick=publish;$('refreshHomework').onclick=loadAssignments;
 try{await loadStudents();await renderDetails();await loadAssignments();}catch(e){msg('hwMessage',e.message);}
});
})();