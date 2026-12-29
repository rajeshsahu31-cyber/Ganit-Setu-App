/* GANIT SETU Margdarshak: live status + teacher social links from Supabase */
(function(){
  const liveStreams = { bhupendra: "", ashok: "", rajesh: "" };
  const player = document.getElementById("mgPlayer");
  const frame = document.getElementById("mgLiveFrame");
  const close = document.getElementById("mgClosePlayer");

  document.querySelectorAll(".mg-teacher").forEach(card => {
    const url = liveStreams[card.dataset.teacher];
    const button = card.querySelector(".mg-live-button");
    const status = card.querySelector(".mg-status");
    if (!url) return;
    button.hidden = false;
    status.textContent = "LIVE";
    status.classList.remove("offline");
    status.classList.add("live");
    button.addEventListener("click", async () => {
      frame.src = url; player.hidden = false; document.body.style.overflow = "hidden";
      try { if (player.requestFullscreen) await player.requestFullscreen(); } catch (_) {}
    });
  });

  const platforms = [
    ["youtube_url", "▶️", "YouTube", "mg-social-youtube"],
    ["facebook_url", "📘", "Facebook", "mg-social-facebook"],
    ["instagram_url", "📸", "Instagram", "mg-social-instagram"],
    ["whatsapp_url", "💬", "WhatsApp", "mg-social-whatsapp"],
    ["other_url", "🔗", "अन्य", "mg-social-other"]
  ];
  const escapeAttr = value => String(value || "").replace(/&/g,"&amp;").replace(/"/g,"&quot;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
  async function loadTeacherSocialLinks(){
    try {
      if (!window.supabase || !window.supabase.createClient) return;
      const client = window.supabase.createClient("https://cbgojvnbkosdehvwerth.supabase.co", "sb_publishable_a5XOePzNSNn72WQm_xrIAQ_cj5Z01W_");
      const {data,error} = await client.from("teacher_social_links").select("teacher_key,youtube_url,facebook_url,instagram_url,whatsapp_url,other_url");
      if (error) throw error;
      (data || []).forEach(row => {
        const card = document.querySelector('.mg-teacher[data-teacher="' + row.teacher_key + '"]');
        if (!card) return;
        const area = card.querySelector(".mg-teacher-social");
        if (!area) return;
        area.innerHTML = platforms.filter(p => row[p[0]] && /^https?:\/\//i.test(row[p[0]])).map(p => '<a class="'+p[3]+'" href="'+escapeAttr(row[p[0]])+'" target="_blank" rel="noopener noreferrer"><span>'+p[1]+'</span> '+p[2]+'</a>').join("");
        if (!area.innerHTML) area.remove();
      });
    } catch (e) { console.warn("Teacher social links are not available yet:", e.message || e); }
  }
  loadTeacherSocialLinks();

  const categoryLabels = {
    important_questions: ["📘", "महत्वपूर्ण प्रश्न"],
    tips: ["💡", "टिप्स और ट्रिक्स"],
    videos: ["🎥", "शिक्षक वीडियो"],
    notes: ["📝", "PDF नोट्स / अध्ययन सामग्री"]
  };
  async function loadTeacherMaterials(){
    const targets = document.querySelectorAll("[data-materials-for]");
    try {
      if (!window.supabase || !window.supabase.createClient) throw new Error("डेटा सेवा उपलब्ध नहीं है।");
      const client = window.supabase.createClient("https://cbgojvnbkosdehvwerth.supabase.co", "sb_publishable_a5XOePzNSNn72WQm_xrIAQ_cj5Z01W_");
      const {data,error} = await client.from("teacher_materials").select("id,teacher_key,category,title,description,content_url,created_at").eq("is_published",true).order("created_at",{ascending:false});
      if (error) throw error;
      targets.forEach(target => {
        const key = target.dataset.materialsFor;
        const rows = (data || []).filter(item => item.teacher_key === key);
        if (!rows.length) { target.innerHTML = '<p class="mg-empty-material">अभी इस शिक्षक ने कोई सामग्री साझा नहीं की है।</p>'; return; }
        const groups = Object.keys(categoryLabels).map(category => {
          const items = rows.filter(item => item.category === category);
          if (!items.length) return "";
          const label = categoryLabels[category];
          return '<section class="mg-material-group"><h3>'+label[0]+' '+label[1]+'</h3>'+items.map(item => {
            const url = /^https?:\/\//i.test(item.content_url || "") ? escapeAttr(item.content_url) : "#";
            return '<a class="mg-material-item" href="'+url+'" target="_blank" rel="noopener noreferrer"><span class="mg-material-copy"><b>'+escapeAttr(item.title)+'</b>'+(item.description?'<small>'+escapeAttr(item.description)+'</small>':'')+'</span><span class="mg-arrow">›</span></a>';
          }).join("")+'</section>';
        }).join("");
        target.innerHTML = groups || '<p class="mg-empty-material">अभी इस शिक्षक ने कोई सामग्री साझा नहीं की है।</p>';
      });
    } catch (e) {
      console.warn("Teacher materials could not be loaded:", e.message || e);
      targets.forEach(target => target.innerHTML = '<p class="mg-empty-material">सामग्री अभी उपलब्ध नहीं है।</p>');
    }
  }
  loadTeacherMaterials();

  function closePlayer(){
    if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(()=>{});
    frame.src = ""; player.hidden = true; document.body.style.overflow = "";
  }
  close.addEventListener("click", closePlayer);
  document.addEventListener("keydown", e => { if(e.key === "Escape" && !player.hidden) closePlayer(); });
})();
