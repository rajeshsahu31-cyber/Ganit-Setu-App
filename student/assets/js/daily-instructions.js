(() => {
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const types = {
    free_test:'Free Test', chapter_practice:'Chapter Practice Test', daily:'Daily Test',
    course_progress:'Course Progress Test', previous_year_paper:'Previous Year Paper',
    textbook_solutions:'पाठ्यपुस्तक हल सहित', model_paper:'Model Paper'
  };
  const dateFmt = v => v ? new Date(v + 'T00:00:00').toLocaleDateString('hi-IN') : '—';
  async function load() {
    const box = document.getElementById('instructionList');
    const sid = sessionStorage.getItem('ganit_setu_student_id');
    if (!sid) { box.innerHTML = '<section class="work-card work-empty">आपका विद्यार्थी लॉगिन नहीं मिला। कृपया दोबारा लॉगिन करें।</section>'; return; }
    try {
      const { data: assigned, error } = await supabaseClient.from('teacher_instruction_students')
        .select('instruction_id,completed_count,status,updated_at,created_at')
        .eq('student_id', sid).order('created_at', { ascending: false });
      if (error) throw error;
      if (!assigned?.length) { box.innerHTML = '<section class="work-card work-empty">अभी शिक्षक ने कोई अध्ययन लक्ष्य नहीं दिया है।</section>'; return; }
      const ids = assigned.map(x=>x.instruction_id);
      const { data: goals, error: gErr } = await supabaseClient.from('teacher_instructions')
        .select('id,title,class_level,target_type,chapter_number,target_count,target_date,status')
        .in('id', ids).eq('status','published');
      if (gErr) throw gErr;
      const map = new Map((goals||[]).map(g=>[g.id,g]));
      box.innerHTML = assigned.map(a=>{
        const g=map.get(a.instruction_id); if(!g) return '';
        const done=Math.min(Number(a.completed_count||0),Number(g.target_count||1));
        const pct=Math.round(done/Math.max(1,Number(g.target_count||1))*100);
        const label=types[g.target_type] || g.target_type || 'अध्ययन लक्ष्य';
        return `<section class="work-card">
          <h2>${esc(g.title)}</h2>
          <div class="work-meta">कक्षा ${esc(g.class_level)} • ${esc(label)}${g.chapter_number?' • अध्याय '+esc(g.chapter_number):''}<br>लक्ष्य की तारीख: ${dateFmt(g.target_date)}</div>
          <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>
          <div class="progress-label">${done} / ${esc(g.target_count)} पूरे • ${pct}%</div>
          <p><span class="work-status ${a.status==='completed' || pct>=100?'done':''}">${a.status==='completed'||pct>=100?'✓ लक्ष्य प्राप्त':'लक्ष्य जारी है'}</span></p>
        </section>`;
      }).join('') || '<section class="work-card work-empty">अभी कोई सक्रिय अध्ययन लक्ष्य नहीं है।</section>';
    } catch(e) {
      console.error(e);
      box.innerHTML = `<section class="work-card work-empty">लक्ष्य लोड नहीं हो सके: ${esc(e.message)}<br><small>Supabase table access / permissions जाँचें।</small></section>`;
    }
  }
  document.addEventListener('DOMContentLoaded', load);
})();
