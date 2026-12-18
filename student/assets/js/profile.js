/* ============================================
   GANIT SETU - STUDENT DYNAMIC PROFILE
   Logged-in student की पूरी profile Supabase से
   ============================================ */

function setText(id, value, fallback='—'){
  const el=document.getElementById(id);
  if(el) el.textContent = value || fallback;
}

function getInitials(name){
  return String(name || 'विद्यार्थी')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map(x=>x[0])
    .join('')
    .slice(0,2)
    .toUpperCase();
}

function renderStudentPhoto(name, photoUrl){
  const photoBox=document.getElementById('studentPhoto');
  if(!photoBox) return;

  photoBox.innerHTML='';
  if(photoUrl){
    const img=document.createElement('img');
    img.src=photoUrl;
    img.alt='विद्यार्थी फोटो';
    img.onerror=()=>{ photoBox.textContent=getInitials(name); };
    photoBox.appendChild(img);
  }else{
    photoBox.textContent=getInitials(name);
  }
}



// Home Page labels follow the student's saved medium. This runs once after
// the profile row is loaded; it does not observe or repeatedly rewrite the DOM.
function applyStudentHomeLanguage(medium) {
  const isEnglish = medium === 'English';
  const lang = isEnglish ? 'en' : 'hi';
  const labels = {
    brand: isEnglish ? 'Ganit Setu' : 'गणित सेतु',
    tagline: isEnglish ? 'Learn • Practice • Progress' : 'सीखें • अभ्यास करें • आगे बढ़ें',
    home: isEnglish ? 'Home' : 'होम',
    profile: isEnglish ? 'My Profile' : 'मेरी प्रोफाइल',
    results: isEnglish ? 'My Results' : 'मेरे परिणाम',
    leaderboard: isEnglish ? 'Leaderboard' : 'लीडरबोर्ड',
    progress: isEnglish ? 'My Progress' : 'मेरी प्रगति',
    contact: isEnglish ? 'Help / Contact' : 'सहायता / संपर्क करें',
    about: isEnglish ? 'About Ganit Setu' : 'गणित सेतु के बारे में',
    settings: isEnglish ? 'Settings' : 'सेटिंग्स',
    logout: isEnglish ? 'Log Out' : 'लॉगआउट',
    greeting: isEnglish ? 'Hello,' : 'नमस्ते,',
    myRank: isEnglish ? 'My Rank' : 'मेरी रैंक',
    freeTest: isEnglish ? 'Free Test' : 'निःशुल्क टेस्ट',
    previousPaper: isEnglish ? 'Previous Year Papers' : 'पिछले वर्षों के प्रश्नपत्र',
    textbook: isEnglish ? 'Textbook Solutions' : 'पाठ्यपुस्तक के हल',
    modelPaper: isEnglish ? 'MPBSE Official Model Papers' : 'MPBSE आधिकारिक मॉडल पेपर',
    topperBooks: isEnglish ? 'Topper Answer Books' : 'टॉपरों की उत्तर पुस्तिकाएँ',
    syllabus: isEnglish ? 'Syllabus' : 'पाठ्यक्रम',
    blueprint: isEnglish ? 'Exam Blueprint' : 'परीक्षा अंक-योजना',
    paperPractice: isEnglish ? 'Previous Year Questions Practice' : 'पिछले वर्षों के प्रश्नों का अभ्यास',
    homework: isEnglish ? 'Homework' : 'होमवर्क',
    instructions: isEnglish ? 'Instructions' : 'निर्देश',
    special: isEnglish ? 'Special' : 'विशेष',
    ranking: isEnglish ? 'Ranking' : 'रैंकिंग'
  };
  document.documentElement.lang = lang;
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    if (Object.prototype.hasOwnProperty.call(labels, key)) el.textContent = labels[key];
  });
  const nav = document.querySelector('[data-i18n-aria="bottomNav"]');
  if (nav) nav.setAttribute('aria-label', isEnglish ? 'Main navigation' : 'मुख्य नेविगेशन');
  const classEl = document.getElementById('studentClass');
  if (classEl) {
    const cls = Number(sessionStorage.getItem('ganit_setu_student_class'));
    if (cls) classEl.textContent = isEnglish ? `Class ${cls}` : `कक्षा ${cls}वीं`;
  }
}

function renderStudentProfile(student){
  const name=student.full_name || 'विद्यार्थी';
  const className=student.class_level ? (student.medium === 'English' ? `Class ${student.class_level}` : `कक्षा ${student.class_level}वीं`) : '—';

  setText('studentNameTop', name.split(/\s+/)[0] || name);
  setText('studentName', name);
  setText('studentId', student.student_id);
  setText('studentClass', className);
  setText('studentMedium', student.medium === 'English' ? 'English Medium' : (student.medium === 'Hindi' ? 'हिंदी माध्यम' : '—'));
  setText('schoolName', student.school_name);
  renderStudentPhoto(name, student.photo_url || '');

  // Home Page पर Rank को leaderboard-home.js संभालता है। यहाँ myRank को बदलना नहीं है।
}

async function loadStudentProfile(){
  const studentId=sessionStorage.getItem('ganit_setu_student_id');

  if(!studentId){
    alert('कृपया पहले लॉगिन करें।');
    location.href='index.html';
    return;
  }

  try{
    const {data,error}=await supabaseClient
      .from('students')
      .select('student_id, full_name, class_level, medium, school_name, village_city, block, district, state, mobile, photo_url, status')
      .eq('student_id', studentId)
      .maybeSingle();

    if(error) throw error;

    if(!data){
      alert('विद्यार्थी की प्रोफाइल नहीं मिली। कृपया दोबारा लॉगिन करें।');
      sessionStorage.removeItem('ganit_setu_student_id');
      sessionStorage.removeItem('ganit_setu_student_name');
      sessionStorage.removeItem('ganit_setu_logged_in');
      location.href='index.html';
      return;
    }

    if(data.status && data.status !== 'active'){
      alert('यह विद्यार्थी प्रोफाइल अभी सक्रिय नहीं है।');
      location.href='index.html';
      return;
    }

    renderStudentProfile(data);

    // आगे Test, Result और Ranking के लिए current student details उपलब्ध रहेंगी।
    sessionStorage.setItem('ganit_setu_student_name', data.full_name || '');
    sessionStorage.setItem('ganit_setu_student_class', String(data.class_level || ''));
    sessionStorage.setItem('ganit_setu_student_medium', data.medium || '');
    applyStudentHomeLanguage(data.medium || 'Hindi');
    sessionStorage.setItem('ganit_setu_student_school', data.school_name || '');

  }catch(error){
    console.error('Profile load error:', error);
    setText('studentNameTop','विद्यार्थी');
    setText('studentName','प्रोफाइल लोड नहीं हुई');
    setText('studentId','—');
    setText('studentClass','—');
    setText('schoolName','—');

    const photoBox=document.getElementById('studentPhoto');
    if(photoBox) photoBox.textContent='';
  }
}

document.addEventListener('DOMContentLoaded', () => {
  applyStudentHomeLanguage(sessionStorage.getItem('ganit_setu_student_medium') || 'Hindi');
  loadStudentProfile();
});
