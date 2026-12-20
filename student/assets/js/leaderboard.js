const topTen = document.getElementById('topTen');
const podium = document.getElementById('podium');
function escapeHtml(v='') { return String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[c])); }
function initials(name='विद्यार्थी'){return String(name).trim().split(/\s+/).filter(Boolean).map(x=>x[0]).join('').slice(0,2).toUpperCase()||'वि';}
function photo(row){return row.photo_url?`<div class="leader-photo"><img src="${escapeHtml(row.photo_url)}" alt="${escapeHtml(row.full_name)}"></div>`:`<div class="leader-photo">${escapeHtml(initials(row.full_name))}</div>`;}
function medal(rank){return rank===1?'🥇':rank===2?'🥈':rank===3?'🥉':`#${rank}`;}
function renderBoard(rows){
 const top=rows.slice(0,3);
 podium.innerHTML=top.length?top.map(r=>`<div class="podium-card"><div class="podium-rank">${medal(Number(r.rank_no))}</div>${photo(r)}<b>${escapeHtml(r.full_name)}</b><small>${escapeHtml(r.student_code)}</small><strong>${Number(r.score||0)} अंक</strong></div>`).join(''):'<p>अभी कोई Free Test परिणाम उपलब्ध नहीं है।</p>';
 topTen.innerHTML=rows.slice(0,10).map(r=>`<div class="rank-row"><span class="rank-medal"><b>${medal(Number(r.rank_no))}</b></span>${photo(r)}<span class="rank-student"><b>${escapeHtml(r.full_name)}</b><br><small>${escapeHtml(r.student_code)}</small></span><span class="rank-score"><b>${Number(r.score||0)} अंक</b></span></div>`).join('');
}
async function addPhotos(rows){if(!rows.length)return rows;const ids=rows.map(r=>r.student_code).filter(Boolean);const {data}=await supabaseClient.from('students').select('student_id,photo_url').in('student_id',ids);const m=new Map((data||[]).map(x=>[x.student_id,x.photo_url]));return rows.map(r=>({...r,photo_url:m.get(r.student_code)||''}));}
async function initLeaderboard(){
 const code=sessionStorage.getItem('ganit_setu_student_id');
 if(!code){podium.innerHTML='<div class="error-box">कृपया पहले Student Login करें।</div>';return;}
 let cls=Number(sessionStorage.getItem('ganit_setu_student_class'));
 const {data:student,error}=await supabaseClient.from('students').select('id,class_level,school_name').eq('student_id',code).maybeSingle();
 if(error||!student){podium.innerHTML='<div class="error-box">विद्यार्थी की जानकारी नहीं मिली।</div>';return;}
 cls=Number(student.class_level||cls);
 const {data:globalRows,error:globalError}=await supabaseClient.rpc('get_ganit_free_test_leaderboard',{p_class_level:cls,p_school_name:null});
 if(globalError){podium.innerHTML=`<div class="error-box">Leaderboard load नहीं हुआ: ${escapeHtml(globalError.message)}</div>`;return;}
 const {data:schoolRows,error:schoolError}=await supabaseClient.rpc('get_ganit_free_test_leaderboard',{p_class_level:cls,p_school_name:student.school_name||''});
 if(schoolError){podium.innerHTML=`<div class="error-box">School ranking load नहीं हुई: ${escapeHtml(schoolError.message)}</div>`;return;}
 const global=await addPhotos(globalRows||[]); const school=await addPhotos(schoolRows||[]);
 podium.innerHTML=`<h2 style="width:100%">सभी विद्यार्थियों की रैंकिंग</h2>`;
 renderBoard(global);
 const section=document.createElement('section');section.innerHTML='<h2 class="section-title">आपके विद्यालय की रैंकिंग</h2><div class="podium" id="schoolPodium"></div><div class="list-table" id="schoolTopTen"></div>';
 document.querySelector('.panel')?.appendChild(section);
 const sp=section.querySelector('#schoolPodium'), st=section.querySelector('#schoolTopTen');
 sp.innerHTML=school.slice(0,3).map(r=>`<div class="podium-card"><div class="podium-rank">${medal(Number(r.rank_no))}</div>${photo(r)}<b>${escapeHtml(r.full_name)}</b><strong>${Number(r.score||0)} अंक</strong></div>`).join('')||'<p>अभी विद्यालय का कोई परिणाम नहीं है।</p>';
 st.innerHTML=school.slice(0,10).map(r=>`<div class="rank-row"><b>${medal(Number(r.rank_no))}</b><span>${escapeHtml(r.full_name)}</span><strong>${Number(r.score||0)} अंक</strong></div>`).join('');
}
document.addEventListener('DOMContentLoaded',initLeaderboard);
