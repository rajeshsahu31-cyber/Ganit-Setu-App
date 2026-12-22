
<!doctype html>
<html lang="hi">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>गणित सेतु | Daily Homework</title>
<link rel="stylesheet" href="assets/css/style.css">

<style>
.hw-wrap{max-width:940px;margin:18px auto 100px;padding:0 14px}
.hw-intro{display:flex;align-items:flex-start;gap:12px}
.hw-intro-icon{width:48px;height:48px;flex:0 0 48px;display:grid;place-items:center;border-radius:15px;background:#e7f0ff;font-size:25px}
.hw-card{background:#fff;border:1px solid #dce5ef;border-radius:17px;padding:18px;margin:14px 0;box-shadow:0 5px 18px rgba(20,55,100,.045)}
.hw-card h2{font-size:18px;margin:0 0 7px;color:#18324d}
.hw-note{font-size:12px;color:#64748b;line-height:1.65;margin:5px 0 0}
.hw-section-kicker{font-size:11px;font-weight:800;letter-spacing:.04em;color:#1769c2;margin:0 0 6px}
.hw-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:13px}
.hw-field label{display:block;font-weight:750;font-size:13px;margin-bottom:7px;color:#294663}
.hw-field input,.hw-field select,.hw-field textarea{width:100%;min-height:44px;box-sizing:border-box;padding:11px 12px;border:1px solid #cbd8e6;border-radius:11px;background:#fff;font:inherit;color:#20364d}
.hw-field textarea{min-height:76px;resize:vertical}
.hw-field input:focus,.hw-field select:focus,.hw-field textarea:focus{outline:3px solid #dceaff;border-color:#4386d5}
.hw-class-tabs{display:grid;grid-template-columns:1fr 1fr;gap:7px;padding:5px;border:1px solid #d6e3f1;border-radius:13px;background:#f1f6fc}
.hw-class-tab{min-height:43px;border:0;border-radius:9px;background:transparent;color:#45627e;font:inherit;font-size:14px;font-weight:800;cursor:pointer;transition:background .18s,box-shadow .18s,color .18s}
.hw-class-tab.active{background:#1769c2;color:#fff;box-shadow:0 3px 9px rgba(23,105,194,.2)}
.hw-class-tab:focus-visible{outline:3px solid #a9cefa;outline-offset:2px}
.hw-help{display:flex;gap:8px;align-items:flex-start;margin:13px 0 0;padding:11px 12px;border-radius:12px;background:#f3f8ff;color:#3d5876;font-size:12px;line-height:1.55}
.hw-help span{font-size:16px}
.hw-divider{height:1px;background:#edf1f5;margin:17px 0}
.hw-actions{display:flex;gap:9px;flex-wrap:wrap;margin-top:16px}
.hw-btn{border:0;border-radius:11px;padding:12px 17px;background:#1769c2;color:#fff;font-weight:800;cursor:pointer;min-height:43px}
.hw-btn:disabled{opacity:.55;cursor:not-allowed}
.hw-btn.secondary{background:#edf4fc;color:#185b9f;border:1px solid #cbdff3}
.hw-message{font-size:12px;color:#52677f;line-height:1.6;margin:11px 0 0}
.hw-assignment{border:1px solid #e0e8f0;border-radius:14px;padding:14px;margin:11px 0;background:#fff}
.hw-assignment-title{font-size:14px;color:#18324d}
.hw-assignment-meta{font-size:12px;color:#64748b;margin-top:5px;line-height:1.6}
.hw-stats{display:flex;gap:7px;flex-wrap:wrap;margin:11px 0}
.hw-pill{border-radius:20px;padding:6px 10px;font-size:11px;font-weight:750;background:#edf4fc;color:#275b8c}
.hw-pill.done{background:#e7f7ed;color:#18713a}
.hw-pill.wait{background:#fff4dc;color:#865b00}
.hw-pill.sent{background:#eaf1ff;color:#2455a6}
.hw-pill.expired{background:#fff0f0;color:#b42318}
.hw-assignment details{border-top:1px solid #edf1f5;padding-top:10px;margin-top:10px}
.hw-assignment summary{cursor:pointer;color:#185b9f;font-size:12px;font-weight:800}
.hw-status-legend{display:flex;gap:7px;flex-wrap:wrap;margin-top:12px}
.hw-status-legend span{font-size:11px;color:#5d6e82}
.hw-empty{padding:20px;text-align:center;color:#718096;background:#f8fafc;border:1px dashed #d6e0ea;border-radius:12px}
.hw-table-wrap{overflow-x:auto}
.hw-table-wrap table{min-width:450px;width:100%;border-collapse:collapse;margin-top:10px;font-size:12px}
.hw-table-wrap th,.hw-table-wrap td{padding:9px 8px;border-bottom:1px solid #edf1f5;text-align:left}
.hw-table-wrap th{color:#52677f;background:#f8fafc}
#studentPicker{margin-top:12px;background:#f8fbff;border:1px solid #dce8f6;border-radius:13px;padding:13px}
#studentPicker label{font-size:13px;color:#294663}

@media(max-width:600px){
.hw-grid{grid-template-columns:1fr}
.hw-card{padding:14px}
.hw-wrap{padding:0 11px}
.hw-intro-icon{width:42px;height:42px;flex-basis:42px}
.hw-actions .hw-btn{width:100%}
}
</style>
</head>

<body>

<header class="topbar">
  <div class="brand-inline">
    <span class="logo-small">GS</span>
    <b>गणित सेतु</b>
    <span class="tag">शिक्षक पैनल</span>
  </div>
  <div class="teacher-mini">नमस्ते, <b id="teacherName">शिक्षक</b></div>
</header>

<main class="hw-wrap">

<a class="back-link" href="home.html">← शिक्षक डैशबोर्ड</a>

<section class="feature-hero hw-intro">
  <div class="hw-intro-icon">📚</div>
  <div>
    <p class="eyebrow">TEACHER PANEL</p>
    <h1>Daily Homework</h1>
    <p>विद्यार्थियों को GANIT SETU में पहले से उपलब्ध सामग्री पूरी करने के लिए गृहकार्य दें।</p>
  </div>
</section>

<section class="hw-card">

  <p class="hw-section-kicker">नया कार्य निर्धारित करें</p>
  <h2>नया गृहकार्य दें</h2>
  <p class="hw-note">सिर्फ सामग्री चुनें और अंतिम तारीख तय करें। प्रश्न या PDF दोबारा अपलोड करने की जरूरत नहीं है।</p>

  <div class="hw-grid" style="margin-top:16px">

    <div class="hw-field hw-class-field">
      <label>1. कक्षा चुनें</label>
      <div class="hw-class-tabs" role="tablist" aria-label="कक्षा चुनें">
        <button type="button" class="hw-class-tab active" data-class="9" role="tab" aria-selected="true">कक्षा 9</button>
        <button type="button" class="hw-class-tab" data-class="10" role="tab" aria-selected="false">कक्षा 10</button>
      </div>
      <input type="hidden" id="hwClass" value="9">
    </div>

    <div class="hw-field">
      <label for="hwType">2. गृहकार्य का प्रकार</label>
      <select id="hwType">
        <option value="free_test">Free Test</option>
        <option value="textbook">पाठ्यपुस्तक के हल</option>
        <option value="previous_paper">पिछले सत्र का प्रश्नपत्र</option>
      </select>
    </div>

    <div class="hw-field">
      <label for="hwDate">3. जमा करने की अंतिम तारीख</label>
      <input id="hwDate" type="date">
      <p class="hw-note">तारीख निकलने पर अधूरे कार्य की स्थिति अपने आप “समय समाप्त” होगी।</p>
    </div>

    <div class="hw-field">
      <label for="hwAudience">4. किसे देना है?</label>
      <select id="hwAudience">
        <option value="all">पूरी कक्षा</option>
        <option value="selected">चुने हुए विद्यार्थी</option>
      </select>
    </div>

  </div>

  <div id="hwDetails" class="hw-grid" style="margin-top:14px"></div>
  <div id="studentPicker" hidden></div>

  <div class="hw-field" style="margin-top:15px">
    <label for="hwNote">विद्यार्थियों के लिए निर्देश (वैकल्पिक)</label>
    <textarea id="hwNote" rows="2" placeholder="उदाहरण: निर्धारित तारीख तक ऐप में उपलब्ध सामग्री पूरी करें।"></textarea>
  </div>

  <div class="hw-help">
    <span>💡</span>
    <div>गृहकार्य जारी होने के बाद यह चुने गए विद्यार्थियों के Student Panel के <b>होमवर्क</b> टैब में दिखाई देगा।</div>
  </div>

  <div class="hw-actions">
    <button class="hw-btn" id="publishHomework">गृहकार्य जारी करें</button>
  </div>

  <p id="hwMessage" class="hw-message" aria-live="polite">गृहकार्य जारी करने से पहले कक्षा, सामग्री और अंतिम तारीख जाँच लें।</p>

</section>

<section class="hw-card">

  <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap">
    <div>
      <p class="hw-section-kicker">निगरानी और प्रगति</p>
      <h2>दिए गए गृहकार्य</h2>
    </div>
    <button class="hw-btn secondary" id="refreshHomework">↻ रिफ्रेश</button>
  </div>

  <div class="hw-status-legend">
    <span>🟢 पूरा किया</span>
    <span>🟠 बाकी है</span>
    <span>🔴 समय समाप्त</span>
  </div>

  <p class="hw-note">
    Free Test सभी निर्धारित अध्यायों के टेस्ट Submit होते ही अपने-आप पूरा हो जाएगा; इसमें शिक्षक की पुष्टि आवश्यक नहीं है।
  </p>

  <div id="homeworkList" class="hw-note" style="margin-top:14px">
    रिकॉर्ड लोड हो रहे हैं…
  </div>

</section>

</main>

<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>
<script src="assets/js/ui.js"></script>
<script src="assets/js/supabase.js"></script>
<script src="assets/js/daily-homework.js"></script>

<nav class="teacher-bottom-nav" aria-label="मुख्य नेविगेशन">
  <a href="home.html"><span>⌂</span><small>होम</small></a>
  <a href="school-results.html"><span>📊</span><small>रिजल्ट</small></a>
  <a href="daily-work.html"><span>📚</span><small>दैनिक कार्य</small></a>
  <a href="tet.html"><span>📝</span><small>TET</small></a>
  <a href="profile.html"><span>👤</span><small>प्रोफाइल</small></a>
</nav>

</body>
</html>
