
(()=>{'use strict';
const $=id=>document.getElementById(id),root=$('bsMain'),crumb=$('bsBreadcrumb');
let cls=10,medium='hi',rows=[],chapterNo=null,exerciseNo=null,displayPages=[],activeDisplayPage=0;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const safe=s=>window.DOMPurify?DOMPurify.sanitize(String(s||''),{USE_PROFILES:{html:true}}):String(s||'').replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,'').replace(/\son\w+\s*=\s*(['"]).*?\1/gi,'');
const hi=()=>medium==='hi';
const labels=()=>hi()?{class:'कक्षा',chapters:'अध्याय चुनें',ex:'प्रश्नावली',question:'प्रश्न',solution:'हल',list:'प्रश्नावली के सभी प्रश्न',downloadAll:'पूरी प्रश्नावली PDF डाउनलोड करें',image:'इमेज डाउनलोड',pdf:'PDF डाउनलोड',page:'गणित सेतु • पाठ्यपुस्तक हल'}:{class:'Class',chapters:'Select Chapter',ex:'Exercise',question:'Question',solution:'Solution',list:'All exercise questions',downloadAll:'Download complete exercise PDF',image:'Download image',pdf:'Download PDF',page:'GANIT SETU • TEXTBOOK SOLUTIONS'};
function message(t){root.innerHTML=`<div class="bs-empty">${esc(t)}</div>`;}
function setCrumb(parts){crumb.innerHTML=parts.map((p,i)=>`${i?' › ':''}<button data-i="${i}">${esc(p)}</button>`).join('');crumb.querySelectorAll('button').forEach(b=>b.onclick=()=>{let i=+b.dataset.i;if(i===0)showChapters();else if(i===1)showExercises(chapterNo);});}
async function loadRows(){let {data,error}=await supabaseClient.from('textbook_solutions').select('id,class_level,medium,chapter_number,chapter_title,exercise_number,question_number,question_type,question_html,solution_html,solution_steps,question_image_url,solution_image_url,question_table_html,solution_table_html,marks,sort_order').eq('class_level',cls).eq('medium',medium).eq('is_published',true).order('chapter_number').order('sort_order').order('question_number');if(error)throw error;rows=data||[];}
async function showChapters(){setCrumb([`${labels().class} ${cls}`]);message(hi()?'अध्याय लोड हो रहे हैं…':'Loading chapters…');try{await loadRows();let chapters=[...new Map(rows.map(r=>[r.chapter_number,r])).values()].sort((a,b)=>Number(a.chapter_number)-Number(b.chapter_number));if(!chapters.length){message(hi()?'इस माध्यम में अभी पाठ्यपुस्तक सामग्री उपलब्ध नहीं है।':'No textbook content is available in this medium yet.');return;}root.innerHTML=`<section class="bs-card"><h2>${labels().chapters}</h2><div class="bs-list">${chapters.map(c=>`<button class="bs-item" data-ch="${c.chapter_number}">${hi()?'अध्याय':'Chapter'} ${c.chapter_number} – ${esc(c.chapter_title)}</button>`).join('')}</div></section>`;root.querySelectorAll('[data-ch]').forEach(b=>b.onclick=()=>showExercises(+b.dataset.ch));}catch(e){message((hi()?'सामग्री लोड नहीं हुई: ':'Could not load content: ')+e.message);}}
function compareExerciseNumbers(a,b){
 const parts=value=>String(value??'').trim().match(/\d+|\D+/g)||[];
 const aa=parts(a),bb=parts(b),n=Math.max(aa.length,bb.length);
 for(let i=0;i<n;i++){
  if(aa[i]===undefined)return -1;
  if(bb[i]===undefined)return 1;
  const an=Number(aa[i]),bn=Number(bb[i]);
  if(Number.isFinite(an)&&Number.isFinite(bn)&&/^\d+$/.test(aa[i])&&/^\d+$/.test(bb[i])){
   if(an!==bn)return an-bn;
  }else{
   const c=aa[i].localeCompare(bb[i],'en',{numeric:true,sensitivity:'base'});
   if(c)return c;
  }
 }
 return 0;
}
function showExercises(ch){
 chapterNo=ch;
 const chrow=rows.find(r=>String(r.chapter_number)===String(ch));
 setCrumb([`${labels().class} ${cls}`,`${hi()?'अध्याय':'Chapter'} ${ch}`]);
 const ex=[...new Set(rows.filter(r=>String(r.chapter_number)===String(ch)).map(r=>String(r.exercise_number)))].sort(compareExerciseNumbers);
 if(!ex.length){message(hi()?'इस अध्याय में प्रश्नावली उपलब्ध नहीं है।':'No exercises in this chapter.');return;}
 root.innerHTML=`<section class="bs-card"><h2>${hi()?'अध्याय':'Chapter'} ${ch} – ${esc(chrow.chapter_title)}</h2><div class="bs-list">${ex.map(e=>`<button class="bs-item" data-ex="${esc(e)}">${labels().ex} ${esc(e)}</button>`).join('')}</div></section>`;
 root.querySelectorAll('[data-ex]').forEach(b=>b.onclick=()=>showQuestions(b.dataset.ex));
}
function formatSolutionSteps(html){
 // Legacy content: preserve author-supplied paragraph/line boundaries.
 // Do not guess step boundaries inside mathematical text.
 return safe(String(html||''));
}
function renderStructuredSteps(steps){
 if(!Array.isArray(steps)||!steps.length) return '';
 const rendered=steps.map((step,index)=>{
   // Older CSVs may store solution_steps_json as an array of plain strings;
   // newer files may store typed objects. Support both formats.
   const isText=typeof step==='string';
   const type=isText?'equation':String(step?.type||'equation').toLowerCase();
   const raw=isText?step:(step?.html??step?.content??step?.text??'');
   const content=safe(raw);
   const cls=['given','find','formula','equation','calculation','hcf','lcm','verification','conclusion','prose','heading'].includes(type)?type:'equation';
   if(!content.trim()) return '';
   return `<div class="bs-step bs-step-${cls}" data-step="${esc(type)}"><div class="bs-step-content">${content}</div></div>`;
 }).filter(Boolean);
 return rendered.length?`<div class="bs-structured-steps">${rendered.join('')}</div>`:'';
}
function solutionMarkup(q){
 const structured=renderStructuredSteps(q.solution_steps);
 const legacy=formatSolutionSteps(q.solution_html);
 return structured||legacy||((q.solution_image_url||q.solution_table_html)?'':'<p class="bs-solution-missing">इस प्रश्न का हल अभी उपलब्ध नहीं है।</p>');
}
function installStepFormatterStyles(){
 if(document.getElementById('bsAutoStepStyles')) return;
 const style=document.createElement('style');style.id='bsAutoStepStyles';
 style.textContent=`.bs-hand-solution{white-space:normal;word-break:normal;overflow-wrap:normal;line-height:1.9}.bs-hand-solution .bs-auto-step{display:block;margin:0 0 .42em}.bs-hand-solution br{display:block;content:"";margin-bottom:.28em}.bs-hand-solution sup,.bs-hand-solution sub{line-height:0}.bs-hand-solution .bs-punct{font-family:"Noto Sans Devanagari","Nirmala UI",sans-serif;font-style:normal;display:inline-block;margin-left:.04em}.bs-structured-steps{display:flex;flex-direction:column;gap:9px}.bs-step{display:block;line-height:1.85;break-inside:avoid}.bs-step-label{font-family:"Kalam","Nirmala UI","Mangal",cursive;color:#b42335;font-weight:700;margin:4px 0 1px}.bs-step-content{white-space:normal}.bs-step-content p{margin:0 0 4px}.bs-step-equation .bs-step-content,.bs-step-calculation .bs-step-content{padding-left:2px}.bs-step-conclusion .bs-step-content{color:#b42335;font-weight:700}.bs-solution-missing{color:#9f1d2d;font-weight:600}`;
 document.head.appendChild(style);
}
function normalizePartLabel(value){
 const s=String(value??'').trim().toLowerCase().replace(/[()（）\s]/g,'');
 const map={'1':'i','2':'ii','3':'iii','4':'iv','5':'v','6':'vi','7':'vii','8':'viii','9':'ix','10':'x'};
 return map[s]||s.replace(/^हल/,'').replace(/^part/,'');
}
function partSolutionEntries(q){
 // New CSV contract: solution_steps_json is an array with one object per textbook subpart.
 // Supported object examples:
 // {subquestion:"i", html:"..."} or {part:"(i)", steps:[...]}.
 let raw=q.solution_steps;
 if(typeof raw==='string'){try{raw=JSON.parse(raw)}catch(_){raw=null}}
 if(Array.isArray(raw)){
  const entries=raw.map(item=>{
   if(typeof item==='string')return null;
   const label=item?.subquestion??item?.part??item?.label??item?.question_part;
   const content=item?.html??item?.solution_html??item?.content;
   const steps=item?.steps;
   if(label==null||(!content&&!(Array.isArray(steps)&&steps.length)))return null;
   const body=Array.isArray(steps)?renderStructuredSteps(steps):safe(content);
   return {label:normalizePartLabel(label),html:body};
  }).filter(x=>x&&x.label&&x.html);
  if(entries.length)return entries;
 }
 // Also accept explicit data-subquestion blocks in solution_html for migrated/legacy CSVs.
 const html=String(q.solution_html||'');
 if(html){
  const doc=new DOMParser().parseFromString(`<div>${html}</div>`,'text/html');
  const marked=[...doc.body.querySelectorAll('[data-subquestion],[data-part]')];
  if(marked.length)return marked.map(el=>({label:normalizePartLabel(el.getAttribute('data-subquestion')||el.getAttribute('data-part')),html:safe(el.innerHTML)})).filter(x=>x.label&&x.html);
 }
 return [];
}
function questionCard(q,i,total,page){
 const L=labels();
 const qi=q.question_image_url?`<img src="${esc(q.question_image_url)}" alt="Question image" loading="lazy">`:'';
 const si=q.solution_image_url?`<img src="${esc(q.solution_image_url)}" alt="Solution image" loading="lazy">`:'';
 const qt=q.question_table_html?`<div class="bs-custom-table">${safe(q.question_table_html)}</div>`:'';
 const st=q.solution_table_html?`<div class="bs-custom-table">${safe(q.solution_table_html)}</div>`:'';
 const part=page?.partLabel?`<span class="bs-part-label">${hi()?'उपप्रश्न':'Part'} (${esc(page.partLabel)})</span>`:'';
 const solution=page?.solutionHtml??solutionMarkup(q);
 const solutionTitle=page?.partLabel?'':`<div class="bs-hand-s-title">${L.solution} — ${L.question} ${esc(q.question_number)} ${part}</div>`;
 return `<article class="bs-hand-card bs-single-question-page" data-question-card="${i}"><div class="bs-hand-head"><span>${esc(L.page)} · ${esc(q.exercise_number)}</span><span>${L.question} ${esc(q.question_number)}${q.marks?` · ${esc(q.marks)} ${hi()?'अंक':'marks'}`:''}</span></div><div class="bs-hand-paper"><div class="bs-hand-qtitle">${L.question} ${esc(q.question_number)}.</div><div class="bs-hand-question">${safe(q.question_html)}</div>${qi}${qt}${solutionTitle}<div class="bs-hand-solution">${solution}</div>${si}${st}</div><div class="bs-export-actions"><button type="button" class="bs-export-btn" data-one-image="${i}">⬇ ${L.image}</button><button type="button" class="bs-export-btn" data-one-pdf="${i}">⬇ ${L.pdf}</button></div><div class="bs-practice-row"><button type="button" class="practice-complete-btn" data-practice-key="${esc(q.id)}">अभ्यास पूरा हुआ</button></div></article>`;
}
function fixHindiPunctuation(scope){
const walker=document.createTreeWalker(scope,NodeFilter.SHOW_TEXT,{acceptNode(node){
 if(!node.nodeValue||!/[।॥]/.test(node.nodeValue))return NodeFilter.FILTER_REJECT;
 if(node.parentElement?.closest('.bs-punct'))return NodeFilter.FILTER_REJECT;
 return NodeFilter.FILTER_ACCEPT;
}});
const nodes=[];while(walker.nextNode())nodes.push(walker.currentNode);
for(const node of nodes){const parts=node.nodeValue.split(/([।॥])/);const frag=document.createDocumentFragment();
 for(const part of parts){if(part==='।'||part==='॥'){const mark=document.createElement('span');mark.className='bs-punct';mark.textContent=part;frag.appendChild(mark);}else if(part){frag.appendChild(document.createTextNode(part));}}
 node.parentNode.replaceChild(frag,node);
 }
}
function showQuestions(ex){
 installStepFormatterStyles();exerciseNo=ex;
 setCrumb([`${labels().class} ${cls}`,`${hi()?'अध्याय':'Chapter'} ${chapterNo}`,`${labels().ex} ${ex}`]);
 const qs=rows.filter(r=>String(r.chapter_number)===String(chapterNo)&&String(r.exercise_number)===String(exerciseNo))
  .sort((a,b)=>(Number(a.sort_order)||0)-(Number(b.sort_order)||0)||(Number(a.question_number)||0)-(Number(b.question_number)||0));
 if(!qs.length){message(hi()?'प्रश्न उपलब्ध नहीं हैं।':'No questions available.');return;}
 // One display page per explicitly identified subquestion solution.
 // The complete original question is repeated on each page; question_number never changes.
 displayPages=[];
 qs.forEach(q=>{
  const parts=partSolutionEntries(q);
  if(parts.length){
   parts.forEach(part=>displayPages.push({q,partLabel:part.label,solutionHtml:part.html}));
  }else{
   displayPages.push({q,partLabel:null,solutionHtml:solutionMarkup(q)});
  }
 });
 activeDisplayPage=0;
 root.innerHTML=`<section class="bs-ex-toolbar"><div><b>${labels().list} · ${displayPages.length}</b><small>${hi()?'हर उपप्रश्न अलग पेज पर दिखेगा; मूल प्रश्न क्रमांक वही रहेगा':'Each sub-question appears on its own page; original question number is retained'}</small></div><button id="bsAllPdf" class="bs-export-btn bs-all-btn">⬇ ${labels().downloadAll}</button></section><div class="bs-question-list">${displayPages.map((page,i)=>questionCard(page.q,i,displayPages.length,page)).join('')}</div><nav class="bs-subpage-nav" aria-label="Question page navigation"><button type="button" id="bsPrevSubpage" class="bs-subpage-btn secondary">← ${hi()?'पिछला उप-प्रश्न':'Previous part'}</button><strong id="bsSubpageCount" aria-live="polite"></strong><button type="button" id="bsNextSubpage" class="bs-subpage-btn">${hi()?'अगला उप-प्रश्न':'Next part'} →</button></nav>`;
 root.querySelectorAll('.bs-hand-paper').forEach(fixHindiPunctuation);
 root.querySelectorAll('[data-one-image]').forEach(b=>b.onclick=()=>exportOne(+b.dataset.oneImage,'png',b));
 root.querySelectorAll('[data-one-pdf]').forEach(b=>b.onclick=()=>exportOne(+b.dataset.onePdf,'pdf',b));
 $('bsAllPdf').onclick=()=>exportAll(displayPages.length,$('bsAllPdf'));
 if(window.GanitPracticeProgress){
   const classLevel=Number(cls);
   window.GanitPracticeProgress.bind(root,'textbook',classLevel,button=>{
     const page=displayPages[Number(button.closest('[data-question-card]')?.dataset.questionCard)||0];
     const q=page?.q||{};
     return {chapter_number:q.chapter_number,exercise_number:q.exercise_number,question_number:q.question_number,chapter_title:q.chapter_title};
   }).catch(e=>{console.error(e);root.insertAdjacentHTML('afterbegin',`<div class="bs-empty">अभ्यास प्रगति लोड नहीं हुई: ${esc(e.message)}</div>`);});
 }
 $('bsPrevSubpage').onclick=()=>showDisplayPage(activeDisplayPage-1);
 $('bsNextSubpage').onclick=()=>showDisplayPage(activeDisplayPage+1);
 showDisplayPage(0);
}
function showDisplayPage(index){
 if(!displayPages.length)return;
 activeDisplayPage=Math.max(0,Math.min(displayPages.length-1,index));
 const cards=[...root.querySelectorAll('[data-question-card]')];
 cards.forEach((card,i)=>{card.hidden=i!==activeDisplayPage;});
 const count=$('bsSubpageCount');if(count)count.textContent=`${activeDisplayPage+1} / ${displayPages.length}`;
 const prev=$('bsPrevSubpage'),next=$('bsNextSubpage');
 if(prev){prev.disabled=activeDisplayPage===0;prev.setAttribute('aria-label',hi()?'पिछला उप-प्रश्न':'Previous part');}
 if(next){next.disabled=activeDisplayPage===displayPages.length-1;next.setAttribute('aria-label',hi()?'अगला उप-प्रश्न':'Next part');}
 const current=cards[activeDisplayPage];if(current)current.scrollIntoView({block:'start',behavior:'auto'});
}
function safeName(s){return String(s||'Ganit_Setu').replace(/[^\w\-]+/g,'_').slice(0,70);}
async function captureFacebookCard(card){
 if(!window.html2canvas)throw new Error('इमेज सुविधा लोड नहीं हुई। इंटरनेट कनेक्शन जाँचें।');
 if(document.fonts?.ready)await document.fonts.ready;
 await Promise.all([...card.querySelectorAll('img')].map(img=>img.complete?Promise.resolve():new Promise(resolve=>{img.onload=resolve;img.onerror=resolve;})));
 return window.html2canvas(card,{scale:1,useCORS:true,backgroundColor:'#fffef9',logging:false,windowWidth:1100,onclone:doc=>{
  doc.querySelectorAll('.bs-export-actions,.bs-practice-row').forEach(x=>x.remove());
  // Move the original small card header into the Facebook image's top banner.
  doc.querySelectorAll('.bs-hand-head').forEach(x=>x.remove());
  const target=doc.querySelector(`[data-question-card="${card.dataset.questionCard}"]`);
  if(target){target.style.width='1000px';target.style.maxWidth='1000px';target.style.margin='0';target.style.boxSizing='border-box';target.style.fontSize='30px';}
  doc.querySelectorAll('.bs-hand-paper').forEach(x=>{
   x.style.overflow='visible';x.style.width='100%';x.style.boxSizing='border-box';
   x.style.padding='36px';x.style.fontSize='30px';x.style.lineHeight='1.75';
   // Use one continuous grey background for the entire question-and-solution paper.
   x.style.background='#efefec';x.style.backgroundColor='#efefec';x.style.backgroundImage='none';
  });
  // Remove any inline white backgrounds from question HTML descendants.
  doc.querySelectorAll('.bs-hand-paper *').forEach(x=>{
   x.style.background='transparent';x.style.backgroundColor='transparent';
   x.style.backgroundImage='none';x.style.boxShadow='none';
  });
  doc.querySelectorAll('.bs-hand-qtitle,.bs-hand-question').forEach(x=>{
   x.style.display='block';x.style.width='100%';x.style.maxWidth='100%';x.style.boxSizing='border-box';
  });
 }});
}
function releaseCanvas(canvas){if(canvas){canvas.width=1;canvas.height=1;}}
function wrapCanvasText(ctx,text,maxWidth){const words=String(text||'').split(/\s+/);const lines=[];let line='';for(const word of words){const test=line?line+' '+word:word;if(ctx.measureText(test).width>maxWidth&&line){lines.push(line);line=word;}else line=test;}if(line)lines.push(line);return lines;}
function makeFacebookPages(content,q,name){
 const W=1080,H=1350,PAD=42,HEADER=245,FOOT=35,usable=H-HEADER-FOOT-PAD;
 // Keep the existing Facebook layout; only move the original card header to the top
 // and enlarge its type slightly. The remaining title and question layout is unchanged.
 const ratio=Math.min((W-PAD*2)/content.width,usable/content.height);
 const scaledW=Math.floor(content.width*ratio),scaledH=Math.floor(content.height*ratio);
 const titleCanvas=document.createElement('canvas');titleCanvas.width=W;titleCanvas.height=HEADER;
 const t=titleCanvas.getContext('2d');t.fillStyle='#fffef9';t.fillRect(0,0,W,HEADER);t.fillStyle='#9f1d2d';t.fillRect(0,0,W,12);
 // Original header text: left = Ganit Setu textbook/exercise; right = question/marks.
 t.fillStyle='#f3f5f9';t.fillRect(PAD,20,W-PAD*2,48);
 t.strokeStyle='#d9dee8';t.lineWidth=1;t.strokeRect(PAD,20,W-PAD*2,48);
 t.fillStyle='#334155';t.font='bold 25px "Nirmala UI", "Mangal", sans-serif';
 t.textAlign='left';t.fillText(`${labels().page} · ${q?.exercise_number??exerciseNo}`,PAD+14,52);
 t.textAlign='right';t.fillText(`${labels().question} ${q?.question_number??''}${q?.marks?` · ${q.marks} ${hi()?'अंक':'marks'}`:''}`,W-PAD-14,52);
 t.textAlign='center';t.fillStyle='#172554';t.font='bold 42px "Nirmala UI", "Mangal", sans-serif';
 t.fillText(`कक्षा ${cls} – गणित`,W/2,125);
 t.font='bold 31px "Nirmala UI", "Mangal", sans-serif';
 const ch=rows.find(r=>r.chapter_number===chapterNo)?.chapter_title||`अध्याय ${chapterNo}`;
 const exLine=`अध्याय ${chapterNo} : ${ch}  |  प्रश्नावली ${exerciseNo}`;
 const exLines=wrapCanvasText(t,exLine,W-PAD*2);let yy=168;exLines.slice(0,2).forEach(line=>{t.fillText(line,W/2,yy);yy+=38;});
 t.fillStyle='#b42335';t.font='bold 30px "Nirmala UI", "Mangal", sans-serif';t.fillText(`प्रश्न क्रमांक ${q?.question_number??''}`,W/2,HEADER-14);
 const out=document.createElement('canvas');out.width=W;out.height=H;const c=out.getContext('2d');
 c.fillStyle='#fffef9';c.fillRect(0,0,W,H);c.drawImage(titleCanvas,0,0);
 const x=Math.round((W-scaledW)/2),y=HEADER+Math.max(0,Math.floor((usable-scaledH)/2));
 c.drawImage(content,0,0,content.width,content.height,x,y,scaledW,scaledH);
 c.fillStyle='#9f1d2d';c.fillRect(PAD,H-22,W-PAD*2,3);
 return [{canvas:out,filename:`${name}_Facebook_1080x1350.png`}];
}
async function downloadFacebookPages(pages){
 for(let i=0;i<pages.length;i++){
  const a=document.createElement('a');a.href=pages[i].canvas.toDataURL('image/png');a.download=pages[i].filename;a.style.display='none';document.body.appendChild(a);a.click();a.remove();
  releaseCanvas(pages[i].canvas);
  if(i<pages.length-1)await new Promise(resolve=>setTimeout(resolve,700));
 }
}
function addCanvasPages(pdf,canvas,firstPage){
const pageW=190,pageH=277,scale=pageW/canvas.width,maxSlice=Math.max(1,Math.floor(pageH/scale));
let y=0,page=0;while(y<canvas.height){const h=Math.min(maxSlice,canvas.height-y);const slice=document.createElement('canvas');slice.width=canvas.width;slice.height=h;const ctx=slice.getContext('2d');ctx.fillStyle='#fffef9';ctx.fillRect(0,0,slice.width,slice.height);ctx.drawImage(canvas,0,y,canvas.width,h,0,0,canvas.width,h);if(!firstPage||page>0||y>0)pdf.addPage();const mmH=h*scale;pdf.addImage(slice.toDataURL('image/png'),'PNG',10,10,pageW,mmH,undefined,'FAST');y+=h;page++;}
}
async function withBusy(btn,fn){const old=btn.textContent;btn.disabled=true;btn.textContent=hi()?'तैयार हो रहा है…':'Preparing…';try{await fn();}catch(e){console.error(e);alert(e.message||'फाइल तैयार नहीं हो सकी।');}finally{btn.disabled=false;btn.textContent=old;}}
async function captureCard(card){if(!window.html2canvas)throw new Error('इमेज सुविधा लोड नहीं हुई। इंटरनेट कनेक्शन जाँचें।');if(document.fonts?.ready)await document.fonts.ready;return window.html2canvas(card,{scale:2,useCORS:true,backgroundColor:'#fffef9',logging:false,onclone:doc=>{doc.querySelectorAll('.bs-export-actions,.bs-practice-row').forEach(x=>x.remove());doc.querySelectorAll('.bs-hand-paper').forEach(x=>{x.style.overflow='visible';});}});}
function addCanvasSinglePage(pdf,canvas,firstPage){
 const maxW=190,maxH=277,ratio=Math.min(maxW/canvas.width,maxH/canvas.height);
 const w=canvas.width*ratio,h=canvas.height*ratio,x=(210-w)/2,y=(297-h)/2;
 if(!firstPage)pdf.addPage();
 pdf.addImage(canvas.toDataURL('image/png'),'PNG',x,y,w,h,undefined,'FAST');
}
async function exportOne(index,kind,btn){
 const card=root.querySelector(`[data-question-card="${index}"]`);if(!card)return;
 await withBusy(btn,async()=>{
  const page=displayPages[index],q=page?.q;
  const partSuffix=page?.partLabel?`_Part_${page.partLabel}`:'';
  const name=safeName(`GanitSetu_Class${cls}_Ch${chapterNo}_Ex${exerciseNo}_Q${q?.question_number}${partSuffix}_${medium}`);
  if(kind==='png'){
   let content;try{content=await captureFacebookCard(card);const pages=makeFacebookPages(content,q,name);releaseCanvas(content);await downloadFacebookPages(pages);}finally{releaseCanvas(content);}
  }else{
   const canvas=await captureCard(card);try{const {jsPDF}=window.jspdf||{};if(!jsPDF)throw new Error('PDF सुविधा लोड नहीं हुई।');const pdf=new jsPDF({orientation:'portrait',unit:'mm',format:'a4'});addCanvasSinglePage(pdf,canvas,true);pdf.save(name+'.pdf');}finally{releaseCanvas(canvas);}
  }
 });
}
async function exportAll(count,btn){
 const cards=[...root.querySelectorAll('[data-question-card]')];if(!cards.length)return;
 const restoreIndex=activeDisplayPage;
 await withBusy(btn,async()=>{
  const {jsPDF}=window.jspdf||{};if(!jsPDF)throw new Error('PDF सुविधा लोड नहीं हुई।');
  const pdf=new jsPDF({orientation:'portrait',unit:'mm',format:'a4'});
  for(let i=0;i<cards.length;i++){cards.forEach((card,j)=>{card.hidden=j!==i;});const canvas=await captureCard(cards[i]);try{addCanvasSinglePage(pdf,canvas,i===0);}finally{releaseCanvas(canvas);}}
  pdf.save(safeName(`GanitSetu_Class${cls}_Chapter${chapterNo}_Exercise${exerciseNo}_${medium}_Complete_Solutions`)+'.pdf');
 });
 showDisplayPage(restoreIndex);
}
document.addEventListener('DOMContentLoaded',()=>{$('bsLoad').onclick=()=>{cls=+$('bsStudentClass').value;medium=$('bsStudentMedium').value;showChapters();};});
})();
