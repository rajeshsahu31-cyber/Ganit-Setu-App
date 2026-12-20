/* Chapter-wise progress layout.
   This is a UI scaffold only. Chapter attempt counts/scores are intentionally
   marked as pending until the Supabase chapter-level data source is added. */
(function () {
  let students = [];
  let selectedClass = 9;
  const chapterCounts = { 9: 12, 10: 14 };
  const safe = value => String(value ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[ch]));

  function render() {
    const host = document.getElementById('chapterProgressContent');
    if (!host) return;
    document.querySelectorAll('.chapter-tab').forEach(btn => {
      const active = Number(btn.dataset.class) === selectedClass;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-selected', active ? 'true' : 'false');
    });
    const list = students.filter(s => Number(s.class_level) === selectedClass);
    if (!list.length) {
      host.innerHTML = '<div class="progress-empty">इस कक्षा में कोई विद्यार्थी नहीं मिला।</div>';
      return;
    }
    host.innerHTML = list.map(student => {
      const chapters = Array.from({length: chapterCounts[selectedClass]}, (_,i) => `
        <tr>
          <td>अध्याय ${i+1}</td>
          <td class="chapter-pending">डेटा जुड़ना बाकी</td>
          <td>—</td><td>—</td>
        </tr>`).join('');
      return `<section class="chapter-student-card">
        <div class="chapter-student-heading">
          <div><strong>${safe(student.full_name || 'विद्यार्थी')}</strong><small>${safe(student.student_id || '')} · कक्षा ${selectedClass}वीं</small></div>
          <span class="chapter-pending-badge">अध्यायवार डेटा लंबित</span>
        </div>
        <div class="chapter-table-wrap">
          <table class="chapter-detail-table">
            <thead><tr><th>अध्याय</th><th>टेस्ट स्थिति</th><th>टेस्ट दिए</th><th>सर्वश्रेष्ठ / औसत</th></tr></thead>
            <tbody>${chapters}</tbody>
          </table>
        </div>
      </section>`;
    }).join('');
  }

  window.loadChapterProgress = function (list) {
    students = (list || []).filter(s => s.student_id && [9,10].includes(Number(s.class_level)));
    render();
  };

  document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('.chapter-tab').forEach(btn => btn.addEventListener('click', () => {
      selectedClass = Number(btn.dataset.class) === 10 ? 10 : 9;
      render();
    }));
  });
})();
