(() => {
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const dateFmt = v => v ? new Date(v + 'T00:00:00').toLocaleDateString('hi-IN') : 'निर्धारित नहीं';
  async function load() {
    const box = document.getElementById('homeworkList');
    const sid = sessionStorage.getItem('ganit_setu_student_id');
    if (!sid) { box.innerHTML = '<section class="work-card work-empty">आपका विद्यार्थी लॉगिन नहीं मिला। कृपया दोबारा लॉगिन करें।</section>'; return; }
    try {
      const { data: assigned, error } = await supabaseClient.from('teacher_homework_students')
        .select('homework_id,status,checked_at,created_at')
        .eq('student_id', sid).order('created_at', { ascending: false });
      if (error) throw error;
      if (!assigned?.length) { box.innerHTML = '<section class="work-card work-empty">अभी शिक्षक ने कोई गृहकार्य नहीं दिया है।</section>'; return; }
      const ids = assigned.map(x => x.homework_id);
      const [hRes, qRes] = await Promise.all([
        supabaseClient.from('teacher_homework').select('id,title,class_level,due_date,instructions,created_at,status').in('id', ids).eq('status','published'),
        supabaseClient.from('teacher_homework_questions').select('homework_id,sort_order,question_snapshot').in('homework_id', ids).order('sort_order')
      ]);
      if (hRes.error) throw hRes.error;
      if (qRes.error) throw qRes.error;
      const byId = (qRes.data || []).reduce((a,q)=>{(a[q.homework_id] ||= []).push(q);return a;},{});
      const hMap = new Map((hRes.data || []).map(h=>[h.id,h]));
      box.innerHTML = assigned.map(a => {
        const h = hMap.get(a.homework_id); if (!h) return '';
        const qs = byId[h.id] || [];
        return `<section class="work-card">
          <h2>${esc(h.title)}</h2>
          <div class="work-meta">कक्षा ${esc(h.class_level)} • जारी: ${dateFmt(h.created_at?.slice(0,10))} • जमा करने की तारीख: ${dateFmt(h.due_date)}</div>
          <p><span class="work-status ${a.status==='completed'?'done':''}">${a.status==='completed'?'✓ शिक्षक ने पूर्ण किया':'कॉपी में हल करें'}</span></p>
          ${h.instructions ? `<div class="work-note"><b>शिक्षक के निर्देश:</b> ${esc(h.instructions)}</div>` : ''}
          ${qs.map((r,i)=>{const q=r.question_snapshot||{};return `<article class="work-q">
            <b>प्रश्न ${i+1}. ${esc(q.question_text||'प्रश्न उपलब्ध नहीं है।')}</b>
            ${q.chapter_number?`<div class="work-meta">अध्याय ${esc(q.chapter_number)}${q.chapter_name?' • '+esc(q.chapter_name):''}</div>`:''}
            ${(q.option_a||q.option_b||q.option_c||q.option_d)?`<div class="work-options">A) ${esc(q.option_a)}<br>B) ${esc(q.option_b)}<br>C) ${esc(q.option_c)}<br>D) ${esc(q.option_d)}</div>`:''}
          </article>`;}).join('')}
          <div class="work-note">इन प्रश्नों को अपनी गणित की कॉपी में हल करें। उत्तर ऐप में जमा नहीं करने हैं।</div>
        </section>`;
      }).join('') || '<section class="work-card work-empty">अभी कोई सक्रिय गृहकार्य नहीं है।</section>';
    } catch (e) {
      console.error(e);
      box.innerHTML = `<section class="work-card work-empty">गृहकार्य लोड नहीं हो सका: ${esc(e.message)}<br><small>Supabase table access / permissions जाँचें।</small></section>`;
    }
  }
  document.addEventListener('DOMContentLoaded', load);
})();
