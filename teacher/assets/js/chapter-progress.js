/* Chapter-wise progress: only submitted chapter_practice (Free Test) attempts. */
(function () {
  let students = [];
  let selectedClass = 9;
  let selectedStudentId = '';
  let requestNo = 0;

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

  function display(value, suffix = '') {
    return value === null || value === undefined ? '—' : `${Number(value).toFixed(2)}${suffix}`;
  }

  function performanceClass(label) {
    if (label === 'बहुत अच्छा') return 'chapter-good';
    if (label === 'अच्छा') return 'chapter-good';
    if (label === 'औसत') return 'chapter-average';
    if (label === 'सुधार आवश्यक') return 'chapter-needs-work';
    return 'chapter-pending';
  }

  async function loadReport(student) {
    const host = document.getElementById('chapterProgressContent');
    if (!host) return;
    const thisRequest = ++requestNo;
    const token = sessionStorage.getItem('ganit_setu_teacher_token') || '';

    if (!token) {
      host.innerHTML = '<div class="progress-empty">शिक्षक का लॉगिन सेशन नहीं मिला। कृपया दोबारा लॉगिन करें।</div>';
      return;
    }

    host.innerHTML = '<div class="progress-loading">अध्यायवार परिणाम लोड हो रहे हैं...</div>';

    try {
      const { data, error } = await supabaseClient.rpc('get_teacher_chapter_progress', {
        p_token: token,
        p_student_code: student.student_id,
        p_class_level: selectedClass
      });
      if (error) throw error;
      if (thisRequest !== requestNo) return;

      const rows = Array.isArray(data) ? data : [];
      const tableRows = rows.map(row => {
        const status = row.performance || 'अभी टेस्ट नहीं दिया';
        const improve = row.improvement === null || row.improvement === undefined
          ? '—' : `${Number(row.improvement) > 0 ? '+' : ''}${Number(row.improvement).toFixed(2)}`;
        return `<tr>
          <td class="chapter-name-cell" data-label="अध्याय">${safe(row.chapter_name)}</td>
          <td data-label="टेस्ट">${Number(row.test_count || 0)}</td>
          <td data-label="औसत">${display(row.average_score)}</td>
          <td data-label="बेस्ट">${display(row.best_score)}</td>
          <td data-label="नवीनतम">${display(row.latest_score)}</td>
          <td data-label="सुधार">${improve}</td>
          <td data-label="प्रश्न">${Number(row.total_questions || 0)}</td>
          <td data-label="सही %">${display(row.correct_percentage, '%')}</td>
          <td data-label="प्रदर्शन"><span class="${performanceClass(status)}">${safe(status)}</span></td>
        </tr>`;
      }).join('');

      host.innerHTML = `
        <div class="chapter-selected-student">
          <div><strong>${safe(student.full_name || 'विद्यार्थी')}</strong><small>${safe(student.student_id || '')} · कक्षा ${selectedClass}वीं</small></div>
          <span class="chapter-pending-badge">केवल Free Chapter Test</span>
        </div>
        <div class="chapter-table-wrap">
          <table class="chapter-detail-table">
            <thead><tr>
              <th>अध्याय का नाम</th><th>टेस्ट</th><th>औसत</th><th>बेस्ट</th>
              <th>नवीनतम</th><th>सुधार</th><th>प्रश्न</th><th>सही %</th><th>प्रदर्शन</th>
            </tr></thead>
            <tbody>${tableRows || '<tr><td colspan="9">कोई रिपोर्ट उपलब्ध नहीं है।</td></tr>'}</tbody>
          </table>
        </div>
        <p class="chapter-table-help">केवल सबमिट किए गए Chapter Practice / Free Test शामिल हैं। औसत, बेस्ट और नवीनतम अंक 10 में से हैं। सुधार = नवीनतम टेस्ट और उससे ठीक पहले वाले टेस्ट के अंकों का अंतर। सही % = सभी प्रयासों में सही उत्तरों का प्रतिशत।</p>`;
    } catch (error) {
      if (thisRequest !== requestNo) return;
      console.error('Chapter Progress RPC Error:', error);
      host.innerHTML = `<div class="progress-empty">अध्यायवार रिपोर्ट लोड नहीं हो सकी: ${safe(error.message || 'अज्ञात त्रुटि')}</div>`;
    }
  }

  function render() {
    const select = document.getElementById('chapterStudentSelect');
    const host = document.getElementById('chapterProgressContent');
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
      requestNo++;
      host.innerHTML = '<div class="progress-empty">इस कक्षा में कोई विद्यार्थी नहीं मिला।</div>';
      return;
    }
    loadReport(student);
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
    document.getElementById('chapterStudentSelect')?.addEventListener('change', event => {
      selectedStudentId = event.target.value;
      render();
    });
    render();
  });
})();
