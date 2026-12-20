/* =========================================
   Teacher Home: Individual Student Progress
   Uses the same secured RPC as student-progress.html
========================================= */
(function () {
  let progressStudents = [];
  let selectedClass = 9;
  let progressCache = new Map();

  const safe = value => String(value ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[ch]));
  const num = value => Number(value || 0);
  const pct = value => `${num(value).toFixed(1)}%`;

  function localDateKey(value) {
    if (!value) return '';
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return '';
    return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
  }

  function render() {
    const body = document.getElementById('individualProgressBody');
    if (!body) return;
    const list = progressStudents.filter(s => Number(s.class_level) === selectedClass);
    document.querySelectorAll('.progress-tab').forEach(btn => {
      const active = Number(btn.dataset.class) === selectedClass;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-selected', active ? 'true' : 'false');
    });
    if (!list.length) {
      body.innerHTML = '<tr><td colspan="9" class="progress-empty">इस कक्षा में कोई विद्यार्थी नहीं मिला।</td></tr>';
      return;
    }
    body.innerHTML = list.map(student => {
      const item = progressCache.get(student.student_id);
      if (!item || item.loading) return `<tr><td><span class="progress-student-name">${safe(student.full_name)}</span><span class="progress-student-id">${safe(student.student_id)}</span></td><td colspan="8" class="progress-loading">${item?.error ? 'डेटा उपलब्ध नहीं: '+safe(item.error) : 'लोड हो रहा है...'}</td></tr>`;
      const a = item.attempts;
      if (!a.length) return `<tr><td><span class="progress-student-name">${safe(student.full_name)}</span><span class="progress-student-id">${safe(student.student_id)}</span></td><td colspan="8" class="${item.error ? 'progress-low' : 'progress-empty'}">${item.error ? 'डेटा उपलब्ध नहीं: '+safe(item.error) : 'अभी तक कोई टेस्ट जमा नहीं किया'}</td></tr>`;
      const percentages = a.map(x => num(x.percentage));
      const average = percentages.reduce((x,y)=>x+y,0)/a.length;
      const best = Math.max(...percentages);
      const latest = a[a.length-1];
      const first = a[0];
      const previous = a.length > 1 ? a[a.length - 2] : latest;
      const improvement = num(latest.percentage)-num(previous.percentage);
      const todayKey = localDateKey(new Date());
      const todayCount = a.filter(x => localDateKey(x.submitted_at) === todayKey).length;
      const since = new Date(); since.setHours(0,0,0,0); since.setDate(since.getDate()-6);
      const activeDays = new Set(a.map(x => localDateKey(x.submitted_at)).filter(k => k && new Date(k+'T00:00:00') >= since)).size;
      const correct = a.reduce((sum,x)=>sum+num(x.correct_answers),0);
      const attempted = a.reduce((sum,x)=>sum+num(x.correct_answers)+num(x.wrong_answers),0);
      const correctRate = attempted ? correct/attempted*100 : 0;
      const improvementText = `${improvement > 0 ? '+' : ''}${improvement.toFixed(1)}%`;
      const improvementClass = improvement > 0 ? 'progress-good' : improvement < 0 ? 'progress-low' : 'progress-neutral';
      const lastScore = `${num(latest.score).toFixed(1).replace(/\.0$/,'')}/${num(latest.total_marks).toFixed(1).replace(/\.0$/,'')}`;
      const bestScore = `${best.toFixed(1)}%`;
      const averageScore = `${(average/10).toFixed(1)} / 10`;
      return `<tr>
        <td class="student-identity"><span class="progress-student-name">${safe(student.full_name)}</span><span class="progress-student-id">${safe(student.student_id)}</span></td>
        <td data-label="आज टेस्ट">${todayCount}</td><td data-label="कुल टेस्ट">${a.length}</td><td data-label="औसत" class="progress-neutral">${averageScore}</td>
        <td data-label="सर्वश्रेष्ठ" class="progress-good">${bestScore}</td><td data-label="नवीनतम">${lastScore} <small>(${pct(latest.percentage)})</small></td>
        <td data-label="सुधार" class="${improvementClass}">${improvementText}</td><td data-label="सही उत्तर">${pct(correctRate)}</td><td data-label="7 दिन सक्रिय">${activeDays}/7 दिन</td>
      </tr>`;
    }).join('');
  }

  async function fetchStudent(student) {
    try {
      const { data, error } = await supabaseClient.rpc('get_ganit_student_results', { p_student_code: student.student_id });
      if (error) throw error;
      const attempts = (data || []).map(row => ({
        score: num(row.score), total_marks: num(row.total_marks), percentage: num(row.percentage),
        correct_answers: num(row.correct_answers), wrong_answers: num(row.wrong_answers),
        submitted_at: row.submitted_at || null, class_level: row.class_level
      })).filter(row => !!row.submitted_at && (!row.class_level || Number(row.class_level) === Number(student.class_level))).sort((a,b) => new Date(a.submitted_at)-new Date(b.submitted_at));
      progressCache.set(student.student_id, { attempts });
    } catch (error) {
      console.error('Individual progress RPC failed for', student.student_id, error);
      progressCache.set(student.student_id, { attempts: [], error: error.message || 'लोड नहीं हुआ' });
    }
    render();
  }

  window.loadIndividualProgress = function (students) {
    progressStudents = (students || []).filter(s => s.student_id && [9,10].includes(Number(s.class_level)));
    progressCache = new Map(progressStudents.map(s => [s.student_id, { loading: true, attempts: [] }]));
    render();
    const updated = document.getElementById('progressUpdated');
    if (updated) updated.textContent = 'लाइव डेटा';
    progressStudents.forEach(fetchStudent);
  };

  document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('.progress-tab').forEach(btn => btn.addEventListener('click', () => {
      selectedClass = Number(btn.dataset.class) === 10 ? 10 : 9;
      render();
    }));
  });
})();
