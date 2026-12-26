/* Live badge/button appear only when a real YouTube embed URL is configured. */
(function(){
  // Add the actual YouTube embed URL here after the teacher starts a live stream.
  // Leave the value empty when the teacher is not live.
  const liveStreams = { bhupendra: "", ashok: "" };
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
      frame.src = url;
      player.hidden = false;
      document.body.style.overflow = "hidden";
      try { if (player.requestFullscreen) await player.requestFullscreen(); } catch (_) {}
    });
  });

  function closePlayer(){
    if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(()=>{});
    frame.src = "";
    player.hidden = true;
    document.body.style.overflow = "";
  }
  close.addEventListener("click", closePlayer);
  document.addEventListener("keydown", e => { if(e.key === "Escape" && !player.hidden) closePlayer(); });
})();
