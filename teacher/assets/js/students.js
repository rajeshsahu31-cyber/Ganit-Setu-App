let allStudents = [];


/* =========================================
   HTML SAFE
========================================= */

function escapeHtml(value) {

  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');

}


/* =========================================
   STUDENT ROW
========================================= */

function createStudentRow(s) {
  const status = String(s.status || 'active');
  const statusText = status === 'active' ? 'सक्रिय' : status;
  const locationParts = [s.village_city, s.block, s.district]
    .map(v => String(v || '').trim())
    .filter(Boolean);

  return `
    <a href="student-progress.html?student_id=${encodeURIComponent(s.student_id || '')}" class="student-row student-row-detailed">
      <span class="student-row-main">
        <b class="student-row-name">${escapeHtml(s.full_name || 'विद्यार्थी')}</b>
        <small class="student-row-id">${escapeHtml(s.student_id || '—')}</small>
        <em class="status">${escapeHtml(statusText)}</em>
      </span>
      <span class="student-row-meta">
        <span class="student-row-mobile">${s.mobile ? '☎ ' + escapeHtml(s.mobile) : '☎ —'}</span>
        <span class="student-row-location">${locationParts.length ? '📍 ' + escapeHtml(locationParts.join(' · ')) : '📍 —'}</span>
      </span>
    </a>
  `;
}

/* =========================================
   RENDER CLASS STUDENTS
========================================= */

function renderClassStudents(list, classNumber) {

  const listBox =
    document.getElementById(
      classNumber === 9
        ? 'class9List'
        : 'class10List'
    );


  const countBox =
    document.getElementById(
      classNumber === 9
        ? 'class9Count'
        : 'class10Count'
    );


  if (!listBox) return;


  // Count दिखाएं

  if (countBox) {

    countBox.textContent =
      list.length;

  }


  // कोई विद्यार्थी नहीं

  if (!list.length) {

    listBox.innerHTML = `

      <div class="student-row">

        <span>—</span>

        <span>
          <b>
            कोई विद्यार्थी नहीं मिला
          </b>
        </span>

        <span>—</span>

        <span>—</span>

      </div>

    `;

    return;

  }


  listBox.innerHTML =
    list
      .map(createStudentRow)
      .join('');

}


/* =========================================
   RENDER ALL
========================================= */

function renderStudents(list) {

  const class9Students =
    list.filter(
      s => Number(s.class_level) === 9
    );


  const class10Students =
    list.filter(
      s => Number(s.class_level) === 10
    );


  renderClassStudents(
    class9Students,
    9
  );


  renderClassStudents(
    class10Students,
    10
  );

}


/* =========================================
   COLLAPSED CLASS LISTS
========================================= */

function toggleClassStudentList(classNumber, forceOpen = null) {
  const listBox = document.getElementById(classNumber === 9 ? 'class9List' : 'class10List');
  const button = document.getElementById(classNumber === 9 ? 'class9ViewBtn' : 'class10ViewBtn');
  if (!listBox || !button) return;

  const shouldOpen = forceOpen === null ? listBox.hidden : Boolean(forceOpen);

  // एक समय में केवल चुनी हुई कक्षा की सूची खुली रहे।
  [9, 10].forEach(number => {
    const otherList = document.getElementById(number === 9 ? 'class9List' : 'class10List');
    const otherButton = document.getElementById(number === 9 ? 'class9ViewBtn' : 'class10ViewBtn');
    if (!otherList || !otherButton) return;

    const active = shouldOpen && number === classNumber;
    otherList.hidden = !active;
    otherButton.textContent = active ? 'सूची छिपाएँ' : 'सूची देखें';
    otherButton.setAttribute('aria-expanded', String(active));
  });
}


/* =========================================
   SEARCH
========================================= */

function filterStudents() {

  const searchBox =
    document.getElementById(
      'studentSearch'
    );


  const q =
    (searchBox?.value || '')
      .trim()
      .toLowerCase();


  const filtered =
    allStudents.filter(s =>

      String(
        s.full_name || ''
      )
        .toLowerCase()
        .includes(q)

      ||

      String(
        s.student_id || ''
      )
        .toLowerCase()
        .includes(q)

    );


  renderStudents(filtered);
  const hasClass9 = filtered.some(s => Number(s.class_level) === 9);
  const hasClass10 = filtered.some(s => Number(s.class_level) === 10);

  if (hasClass9 && !hasClass10) {
    toggleClassStudentList(9, true);
  } else if (hasClass10 && !hasClass9) {
    toggleClassStudentList(10, true);
  } else if (!q) {
    toggleClassStudentList(9, false);
  } else {
    // Mixed search results: keep both hidden until a class is selected.
    toggleClassStudentList(9, false);
  }

}


/* =========================================
   LOAD STUDENTS
========================================= */

async function loadStudents() {

  const teacherDiseCode =
    sessionStorage.getItem(
      'ganit_setu_teacher_dise_code'
    );


  if (!teacherDiseCode) {

    console.error(
      'Teacher DISE Code session में नहीं मिला'
    );


    document.getElementById(
      'class9List'
    ).innerHTML = `

      <div class="student-row">
        <span>⚠️</span>
        <span><b>Teacher का DISE Code नहीं मिला।</b></span>
        <span>—</span>
        <span>—</span>
      </div>

    `;


    document.getElementById(
      'class10List'
    ).innerHTML = `

      <div class="student-row">
        <span>⚠️</span>
        <span><b>Teacher का DISE Code नहीं मिला।</b></span>
        <span>—</span>
        <span>—</span>
      </div>

    `;

    return;

  }


  try {

    const {
      data,
      error
    } = await supabaseClient

      .from('students')

      .select(

        `
        student_id,
        full_name,
        class_level,
        school_name,
        school_dise_code,
        mobile,
        village_city,
        block,
        district,
        status,
        created_at
        `

      )

      .eq(
        'school_dise_code',
        teacherDiseCode
      )

      .in(
        'class_level',
        [9, 10]
      )

      .order(
        'class_level',
        {
          ascending: true
        }
      )

      .order(
        'full_name',
        {
          ascending: true
        }
      );


    if (error) {

      throw error;

    }


    allStudents =
      data || [];


    console.log(
      'Teacher DISE Code:',
      teacherDiseCode
    );


    console.log(
      'Students:',
      allStudents
    );


    renderStudents(
      allStudents
    );

    // Home Page पर कक्षा अनुसार व्यक्तिगत प्रगति भी लोड करें।
    if (typeof loadIndividualProgress === 'function') {
      loadIndividualProgress(allStudents);
    }
    if (typeof loadChapterProgress === 'function') {
      loadChapterProgress(allStudents);
    }


  } catch (error) {

    console.error(
      'Students Load Error:',
      error
    );


    const errorHtml = `

      <div class="student-row">

        <span>⚠️</span>

        <span>
          <b>
            विद्यार्थियों का डेटा लोड नहीं हो सका।
          </b>
        </span>

        <span>—</span>

        <span>—</span>

      </div>

    `;


    const class9List =
      document.getElementById(
        'class9List'
      );


    const class10List =
      document.getElementById(
        'class10List'
      );


    if (class9List) {

      class9List.innerHTML =
        errorHtml;

    }


    if (class10List) {

      class10List.innerHTML =
        errorHtml;

    }

  }

}


/* =========================================
   PAGE LOAD
========================================= */

document.addEventListener(
  'DOMContentLoaded',
  () => {
    loadStudents();
    setInterval(() => {
      if (document.visibilityState === 'visible') loadStudents();
    }, 30000);
  }
);
