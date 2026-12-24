// ============================================
// GANIT SETU - HOME MAIN LEADERBOARD
// केवल Free Test: प्रत्येक अध्याय के Best Score का संयुक्त योग
// Ranking: कुल अंक DESC; समान अंक पर समान Rank
// ============================================

let homeWinnerData = [];

function escapeHomeHtml(v='') {
  return String(v).replace(/[&<>"']/g, c =>
    ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[c])
  );
}

function setHomeLeaderboardMessage(message){
  const topThree=document.getElementById('topThree');
  const track=document.getElementById('winnerTrack');
  if(topThree) topThree.innerHTML=`<div style="grid-column:1/-1;width:100%;text-align:center;padding:24px 12px;">${message}</div>`;
  if(track) track.innerHTML='';
}

function setHomeDateFromResults(){
  const el=document.getElementById('testDateText');
  if(el) el.textContent='कल की परीक्षा का सर्वश्रेष्ठ प्रदर्शन';
}

function cleanHomeTestTitle(title=''){
  return String(title)
    .replace(/\s*[-–—|,:]\s*(?:date|दिनांक)?\s*[:.-]?\s*\d{1,2}[\/.-]\d{1,2}[\/.-]\d{2,4}\s*$/i,'')
    .replace(/\s*[-–—|,:]\s*(?:date|दिनांक)?\s*[:.-]?\s*\d{4}[\/.-]\d{1,2}[\/.-]\d{1,2}\s*$/i,'')
    .replace(/\s*\(\s*\d{1,2}[\/.-]\d{1,2}[\/.-]\d{2,4}\s*\)\s*$/i,'')
    .replace(/\s*\(\s*\d{4}[\/.-]\d{1,2}[\/.-]\d{1,2}\s*\)\s*$/i,'')
    .replace(/\s*[-–—|,:]\s*(?:date|दिनांक)?\s*(?:\d{1,2}\s+)?(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:tember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?|जनवरी|फरवरी|मार्च|अप्रैल|मई|जून|जुलाई|अगस्त|सितंबर|अक्टूबर|नवंबर|दिसंबर)\s+\d{4}\s*$/i,'')
    .replace(/\s*[-–—|,:]\s*(?:date|दिनांक)?\s*\d{4}\s*$/i,'')
    .trim();
}

function renderTopThree(data){
  const el=document.getElementById('topThree');
  if(!el) return;
  if(!data || !data.length){
    el.innerHTML='<div style="grid-column:1/-1;width:100%;text-align:center;padding:24px 12px;"><b>अभी कोई परिणाम उपलब्ध नहीं है</b></div>';
    return;
  }
  el.innerHTML=data.slice(0,3).map((r,index)=>{
    const rank=Number(r.rank_no)||index+1;
    const medal=rank===1?'🥇':rank===2?'🥈':'🥉';
    return `<div class="champion-card rank-${rank}${rank===1?' first':''}">
      <div class="medal">${medal}</div>
      <h3>${escapeHomeHtml(r.full_name||'विद्यार्थी')}</h3>
      <small>${escapeHomeHtml(r.student_code||'')}</small>
      <small>🏫 ${escapeHomeHtml(r.school_name||'विद्यालय —')}</small>
      <div class="champion-score">${escapeHomeHtml(r.score??0)} अंक</div>
    </div>`;
  }).join('');
}

function formatHomeDuration(seconds){
  const s=Math.max(0,Math.floor(Number(seconds)||0));
  const m=Math.floor(s/60);
  const sec=s%60;
  return m ? `${m} मिनट ${String(sec).padStart(2,'0')} सेकंड` : `${sec} सेकंड`;
}

function renderTopTen(data){
  const track=document.getElementById('winnerTrack');
  if(!track) return;
  const rows=(data||[]).slice(0,10);

  if(!rows.length){
    track.innerHTML='<small style="padding:8px;color:#687489;">अभी कोई परिणाम उपलब्ध नहीं है।</small>';
    return;
  }

  const cards=rows.map(r=>{
    const timeSeconds=timeValue(r);
    const timeText=Number.isFinite(timeSeconds) && timeSeconds < 999999999 ? formatHomeDuration(timeSeconds) : '—';
    const classText=r.class_level ? `कक्षा ${escapeHomeHtml(r.class_level)}` : 'कक्षा —';
    const testText=cleanHomeTestTitle(r.test_title || r.title || 'मुख्य प्रगति टेस्ट');
    return `<div class="winner-card">
      <div class="winner-number">#${escapeHomeHtml(r.rank_no)}</div>
      <div class="winner-info">
        <b>${escapeHomeHtml(r.full_name||'विद्यार्थी')}</b>
        <small>🏫 ${escapeHomeHtml(r.school_name||'विद्यालय —')}</small>
        <small>📚 ${classText}</small>
        <div class="winner-score">🎯 ${escapeHomeHtml(r.score??0)} अंक</div>
        <small>⏱️ ${escapeHomeHtml(timeText)}</small>
        <small>📝 ${escapeHomeHtml(testText)}</small>
      </div>
    </div>`;
  }).join('');

  // दो समान सेट: अंत पर बिना रुके seamless continuous scroll के लिए।
  track.innerHTML=cards+cards;
  track.scrollLeft=0;
}

function setRankText(id, rows, studentCode){
  const el=document.getElementById(id);
  if(!el) return;
  const mine=(rows||[]).find(r=>String(r.student_code)===String(studentCode));
  el.textContent=mine && Number(mine.rank_no)>0 ? `#${mine.rank_no}` : '—';
}

let homeScrollFrame=null;
function stopAutoScroll(){
  if(homeScrollFrame){
    cancelAnimationFrame(homeScrollFrame);
    homeScrollFrame=null;
  }
}

function startAutoScroll(){
  const track=document.getElementById('winnerTrack');
  stopAutoScroll();
  if(!track) return;

  let lastTime=performance.now();
  const speed=18; // pixels per second: धीमा और लगातार

  const step=(now)=>{
    if(!document.body.contains(track)){
      homeScrollFrame=null;
      return;
    }

    const delta=Math.min((now-lastTime)/1000,0.1);
    lastTime=now;

    if(track.scrollWidth>track.clientWidth){
      const halfWidth=track.scrollWidth/2;
      track.scrollLeft += speed*delta;
      if(track.scrollLeft >= halfWidth){
        track.scrollLeft -= halfWidth;
      }
    }

    homeScrollFrame=requestAnimationFrame(step);
  };

  homeScrollFrame=requestAnimationFrame(step);
}

async function getHomeStudentClass(){
  let classLevel=Number(sessionStorage.getItem('ganit_setu_student_class'));
  if(classLevel===9||classLevel===10) return classLevel;

  const studentCode=sessionStorage.getItem('ganit_setu_student_id');
  if(!studentCode) return null;

  const {data,error}=await supabaseClient.from('students').select('class_level')
    .eq('student_id',studentCode).maybeSingle();
  if(error||!data) return null;

  classLevel=Number(data.class_level);
  if(classLevel===9||classLevel===10){
    sessionStorage.setItem('ganit_setu_student_class',String(classLevel));
    return classLevel;
  }
  return null;
}

function timeValue(r){
  const v=Number(r.time_taken_seconds ?? r.time_taken ?? 999999999);
  return Number.isFinite(v) ? v : 999999999;
}

function submitValue(r){
  const t=new Date(r.submitted_at || r.created_at || 0).getTime();
  return Number.isFinite(t) && t>0 ? t : Number.MAX_SAFE_INTEGER;
}

function progressValue(test,row){
  const title=String(test.title||'');
  const m=title.match(/Chapter\s+1-(\d+)/i);
  if(m) return Number(m[1]);
  return Number(test.question_count||row.total_marks||0);
}

function buildCombinedCourseLeaderboard(testRows){
  // हर विद्यार्थी का सबसे आगे तक पढ़ा हुआ Course Progress result चुना जाएगा.
  const best=new Map();

  for(const item of testRows){
    const progress=progressValue(item.test,item.row);
    const key=String(item.row.student_code||'');
    if(!key) continue;
    const old=best.get(key);
    if(!old || progress>old.progress || (progress===old.progress && submitValue(item.row)>submitValue(old.row))){
      best.set(key,{...item,progress});
    }
  }

  const rows=[...best.values()].map(x=>({...x.row,_progress:x.progress}));

  rows.sort((a,b)=>{
    const p=Number(b.percentage||0)-Number(a.percentage||0);
    if(p) return p;
    const tm=timeValue(a)-timeValue(b);
    if(tm) return tm;
    return submitValue(a)-submitValue(b);
  });

  return rows.map((r,i)=>({...r,rank_no:i+1}));
}

async function loadHomeLeaderboard(){
  const studentCode=sessionStorage.getItem('ganit_setu_student_id');
  if(!studentCode){
    setRankText('mySchoolRank',[],studentCode);
    setRankText('myOverallRankHome',[],studentCode);
    setHomeLeaderboardMessage('<b>कृपया विद्यार्थी लॉगिन करें।</b>');
    return;
  }

  // Rank की गणना उसी कक्षा के submitted Free Test परिणामों से होती है।
  const {data:student,error:studentError}=await supabaseClient
    .from('students')
    .select('student_id,class_level,school_name')
    .eq('student_id',studentCode)
    .maybeSingle();

  if(studentError || !student){
    console.error('Home rank: student details',studentError);
    setHomeLeaderboardMessage('<b>विद्यार्थी की जानकारी नहीं मिली।</b>');
    return;
  }

  const classLevel=Number(student.class_level);
  if(classLevel!==9 && classLevel!==10){
    setHomeLeaderboardMessage('<b>विद्यार्थी की कक्षा की जानकारी नहीं मिली।</b>');
    return;
  }

  const [overallResult,schoolResult]=await Promise.all([
    supabaseClient.rpc('get_ganit_free_test_leaderboard',{
      p_class_level:classLevel,
      p_school_name:null
    }),
    supabaseClient.rpc('get_ganit_free_test_leaderboard',{
      p_class_level:classLevel,
      p_school_name:student.school_name || ''
    })
  ]);

  if(overallResult.error){
    console.error('Overall rank error:',overallResult.error);
    setHomeLeaderboardMessage(`<b>Overall Rank लोड नहीं हुई:</b> ${escapeHomeHtml(overallResult.error.message)}`);
    return;
  }
  if(schoolResult.error){
    console.error('School rank error:',schoolResult.error);
    setHomeLeaderboardMessage(`<b>विद्यालय रैंक लोड नहीं हुई:</b> ${escapeHomeHtml(schoolResult.error.message)}`);
    return;
  }

  const overallRows=overallResult.data||[];
  const schoolRows=schoolResult.data||[];
  setRankText('myOverallRankHome',overallRows,studentCode);
  setRankText('mySchoolRank',schoolRows,studentCode);

  // Home के Top-3/Top-10 भाग में Overall (उसी कक्षा, सभी विद्यालय) सूची दिखेगी।
  if(!overallRows.length){
    setHomeLeaderboardMessage('<b>अभी Free Test का कोई परिणाम उपलब्ध नहीं है। टेस्ट Submit करने के बाद रैंक दिखाई देगी।</b>');
    return;
  }
  homeWinnerData=overallRows.slice(0,10);
  setHomeDateFromResults();
  renderTopThree(homeWinnerData);
  renderTopTen(homeWinnerData);
  startAutoScroll();
}

document.addEventListener('DOMContentLoaded',loadHomeLeaderboard);
