document.addEventListener('DOMContentLoaded', () => {
  const btn = document.getElementById('teacherMenuBtn');
  const menu = document.getElementById('teacherDropdown');
  if (btn && menu) {
    btn.addEventListener('click', (event) => {
      event.stopPropagation();
      const open = menu.classList.toggle('open');
      btn.setAttribute('aria-expanded', String(open));
    });
    document.addEventListener('click', (event) => {
      if (!menu.contains(event.target) && event.target !== btn) {
        menu.classList.remove('open');
        btn.setAttribute('aria-expanded', 'false');
      }
    });
  }

  const logout = () => {
    if (!confirm('क्या आप लॉगआउट करना चाहते हैं?')) return;
    [
      'ganit_setu_teacher_id',
      'ganit_setu_teacher_mobile',
      'ganit_setu_teacher_dise_code',
      'ganit_setu_teacher_name',
      'ganit_setu_teacher_school',
      'ganit_setu_teacher_token'
    ].forEach(key => sessionStorage.removeItem(key));
    location.href = 'index.html';
  };

  document.getElementById('teacherLogoutBtn')?.addEventListener('click', logout);
  document.getElementById('teacherProfileLogout')?.addEventListener('click', logout);
});
