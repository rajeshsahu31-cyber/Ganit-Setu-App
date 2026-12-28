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
        let area = card.querySelector(".mg-social-links");
        if (!area) { area = document.createElement("div"); area.className = "mg-social-links"; area.setAttribute("aria-label","शिक्षक के सोशल मीडिया लिंक"); card.appendChild(area); }
        area.innerHTML = platforms.filter(p => row[p[0]] && /^https?:\/\//i.test(row[p[0]])).map(p => '<a class="'+p[3]+'" href="'+escapeAttr(row[p[0]])+'" target="_blank" rel="noopener noreferrer"><span>'+p[1]+'</span> '+p[2]+'</a>').join("");
        if (!area.innerHTML) area.remove();
      });
    } catch (e) { console.warn("Teacher social links are not available yet:", e.message || e); }
  }
  loadTeacherSocialLinks();

  function closePlayer(){
    if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(()=>{});
    frame.src = ""; player.hidden = true; document.body.style.overflow = "";
  }
  close.addEventListener("click", closePlayer);
  document.addEventListener("keydown", e => { if(e.key === "Escape" && !player.hidden) closePlayer(); });
})();
