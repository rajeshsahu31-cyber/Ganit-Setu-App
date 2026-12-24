document.addEventListener('DOMContentLoaded', async () => {
 const statusEl=document.getElementById('reportStatus');
 const host=document.getElementById('classReports');
 const dise=sessionStorage.getItem('ganit_setu_teacher_dise_code');
 const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[c]));
 if(!dise){statusEl.textContent='Teacher लॉगिन आवश्यक है। कृपया दोबारा लॉगिन करें।';return;}
 try{
  const {data:students,error}=await supabaseClient.from('students').select('id,student_id,full_name,class_level,school_name,status').eq('school_dise_code',dise).eq('status','active').order('full_name');
  if(error) throw error;
  const list=students||[];
  if(!list.length){statusEl.textContent='अभी कोई विद्यार्थी उपलब्ध नहीं है।';return;}
  statusEl.textContent='केवल उपलब्ध सफलतापूर्वक Submit किए गए परिणाम दिखाए जा रहे हैं।';
  const resultMap=new Map();
  await Promise.all(list.map(async st=>{
   try{
    const {data,error}=await supabaseClient.rpc('get_ganit_student_results',{p_student_code:st.student_id});
    if(error) throw error;
    const attempts=(data||[]).filter(a=>Number(a.class_level)===Number(st.class_level) && (a.submitted_at || String(a.status||'').toLowerCase()==='submitted'));
    const percentages=attempts.map(a=>Number(a.percentage ?? ((Number(a.score||0)/Math.max(1,Number(a.total_marks||0)))*100)));
    const avg=percentages.length?percentages.reduce((x,y)=>x+y,0)/percentages.length:null;
    const best=percentages.length?Math.max(...percentages):null;
    const latest=[...attempts].sort((a,b)=>new Date(b.submitted_at||0)-new Date(a.submitted_at||0))[0];
    resultMap.set(st.id,{count:attempts.length,avg,best,latest,attempts});
   }catch(e){resultMap.set(st.id,{error:true,count:0,avg:null,best:null,latest:null,attempts:[]});}
  }));
  [9,10].forEach(cls=>{
   const group=list.filter(s=>Number(s.class_level)===cls);
   const details=document.createElement('details');details.className='class-report';
   const summary=document.createElement('summary');summary.innerHTML=`कक्षा ${cls}वीं <span>${group.length} विद्यार्थी</span>`;details.appendChild(summary);
   const body=document.createElement('div');body.className='class-students';
   if(!group.length) body.innerHTML='<div class="report-empty">इस कक्षा में विद्यार्थी नहीं हैं।</div>';
   else {
    const ranked=group.map(st=>({st,r:resultMap.get(st.id)||{count:0,avg:null,best:null,latest:null}})).sort((a,b)=>(b.r.avg??-1)-(a.r.avg??-1));
    ranked.forEach(({st,r},i)=>{
     const latestScore=r.latest ? `${esc(r.latest.score??'—')}/${esc(r.latest.total_marks??'—')}` : '—';
     const avg=r.avg===null?'—':`${r.avg.toFixed(1)}%`;
     const best=r.best===null?'—':`${r.best.toFixed(1)}%`;
     const row=document.createElement('a');row.className='student-report-row';row.href=`student-progress.html?student_id=${encodeURIComponent(st.student_id||'')}`;
     row.innerHTML=`<b>${esc(st.full_name||'विद्यार्थी')}</b> <span>(${esc(st.student_id||'—')})</span><span class="metrics">टेस्ट ${r.count} · औसत ${avg} · सर्वश्रेष्ठ ${best} · नवीनतम ${latestScore} · विद्यालय रैंक ${r.avg===null?'—':i+1}</span>`;
     body.appendChild(row);
    });
   }
   details.appendChild(body);host.appendChild(details);
  });
  const errors=[...resultMap.values()].filter(x=>x.error).length;
  if(errors) statusEl.textContent+=` कुछ विद्यार्थियों का डेटा उपलब्ध नहीं हो सका (${errors}); ऐसे परिणाम — दिखाए गए हैं।`;
 }catch(e){console.error(e);statusEl.textContent='रिजल्ट लोड नहीं हो सके: '+(e.message||'कृपया बाद में प्रयास करें।');}
});