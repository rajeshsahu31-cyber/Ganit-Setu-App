document.addEventListener('DOMContentLoaded', () => {
  const get = key => sessionStorage.getItem(key) || '';
  const name = get('ganit_setu_teacher_name') || 'शिक्षक';
  const id = get('ganit_setu_teacher_id');
  const mobile = get('ganit_setu_teacher_mobile');
  const school = get('ganit_setu_teacher_school');
  const dise = get('ganit_setu_teacher_dise_code');

  if (!id && !dise) {
    alert('Teacher login session नहीं मिली। कृपया दोबारा लॉगिन करें।');
    location.href = 'index.html';
    return;
  }

  const initials = name.trim().split(/\s+/).map(part => part.charAt(0)).join('').slice(0, 2).toUpperCase() || 'GS';
  document.getElementById('teacherName').textContent = name;
  document.getElementById('teacherProfileName').textContent = name;
  document.getElementById('teacherProfileAvatar').textContent = initials;
  document.getElementById('teacherProfileId').textContent = id || '—';
  document.getElementById('teacherProfileMobile').textContent = mobile || '—';
  document.getElementById('teacherProfileSchool').textContent = school || '—';
  document.getElementById('teacherProfileDise').textContent = dise || '—';
});
