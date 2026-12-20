document.addEventListener('DOMContentLoaded', async () => {
 const list=document.getElementById('resultList');
 const totalEl=document.getElementById('totalResults');
 const avgEl=document.getElementById('averageScore');
 const bestEl=document.getElementById('bestScore');
 const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[c]));
 const code=sessionStorage.getItem('ganit_setu_teacher_dise_code');
 if(!code){list.innerHTML='<p>Teacher लॉगिन आवश्यक है।</p>';return;}
 list.innerHTML='<p>Free Test स्कोर लोड हो रहा है...</p>';
 try{
  const {data:students,error:se}=await supabaseClient.from('students').select('id,full_name,class_level,school_name').eq('school_dise_code',code).eq('status','active');
  if(se)throw se;
  const ss=students||[]; if(!ss.length){totalEl.textContent='0';avgEl.textContent='0';bestEl.textContent='0';list.innerHTML='<p>अभी कोई विद्यार्थी उपलब्ध नहीं है।</p>';return;}
  const ids=ss.map(x=>x.id); const sm=new Map(ss.map(x=>[x.id,x]));
  const {data:attempts,error:ae}=await supabaseClient.from('test_attempts').select('id,student_id,score,total_marks,status,submitted_at,tests!inner(test_type,class_level,chapter_from)').in('student_id',ids).eq('status','submitted').eq('tests.test_type','chapter_practice');
  if(ae)throw ae;
  const bestByStudentChapter=new Map();
  for(const a of attempts||[]){const st=sm.get(a.student_id);if(!st||Number(a.tests.class_level)!==Number(st.class_level))continue;const k=`${a.student_id}_${a.tests.chapter_from}`;const old=bestByStudentChapter.get(k);if(!old||Number(a.score||0)>Number(old.score||0))bestByStudentChapter.set(k,a);}
  const totals=new Map();
  for(const a of bestByStudentChapter.values()){const cur=totals.get(a.student_id)||{score:0,total:0};cur.score+=Number(a.score||0);cur.total+=Number(a.total_marks||0);totals.set(a.student_id,cur);}
  const rows=ss.map(st=>({...st,...(totals.get(st.id)||{score:0,total:0})})).sort((a,b)=>b.score-a.score);
  let rank=0,last=null,seen=0;for(const r of rows){seen++;if(last===null||r.score!==last)rank=seen;r.rank=rank;last=r.score;}
  totalEl.textContent=String(rows.filter(r=>r.total>0).length);avgEl.textContent='—';bestEl.textContent=rows.length?`${Math.max(...rows.map(r=>r.score))} अंक`:'0 अंक';
  list.innerHTML=rows.map(r=>`<div class="result-row"><span><b>${esc(r.full_name)}</b><br><small>कक्षा ${esc(r.class_level)}</small></span><span>सभी Free Test अध्याय</span><span><b>${r.score} अंक</b></span><span>—</span><span><b>#${r.rank}</b></span></div>`).join('');
 }catch(e){console.error(e);list.innerHTML=`<p>परिणाम लोड नहीं हो सके: ${esc(e.message)}</p>`;}
});
