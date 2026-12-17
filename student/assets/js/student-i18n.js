/* GANIT SETU Student Panel bilingual labels (Hindi / English).
   Uses the student's saved medium; does not change question/content data. */
(function(){
  const H = {
    'गणित सेतु':'Ganit Setu','सीखें • अभ्यास करें • आगे बढ़ें':'Learn • Practice • Progress',
    'होम':'Home','होम पेज':'Home Page','मेरी प्रोफाइल':'My Profile','प्रोफाइल':'Profile','मेरे परिणाम':'My Results','परिणाम':'Results',
    'लीडरबोर्ड':'Leaderboard','रैंकिंग':'Ranking','मेरी प्रगति':'My Progress','प्रगति':'Progress','सहायता / संपर्क करें':'Help / Contact Us',
    'गणित सेतु के बारे में':'About Ganit Setu','सेटिंग्स':'Settings','लॉगआउट':'Logout','नमस्ते,':'Hello,','विद्यार्थी':'Student','मेरी रैंक':'My Rank',
    'Free Test':'Free Test','निःशुल्क टेस्ट':'Free Test','Previous Year Paper':'Previous Year Papers','पिछले वर्षों के प्रश्नपत्र':'Previous Year Papers','पिछले वर्षों के प्रश्नपत्र':'Previous Year Papers',
    'Previous Year Paper Preparation':'Previous Year Questions Practice','पिछले वर्षों के प्रश्नों का अभ्यास':'Previous Year Questions Practice',
    'पाठ्यपुस्तक हल सहित':'Textbook Solutions','पाठ्यपुस्तक के हल':'Textbook Solutions','Model Paper Official':'MPBSE Official Model Papers',
    'टॉपर उत्तर पुस्तिकाएँ':'Topper Answer Books','Syllabus':'Syllabus','पाठ्यक्रम':'Syllabus','Blue Prints':'Exam Blueprint','परीक्षा अंक-योजना':'Exam Blueprint',
    'होमवर्क':'Homework','निर्देश':'Instructions','विशेष':'Special Questions','माध्यम':'Medium','माध्यम चुनें':'Choose Medium','वर्तमान माध्यम':'Current Medium',
    'हिंदी माध्यम':'Hindi Medium','माध्यम बदलें':'Change Medium','सेव हो रहा है...':'Saving...','माध्यम अपडेट हो रहा है...':'Updating medium...',
    '✓ आपका माध्यम सफलतापूर्वक बदल गया।':'✓ Your medium has been updated successfully.','कृपया हिंदी या English माध्यम चुनें।':'Please choose Hindi or English medium.',
    'विद्यार्थी आईडी':'Student ID','विद्यार्थी का नाम':'Student Name','विद्यालय':'School','विद्यालय का नाम':'School Name','कक्षा':'Class','कक्षा चुनें':'Select Class',
    'मोबाइल':'Mobile','मोबाइल नंबर':'Mobile Number','गाँव / शहर':'Village / City','ब्लॉक':'Block','जिला':'District','राज्य':'State',
    'अध्याय चुनें':'Select Chapter','अपना अध्याय चुनें':'Choose Your Chapter','अध्याय टेस्ट':'Chapter Test','टेस्ट प्रकार':'Test Type','टेस्ट चुनें':'Choose Test',
    'टेस्ट दें':'Take Test','टेस्ट शुरू करें':'Start Test','अब टेस्ट शुरू करें':'Start Test Now','अगला प्रश्न':'Next Question','पिछला प्रश्न':'Previous Question',
    'प्रश्न':'Question','प्रश्न लोड हो रहे हैं...':'Loading questions...','टेस्ट लोड हो रहे हैं...':'Loading tests...','परिणाम लोड हो रहा है...':'Loading results...',
    'लोड हो रहा है...':'Loading...','प्रगति लोड हो रही है…':'Loading progress…','गृहकार्य लोड हो रहा है...':'Loading homework...',
    'निर्देश':'Instructions','पढ़ाई के महीने':'Study Months','पाठ्यक्रम':'Syllabus','पूर्णांक':'Maximum Marks','समय':'Time','सही':'Correct','गलत':'Incorrect',
    'सही उत्तर':'Correct Answer','परिणाम':'Results','पिछला परिणाम जानें':'View Previous Result','सभी टेस्ट':'All Tests','टॉप 10':'Top 10',
    'रजिस्ट्रेशन करें':'Register','लॉगिन करें':'Login','लॉगआउट':'Logout','विद्यार्थी लॉगिन':'Student Login','विद्यार्थी रजिस्ट्रेशन':'Student Registration',
    'नाम':'Name','सत्र चुनें':'Select Session','शैक्षणिक सत्र':'Academic Session','पेपर सेट चुनें':'Select Paper Set','गणित का स्तर चुनें':'Choose Maths Level',
    'तुरंत उपलब्ध':'Available Now','विशेष प्रश्न':'Special Questions','महत्वपूर्ण प्रश्न':'Important Questions','आज के अध्ययन लक्ष्य':'Today’s Study Goals',
    'अब तक का प्रदर्शन':'Performance So Far','औसत स्कोर':'Average Score','सर्वश्रेष्ठ':'Best','कुल टेस्ट':'Total Tests','कुल अध्याय':'Total Chapters',
    '← वापस':'← Back','← होम':'← Home','← होम पेज':'← Home Page','← होम पेज पर वापस जाएँ':'← Back to Home Page','होम पेज पर वापस जाएँ':'Back to Home Page',
    'अंक योजना':'Marking Scheme','अध्यायवार अंक योजना':'Chapter-wise Marking Scheme','विषय वस्तु':'Contents','रिव्यू करें':'Review','उत्तर देखें':'View Answers',
    'मेरा होम':'Home','मेरा परिणाम':'My Results','मेरा प्रोफाइल':'My Profile'
  };
  const E = Object.fromEntries(Object.entries(H).map(([hi,en])=>[en,hi]));
  E['English Medium']='अंग्रेज़ी माध्यम'; E['Hindi Medium']='हिंदी माध्यम';
  E['Free Test']='निःशुल्क टेस्ट'; E['Previous Year Paper']='पिछले वर्षों के प्रश्नपत्र'; E['Previous Year Papers']='पिछले वर्षों के प्रश्नपत्र';
  E['Model Paper Official']='MPBSE आधिकारिक मॉडल पेपर'; E['MPBSE Official Model Papers']='MPBSE आधिकारिक मॉडल पेपर';
  E['Blue Prints']='परीक्षा अंक-योजना'; E['Topper Answer Books']='टॉपरों की उत्तर पुस्तिकाएँ';
  const skipTags = new Set(['SCRIPT','STYLE','NOSCRIPT','TEXTAREA','INPUT','OPTION']);
  function medium(){ return sessionStorage.getItem('ganit_setu_student_medium') || 'Hindi'; }
  function translateNode(node, dict){
    const raw=node.nodeValue; if(!raw || !raw.trim()) return;
    const lead=(raw.match(/^\s*/) || [''])[0], trail=(raw.match(/\s*$/)||[''])[0];
    const core=raw.slice(lead.length, raw.length-trail.length);
    if(dict[core]) node.nodeValue=lead+dict[core]+trail;
  }
  function apply(root){
    const dict=medium()==='English'?H:E;
    const walker=document.createTreeWalker(root||document.body,NodeFilter.SHOW_TEXT);
    const nodes=[]; while(walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(n=>{if(!skipTags.has(n.parentElement?.tagName)) translateNode(n,dict);});
    (root||document).querySelectorAll?.('option').forEach(el=>{const v=el.textContent.trim(); if(dict[v]) el.textContent=dict[v];});
    (root||document).querySelectorAll?.('[placeholder],[aria-label],[title]').forEach(el=>{
      ['placeholder','aria-label','title'].forEach(attr=>{const v=el.getAttribute(attr); if(v&&dict[v]) el.setAttribute(attr,dict[v]);});
    });
    const title=document.querySelector('title'); if(title&&dict[title.textContent.trim()]) title.textContent=dict[title.textContent.trim()];
    document.documentElement.lang=medium()==='English'?'en':'hi';
  }
  window.GanitSetuI18n={apply, setMedium(value){if(['Hindi','English'].includes(value)){sessionStorage.setItem('ganit_setu_student_medium',value);apply(document.body);}}};
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',()=>apply(document.body)); else apply(document.body);
  const observer=new MutationObserver(records=>records.forEach(r=>{
    if(r.type==='childList') r.addedNodes.forEach(n=>{if(n.nodeType===Node.TEXT_NODE) translateNode(n,medium()==='English'?H:E); else if(n.nodeType===Node.ELEMENT_NODE) apply(n);});
    else if(r.type==='characterData') translateNode(r.target,medium()==='English'?H:E);
  }));
  observer.observe(document.documentElement,{subtree:true,childList:true,characterData:true});
})();
