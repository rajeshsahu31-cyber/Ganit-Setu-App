
// GANIT SETU STUDENT TEST SYSTEM
// Free Test: unlimited attempts, fresh random questions, separate attempt history
// Course Progress and Daily Test: existing functionality preserved

const $ = id => document.getElementById(id);

const MAX_CHAPTERS = { 9: 12, 10: 14 };

const CHAPTER_NAMES = {
  9: [
    'संख्या पद्धति', 'बहुपद', 'निर्देशांक ज्यामिति',
    'दो चरों वाले रैखिक समीकरण', 'यूक्लिड की ज्यामिति का परिचय',
    'रेखाएँ और कोण', 'त्रिभुज', 'चतुर्भुज', 'वृत्त',
    'हीरोन का सूत्र', 'पृष्ठीय क्षेत्रफल और आयतन', 'सांख्यिकी'
  ],
  10: [
    'वास्तविक संख्याएँ', 'संबंध एवं फलन',
    'दो चरों वाले रैखिक समीकरण युग्म', 'द्विघात समीकरण',
    'समांतर श्रेणियाँ', 'त्रिभुज', 'निर्देशांक ज्यामिति',
    'त्रिकोणमिति का परिचय', 'त्रिकोणमिति के कुछ अनुप्रयोग',
    'वृत्त', 'वृत्तों से संबंधित क्षेत्रफल',
    'पृष्ठीय क्षेत्रफल और आयतन', 'सांख्यिकी', 'प्रायिकता'
  ]
};

const DAILY_QUESTION_COUNT = 5;

function getClassLevel() {
  const n = Number(sessionStorage.getItem('ganit_setu_student_class'));
  return MAX_CHAPTERS[n] ? n : 10;
}

function getStudentCode() {
  return sessionStorage.getItem('ganit_setu_student_id') || '';
}

function getLocalDateKey() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function esc(value = '') {
  return String(value).replace(/[&<>"']/g, c =>
    ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#039;'
    }[c])
  );
}

let questions = [];
let currentIndex = 0;
let answers = [];
let startedAt = 0;
let timerHandle = null;
let currentTestMeta = null;
let currentLockedTestId = null;
let homeworkFreeTestContext = null;

function pickRandomQuestions(items, count = 10) {
  const pool = [...(items || [])];

  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }

  return pool.slice(0, count);
}

async function loadQuestions(classLevel, chapterNumber = null) {
  let q = supabaseClient
    .from('questions')
    .select(
      'id,class_level,chapter_number,chapter_name,question_text,option_a,option_b,option_c,option_d,correct_option,explanation,hint'
    )
    .eq('class_level', classLevel)
    .eq('status', 'active')
    .order('id', { ascending: true });

  if (chapterNumber !== null) {
    q = q.eq('chapter_number', chapterNumber);
  }

  const { data, error } = await q;

  if (error) throw error;

  return data || [];
}

function startTimer() {
  const timer = $('timer');

  if (!timer) return;

  clearInterval(timerHandle);
  startedAt = Date.now();

  timerHandle = setInterval(() => {
    const s = Math.floor((Date.now() - startedAt) / 1000);

    timer.textContent =
      `⏱️ ${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  }, 1000);
}

function setupQuestionHelp() {
  const hintBtn = $('questionHint');
  const explainBtn = $('questionExplanation');
  const modal = $('helpModal');
  const body = $('helpModalBody');
  const title = $('helpModalTitle');
  const close = $('helpModalClose');

  if (!modal || !body || !close) return;

  const openHelp = (heading, text) => {
    if (!text) return;

    if (title) title.textContent = heading;

    body.textContent = text;
    modal.classList.add('show');
  };

  if (hintBtn && !hintBtn.dataset.ready) {
    hintBtn.dataset.ready = '1';

    hintBtn.onclick = () =>
      openHelp('💡 Hint', hintBtn.dataset.hint || '');
  }

  if (explainBtn && !explainBtn.dataset.ready) {
    explainBtn.dataset.ready = '1';

    explainBtn.onclick = () =>
      openHelp('💡 Explanation', explainBtn.dataset.explanation || '');
  }

  if (!close.dataset.ready) {
    close.dataset.ready = '1';

    close.onclick = () => modal.classList.remove('show');

    modal.onclick = e => {
      if (e.target === modal) {
        modal.classList.remove('show');
      }
    };
  }
}

function refreshQuestionHelp(q) {
  const hintBtn = $('questionHint');
  const explainBtn = $('questionExplanation');

  if (hintBtn) {
    hintBtn.dataset.hint = String(q?.hint || '').trim();

    hintBtn.style.display =
      hintBtn.dataset.hint ? 'inline-flex' : 'none';
  }

  if (explainBtn) {
    explainBtn.dataset.explanation =
      String(q?.explanation || '').trim();

    explainBtn.style.display = 'none';
  }
}

function showExplanationAfterAnswer() {
  const btn = $('questionExplanation');

  if (!btn) return;

  btn.style.display =
    btn.dataset.explanation ? 'inline-flex' : 'none';
}

function renderQuestion() {
  const q = questions[currentIndex];

  if (!q) return;

  setupQuestionHelp();
  refreshQuestionHelp(q);

  $('questionNo').textContent =
    `प्रश्न ${currentIndex + 1} / ${questions.length}`;

  $('questionText').innerHTML =
    `<div class="chapter-label">अध्याय ${esc(q.chapter_number)}${q.chapter_name ? ' : ' + esc(q.chapter_name) : ''}</div>` +
    `<div>${esc(q.question_text)}</div>`;

  // Daily Test problem-answer mode
  if (
    currentTestMeta &&
    currentTestMeta.testType === 'daily' &&
    currentTestMeta.answerMode === 'problem'
  ) {
    const existing = answers[currentIndex];

    const expectedParts =
      String(q.correct_option || '').split('|');

    const count = Math.max(1, expectedParts.length);

    let values = [];

    if (Array.isArray(existing)) {
      values = existing;
    } else if (
      existing !== null &&
      existing !== undefined &&
      existing !== ''
    ) {
      values = String(existing).split('|');
    }

    $('options').innerHTML =
      Array.from({ length: count }, (_, i) => `
        <div class="answer-entry">
          <label class="answer-label">
            ${count === 1 ? 'अपना अंतिम उत्तर लिखें' : `उत्तर ${i + 1}`}
          </label>

          <input
            type="text"
            class="problem-answer"
            data-answer-index="${i}"
            inputmode="decimal"
            placeholder="यहाँ अपना उत्तर लिखें"
            value="${esc(values[i] || '')}"
          >
        </div>
      `).join('');

    $('options')
      .querySelectorAll('.problem-answer')
      .forEach(input => {
        input.addEventListener('input', () => {
          const arr = Array.from(
            $('options').querySelectorAll('.problem-answer')
          ).map(x => x.value.trim());

          answers[currentIndex] = arr;

          if (arr.some(v => String(v || '').trim())) {
            showExplanationAfterAnswer();
          }
        });
      });

    $('nextQuestion').textContent =
      currentIndex === questions.length - 1
        ? 'टेस्ट Submit करें'
        : 'अगला प्रश्न →';

    return;
  }

  // MCQ interface
  const options = [
    ['A', q.option_a],
    ['B', q.option_b],
    ['C', q.option_c],
    ['D', q.option_d]
  ];

  $('options').innerHTML = options.map(([k, v]) =>
    `<button
      type="button"
      class="option-btn ${answers[currentIndex] === k ? 'selected' : ''}"
      data-option="${k}"
    >
      <b>${k}.</b> ${esc(v)}
    </button>`
  ).join('');

  $('options').querySelectorAll('button').forEach(btn => {
    btn.onclick = () => {
      if (
        answers[currentIndex] !== undefined &&
        answers[currentIndex] !== null &&
        answers[currentIndex] !== ''
      ) {
        return;
      }

      answers[currentIndex] = btn.dataset.option;

      showExplanationAfterAnswer();

      $('options')
        .querySelectorAll('button')
        .forEach(x => {
          x.classList.remove('selected');
          x.disabled = true;
        });

      btn.classList.add('selected');
    };
  });

  $('nextQuestion').textContent =
    currentIndex === questions.length - 1
      ? 'टेस्ट Submit करें'
      : 'अगला प्रश्न →';
}

// ============================================
// CREATE TEST AND QUESTIONS
// ============================================

async function createTestAndQuestions() {
  const m = currentTestMeta;

  if (!m) {
    throw new Error('Test की जानकारी उपलब्ध नहीं है।');
  }

  // FREE TEST:
  // हर attempt के लिए नया test_id.
  // RLS bypass के लिए सुरक्षित database RPC.
  if (m.testType === 'chapter_practice') {
    const studentCode = getStudentCode();

    if (!studentCode) {
      throw new Error('Student login information नहीं मिली।');
    }

    if (questions.length !== 10) {
      throw new Error('Free Test में ठीक 10 प्रश्न होने चाहिए।');
    }

    const { data: createdId, error: createError } =
      await supabaseClient.rpc('create_ganit_free_test', {
        p_student_code: studentCode,
        p_class_level: m.classLevel,
        p_chapter_number: m.chapterFrom,
        p_question_count: 10,
        p_duration_minutes: m.durationMinutes || 10
      });

    if (createError) {
      throw new Error(
        'Free Test record नहीं बन पाया: ' +
        createError.message
      );
    }

    const testId = Number(createdId);

    if (!testId) {
      throw new Error('Free Test की ID प्राप्त नहीं हुई।');
    }

    const { error: syncError } =
      await supabaseClient.rpc('sync_ganit_test_questions', {
        p_test_id: testId,
        p_question_ids: questions.map(q => Number(q.id))
      });

    if (syncError) {
      throw new Error(
        'Free Test के प्रश्न save नहीं हुए: ' +
        syncError.message
      );
    }

    return testId;
  }

  // Course Progress / Daily Test existing flow
  const { data: existing, error: findError } =
    await supabaseClient
      .from('tests')
      .select('id')
      .eq('title', m.title)
      .eq('test_type', m.testType)
      .eq('class_level', m.classLevel)
      .eq('chapter_from', m.chapterFrom)
      .eq('chapter_to', m.chapterTo)
      .limit(1);

  if (findError) {
    throw new Error(
      'Existing Test की जाँच नहीं हो सकी: ' +
      findError.message
    );
  }

  if (existing && existing.length) {
    return Number(existing[0].id);
  }

  const { data: testId, error } =
    await supabaseClient.rpc('get_or_create_ganit_test', {
      p_title: m.title,
      p_test_type: m.testType,
      p_class_level: m.classLevel,
      p_chapter_from: m.chapterFrom,
      p_chapter_to: m.chapterTo,
      p_question_count: questions.length,
      p_duration_minutes: m.durationMinutes || 10
    });

  if (error) throw error;

  const questionIds =
    questions.map(q => Number(q.id));

  const { error: syncError } =
    await supabaseClient.rpc('sync_ganit_test_questions', {
      p_test_id: Number(testId),
      p_question_ids: questionIds
    });

  if (syncError) throw syncError;

  return Number(testId);
}

// ============================================
// PERMANENT TEST LOCK SYSTEM
// ============================================

async function getStudentUuidForAttempt() {
  const studentCode = getStudentCode();

  if (!studentCode) {
    throw new Error('Student login information नहीं मिली।');
  }

  const { data, error } = await supabaseClient
    .from('students')
    .select('id')
    .eq('student_id', studentCode)
    .maybeSingle();

  if (error) throw error;

  if (!data || !data.id) {
    throw new Error('विद्यार्थी का database record नहीं मिला।');
  }

  return data.id;
}

function getAttemptLockKey() {
  const student = getStudentCode();
  const m = currentTestMeta || {};

  if (m.testType === 'course_progress') {
    return `ganit_setu_lock_${student}_course_progress_${m.classLevel}`;
  }

  if (m.testType === 'chapter_practice') {
    return `ganit_setu_lock_${student}_chapter_${m.classLevel}_${m.chapterFrom}`;
  }

  if (m.testType === 'daily') {
    return `ganit_setu_lock_${student}_daily_${m.classLevel}_${getLocalDateKey()}`;
  }

  return `ganit_setu_lock_${student}_${m.testType}_${m.classLevel}_${m.title}`;
}

async function ensureTestIsUnlocked(testId) {
  // Free Test unlimited attempts
  if (
    currentTestMeta &&
    currentTestMeta.testType === 'chapter_practice'
  ) {
    return true;
  }

  const localKey = getAttemptLockKey();

  if (localStorage.getItem(localKey) === 'submitted') {
    throw new Error(
      '🔒 आप यह टेस्ट पहले ही दे चुके हैं। इसे दोबारा नहीं दिया जा सकता।'
    );
  }

  const studentUuid = await getStudentUuidForAttempt();
  const m = currentTestMeta;

  const { data, error } = await supabaseClient
    .from('test_attempts')
    .select(
      'id,status,submitted_at,test_id,tests(id,title,test_type,class_level,chapter_from,chapter_to)'
    )
    .eq('student_id', studentUuid);

  if (error) {
    throw new Error(
      'Test lock की जाँच नहीं हो सकी: ' +
      error.message
    );
  }

  const alreadyAttempted = (data || []).some(a => {
    const t = a.tests;

    if (!t) return false;

    if (m.testType === 'course_progress') {
      return (
        String(t.test_type) === 'course_progress' &&
        Number(t.class_level) === Number(m.classLevel)
      );
    }

    if (m.testType === 'chapter_practice') {
      return (
        String(t.test_type) === 'chapter_practice' &&
        Number(t.class_level) === Number(m.classLevel) &&
        Number(t.chapter_from) === Number(m.chapterFrom)
      );
    }

    if (m.testType === 'daily') {
      return (
        String(t.test_type) === 'daily' &&
        Number(t.class_level) === Number(m.classLevel) &&
        String(t.title).includes(getLocalDateKey())
      );
    }

    return (
      String(t.test_type) === String(m.testType) &&
      Number(t.class_level) === Number(m.classLevel) &&
      String(t.title) === String(m.title)
    );
  });

  if (alreadyAttempted) {
    throw new Error(
      '🔒 आप यह टेस्ट पहले ही दे चुके हैं। इसे दोबारा नहीं दिया जा सकता।'
    );
  }

  return true;
}

async function checkLockBeforeStarting() {
  const testId = await createTestAndQuestions();

  await ensureTestIsUnlocked(testId);

  currentLockedTestId = Number(testId);

  return currentLockedTestId;
}

// ============================================
// SAVE ATTEMPT
// ============================================

async function saveAttempt() {
  const studentCode = getStudentCode();

  if (!studentCode) {
    throw new Error('Student login information नहीं मिली।');
  }

  const testId =
    currentLockedTestId || await createTestAndQuestions();

  const payload = questions.map((q, i) => ({
    question_id: q.id,
    selected_option: Array.isArray(answers[i])
      ? answers[i].map(v => String(v).trim()).join('|')
      : (answers[i] || null)
  }));

  const { data, error } =
    await supabaseClient.rpc('save_ganit_test_attempt', {
      p_student_code: studentCode,
      p_test_id: testId,
      p_answers: payload,
      p_time_taken_seconds:
        Math.floor((Date.now() - startedAt) / 1000)
    });

  if (error) throw error;

  return data;
}

// ============================================
// SUBMIT TEST
// ============================================

async function submitTest(testBoxId, messageBoxId) {
  clearInterval(timerHandle);

  const btn = $('nextQuestion');

  if (btn) {
    btn.disabled = true;
    btn.textContent = 'Save हो रहा है...';
  }

  try {
    const r = await saveAttempt();

    if (
      !currentTestMeta ||
      currentTestMeta.testType !== 'chapter_practice'
    ) {
      localStorage.setItem(
        getAttemptLockKey(),
        'submitted'
      );
    }

    $(testBoxId).innerHTML = `
      <div class="success-box">
        <h2>✓ टेस्ट सफलतापूर्वक Submit हो गया</h2>
        <br>
        सही उत्तर: <b>${r.correct}/${r.total}</b><br>
        गलत उत्तर: <b>${r.wrong}</b><br>
        बिना उत्तर: <b>${r.unattempted}</b><br>
        <small>✓ Result Supabase में save हो गया है।</small>
        <br><br>
        ${homeworkFreeTestContext && homeworkFreeTestContext.current < homeworkFreeTestContext.to
          ? `<button class="primary-btn" onclick="location.href='chapter-test.html?homework_id=${encodeURIComponent(homeworkFreeTestContext.id)}&chapter=${homeworkFreeTestContext.current + 1}'">अगला अध्याय शुरू करें (${homeworkFreeTestContext.current + 1}/${homeworkFreeTestContext.to})</button>`
          : `<button class="primary-btn" onclick="location.href='${homeworkFreeTestContext ? 'teacher-samvad.html' : 'test-types.html'}'">${homeworkFreeTestContext ? 'गृहकार्य सूची पर जाएँ' : 'टेस्ट पेज पर जाएँ'}</button>`}
      </div>
    `;
  } catch (e) {
    console.error(e);

    $(testBoxId).innerHTML = `
      <div class="error-box">
        <b>टेस्ट का Result save नहीं हुआ</b>
        <br><br>
        ${esc(e.message || 'Unknown error')}
        <br><br>
        <button
          class="primary-btn"
          onclick="location.reload()"
        >
          दोबारा प्रयास करें
        </button>
      </div>
    `;
  }
}

// ============================================
// BEGIN TEST
// ============================================

function beginTest(testBoxId, messageBoxId) {
  currentIndex = 0;
  answers = new Array(questions.length).fill(null);

  $(testBoxId).style.display = 'block';

  renderQuestion();
  startTimer();

  $('nextQuestion').onclick = () => {
    const currentAnswer = answers[currentIndex];

    const isProblemAnswer =
      currentTestMeta &&
      currentTestMeta.testType === 'daily' &&
      currentTestMeta.answerMode === 'problem';

    if (isProblemAnswer) {
      const values = Array.isArray(currentAnswer)
        ? currentAnswer
        : [currentAnswer];

      if (
        !values.length ||
        values.some(v => !String(v || '').trim())
      ) {
        alert('कृपया अपना उत्तर दर्ज करें।');
        return;
      }
    } else if (!currentAnswer) {
      alert('कृपया एक विकल्प चुनें।');
      return;
    }

    if (currentIndex < questions.length - 1) {
      currentIndex++;
      renderQuestion();
    } else {
      submitTest(testBoxId, messageBoxId);
    }
  };
}

// ============================================
// TEST 1: COURSE PROGRESS TEST
// ============================================

function setupCourseTest() {
  if (!$('chapterTo')) return;

  const classLevel = getClassLevel();
  const select = $('chapterTo');

  select.innerHTML =
    '<option value="">अध्याय चुनें</option>';

  for (let n = 1; n <= MAX_CHAPTERS[classLevel]; n++) {
    const chapterName =
      CHAPTER_NAMES[classLevel][n - 1] || `अध्याय ${n}`;

    select.innerHTML +=
      `<option value="${n}">अध्याय ${n} – ${esc(chapterName)}</option>`;
  }

  if ($('studentClassInfo')) {
    $('studentClassInfo').textContent =
      `कक्षा ${classLevel} • कुल ${MAX_CHAPTERS[classLevel]} अध्याय`;
  }
  const requestedChapter = Number(new URLSearchParams(window.location.search).get('chapter') || 0);
  if (requestedChapter >= 1 && requestedChapter <= MAX_CHAPTERS[classLevel]) select.value = String(requestedChapter);

  $('startCourseBtn').onclick = async () => {
    const chapterTo = Number(select.value);
    const message = $('courseMessage');

    if (!chapterTo) {
      message.innerHTML =
        '<div class="error-box">कृपया अध्याय चुनें।</div>';
      return;
    }

    try {
      const all = await loadQuestions(classLevel);

      questions = [];

      for (let ch = 1; ch <= chapterTo; ch++) {
        questions.push(
          ...all
            .filter(q => Number(q.chapter_number) === ch)
            .slice(0, 10)
        );
      }

      if (!questions.length) {
        throw new Error(
          'चुने गए अध्यायों में Questions उपलब्ध नहीं हैं।'
        );
      }

      currentTestMeta = {
        title: `Course Test Class ${classLevel} Chapter 1-${chapterTo}`,
        testType: 'course_progress',
        classLevel,
        chapterFrom: 1,
        chapterTo,
        durationMinutes: 10
      };

      currentLockedTestId = null;

      await checkLockBeforeStarting();

      $('courseSetup').style.display = 'none';
      $('courseTest').style.display = 'block';

      if ($('testClass')) {
        $('testClass').textContent =
          `कक्षा ${classLevel} • अध्याय 1 से ${chapterTo}`;
      }

      if ($('questionCount')) {
        $('questionCount').textContent =
          `कुल ${questions.length} प्रश्न`;
      }

      beginTest('courseTest', 'courseMessage');
    } catch (e) {
      message.innerHTML =
        `<div class="error-box">${esc(e.message)}</div>`;
    }
  };
}

// ============================================
// TEST 2: FREE / CHAPTER PRACTICE TEST
// ============================================

async function loadHomeworkFreeTestContext() {
  const params = new URLSearchParams(window.location.search);
  const homeworkId = params.get('homework_id');
  if (!homeworkId) return;

  const startBtn = $('startChapterBtn');
  const message = $('chapterMessage');
  if (startBtn) startBtn.disabled = true;
  try {
    const token = sessionStorage.getItem('ganit_setu_student_token') || '';
    if (!token) throw new Error('विद्यार्थी लॉगिन सत्र नहीं मिला।');
    const { data, error } = await supabaseClient.rpc('ganit_homework_student_list', { p_token: token });
    if (error) throw error;
    const homework = (Array.isArray(data) ? data : []).find(x => String(x.homework_id) === String(homeworkId));
    if (!homework) throw new Error('यह गृहकार्य आपके खाते में नहीं मिला।');
    if (homework.status !== 'assigned') throw new Error('यह गृहकार्य पहले ही जमा हो चुका है या इसकी स्थिति बदल चुकी है।');
    const payload = JSON.parse(homework.instructions || '{}');
    if (payload.gs_homework_v !== 1 || payload.type !== 'free_test') throw new Error('यह Free Test गृहकार्य नहीं है।');
    const from = Number(payload.meta?.chapter_from);
    const to = Number(payload.meta?.chapter_to);
    if (!from || !to || from > to) throw new Error('गृहकार्य की अध्याय सीमा सही नहीं है।');
    if (Number(homework.class_level) !== getClassLevel()) throw new Error('यह गृहकार्य दूसरी कक्षा के लिए जारी किया गया है।');
    const { data: nextChapter, error: progressError } = await supabaseClient.rpc('ganit_homework_free_test_next_chapter', {
      p_token: token,
      p_homework_id: homeworkId
    });
    if (progressError) throw progressError;
    const current = Number(nextChapter);
    if (!current) throw new Error('इस गृहकार्य के सभी अध्याय पहले ही Submit हो चुके हैं। गृहकार्य सूची दोबारा खोलें।');

    homeworkFreeTestContext = { id: String(homeworkId), from, to, current };
    const select = $('chapterSelect');
    if (select) {
      select.value = String(current);
      select.disabled = true;
    }
    const label = document.querySelector('label[for="chapterSelect"]');
    if (label) label.textContent = `गृहकार्य का अध्याय ${current} (कुल ${from} से ${to})`;
    const info = $('chapterClassInfo');
    if (info) info.textContent = `कक्षा ${getClassLevel()} • गृहकार्य अध्याय ${current}/${to} • 10 प्रश्न`;
    if (startBtn) startBtn.textContent = current < to ? '▶ अध्याय का टेस्ट शुरू करें' : '▶ अंतिम अध्याय का टेस्ट शुरू करें';
  } catch (e) {
    if (message) message.innerHTML = `<div class="error-box">${esc(e.message || 'गृहकार्य लोड नहीं हुआ।')}</div>`;
  } finally {
    if (startBtn) startBtn.disabled = false;
  }
}

function setupChapterTest() {
  if (!$('chapterSelect')) return;

  const classLevel = getClassLevel();
  const select = $('chapterSelect');

  select.innerHTML =
    '<option value="">अध्याय चुनें</option>';

  for (let n = 1; n <= MAX_CHAPTERS[classLevel]; n++) {
    const chapterName =
      CHAPTER_NAMES[classLevel][n - 1] || `अध्याय ${n}`;

    select.innerHTML +=
      `<option value="${n}">${esc(chapterName)}</option>`;
  }

  if ($('chapterClassInfo')) {
    $('chapterClassInfo').textContent =
      `कक्षा ${classLevel} • 10 प्रश्न`;
  }
  const requestedChapter = Number(new URLSearchParams(window.location.search).get('chapter') || 0);
  if (requestedChapter >= 1 && requestedChapter <= MAX_CHAPTERS[classLevel]) select.value = String(requestedChapter);

  $('startChapterBtn').onclick = async () => {
    const chapter = homeworkFreeTestContext ? homeworkFreeTestContext.current : Number(select.value);
    const message = $('chapterMessage');

    if (!chapter) {
      message.innerHTML =
        '<div class="error-box">कृपया अध्याय चुनें।</div>';
      return;
    }

    try {
      questions = pickRandomQuestions(
        await loadQuestions(classLevel, chapter),
        10
      );

      if (questions.length < 10) {
        throw new Error(
          `इस अध्याय में अभी ${questions.length} Questions हैं। 10 Questions उपलब्ध होने चाहिए।`
        );
      }

      currentTestMeta = {
        title: `Chapter Test Class ${classLevel} Chapter ${chapter}`,
        testType: 'chapter_practice',
        classLevel,
        chapterFrom: chapter,
        chapterTo: chapter,
        durationMinutes: 10
      };

      currentLockedTestId = null;

      await checkLockBeforeStarting();

      $('chapterSetup').style.display = 'none';

      if ($('chapterTestTitle')) {
        $('chapterTestTitle').textContent =
          `कक्षा ${classLevel} • अध्याय ${chapter} – ${CHAPTER_NAMES[classLevel][chapter - 1]} • 10 प्रश्न`;
      }

      beginTest('chapterTest', 'chapterMessage');
    } catch (e) {
      message.innerHTML =
        `<div class="error-box">${esc(e.message)}</div>`;
    }
  };

  loadHomeworkFreeTestContext();
}

// ============================================
// TEST 3: DAILY TEST
// ============================================

function setupDailyTest() {
  if (!$('dailyStartBtn')) return;

  const classLevel = getClassLevel();
  const select = $('dailyChapterTo');

  if (!select) return;

  select.innerHTML =
    '<option value="">अध्याय चुनें</option>';

  for (let n = 1; n <= MAX_CHAPTERS[classLevel]; n++) {
    select.innerHTML +=
      `<option value="${n}">अध्याय 1 से ${n} तक</option>`;
  }

  if ($('dailyClassInfo')) {
    $('dailyClassInfo').textContent =
      `कक्षा ${classLevel} • अधिकतम ${MAX_CHAPTERS[classLevel]} अध्याय`;
  }
  const requestedChapter = Number(new URLSearchParams(window.location.search).get('chapter') || 0);
  if (requestedChapter >= 1 && requestedChapter <= MAX_CHAPTERS[classLevel]) select.value = String(requestedChapter);

  $('dailyStartBtn').onclick = async () => {
    const message = $('dailyMessage');
    const chapterTo = Number(select.value);

    if (!chapterTo) {
      message.innerHTML =
        '<div class="error-box">कृपया पहले बताएं कि आपने कितने अध्याय तक पढ़ाई की है।</div>';
      return;
    }

    try {
      const all = await loadQuestions(classLevel);

      const studiedQuestions = all.filter(
        q =>
          Number(q.chapter_number) >= 1 &&
          Number(q.chapter_number) <= chapterTo
      );

      if (studiedQuestions.length < DAILY_QUESTION_COUNT) {
        throw new Error(
          `चयनित अध्यायों में अभी ${studiedQuestions.length} Questions हैं। Test 3 के लिए कम से कम ${DAILY_QUESTION_COUNT} Questions उपलब्ध होने चाहिए।`
        );
      }

      const shuffled = [...studiedQuestions];

      for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] =
          [shuffled[j], shuffled[i]];
      }

      questions = shuffled.slice(0, DAILY_QUESTION_COUNT);

      currentTestMeta = {
        title: `Daily Test Class ${classLevel} ${getLocalDateKey()}`,
        testType: 'daily',
        answerMode: 'problem',
        classLevel,
        chapterFrom: 1,
        chapterTo,
        durationMinutes: 10
      };

      currentLockedTestId = null;

      await checkLockBeforeStarting();

      $('dailySetup').style.display = 'none';

      if ($('dailyTitle')) {
        $('dailyTitle').textContent =
          `कक्षा ${classLevel} • अध्याय 1 से ${chapterTo} • 5 प्रश्न`;
      }

      beginTest('dailyTest', 'dailyMessage');
    } catch (e) {
      message.innerHTML =
        `<div class="error-box">${esc(e.message)}</div>`;
    }
  };
}

// ============================================
// INITIALIZE
// ============================================

document.addEventListener('DOMContentLoaded', () => {
  setupCourseTest();
  setupChapterTest();
  setupDailyTest();
});
