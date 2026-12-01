/* ==========================================================================
   DivisiFit — SPK Pemilihan Divisi Organisasi (SWARA + SAW)
   ========================================================================== */

(() => {
  "use strict";

  // ------------------------------------------------------------------------
  // 1. Constants & Reference Data
  // ------------------------------------------------------------------------

  const MAX_SCORE = 5;

  const CRITERIA = [
    {
      code: "C1",
      text: "Saya sangat menikmati kegiatan merangkul orang lain, mendengarkan keluh kesah anggota tim, dan membuat suasana organisasi tetap harmonis.",
      division: "PSDM / Internal",
      defaultS: 0,
    },
    {
      code: "C2",
      text: "Saya memiliki ketertarikan tinggi pada dunia akademik, senang berbagi ilmu/tutoring, serta antusias memfasilitasi kebutuhan studi mahasiswa.",
      division: "Akademik",
      defaultS: 0.1,
    },
    {
      code: "C3",
      text: "Saya tertarik atau memiliki dasar dalam bidang pemrograman, pengembangan website/aplikasi, serta pengelolaan infrastruktur teknologi.",
      division: "Teknologi",
      defaultS: 0.1,
    },
    {
      code: "C4",
      text: "Saya terbiasa atau ingin mengasah kemampuan mengoperasikan software desain/editing (Figma, Canva, Adobe) untuk memproduksi konten visual.",
      division: "Media Kreatif",
      defaultS: 0.1,
    },
    {
      code: "C5",
      text: "Saya adalah orang yang teliti, menyukai keteraturan dokumen/notulensi, serta terbiasa mengelola persuratan baku secara rapi.",
      division: "Sekretaris",
      defaultS: 0,
    },
    {
      code: "C6",
      text: "Saya percaya diri berbicara di depan umum, mudah beradaptasi, dan antusias menjalin hubungan kerja sama dengan pihak eksternal.",
      division: "Humas Eksternal",
      defaultS: 0.2,
    },
    {
      code: "C7",
      text: "Saya tertarik dengan penganggaran dana (budgeting), pengelolaan keuangan, serta pembuatan strategi bisnis atau produk kreatif untuk organisasi.",
      division: "Keuangan & Bisnis",
      defaultS: 0,
    },
    {
      code: "C8",
      text: "Saya memiliki kepedulian tinggi terhadap isu-isu sosial, antusias dalam kegiatan pengabdian masyarakat, dan berani menyuarakan aspirasi.",
      division: "Sosial Masyarakat",
      defaultS: 0.1,
    },
    {
      code: "C9",
      text: "Saya merasa nyaman bekerja bersama banyak orang, mampu menyesuaikan diri dalam lingkungan yang beragam, dan tetap berkontribusi dengan baik dalam tim.",
      division: "Umum",
      defaultS: 0,
    },
    {
      code: "C10",
      text: "Saya merasa nyaman berkomunikasi dengan orang yang baru dikenal, mampu membangun hubungan baik, dan menyesuaikan cara berkomunikasi dengan berbagai karakter.",
      division: "Umum",
      defaultS: 0,
    },
    {
      code: "C11",
      text: "Saya mampu bekerja dengan baik dalam kondisi deadline ketat, dapat mengatur waktu dan prioritas, serta tetap bertanggung jawab menyelesaikan tugas.",
      division: "Umum",
      defaultS: 0,
    },
    {
      code: "C12",
      text: "Saya mampu mengerjakan tugas yang membutuhkan ketelitian, memperhatikan detail, serta memastikan pekerjaan akurat sesuai ketentuan.",
      division: "Umum",
      defaultS: 0,
    },
  ];

  const SECTIONS = [
    {
      title: "Kerja sama & relasi",
      subtitle: "Mengukur kecocokanmu membangun hubungan, komunikasi, dan keharmonisan tim.",
      accent: "accent-blue",
      indices: [0, 8, 9, 5],
    },
    {
      title: "Akademik, teknologi & kreativitas",
      subtitle: "Menilai minat pada riset akademik, pengembangan sistem, dan produksi konten visual.",
      accent: "accent-mint",
      indices: [1, 2, 3],
    },
    {
      title: "Administrasi, keuangan & ketelitian",
      subtitle: "Melihat ketelitian dokumentasi, tata kelola surat, dan perencanaan finansial.",
      accent: "accent-yellow",
      indices: [4, 6, 11],
    },
    {
      title: "Sosial & ketahanan kerja",
      subtitle: "Menggali kepedulian sosial, pengabdian masyarakat, dan manajemen deadline.",
      accent: "accent-lavender",
      indices: [7, 10],
    },
  ];

  const LIKERT_LABELS = [
    "Sangat tidak setuju",
    "Tidak setuju",
    "Netral",
    "Setuju",
    "Sangat setuju",
  ];

  const MAJORS = [
    "Teknik Informatika",
    "Sistem Informasi",
    "Sistem Komputer",
    "Diploma Komputer",
    "Lainnya",
  ];

  const RAW_TESTING_DATA =
    "454355344534,423444534444,334353324455,544443344444,323532334553,434143123344,533335435543,443442344444,443343344444,555454455454,222332322233,534544234444,535453535355,445444444454,444444444444,345512412334,554455453332,543234255433,543343234444,355525455443,534542323445,233432243323,553334243333,444434434444,553255555455,555333433444,455533443434,443331343344,145351232354,433253434355,434233344453,344533333344,434332234343,244344232424,334333344433,445555555555,434533333344";

  // ------------------------------------------------------------------------
  // 2. Application State
  // ------------------------------------------------------------------------

  const state = {
    sValues: CRITERIA.map((item) => item.defaultS),
    participants: RAW_TESTING_DATA.split(",").map((digits, index) => ({
      name: `Testing ${index + 1}`,
      scores: [...digits].map(Number),
    })),
    answers: Array(CRITERIA.length).fill(0),
    identity: { name: "", nim: "", major: "" },
    step: -1, // -1: landing & identity, 0..3: quiz sections, 4: result
    isAdmin: false,
    adminTab: 0,
    showMissing: false,
    errorMessage: "",
    mobileMenuOpen: false,
  };

  // ------------------------------------------------------------------------
  // 3. SWARA & SAW Calculation Engine
  // ------------------------------------------------------------------------

  function calculateSwara() {
    const count = state.participants.length || 1;
    const averages = CRITERIA.map(
      (_, col) =>
        state.participants.reduce((sum, row) => sum + row.scores[col], 0) / count
    );

    const orderedIndices = CRITERIA.map((_, index) => index).sort((a, b) =>
      Math.abs(averages[a] - averages[b]) > 1e-9 ? averages[b] - averages[a] : a - b
    );

    const kValues = [];
    const qValues = [];

    orderedIndices.forEach((criterionIndex, rankIndex) => {
      kValues[rankIndex] = rankIndex ? 1 + state.sValues[criterionIndex] : 1;
      qValues[rankIndex] = rankIndex
        ? qValues[rankIndex - 1] / kValues[rankIndex]
        : 1;
    });

    const sumQ = qValues.reduce((acc, value) => acc + value, 0);
    const weights = Array(CRITERIA.length).fill(0);

    const rows = orderedIndices.map((criterionIndex, rankIndex) => {
      const weight = qValues[rankIndex] / sumQ;
      weights[criterionIndex] = weight;
      return {
        criterionIndex,
        rankIndex,
        avg: averages[criterionIndex],
        k: kValues[rankIndex],
        q: qValues[rankIndex],
        weight,
      };
    });

    return { rows, weights, sumQ };
  }

  function calculateSaw(extraAnswers) {
    const { weights } = calculateSwara();
    const list = extraAnswers
      ? [...state.participants, { name: "Kamu", scores: extraAnswers, isCurrentUser: true }]
      : state.participants;

    const scored = list.map((participant) => ({
      name: participant.name,
      isCurrentUser: Boolean(participant.isCurrentUser),
      score: participant.scores.reduce(
        (total, value, col) => total + (value / MAX_SCORE) * weights[col],
        0
      ),
    }));

    const sorted = [...scored].sort((a, b) => b.score - a.score);
    sorted.forEach((item, idx) => {
      item.rank =
        idx > 0 && Math.abs(item.score - sorted[idx - 1].score) < 1e-12
          ? sorted[idx - 1].rank
          : idx + 1;
    });

    return { sorted, weights };
  }

  // ------------------------------------------------------------------------
  // 4. Utilities & SVG Icons
  // ------------------------------------------------------------------------

  const formatNum = (value, decimals = 4) => Number(value).toFixed(decimals);

  const escapeHtml = (value) =>
    String(value).replace(/[<>&"]/g, (char) => `&#${char.charCodeAt(0)};`);

  const byId = (id) => document.getElementById(id);

  const ICONS = {
    logo: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/></svg>`,
    sparkle: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2L12 3z"/></svg>`,
    arrowRight: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="M12 5l7 7-7 7"/></svg>`,
    arrowLeft: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5"/><path d="M12 19l-7-7 7-7"/></svg>`,
    menu: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>`,
    alert: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 8v4"/><path d="M12 16h.01"/></svg>`,
    code: `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>`,
    book: `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>`,
    palette: `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><circle cx="13.5" cy="6.5" r=".5" fill="currentColor"/><circle cx="17.5" cy="10.5" r=".5" fill="currentColor"/><circle cx="8.5" cy="7.5" r=".5" fill="currentColor"/><circle cx="6.5" cy="12.5" r=".5" fill="currentColor"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.9 0 1.6-.7 1.6-1.6 0-.4-.2-.8-.4-1.1-.3-.3-.4-.7-.4-1.1 0-.9.7-1.6 1.6-1.6H16c3.3 0 6-2.7 6-6 0-4.9-4.5-8.6-10-8.6z"/></svg>`,
    users: `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`,
    briefcase: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>`,
    heart: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21.3l7.8-7.8 1-1.1a5.5 5.5 0 0 0 0-7.8z"/></svg>`,
  };

  const SECTION_ICONS = [ICONS.users, ICONS.code, ICONS.briefcase, ICONS.heart];

  // ------------------------------------------------------------------------
  // 5. Renderers
  // ------------------------------------------------------------------------

  function renderNavbar() {
    const navAction = state.isAdmin
      ? `<button class="btn btn-sm btn-admin-desktop" type="button" data-action="go-quiz">Kembali ke Tes</button>`
      : `<button class="btn btn-sm btn-admin-desktop" type="button" data-action="go-admin">Mode Admin</button>`;

    const navLinks = state.isAdmin
      ? `
        <button class="nav-link" type="button" data-action="go-quiz">Kuesioner</button>
        <button class="nav-link is-active" type="button" data-action="go-admin">Panel Admin</button>
      `
      : `
        <button class="nav-link ${state.step < 0 ? "is-active" : ""}" type="button" data-action="go-home">Beranda</button>
        <button class="nav-link" type="button" data-action="scroll-program">Pilar Divisi</button>
        <button class="nav-link ${state.step >= 0 && state.step < SECTIONS.length ? "is-active" : ""}" type="button" data-action="scroll-form">Isi Kuesioner</button>
      `;

    byId("navbar").innerHTML = `
      <a class="brand" data-action="go-home">
        <span class="brand-mark">${ICONS.logo}</span>
        <span>DivisiFit</span>
      </a>
      <nav class="nav-links" aria-label="Navigasi utama">
        ${navLinks}
      </nav>
      <div class="nav-actions">
        ${navAction}
        <button class="nav-menu-btn" type="button" aria-label="Menu" data-action="toggle-menu">
          ${ICONS.menu}
        </button>
      </div>
    `;

    // Render or toggle mobile drawer right below navbar
    let drawer = byId("mobileDrawer");
    if (!drawer) {
      drawer = document.createElement("div");
      drawer.id = "mobileDrawer";
      drawer.className = "mobile-drawer";
      byId("navbar").insertAdjacentElement("afterend", drawer);
    }

    drawer.className = `mobile-drawer${state.mobileMenuOpen ? " is-open" : ""}`;
    drawer.innerHTML = `
      ${navLinks}
      ${
        state.isAdmin
          ? `<button class="btn btn-sm" type="button" data-action="go-quiz">Kembali ke Tes</button>`
          : `<button class="btn btn-sm" type="button" data-action="go-admin">Mode Admin</button>`
      }
    `;
  }

  function renderIdentityView() {
    const majorOptions = ["", ...MAJORS]
      .map(
        (major) =>
          `<option value="${escapeHtml(major)}" ${major === state.identity.major ? "selected" : ""}>${
            major ? escapeHtml(major) : "Pilih jurusan"
          }</option>`
      )
      .join("");

    const alertHtml = state.errorMessage
      ? `<div class="alert-banner">${ICONS.alert}<span>${escapeHtml(state.errorMessage)}</span></div>`
      : "";

    const programCardsHtml = SECTIONS.map(
      (section, index) => `
        <article class="program-card ${section.accent}">
          <div class="program-icon-ring">${SECTION_ICONS[index]}</div>
          <h3>${escapeHtml(section.title)}</h3>
          <p>${escapeHtml(section.subtitle)}</p>
        </article>
      `
    ).join("");

    return `
      <section class="hero-grid">
        <div class="hero-copy">
          <span class="pill-badge">${ICONS.sparkle} SPK Fasilkom · Metode SWARA &amp; SAW</span>
          <h1 class="hero-title">
            Temukan Divisi untuk <span class="accent">Masa Depanmu.</span>
          </h1>
          <p class="hero-subtitle">
            Bingung pilih divisi organisasi yang paling pas? Jawab 12 pernyataan singkat secara jujur dan dapatkan rekomendasi divisi terbaik sesuai minat dan potensimu.
          </p>
          <div class="hero-cta-row">
            <button class="btn" type="button" data-action="scroll-form">
              <span>Mulai Sekarang</span>
              ${ICONS.arrowRight}
            </button>
            <button class="btn btn-ghost" type="button" data-action="scroll-program">
              Lihat 4 Pilar
            </button>
          </div>
        </div>

        <div class="hero-mosaic-wrap" aria-hidden="true">
          <div class="deco-cap">${ICONS.sparkle} 8 Divisi Fasilkom</div>
          <span class="deco-dot deco-dot-blue"></span>
          <span class="deco-dot deco-dot-gold"></span>
          <span class="deco-ring"></span>
          <div class="hero-mosaic">
            <div class="mosaic-tile tile-slate">
              <div class="mosaic-icon">${ICONS.code}</div>
              <div>
                <div class="mosaic-label">Teknologi</div>
                <div class="mosaic-sub">Dev &amp; Infra</div>
              </div>
            </div>
            <div class="mosaic-tile tile-mint">
              <div class="mosaic-icon">${ICONS.book}</div>
              <div>
                <div class="mosaic-label">Akademik</div>
                <div class="mosaic-sub">Riset &amp; Tutor</div>
              </div>
            </div>
            <div class="mosaic-tile tile-yellow">
              <div class="mosaic-icon">${ICONS.palette}</div>
              <div>
                <div class="mosaic-label">Media Kreatif</div>
                <div class="mosaic-sub">Desain &amp; Konten</div>
              </div>
            </div>
            <div class="mosaic-tile tile-lavender">
              <div class="mosaic-icon">${ICONS.users}</div>
              <div>
                <div class="mosaic-label">Humas &amp; PSDM</div>
                <div class="mosaic-sub">Relasi &amp; Tim</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section class="card identity-card" id="identitasCard">
        <div class="identity-head">
          <div>
            <h2>Isi Data Diri Terlebih Dahulu</h2>
            <p>Lengkapi identitas singkat sebelum masuk ke bagian kuesioner.</p>
          </div>
          <span class="pill-badge">4 Bagian · ±2 Menit</span>
        </div>

        ${alertHtml}

        <div class="form-grid">
          <div class="field-group">
            <label class="field-label" for="inputName">Nama Lengkap</label>
            <input
              class="field-input ${state.showMissing && !state.identity.name ? "is-invalid" : ""}"
              id="inputName"
              type="text"
              placeholder="Contoh: Nadia Putri"
              value="${escapeHtml(state.identity.name)}"
            >
          </div>

          <div class="field-group">
            <label class="field-label" for="inputNim">NIM</label>
            <input
              class="field-input ${state.showMissing && !state.identity.nim ? "is-invalid" : ""}"
              id="inputNim"
              type="text"
              inputmode="numeric"
              placeholder="Contoh: 09021182429001"
              value="${escapeHtml(state.identity.nim)}"
            >
          </div>

          <div class="field-group">
            <label class="field-label" for="inputMajor">Jurusan</label>
            <select
              class="field-input ${state.showMissing && !state.identity.major ? "is-invalid" : ""}"
              id="inputMajor"
            >
              ${majorOptions}
            </select>
          </div>
        </div>

        <div class="action-row">
          <p style="font-size: 13px;">Data hanya digunakan untuk menampilkan hasil keputusanmu.</p>
          <button class="btn" type="button" data-action="start-quiz">
            <span>Mulai Kuesioner</span>
            ${ICONS.arrowRight}
          </button>
        </div>
      </section>

      <section id="programSection">
        <div class="section-header">
          <h2>4 Pilar Penilaian Kami</h2>
          <p>Setiap pernyataan dirancang untuk memetakan minatmu ke delapan divisi utama organisasi Fasilkom.</p>
        </div>
        <div class="program-grid">
          ${programCardsHtml}
        </div>
      </section>
    `;
  }

  function renderQuizView() {
    const section = SECTIONS[state.step];
    const progressPercent = Math.round(((state.step + 1) / SECTIONS.length) * 100);
    const alertHtml = state.errorMessage
      ? `<div class="alert-banner">${ICONS.alert}<span>${escapeHtml(state.errorMessage)}</span></div>`
      : "";

    const questionsHtml = section.indices
      .map((criterionIndex, localIdx) => {
        const criterion = CRITERIA[criterionIndex];
        const isMissing = state.showMissing && !state.answers[criterionIndex];

        const optionsHtml = LIKERT_LABELS.map((label, valueIndex) => {
          const scoreValue = valueIndex + 1;
          const isChecked = state.answers[criterionIndex] === scoreValue;
          return `
            <label class="likert-option ${isMissing ? "is-missing" : ""}">
              <input
                type="radio"
                name="q${criterionIndex}"
                value="${scoreValue}"
                ${isChecked ? "checked" : ""}
                data-question="${criterionIndex}"
              >
              <strong>${scoreValue}</strong>
              <small>${escapeHtml(label)}</small>
            </label>
          `;
        }).join("");

        return `
          <div class="question-item">
            <div class="question-top">
              <span class="question-num">${String(localIdx + 1).padStart(2, "0")}</span>
              <p class="question-text">${escapeHtml(criterion.text)}</p>
            </div>
            <div class="likert-group">${optionsHtml}</div>
          </div>
        `;
      })
      .join("");

    const isLastStep = state.step === SECTIONS.length - 1;

    return `
      <div class="quiz-wrap">
        <div class="quiz-header">
          <div class="quiz-meta">
            <span class="pill-badge">${ICONS.sparkle} Bagian ${state.step + 1} dari ${SECTIONS.length}</span>
            <span style="font-size: 13px; font-weight: 700; color: var(--text-muted);">${progressPercent}% progres</span>
          </div>
          <h1>${escapeHtml(section.title)}</h1>
          <p>${escapeHtml(section.subtitle)}</p>
          <div class="progress-track">
            <i class="progress-fill" style="width: ${progressPercent}%"></i>
          </div>
        </div>

        ${alertHtml}

        <div class="card">
          ${questionsHtml}
        </div>

        <div class="action-row">
          <button class="btn btn-ghost" type="button" data-action="prev-step">
            ${ICONS.arrowLeft}
            <span>Kembali</span>
          </button>
          <button class="btn" type="button" data-action="next-step">
            <span>${isLastStep ? "Lihat Keputusan" : "Lanjut"}</span>
            ${ICONS.arrowRight}
          </button>
        </div>
      </div>
    `;
  }

  function renderResultView() {
    const { sorted, weights } = calculateSaw(state.answers);
    const currentResult = sorted.find((item) => item.isCurrentUser);

    const divisionRanking = CRITERIA.slice(0, 8)
      .map((criterion, index) => ({
        division: criterion.division,
        score: state.answers[index],
        weight: weights[index],
      }))
      .sort((a, b) => b.score - a.score || b.weight - a.weight);

    const topDivision = divisionRanking[0];

    const divisionBarsHtml = divisionRanking
      .map(
        (item, index) => `
          <div class="division-row ${index === 0 ? "is-top" : ""}">
            <span class="division-name">${escapeHtml(item.division)}</span>
            <span class="division-bar">
              <i style="width: ${(item.score / MAX_SCORE) * 100}%"></i>
            </span>
            <span class="division-score">${item.score}/5</span>
          </div>
        `
      )
      .join("");

    return `
      <div class="quiz-wrap">
        <div class="quiz-header">
          <div class="quiz-meta">
            <span class="pill-badge">${ICONS.sparkle} Analisis Selesai</span>
            <span style="font-size: 13px; font-weight: 700; color: var(--fun-emerald);">100% Lengkap</span>
          </div>
          <h1>Hasil Keputusan Divisi</h1>
          <div class="progress-track">
            <i class="progress-fill" style="width: 100%"></i>
          </div>
        </div>

        <div class="card result-hero">
          <div class="student-chip">
            ${escapeHtml(state.identity.name)} · ${escapeHtml(state.identity.nim)} · ${escapeHtml(state.identity.major)}
          </div>
          <p style="font-weight: 600; color: var(--text-body);">Divisi yang paling cocok buat kamu</p>
          <div class="result-division">${escapeHtml(topDivision.division)}</div>
          <p>
            Berdasarkan jawabanmu, minat terkuatmu mengarah ke divisi ini.
            Alternatif terdekat: <strong>${escapeHtml(divisionRanking[1].division)}</strong> dan
            <strong>${escapeHtml(divisionRanking[2].division)}</strong>.
          </p>

          <div class="result-summary-grid">
            <div class="summary-tile">
              <strong>${formatNum(currentResult.score, 3)}</strong>
              <span>Skor Akhir (SAW)</span>
            </div>
            <div class="summary-tile">
              <strong>#${currentResult.rank}</strong>
              <span>Peringkat vs ${state.participants.length} Data Testing</span>
            </div>
            <div class="summary-tile">
              <strong>${topDivision.score} / 5</strong>
              <span>Skor Minat Divisi Utama</span>
            </div>
          </div>
        </div>

        <div class="card">
          <h2>Kecocokan dengan Tiap Divisi</h2>
          <p>Diurutkan berdasarkan skor minat tertinggi dan bobot prioritas SWARA.</p>
          <div class="division-list">${divisionBarsHtml}</div>
        </div>

        <div class="action-row">
          <button class="btn btn-ghost" type="button" data-action="reset-quiz">
            ${ICONS.arrowLeft}
            <span>Isi Ulang Kuesioner</span>
          </button>
          <button class="btn" type="button" data-action="go-home">
            <span>Kembali ke Beranda</span>
          </button>
        </div>
      </div>
    `;
  }

  function renderAdminView() {
    const tabs = ["Bobot SWARA", "Data Testing", "Hasil Ranking Data Testing"];
    const tabsHtml = tabs
      .map(
        (label, index) => `
          <button
            class="admin-tab ${state.adminTab === index ? "is-active" : ""}"
            type="button"
            data-admin-tab="${index}"
          >${escapeHtml(label)}</button>
        `
      )
      .join("");

    let tabBody = "";

    if (state.adminTab === 0) {
      const { rows, sumQ } = calculateSwara();
      const rowsHtml = rows
        .map(
          (row) => `
            <tr>
              <td>${row.rankIndex + 1}</td>
              <td><code>${CRITERIA[row.criterionIndex].code}</code></td>
              <td>${escapeHtml(CRITERIA[row.criterionIndex].division)}</td>
              <td class="num">${formatNum(row.avg)}</td>
              <td class="num">
                ${
                  row.rankIndex
                    ? `<input
                        class="table-input is-weight"
                        type="number"
                        step="0.05"
                        min="0"
                        value="${state.sValues[row.criterionIndex]}"
                        data-s-index="${row.criterionIndex}"
                      >`
                    : "–"
                }
              </td>
              <td class="num">${formatNum(row.k, 2)}</td>
              <td class="num">${formatNum(row.q)}</td>
              <td class="num"><strong>${formatNum(row.weight)}</strong></td>
            </tr>
          `
        )
        .join("");

      tabBody = `
        <div class="card">
          <div class="formula-bar">
            <span>Urutan berdasarkan rata-rata skor data testing:</span>
            <code>k = s + 1</code>
            <code>q = q(j−1) ÷ k</code>
            <code>w = q ÷ Σq</code>
          </div>
          <div class="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Kode</th>
                  <th>Divisi</th>
                  <th class="num">Rata-rata</th>
                  <th class="num">s(j)</th>
                  <th class="num">k</th>
                  <th class="num">q</th>
                  <th class="num">w</th>
                </tr>
              </thead>
              <tbody>
                ${rowsHtml}
              </tbody>
              <tfoot>
                <tr>
                  <th colspan="6" class="num">Total</th>
                  <th class="num">${formatNum(sumQ)}</th>
                  <th class="num">1.0000</th>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      `;
    } else if (state.adminTab === 1) {
      const headersHtml = CRITERIA.map((c) => `<th class="num">${c.code}</th>`).join("");
      const rowsHtml = state.participants
        .map(
          (participant, rowIndex) => `
            <tr>
              <td>
                <input
                  class="table-input is-name"
                  type="text"
                  value="${escapeHtml(participant.name)}"
                  data-p-name="${rowIndex}"
                >
              </td>
              ${participant.scores
                .map(
                  (score, colIndex) => `
                    <td>
                      <input
                        class="table-input is-score"
                        type="number"
                        min="1"
                        max="5"
                        value="${score}"
                        data-p-row="${rowIndex}"
                        data-p-col="${colIndex}"
                      >
                    </td>
                  `
                )
                .join("")}
              <td>
                <button
                  class="btn btn-sm btn-soft-danger"
                  type="button"
                  title="Hapus baris"
                  data-delete-row="${rowIndex}"
                >×</button>
              </td>
            </tr>
          `
        )
        .join("");

      tabBody = `
        <div class="card">
          <div class="action-row" style="margin: 0 0 14px;">
            <p>Total data pembanding: <strong>${state.participants.length} responden</strong></p>
            <button class="btn btn-sm" type="button" data-action="add-testing-row">+ Tambah Baris</button>
          </div>
          <div class="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>Nama</th>
                  ${headersHtml}
                  <th></th>
                </tr>
              </thead>
              <tbody>${rowsHtml}</tbody>
            </table>
          </div>
        </div>
      `;
    } else {
      const { sorted } = calculateSaw();
      const rowsHtml = sorted
        .map(
          (item) => `
            <tr>
              <td><span class="rank-pill">#${item.rank}</span></td>
              <td>${escapeHtml(item.name)}</td>
              <td class="num"><strong>${formatNum(item.score)}</strong></td>
            </tr>
          `
        )
        .join("");

      tabBody = `
        <div class="card">
          <div class="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>Rank</th>
                  <th>Nama</th>
                  <th class="num">Skor V (SAW)</th>
                </tr>
              </thead>
              <tbody>${rowsHtml}</tbody>
            </table>
          </div>
        </div>
      `;
    }

    return `
      <div>
        <div class="quiz-header">
          <span class="pill-badge">${ICONS.sparkle} Panel Konfigurasi SPK</span>
          <h1>Mode Admin</h1>
          <p>Atur bobot SWARA dan data pembanding (testing). Skor peserta dihitung terhadap data testing ini.</p>
        </div>
        <div class="admin-tabs">${tabsHtml}</div>
        ${tabBody}
      </div>
    `;
  }

  function renderFooter() {
    byId("footer").innerHTML = state.isAdmin
      ? `<a data-action="go-quiz">← Kembali ke kuesioner peserta</a>`
      : `DivisiFit · Sistem Pendukung Keputusan Fasilkom · <a data-action="go-admin">Mode admin</a>`;
  }

  function render() {
    const appShell = byId("appShell");
    appShell.className = `app-shell${state.isAdmin ? " is-admin" : ""}`;

    renderNavbar();
    renderFooter();

    if (state.isAdmin) {
      byId("view").innerHTML = renderAdminView();
    } else if (state.step < 0) {
      byId("view").innerHTML = renderIdentityView();
    } else if (state.step < SECTIONS.length) {
      byId("view").innerHTML = renderQuizView();
    } else {
      byId("view").innerHTML = renderResultView();
    }
  }

  // ------------------------------------------------------------------------
  // 6. Actions & Event Delegation
  // ------------------------------------------------------------------------

  function syncIdentityFromInputs() {
    const nameEl = byId("inputName");
    const nimEl = byId("inputNim");
    const majorEl = byId("inputMajor");
    if (nameEl) state.identity.name = nameEl.value;
    if (nimEl) state.identity.nim = nimEl.value;
    if (majorEl) state.identity.major = majorEl.value;
  }

  function handleStartQuiz() {
    syncIdentityFromInputs();
    state.identity.name = state.identity.name.trim();
    state.identity.nim = state.identity.nim.trim();

    if (!state.identity.name || !state.identity.nim || !state.identity.major) {
      state.showMissing = true;
      state.errorMessage = "Nama lengkap, NIM, dan jurusan wajib diisi sebelum memulai kuesioner.";
      render();
      byId("identitasCard")?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }

    state.showMissing = false;
    state.errorMessage = "";
    state.step = 0;
    render();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleNextStep() {
    const missing = SECTIONS[state.step].indices.some((index) => !state.answers[index]);
    if (missing) {
      state.showMissing = true;
      state.errorMessage = "Masih ada pernyataan yang belum diisi. Pilih angka 1–5 pada semua poin.";
      render();
      return;
    }

    state.showMissing = false;
    state.errorMessage = "";
    state.step += 1;
    render();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handlePrevStep() {
    state.showMissing = false;
    state.errorMessage = "";
    state.step -= 1;
    render();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleResetQuiz() {
    state.answers = Array(CRITERIA.length).fill(0);
    state.identity = { name: "", nim: "", major: "" };
    state.step = -1;
    state.showMissing = false;
    state.errorMessage = "";
    render();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function scrollOrNavigateHome(targetId) {
    state.mobileMenuOpen = false;
    if (state.isAdmin) {
      location.hash = "";
    }
    if (state.step >= 0) {
      state.step = -1;
      state.errorMessage = "";
      state.showMissing = false;
      render();
    } else {
      renderNavbar();
    }
    if (targetId) {
      requestAnimationFrame(() => {
        byId(targetId)?.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  document.addEventListener("click", (event) => {
    const actionEl = event.target.closest("[data-action]");
    if (actionEl) {
      const action = actionEl.dataset.action;
      if (action === "go-admin") {
        state.mobileMenuOpen = false;
        location.hash = "admin";
      } else if (action === "go-quiz") {
        state.mobileMenuOpen = false;
        location.hash = "";
      } else if (action === "go-home") {
        scrollOrNavigateHome(null);
      } else if (action === "scroll-program") {
        scrollOrNavigateHome("programSection");
      } else if (action === "scroll-form") {
        scrollOrNavigateHome("identitasCard");
      } else if (action === "toggle-menu") {
        state.mobileMenuOpen = !state.mobileMenuOpen;
        renderNavbar();
      } else if (action === "start-quiz") {
        handleStartQuiz();
      } else if (action === "next-step") {
        handleNextStep();
      } else if (action === "prev-step") {
        handlePrevStep();
      } else if (action === "reset-quiz") {
        handleResetQuiz();
      } else if (action === "add-testing-row") {
        state.participants.push({
          name: `Testing ${state.participants.length + 1}`,
          scores: Array(CRITERIA.length).fill(3),
        });
        render();
      }
      return;
    }

    const tabEl = event.target.closest("[data-admin-tab]");
    if (tabEl) {
      state.adminTab = Number(tabEl.dataset.adminTab);
      render();
      return;
    }

    const deleteEl = event.target.closest("[data-delete-row]");
    if (deleteEl) {
      const rowIndex = Number(deleteEl.dataset.deleteRow);
      state.participants.splice(rowIndex, 1);
      render();
    }
  });

  document.addEventListener("change", (event) => {
    const target = event.target;

    if (target.dataset.question !== undefined) {
      const qIndex = Number(target.dataset.question);
      state.answers[qIndex] = Number(target.value);
      const group = target.closest(".likert-group");
      if (group) {
        group.querySelectorAll(".likert-option.is-missing").forEach((el) => {
          el.classList.remove("is-missing");
        });
      }
      return;
    }

    if (target.dataset.sIndex !== undefined) {
      const sIndex = Number(target.dataset.sIndex);
      state.sValues[sIndex] = Math.max(0, Number(target.value) || 0);
      render();
      return;
    }

    if (target.id === "inputMajor") {
      syncIdentityFromInputs();
    }
  });

  document.addEventListener("input", (event) => {
    const target = event.target;

    if (target.id === "inputName" || target.id === "inputNim") {
      syncIdentityFromInputs();
      return;
    }

    if (target.dataset.pName !== undefined) {
      const rowIndex = Number(target.dataset.pName);
      state.participants[rowIndex].name = target.value;
      return;
    }

    if (target.dataset.pRow !== undefined && target.dataset.pCol !== undefined) {
      const rowIndex = Number(target.dataset.pRow);
      const colIndex = Number(target.dataset.pCol);
      const clamped = Math.min(MAX_SCORE, Math.max(1, Number(target.value) || 1));
      state.participants[rowIndex].scores[colIndex] = clamped;
    }
  });

  function handleHashChange() {
    state.isAdmin = location.hash === "#admin";
    state.mobileMenuOpen = false;
    render();
  }

  window.addEventListener("hashchange", handleHashChange);
  handleHashChange();
})();
