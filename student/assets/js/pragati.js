(function(){
  'use strict';
  const $=id=>document.getElementById(id);
  const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const num=v=>{const n=Number(v);return Number.isFinite(n)?n:0;};
  const chapterMax=cls=>Number(cls)===9?12:14;
  const normalizeClass=v=>{const m=String(v??'').match(/(?:9|10)/);return m?Number(m[0]):0;};
  function showError(message){$('progressError').hidden=false;$('progressError').textContent=message;}
  function bestByChapter(rows,cls){
    const n=chapterMax(cls),stats=Array.from({length:n},(_,i)=>({chapter:i+1,best:0,attempts:0,attempted:false}));
    rows.forEach(r=>{const ch=num(r.chapter_from);if(ch<1||ch>n)return;const score=num(r.score??r.correct_answers);const item=stats[ch-1];item.attempts++;item.attempted=true;if(score>item.best)item.best=score;});
    return stats;
  }
  function renderFreeTest(rows,cls){
    const chapters=bestByChapter(rows,cls);const totalBest=chapters.reduce((sum,x)=>sum+(x.attempted?x.best:0),0);
    $('totalTests').textContent=rows.length;$('totalBestScore').textContent=totalBest;$('chaptersAttempted').textContent=chapters.filter(x=>x.attempted).length;
    $('chapterList').innerHTML=chapters.map(x=>{
      const score=x.attempted?x.best:0, width=Math.max(0,Math.min(100,score*10));
      return `<div class="chapter-row ${x.attempted?'':'not-attempted'}"><span class="chapter-meta"><b class="chapter-name">अध्याय ${x.chapter}</b><small class="chapter-attempts">${x.attempts} प्रयास</small></span><div class="bar-track"><div class="bar-fill" style="width:${width}%"></div></div><span class="chapter-score">${x.attempted?`${score} / 10`:'—'}</span></div>`;
    }).join('');
    const recent=rows.slice().sort((a,b)=>new Date(b.submitted_at||0)-new Date(a.submitted_at||0)).slice(0,8);
    $('attemptHistory').innerHTML=recent.length?recent.map(r=>{
      const d=r.submitted_at?new Intl.DateTimeFormat('hi-IN',{day:'2-digit',month:'short',year:'numeric'}).format(new Date(r.submitted_at)):'तारीख उपलब्ध नहीं';
      return `<div class="attempt-row"><span>अध्याय ${esc(r.chapter_from||'—')} • ${esc(d)}</span><b>${num(r.score??r.correct_answers)} / 10 अंक</b></div>`;
    }).join(''):'<div class="empty-note">अभी कोई Free Test प्रयास उपलब्ध नहीं है।</div>';
  }
  function renderPractice(rows){
    const book=rows.filter(r=>r.source_type==='textbook'),papers=rows.filter(r=>r.source_type==='previous_paper');
    $('textbookDone').textContent=book.length;$('papersDone').textContent=papers.length;
    const recentLine=list=>{if(!list.length)return 'अभी कोई अभ्यास पूरा नहीं हुआ।';const latest=list[0],d=latest.completed_at?new Intl.DateTimeFormat('hi-IN',{day:'2-digit',month:'short'}).format(new Date(latest.completed_at)):'—';const x=latest.details||{};const bits=[];if(x.chapter_number)bits.push(`अध्याय ${x.chapter_number}`);if(x.exercise_number)bits.push(`प्रश्नावली ${x.exercise_number}`);if(x.exam_year)bits.push(`सत्र ${x.exam_year}`);return `हाल का अभ्यास: ${bits.join(' • ')||'प्रश्न पूरा'} (${d})`;};
    $('textbookRecent').textContent=recentLine(book);$('papersRecent').textContent=recentLine(papers);
  }
  async function load(){
    const code=sessionStorage.getItem('ganit_setu_student_id');if(!code){showError('कृपया पहले Student Login करें।');return;}
    if(typeof supabaseClient==='undefined'){showError('Supabase connection उपलब्ध नहीं है।');return;}
    const {data:student,error:studentError}=await supabaseClient.from('students').select('student_id,full_name,class_level,status').eq('student_id',code).maybeSingle();
    if(studentError||!student){showError('विद्यार्थी की जानकारी नहीं मिली।');return;}
    const cls=normalizeClass(student.class_level);if(![9,10].includes(cls)){showError('विद्यार्थी की कक्षा 9 या 10 नहीं मिली।');return;}
    $('classLabel').textContent=`कक्षा ${cls}वीं`;
    const {data:allResults,error}=await supabaseClient.rpc('get_ganit_student_results',{p_student_code:code});
    if(error){console.error(error);showError('Free Test का रिकॉर्ड लोड नहीं हुआ: '+error.message);return;}
    const freeRows=(Array.isArray(allResults)?allResults:[]).filter(r=>normalizeClass(r.class_level)===cls&&String(r.test_type||'')==='chapter_practice');
    renderFreeTest(freeRows,cls);
    if(window.GanitPracticeProgress){
      try{const practice=await window.GanitPracticeProgress.get();renderPractice(practice);}
      catch(e){console.error(e);showError('अध्ययन-अभ्यास का रिकॉर्ड लोड नहीं हुआ: '+e.message);}
    }
  }
  function bindFreeDetailTabs(){
    const tabs=[...document.querySelectorAll('[data-free-detail-tab]')];
    tabs.forEach(tab=>tab.addEventListener('click',()=>{
      const key=tab.dataset.freeDetailTab;
      tabs.forEach(item=>item.setAttribute('aria-selected',String(item===tab)));
      document.querySelectorAll('.free-detail-panel').forEach(panel=>{panel.hidden=panel.id!==`panel-${key}`;});
    }));
  }
  function bindProgressTabs(){
    const tabs=[...document.querySelectorAll('[data-progress-tab]')];
    tabs.forEach(tab=>tab.addEventListener('click',()=>{
      const key=tab.dataset.progressTab;
      tabs.forEach(item=>item.setAttribute('aria-selected',String(item===tab)));
      document.querySelectorAll('.progress-panel').forEach(panel=>{panel.hidden=panel.id!==`panel-${key}`;});
    }));
  }
  document.addEventListener('DOMContentLoaded',()=>{bindProgressTabs();bindFreeDetailTabs();load();});
})();
