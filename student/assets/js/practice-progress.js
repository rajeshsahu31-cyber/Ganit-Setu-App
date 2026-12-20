/* GANIT SETU: study-practice completion tracker. Separate from all test scores. */
(function(){
  'use strict';
  const sid=()=>sessionStorage.getItem('ganit_setu_student_id')||'';
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  async function get(source){
    if(!sid()) throw new Error('कृपया पहले विद्यार्थी लॉगिन करें।');
    const {data,error}=await supabaseClient.rpc('get_ganit_practice_progress',{p_student_code:sid(),p_source_type:source||null});
    if(error) throw error;
    return Array.isArray(data)?data:[];
  }
  async function mark(source,key,classLevel,details,button){
    if(!sid()) throw new Error('कृपया पहले विद्यार्थी लॉगिन करें।');
    if(button){button.disabled=true;button.textContent='सेव हो रहा है…';}
    try{
      const {data,error}=await supabaseClient.rpc('mark_ganit_practice_complete',{
        p_student_code:sid(),p_source_type:source,p_question_key:String(key),
        p_class_level:Number(classLevel),p_details:details||{}
      });
      if(error) throw error;
      const already=!!(Array.isArray(data)&&data[0]?.already_completed);
      if(button){button.classList.add('practice-done');button.textContent='✓ अभ्यास पूरा हुआ';button.disabled=true;button.setAttribute('aria-pressed','true');}
      return {alreadyCompleted:already};
    }catch(e){
      if(button){button.disabled=false;button.textContent='अभ्यास पूरा हुआ';}
      throw e;
    }
  }
  async function bind(container,source,classLevel,detailsFor){
    const buttons=[...container.querySelectorAll('[data-practice-key]')];
    if(!buttons.length)return;
    const done=new Set((await get(source)).map(x=>String(x.question_key)));
    buttons.forEach(button=>{
      const key=button.dataset.practiceKey;
      if(done.has(key)){button.classList.add('practice-done');button.textContent='✓ अभ्यास पूरा हुआ';button.disabled=true;button.setAttribute('aria-pressed','true');}
      else {button.textContent='अभ्यास पूरा हुआ';button.disabled=false;button.setAttribute('aria-pressed','false');}
      button.addEventListener('click',async()=>{
        try{const result=await mark(source,key,classLevel,detailsFor?detailsFor(button):{},button);
          if(result.alreadyCompleted)button.title='यह प्रश्न पहले ही पूरा किया जा चुका है।';
        }catch(e){console.error('[Practice progress]',e);alert(e.message||'अभ्यास की प्रगति सेव नहीं हुई।');}
      });
    });
  }
  window.GanitPracticeProgress={get,mark,bind};
})();
