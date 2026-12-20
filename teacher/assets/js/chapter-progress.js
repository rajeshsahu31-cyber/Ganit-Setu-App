/* Chapter-wise progress selector and single compact chapter table.
   Scores remain unavailable until chapter-level Supabase data is connected. */
(function () {
  let students = [];
  let selectedClass = 9;
  let selectedStudentId = '';

  const chapters = {
    9: [
      'संख्या पद्धति', 'बहुपद', 'निर्देशांक ज्यामिति',
      'दो चरों वाले रैखिक समीकरण', 'यूक्लिड की ज्यामिति का परिचय',
      'रेखाएँ और कोण', 'त्रिभुज', 'चतुर्भुज', 'वृत्त',
      'हीरोन का सूत्र', 'पृष्ठीय क्षेत्रफल और आयतन', 'सांख्यिकी'
    ],
    10: [
      'वास्तविक संख्याएँ', 'बहुपद', 'दो चरों वाले रैखिक समीकरण युग्म',
      'द्विघात समीकरण', 'समांतर श्रेढ़ियाँ', 'त्रिभुज',
      'निर्देशांक ज्यामिति', 'त्रिकोणमिति का परिचय',
      'त्रिकोणमिति के कुछ अनुप्रयोग', 'वृत्त',
      'वृत्तों से संबंधित क्षेत्रफल', 'पृष्ठीय क्षेत्रफल और आयतन',
      'सांख्यिकी', 'प्रायिकता'
    ]
  };

  const safe = value => String(value ?? '').replace(/[&<>"']/g, ch => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;'
  }[ch]));

  function classStudents() {
    return students.filter(s => Number(s.class_level) === selectedClass)
      .sort((a, b) => String(a.full_name || '').localeCompare(String(b.full_name || ''), 'hi'));
  }

  function render() {
    const host = document.getElementById('chapterProgressContent');
    const select = document.getElementById('chapterStudentSelect');
    if (!host || !select) return;

    document.querySelectorAll('.chapter-tab').forEach(btn => {
      const active = Number(btn.dataset.class) === selectedClass;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-selected', active ? 'true' : 'false');
    });

    const list = classStudents();
    if (!list.some(s => String(s.student_id) === selectedStudentId)) {
      selectedStudentId = list.length ? String(list[0].student_id) : '';
    }

    select.innerHTML = '<option value="">विद्यार्थी चुनें...</option>' + list.map(s =>
      `<option value="${safe(s.student_id)}">${safe(s.full_name || 'विद्यार्थी')} · ${safe(s.student_id)}</option>`
    ).join('');
    select.value = selectedStudentId;

    const student = list.find(s => String(s.student_id) === selectedStudentId);
    if (!student) {
      host.innerHTML = '<div class="progress-empty">इस कक्षा में कोई विद्यार्थी नहीं मिला।</div>';
      return;
    }

    const rows = chapters[selectedClass].map(name => `
      <tr>
        <td class="chapter-name-cell">${safe(name)}</td>
        <td>—</td><td>—</td><td>—</td><td>—</td><td>—</td><td>—</td><td>—</td>
        <td><span class="chapter-pending">डेटा बाकी</span></td>
      </tr>`).join('');

    host.innerHTML = `
      <div class="chapter-selected-student">
        <div><strong>${safe(student.full_name || 'विद्यार्थी')}</strong><small>${safe(student.student_id || '')} · कक्षा ${selectedClass}वीं</small></div>
        <span class="chapter-pending-badge">अध्यायवार डेटा कनेक्शन बाकी</span>
      </div>
      <div class="chapter-table-wrap">
        <table class="chapter-detail-table">
          <thead><tr>
            <th>अध्याय का नाम</th><th>टेस्ट</th><th>औसत</th><th>बेस्ट</th>
            <th>नवीनतम</th><th>सुधार</th><th>प्रश्न</th><th>सही %</th><th>प्रदर्शन</th>
          </tr></thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
      <p class="chapter-table-help">टेस्ट = कुल प्रयास · औसत/बेस्ट/नवीनतम अंक 10 में से · सुधार = पहले और नवीनतम प्रयास का अंतर · सही % = सभी उत्तरों में सही उत्तरों का प्रतिशत।</p>`;
  }

  window.loadChapterProgress = function (list) {
    students = (list || []).filter(s => s.student_id && [9, 10].includes(Number(s.class_level)));
    render();
  };

  document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('.chapter-tab').forEach(btn => btn.addEventListener('click', () => {
      selectedClass = Number(btn.dataset.class) === 10 ? 10 : 9;
      selectedStudentId = '';
      render();
    }));
    const select = document.getElementById('chapterStudentSelect');
    if (select) select.addEventListener('change', () => {
      selectedStudentId = select.value;
      render();
    });
    render();
  });
})();
