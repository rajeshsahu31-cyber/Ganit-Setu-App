// Select the correct main tab for both main pages and their related sub-pages.
document.addEventListener('DOMContentLoaded', () => {
  const nav = document.querySelector('.teacher-bottom-nav');
  if (!nav) return;
  const page = (location.pathname.split('/').pop() || 'home.html').replace(/\.html$/i, '').toLowerCase();
  const pageGroups = {
    home: 'home',
    'school-results': 'school-results',
    'student-progress': 'school-results',
    students: 'school-results',
    'teacher-results': 'school-results',
    leaderboard: 'school-results',
    'daily-work': 'daily-work',
    'daily-homework': 'daily-work',
    'daily-instructions': 'daily-work',
    tet: 'tet',
    'tet-sets': 'tet',
    'tet-test': 'tet',
    profile: 'profile',
    premium: 'profile'
  };
  const activePage = pageGroups[page] || page;
  nav.querySelectorAll('a[data-page]').forEach(link => {
    const active = link.dataset.page === activePage;
    link.classList.toggle('active', active);
    if (active) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
});
