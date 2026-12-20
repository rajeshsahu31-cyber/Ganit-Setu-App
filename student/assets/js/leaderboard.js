const podium = document.getElementById('podium');
const topTen = document.getElementById('topTen');
const schoolTopTen = document.getElementById('schoolTopTen');
const myOverallRank = document.getElementById('myOverallRank');
function escapeHtml(v='') { return String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[c])); }
function medal(rank){return rank===1?'🥇':rank===2?'🥈':rank===3?'🥉':`#${rank}`;}
function rankClass(rank){return rank===1?'gold':rank===2?'silver':rank===3?'bronze':'';}
function renderPodium(rows){
 const top=rows.slice(0,3);
 podium.innerHTML=top.length?top.map(r=>`<article class="lb-podium-card rank-${Number(r.rank_no)}"><div class="lb-podium-medal">${medal(Number(r.rank_no))}</div><div class="lb-podium-place">${Number(r.rank_no)===1?'प्रथम स्थान':Number(r.rank_no)===2?'द्वितीय स्थान':'तृतीय स्थान'}</div><div class="lb-podium-name">${escapeHtml(r.full_name)}</div><small class="lb-podium-id">${escapeHtml(r.student_code)}</small><div class="lb-podium-score">${Number(r.score||0)} अंक</div></article>`).join(''):'<div class="lb-empty">अभी कोई Free Test परिणाम उपलब्ध नहीं है।</div>';
}

function renderMyOverallRank(rows, studentCode){
 const mine=(rows||[]).find(r=>String(r.student_code)===String(studentCode));
 if(!myOverallRank) return;
 if(!mine){
  myOverallRank.innerHTML='<span class="lb-my-rank-label">🌍 आपकी Overall Ranking</span><strong>अभी रैंक उपलब्ध नहीं है</strong><small>Free Test का परिणाम आने के बाद आपकी रैंक दिखाई देगी।</small>';
  return;
 }
 const rank=Number(mine.rank_no);
 myOverallRank.innerHTML=`<span class="lb-my-rank-label">🌍 आपकी Overall Ranking</span><strong>${Number.isFinite(rank)?`#${rank}`:'—'}</strong><small>कक्षा ${escapeHtml(mine.class_level||'')} के सभी विद्यालयों के विद्यार्थियों में · ${Number(mine.score||0)} अंक</small>`;
}

function renderList(target,rows,emptyText){
 target.innerHTML=rows.length?rows.slice(0,10).map(r=>`<div class="lb-row"><span class="lb-rank ${rankClass(Number(r.rank_no))}">${medal(Number(r.rank_no))}</span><span class="lb-student"><span class="lb-student-name">${escapeHtml(r.full_name)}</span><small class="lb-student-id">${escapeHtml(r.student_code)}</small></span><span class="lb-score">${Number(r.score||0)} अंक</span></div>`).join(''):`<div class="lb-empty">${emptyText}</div>`;
}
async function initLeaderboard(){
 const code=sessionStorage.getItem('ganit_setu_student_id');
 if(!code){podium.innerHTML='<div class="lb-error">कृपया पहले Student Login करें।</div>';return;}
 const {data:student,error}=await supabaseClient.from('students').select('id,class_level,school_name').eq('student_id',code).maybeSingle();
 if(error||!student){podium.innerHTML='<div class="lb-error">विद्यार्थी की जानकारी नहीं मिली।</div>';return;}
 const cls=Number(student.class_level||sessionStorage.getItem('ganit_setu_student_class'));
 const {data:globalRows,error:globalError}=await supabaseClient.rpc('get_ganit_free_test_leaderboard',{p_class_level:cls,p_school_name:null});
 if(globalError){podium.innerHTML=`<div class="lb-error">Leaderboard load नहीं हुआ: ${escapeHtml(globalError.message)}</div>`;return;}
 const {data:schoolRows,error:schoolError}=await supabaseClient.rpc('get_ganit_free_test_leaderboard',{p_class_level:cls,p_school_name:student.school_name||''});
 if(schoolError){podium.innerHTML=`<div class="lb-error">School ranking load नहीं हुई: ${escapeHtml(schoolError.message)}</div>`;return;}
 const global=globalRows||[],school=schoolRows||[];
 renderPodium(global);
 renderMyOverallRank(global,code);
 renderList(topTen,global,'अभी कोई Free Test परिणाम उपलब्ध नहीं है।');
 renderList(schoolTopTen,school,'आपके विद्यालय में अभी कोई Free Test परिणाम उपलब्ध नहीं है।');
}
document.addEventListener('DOMContentLoaded',initLeaderboard);
