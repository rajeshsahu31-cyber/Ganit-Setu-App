/* GANIT SETU Margdarshak: dynamic teacher list + social links/materials */
(function(){
  const SUPABASE_URL = "https://cbgojvnbkosdehvwerth.supabase.co";
  const SUPABASE_ANON_KEY = "sb_publishable_a5XOePzNSNn72WQm_xrIAQ_cj5Z01W_";
  const client = window.supabase?.createClient ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY) : null;
  const player = document.getElementById("mgPlayer");
  const frame = document.getElementById("mgLiveFrame");
  const close = document.getElementById("mgClosePlayer");
  const teacherHost = document.getElementById("mgTeachers");
  const recordingHost = document.getElementById('mg-recording-list');
  const escapeHtml = value => String(value ?? "").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#039;");

  const platforms = [
    ["youtube_url", "▶️", "YouTube", "mg-social-youtube"],
    ["facebook_url", "📘", "Facebook", "mg-social-facebook"],
    ["instagram_url", "📸", "Instagram", "mg-social-instagram"],
    ["whatsapp_url", "💬", "WhatsApp", "mg-social-whatsapp"],
    ["other_url", "🔗", "अन्य", "mg-social-other"]
  ];
  const categoryLabels = {
    important_questions: ["📘", "महत्वपूर्ण प्रश्न"],
    tips: ["💡", "टिप्स और ट्रिक्स"],
    videos: ["🎥", "शिक्षक वीडियो"],
    notes: ["📝", "PDF नोट्स / अध्ययन सामग्री"]
  };

  function renderMentorCards(rows){
    if (!teacherHost) return;
    if (!rows.length) {
      teacherHost.innerHTML = '<p class="mg-recording-empty">अभी Admin ने किसी पंजीकृत शिक्षक को गणित मार्गदर्शक नहीं बनाया है।</p>';
      return;
    }
    teacherHost.innerHTML = rows.map(row => {
      const teacher = row.teacher || {};
      const key = String(teacher.teacher_id || teacher.id || row.teacher_id);
      const initial = Array.from(String(teacher.full_name || 'शिक्षक').trim())[0] || 'शि';
      const detail = [teacher.school_name, teacher.block, teacher.district].filter(Boolean).join(' • ');
      return `<article class="mg-teacher" data-teacher="${escapeHtml(key)}">
        <div class="mg-avatar" aria-hidden="true">${escapeHtml(initial)}</div>
        <div class="mg-teacher-info"><h2>${escapeHtml(teacher.full_name || 'गणित शिक्षक')}</h2>
          <p>${escapeHtml(row.expertise || 'गणित मार्गदर्शक शिक्षक')}${detail ? ' • '+escapeHtml(detail) : ''}</p>
          <span class="mg-status offline">अभी लाइव नहीं</span></div>
        <button class="mg-live-button" type="button" hidden>लाइव क्लास देखें</button>
        ${row.bio ? `<p class="mg-note" style="grid-column:1/-1">${escapeHtml(row.bio)}</p>` : ''}
        <div class="mg-teacher-social" aria-label="सोशल मीडिया लिंक"></div>
        <details class="mg-material-details"><summary>📚 इस शिक्षक की सामग्री देखें</summary>
          <div class="mg-teacher-materials" data-materials-for="${escapeHtml(key)}"><p class="mg-empty-material">सामग्री लोड हो रही है...</p></div></details>
      </article>`;
    }).join('');
  }

  async function loadMentors(){
    if (!client || !teacherHost) {
      if (teacherHost) teacherHost.innerHTML = '<p class="mg-recording-empty">डेटा सेवा उपलब्ध नहीं है। कृपया बाद में प्रयास करें।</p>';
      return;
    }
    try {
      const {data,error} = await client.from('math_mentor_teachers')
        .select('teacher_id,bio,expertise,display_order,is_active,teacher:teachers(id,teacher_id,full_name,school_name,district,block)')
        .eq('is_active',true).order('display_order',{ascending:true});
      if (error) throw error;
      renderMentorCards((data || []).filter(row => row.teacher));
      await Promise.all([loadTeacherSocialLinks(), loadTeacherMaterials()]);
    } catch (e) {
      console.error('Mentor list load error:',e);
      teacherHost.innerHTML = '<p class="mg-recording-empty">मार्गदर्शक सूची लोड नहीं हो सकी। कृपया बाद में पुनः प्रयास करें।</p>';
    }
  }

  async function loadTeacherSocialLinks(){
    try {
      const {data,error} = await client.from('teacher_social_links').select('teacher_key,youtube_url,facebook_url,instagram_url,whatsapp_url,other_url');
      if (error) throw error;
      (data || []).forEach(row => {
        const card = document.querySelector('.mg-teacher[data-teacher="' + CSS.escape(String(row.teacher_key)) + '"]');
        if (!card) return;
        const area = card.querySelector('.mg-teacher-social');
        if (!area) return;
        area.innerHTML = platforms.filter(p => row[p[0]] && /^https?:\/\//i.test(row[p[0]])).map(p => '<a class="'+p[3]+'" href="'+escapeHtml(row[p[0]])+'" target="_blank" rel="noopener noreferrer"><span>'+p[1]+'</span> '+p[2]+'</a>').join('');
        if (!area.innerHTML) area.remove();
      });
    } catch (e) { console.warn('Teacher social links unavailable:',e.message || e); }
  }

  async function loadTeacherMaterials(){
    const targets = document.querySelectorAll('[data-materials-for]');
    try {
      const {data,error} = await client.from('teacher_materials').select('id,teacher_key,category,title,description,content_url,created_at').eq('is_published',true).order('created_at',{ascending:false});
      if (error) throw error;
      targets.forEach(target => {
        const key = target.dataset.materialsFor;
        const rows = (data || []).filter(item => String(item.teacher_key) === String(key));
        if (!rows.length) { target.innerHTML = '<p class="mg-empty-material">अभी इस शिक्षक ने कोई सामग्री साझा नहीं की है।</p>'; return; }
        const groups = Object.keys(categoryLabels).map(category => {
          const items = rows.filter(item => item.category === category);
          if (!items.length) return '';
          const label = categoryLabels[category];
          return '<section class="mg-material-group"><h3>'+label[0]+' '+label[1]+'</h3>'+items.map(item => {
            const url = /^https?:\/\//i.test(item.content_url || '') ? escapeHtml(item.content_url) : '#';
            return '<a class="mg-material-item" href="'+url+'" target="_blank" rel="noopener noreferrer"><span class="mg-material-copy"><b>'+escapeHtml(item.title)+'</b>'+(item.description?'<small>'+escapeHtml(item.description)+'</small>':'')+'</span><span class="mg-arrow">›</span></a>';
          }).join('')+'</section>';
        }).join('');
        target.innerHTML = groups || '<p class="mg-empty-material">अभी इस शिक्षक ने कोई सामग्री साझा नहीं की है।</p>';
      });
    } catch (e) {
      console.warn('Teacher materials unavailable:',e.message || e);
      targets.forEach(target => target.innerHTML = '<p class="mg-empty-material">सामग्री अभी उपलब्ध नहीं है।</p>');
    }
  }


  async function loadRecordings(){
    if (!recordingHost || !client) return;
    recordingHost.innerHTML = '<p class="mg-recording-empty">रिकॉर्डिंग लोड हो रही हैं...</p>';
    try {
      const { data, error } = await client.functions.invoke('ganit-live-recording-admin', { body: { action: 'public_list' } });
      if (error) throw error;
      const rows = data?.recordings || [];
      if (!data?.success || !rows.length) {
        recordingHost.innerHTML = '<p class="mg-recording-empty">अभी कोई रिकॉर्डेड कक्षा उपलब्ध नहीं है।</p>';
        return;
      }
      const teachers = [...new Set(rows.map(x => x.teacher_name).filter(Boolean))];
      const chapters = [...new Set(rows.map(x => x.chapter).filter(Boolean))];
      recordingHost.innerHTML = `
        <div class="mg-recording-filters">
          <select id="mgFilterTeacher" aria-label="शिक्षक चुनें"><option value="">सभी शिक्षक</option>${teachers.map(x=>`<option>${escapeHtml(x)}</option>`).join('')}</select>
          <select id="mgFilterClass" aria-label="कक्षा चुनें"><option value="">सभी कक्षाएँ</option><option value="9">कक्षा 9</option><option value="10">कक्षा 10</option></select>
          <select id="mgFilterChapter" aria-label="अध्याय चुनें"><option value="">सभी अध्याय</option>${chapters.map(x=>`<option>${escapeHtml(x)}</option>`).join('')}</select>
        </div>
        <div id="mgRecordingCards" class="mg-recording-cards"></div>`;
      const draw = () => {
        const teacher = document.getElementById('mgFilterTeacher').value;
        const cls = document.getElementById('mgFilterClass').value;
        const chapter = document.getElementById('mgFilterChapter').value;
        const filtered = rows.filter(x=>(!teacher||x.teacher_name===teacher)&&(!cls||String(x.class_number)===cls)&&(!chapter||x.chapter===chapter));
        const cards = document.getElementById('mgRecordingCards');
        cards.innerHTML = filtered.length ? filtered.map(x=>`<article class="mg-recording-card"><div class="mg-recording-tag">🎥 रिकॉर्डेड कक्षा</div><h3>${escapeHtml(x.title || `कक्षा ${x.class_number} • ${x.chapter}`)}</h3><p><b>शिक्षक:</b> ${escapeHtml(x.teacher_name || 'गणित शिक्षक')}</p><p><b>कक्षा:</b> ${escapeHtml(x.class_number)} &nbsp; <b>अध्याय:</b> ${escapeHtml(x.chapter)}</p><p><b>दिनांक:</b> ${escapeHtml(new Date(x.scheduled_at).toLocaleDateString('hi-IN'))}</p><button type="button" class="mg-watch-recording" data-video="${escapeHtml(x.youtube_video_id)}">▶ रिकॉर्डिंग देखें</button></article>`).join('') : '<p class="mg-recording-empty">इस चयन में कोई रिकॉर्डिंग नहीं मिली।</p>';
        cards.querySelectorAll('.mg-watch-recording').forEach(btn=>btn.addEventListener('click',()=>openPlayer(btn.dataset.video)));
      };
      ['mgFilterTeacher','mgFilterClass','mgFilterChapter'].forEach(id=>document.getElementById(id).addEventListener('change',draw));
      draw();
    } catch (e) {
      console.error('Recording list load error:',e);
      recordingHost.innerHTML = '<p class="mg-recording-empty">रिकॉर्डिंग लोड नहीं हो सकीं। कृपया बाद में प्रयास करें।</p>';
    }
  }
  function openPlayer(videoId){
    if (!videoId || !frame || !player) return;
    frame.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(videoId)}?autoplay=1&rel=0`;
    player.hidden = false;
    document.body.style.overflow = 'hidden';
  }

  function closePlayer(){
    if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(()=>{});
    if (frame) frame.src = '';
    if (player) player.hidden = true;
    document.body.style.overflow = '';
  }
  if (close) close.addEventListener('click',closePlayer);
  document.addEventListener('keydown',e=>{if(e.key==='Escape' && player && !player.hidden) closePlayer();});
  loadMentors();
  loadRecordings();
})();
