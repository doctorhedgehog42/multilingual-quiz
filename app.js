(() => {
  const { t, pickBilingual } = window.I18N;
  const Store = window.QuizStore;
  const AudioFX = window.QuizAudio;

  const SHAPES = ['▲', '◆', '●', '■'];
  const AVATARS = ['🦊', '🦉', '🐻', '🐸', '🦁', '🐼'];

  const state = {
    uiLang: 'en',
    displayMode: 'en', // 'en' | 'lv' | 'both'
    tab: 'play',       // 'play' | 'studio'
    screen: 'lobby',   // 'lobby' | 'game' | 'podium'
    quizzes: Store.loadAll(),
    selectedQuizId: null,
    editingQuizId: null,
    timerSeconds: 20,
    players: [
      { id: 1, name: 'Player 1', avatar: '🦊', lang: 'en', score: 0, streak: 0 },
      { id: 2, name: 'Spēlētājs 2', avatar: '🦉', lang: 'lv', score: 0, streak: 0 }
    ],
    game: null,
    timerHandle: null
  };

  // DOM Elements
  const mainView = document.getElementById('main-view');
  const tabPlay = document.getElementById('tab-play');
  const tabStudio = document.getElementById('tab-studio');
  const btnSound = document.getElementById('btn-sound');
  const toastEl = document.getElementById('toast');

  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  let toastTimer = null;
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('is-visible'), 2400);
  }

  function tr(key, vars) {
    return t(state.uiLang, key, vars);
  }

  function getSelectedQuiz() {
    return state.quizzes.find((q) => q.id === state.selectedQuizId) || state.quizzes[0];
  }

  function getEditingQuiz() {
    return state.quizzes.find((q) => q.id === state.editingQuizId) || state.quizzes[0];
  }

  function clearGameTimer() {
    if (state.timerHandle) {
      clearInterval(state.timerHandle);
      state.timerHandle = null;
    }
  }

  function syncTopbar() {
    document.getElementById('app-title').textContent = tr('appTitle');
    document.getElementById('app-subtitle').textContent = tr('appSubtitle');
    tabPlay.textContent = tr('navPlay');
    tabStudio.textContent = tr('navStudio');

    tabPlay.classList.toggle('is-active', state.tab === 'play');
    tabStudio.classList.toggle('is-active', state.tab === 'studio');

    document.querySelectorAll('.lang-btn').forEach((btn) => {
      const lang = btn.dataset.lang;
      btn.classList.toggle('is-active', state.displayMode === lang);
    });

    btnSound.textContent = AudioFX.isEnabled() ? '🔊' : '🔇';
    btnSound.setAttribute('aria-pressed', String(AudioFX.isEnabled()));
  }

  function setLanguage(mode) {
    if (mode === 'en' || mode === 'lv') {
      state.uiLang = mode;
      state.displayMode = mode;
    } else if (mode === 'both') {
      state.displayMode = 'both';
    }
    if (state.screen === 'game' && state.game) {
      // Allow live manual override on the current question without resetting progress
      state.game.manualLangOverride = state.displayMode;
    }
    syncTopbar();
    render();
  }

  // --- LOBBY ---
  function renderLobby() {
    const selected = getSelectedQuiz();
    state.selectedQuizId = selected ? selected.id : null;

    const quizCardsHtml = state.quizzes.map((q) => {
      const title = pickBilingual(q.title, state.displayMode);
      const desc = pickBilingual(q.description, state.displayMode);
      const isSel = selected && q.id === selected.id;
      return `
        <div class="quiz-item ${isSel ? 'is-selected' : ''}" data-select-quiz="${esc(q.id)}">
          <div>
            <h3 class="quiz-item-title">${esc(title.primary)}</h3>
            ${title.secondary ? `<div class="muted" style="margin-bottom:4px;">${esc(title.secondary)}</div>` : ''}
            <div class="quiz-item-meta">
              <span>${esc(desc.primary)}</span>
              <span class="pill">${esc(tr('questionsCount', { n: q.questions.length }))}</span>
            </div>
          </div>
          <button type="button" class="btn btn-secondary btn-sm" data-edit-quiz="${esc(q.id)}">✏️</button>
        </div>
      `;
    }).join('');

    const playerRowsHtml = state.players.map((p, idx) => `
      <div class="player-row">
        <span class="player-avatar">${p.avatar}</span>
        <input
          type="text"
          class="input"
          value="${esc(p.name)}"
          placeholder="${esc(tr('playerNamePlaceholder'))}"
          data-player-name="${idx}"
        />
        <select class="select player-lang-select" data-player-lang="${idx}" aria-label="Player language">
          <option value="auto" ${p.lang === 'auto' ? 'selected' : ''}>${esc(tr('followGlobal'))}</option>
          <option value="en" ${p.lang === 'en' ? 'selected' : ''}>${esc(tr('englishOnly'))}</option>
          <option value="lv" ${p.lang === 'lv' ? 'selected' : ''}>${esc(tr('latvianOnly'))}</option>
          <option value="both" ${p.lang === 'both' ? 'selected' : ''}>${esc(tr('bothLangs'))}</option>
        </select>
        ${state.players.length > 1
          ? `<button type="button" class="btn btn-danger btn-sm" data-remove-player="${idx}" aria-label="Remove player">✕</button>`
          : ''}
      </div>
    `).join('');

    mainView.innerHTML = `
      <div class="lobby-grid">
        <section class="card">
          <div class="section-header">
            <div>
              <h2 class="section-title">${esc(tr('chooseQuiz'))}</h2>
              <p class="muted" style="margin:4px 0 0;">${esc(tr('chooseQuizHint'))}</p>
            </div>
            <button type="button" id="btn-go-studio" class="btn btn-secondary btn-sm">${esc(tr('newQuiz'))}</button>
          </div>
          <div class="quiz-list">${quizCardsHtml}</div>
        </section>

        <section class="card">
          <div class="section-header">
            <div>
              <h2 class="section-title">${esc(tr('playersTitle'))}</h2>
              <p class="muted" style="margin:4px 0 0;">${esc(tr('playersHint'))}</p>
            </div>
          </div>

          <div class="player-rows">${playerRowsHtml}</div>

          <div style="display:flex; justify-content:space-between; align-items:center; gap:10px; flex-wrap:wrap; margin-bottom:16px;">
            ${state.players.length < 6
              ? `<button type="button" id="btn-add-player" class="btn btn-secondary btn-sm">${esc(tr('addPlayer'))}</button>`
              : '<span></span>'}
            <label style="display:flex; align-items:center; gap:8px; font-size:13px; font-weight:700; color:var(--text-muted);">
              <span>${esc(tr('timerLabel'))}</span>
              <select id="timer-select" class="select" style="width:auto;">
                <option value="0" ${state.timerSeconds === 0 ? 'selected' : ''}>${esc(tr('noTimer'))}</option>
                <option value="15" ${state.timerSeconds === 15 ? 'selected' : ''}>15s</option>
                <option value="20" ${state.timerSeconds === 20 ? 'selected' : ''}>20s</option>
                <option value="30" ${state.timerSeconds === 30 ? 'selected' : ''}>30s</option>
              </select>
            </label>
          </div>

          <button type="button" id="btn-start-game" class="btn btn-primary" style="width:100%; padding:13px 18px; font-size:16px;">
            ${esc(tr('startGame'))} →
          </button>
        </section>
      </div>
    `;

    mainView.querySelectorAll('[data-select-quiz]').forEach((el) => {
      el.addEventListener('click', (e) => {
        if (e.target.closest('[data-edit-quiz]')) return;
        state.selectedQuizId = el.dataset.selectQuiz;
        renderLobby();
      });
    });

    mainView.querySelectorAll('[data-edit-quiz]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        state.tab = 'studio';
        state.editingQuizId = btn.dataset.editQuiz;
        syncTopbar();
        render();
      });
    });

    document.getElementById('btn-go-studio').addEventListener('click', () => {
      createNewQuizInStudio();
    });

    mainView.querySelectorAll('[data-player-name]').forEach((inp) => {
      inp.addEventListener('input', () => {
        const i = Number(inp.dataset.playerName);
        state.players[i].name = inp.value;
      });
    });

    mainView.querySelectorAll('[data-player-lang]').forEach((sel) => {
      sel.addEventListener('change', () => {
        const i = Number(sel.dataset.playerLang);
        state.players[i].lang = sel.value;
      });
    });

    mainView.querySelectorAll('[data-remove-player]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const i = Number(btn.dataset.removePlayer);
        state.players.splice(i, 1);
        renderLobby();
      });
    });

    const addPlayerBtn = document.getElementById('btn-add-player');
    if (addPlayerBtn) {
      addPlayerBtn.addEventListener('click', () => {
        const n = state.players.length + 1;
        state.players.push({
          id: Date.now(),
          name: `Player ${n}`,
          avatar: AVATARS[(n - 1) % AVATARS.length],
          lang: 'auto',
          score: 0,
          streak: 0
        });
        renderLobby();
      });
    }

    document.getElementById('timer-select').addEventListener('change', (e) => {
      state.timerSeconds = Number(e.target.value);
    });

    document.getElementById('btn-start-game').addEventListener('click', startGame);
  }

  // --- GAME LOOP ---
  function startGame() {
    const quiz = getSelectedQuiz();
    const validQuestions = (quiz ? quiz.questions : []).filter((q) => {
      return (q.prompt.en && q.prompt.en.trim()) || (q.prompt.lv && q.prompt.lv.trim());
    });

    if (validQuestions.length === 0) {
      showToast(tr('needTwoQuestions'));
      return;
    }

    const players = state.players.map((p, idx) => ({
      ...p,
      name: (p.name || '').trim() || `Player ${idx + 1}`,
      score: 0,
      streak: 0
    }));

    state.game = {
      quiz,
      questions: validQuestions,
      qIndex: 0,
      playerIndex: 0,
      players,
      answered: false,
      chosenIndex: null,
      timedOut: false,
      pointsEarned: 0,
      timeLeft: state.timerSeconds,
      manualLangOverride: null
    };
    state.screen = 'game';
    renderGame();
    beginQuestionTimer();
  }

  function activeQuestionLangMode() {
    const g = state.game;
    if (!g) return state.displayMode;
    if (g.manualLangOverride) return g.manualLangOverride;
    const p = g.players[g.playerIndex];
    if (p && p.lang && p.lang !== 'auto') return p.lang;
    return state.displayMode;
  }

  function beginQuestionTimer() {
    clearGameTimer();
    const g = state.game;
    if (!g || state.timerSeconds <= 0 || g.answered) return;

    g.timeLeft = state.timerSeconds;
    state.timerHandle = setInterval(() => {
      if (!state.game || state.game.answered) {
        clearGameTimer();
        return;
      }
      state.game.timeLeft = Math.max(0, state.game.timeLeft - 0.2);
      const fillEl = document.getElementById('timer-fill');
      if (fillEl) {
        fillEl.style.width = `${(state.game.timeLeft / state.timerSeconds) * 100}%`;
      }
      if (state.game.timeLeft <= 3.1 && Math.abs(state.game.timeLeft % 1) < 0.21 && state.game.timeLeft > 0.2) {
        AudioFX.tick();
      }
      if (state.game.timeLeft <= 0) {
        clearGameTimer();
        handleAnswer(-1, true);
      }
    }, 200);
  }

  function handleAnswer(optionIdx, timedOut = false) {
    const g = state.game;
    if (!g || g.answered) return;
    clearGameTimer();

    g.answered = true;
    g.chosenIndex = optionIdx;
    g.timedOut = timedOut;

    const q = g.questions[g.qIndex];
    const player = g.players[g.playerIndex];
    const isCorrect = !timedOut && optionIdx === q.correctIndex;

    if (isCorrect) {
      const speedBonus = state.timerSeconds > 0
        ? Math.round((g.timeLeft / state.timerSeconds) * 500)
        : 200;
      const streakBonus = player.streak * 100;
      const pts = 500 + speedBonus + streakBonus;
      player.score += pts;
      player.streak += 1;
      g.pointsEarned = pts;
      AudioFX.correct();
    } else {
      player.streak = 0;
      g.pointsEarned = 0;
      AudioFX.wrong();
    }

    renderGame();
  }

  function advanceQuestion() {
    const g = state.game;
    if (!g) return;
    if (g.qIndex + 1 >= g.questions.length) {
      clearGameTimer();
      state.screen = 'podium';
      AudioFX.fanfare();
      renderPodium();
      return;
    }
    g.qIndex += 1;
    g.playerIndex = (g.playerIndex + 1) % g.players.length;
    g.answered = false;
    g.chosenIndex = null;
    g.timedOut = false;
    g.pointsEarned = 0;
    g.manualLangOverride = null;
    renderGame();
    beginQuestionTimer();
  }

  function renderGame() {
    const g = state.game;
    const q = g.questions[g.qIndex];
    const player = g.players[g.playerIndex];
    const qMode = activeQuestionLangMode();

    const promptView = pickBilingual(q.prompt, qMode);
    const anyFallback = promptView.fallback;

    const tilesHtml = q.options.map((opt, idx) => {
      const optView = pickBilingual(opt, qMode);
      let cls = 'answer-tile';
      if (g.answered) {
        if (idx === q.correctIndex) cls += ' is-correct';
        else if (idx === g.chosenIndex) cls += ' is-wrong';
        else cls += ' is-dimmed';
      }
      return `
        <button type="button" class="${cls}" data-color="${idx}" data-answer-idx="${idx}" ${g.answered ? 'disabled' : ''}>
          <span class="tile-shape">${SHAPES[idx]}</span>
          <span class="tile-text">
            <span class="tile-primary">${esc(optView.primary)}</span>
            ${optView.secondary ? `<span class="tile-secondary">${esc(optView.secondary)}</span>` : ''}
          </span>
        </button>
      `;
    }).join('');

    let feedbackHtml = '';
    if (g.answered) {
      const rightOpt = pickBilingual(q.options[q.correctIndex], qMode).primary;
      const isRight = !g.timedOut && g.chosenIndex === q.correctIndex;
      const msg = isRight
        ? tr('correctMsg', { pts: g.pointsEarned })
        : g.timedOut
          ? tr('timeUpMsg', { ans: rightOpt })
          : tr('wrongMsg', { ans: rightOpt });
      const nextLabel = g.qIndex + 1 >= g.questions.length ? tr('finishQuiz') : tr('nextQuestion');
      feedbackHtml = `
        <div class="feedback-bar ${isRight ? 'is-right' : 'is-wrong'}">
          <span>${esc(msg)}</span>
          <button type="button" id="btn-next-q" class="btn btn-primary">${esc(nextLabel)}</button>
        </div>
      `;
    }

    const timerPct = state.timerSeconds > 0 ? (g.timeLeft / state.timerSeconds) * 100 : 100;

    mainView.innerHTML = `
      <section class="card">
        <div class="game-hud">
          <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
            <span class="pill">${esc(tr('questionProgress', { i: g.qIndex + 1, n: g.questions.length }))}</span>
            <span class="turn-banner">
              <span>${player.avatar}</span>
              <span>${esc(tr('turnLabel', { name: player.name }))}</span>
              <span>· ${esc(tr('scoreLabel', { pts: player.score }))}</span>
              ${player.streak > 1 ? `<span>${esc(tr('streakLabel', { s: player.streak }))}</span>` : ''}
            </span>
          </div>
          <div style="display:flex; align-items:center; gap:8px;">
            <span class="pill">${qMode === 'both' ? '🇬🇧 + 🇱🇻' : qMode === 'lv' ? '🇱🇻 LV' : '🇬🇧 EN'}</span>
            <button type="button" id="btn-quit-game" class="btn btn-secondary btn-sm">${esc(tr('quitGame'))}</button>
          </div>
        </div>

        ${state.timerSeconds > 0
          ? `<div class="timer-track"><div id="timer-fill" class="timer-fill" style="width:${timerPct}%"></div></div>`
          : ''}

        <div class="question-box">
          <h2 class="question-main">${esc(promptView.primary)}</h2>
          ${promptView.secondary ? `<p class="question-sub">${esc(promptView.secondary)}</p>` : ''}
          ${anyFallback ? `<p class="muted" style="margin:8px 0 0; font-size:12px;">(${esc(tr('missingTranslationNote'))})</p>` : ''}
        </div>

        <div class="answers-grid">${tilesHtml}</div>
        ${feedbackHtml}
      </section>
    `;

    mainView.querySelectorAll('[data-answer-idx]').forEach((btn) => {
      btn.addEventListener('click', () => handleAnswer(Number(btn.dataset.answerIdx), false));
    });

    document.getElementById('btn-quit-game').addEventListener('click', () => {
      clearGameTimer();
      state.game = null;
      state.screen = 'lobby';
      render();
    });

    const nextBtn = document.getElementById('btn-next-q');
    if (nextBtn) {
      nextBtn.addEventListener('click', advanceQuestion);
    }
  }

  // --- PODIUM ---
  function renderPodium() {
    const sorted = [...state.game.players].sort((a, b) => b.score - a.score);
    const top3 = [sorted[1], sorted[0], sorted[2]].filter(Boolean);

    const podiumOrder = sorted.length >= 2
      ? [
          { p: sorted[1], rank: 2, cls: 'podium-2' },
          { p: sorted[0], rank: 1, cls: 'podium-1' },
          ...(sorted[2] ? [{ p: sorted[2], rank: 3, cls: 'podium-3' }] : [])
        ]
      : [{ p: sorted[0], rank: 1, cls: 'podium-1' }];

    const barsHtml = podiumOrder.map((item) => `
      <div class="podium-col">
        <div style="font-size:26px;">${item.p.avatar}</div>
        <div style="font-weight:800; font-size:14px;">${esc(item.p.name)}</div>
        <div class="muted" style="font-size:13px;">${esc(tr('scoreLabel', { pts: item.p.score }))}</div>
        <div class="podium-block ${item.cls}">#${item.rank}</div>
      </div>
    `).join('');

    const rowsHtml = sorted.map((p, idx) => `
      <div class="leaderboard-row">
        <span>#${idx + 1} ${p.avatar} ${esc(p.name)}</span>
        <span>${esc(tr('scoreLabel', { pts: p.score }))}</span>
      </div>
    `).join('');

    mainView.innerHTML = `
      <section class="card podium-wrap">
        <h2 class="section-title" style="font-size:26px;">🏆 ${esc(tr('podiumTitle'))}</h2>
        <div class="podium-bars">${barsHtml}</div>
        <div class="leaderboard-list">${rowsHtml}</div>
        <div style="display:flex; justify-content:center; gap:10px; flex-wrap:wrap;">
          <button type="button" id="btn-play-again" class="btn btn-primary">${esc(tr('playAgain'))}</button>
          <button type="button" id="btn-back-lobby" class="btn btn-secondary">${esc(tr('backLobby'))}</button>
        </div>
      </section>
    `;

    document.getElementById('btn-play-again').addEventListener('click', startGame);
    document.getElementById('btn-back-lobby').addEventListener('click', () => {
      state.screen = 'lobby';
      state.game = null;
      render();
    });
  }

  // --- QUIZ STUDIO ---
  function createNewQuizInStudio() {
    const fresh = Store.createBlankQuiz();
    state.quizzes.unshift(fresh);
    Store.saveAll(state.quizzes);
    state.tab = 'studio';
    state.editingQuizId = fresh.id;
    state.selectedQuizId = fresh.id;
    syncTopbar();
    render();
  }

  function renderStudio() {
    const quiz = getEditingQuiz();
    if (!quiz) return;
    state.editingQuizId = quiz.id;

    const sidebarHtml = state.quizzes.map((q) => {
      const title = pickBilingual(q.title, state.displayMode);
      return `
        <div class="quiz-item ${q.id === quiz.id ? 'is-selected' : ''}" data-studio-pick="${esc(q.id)}" style="padding:10px 12px;">
          <div>
            <div style="font-weight:800; font-size:14px;">${esc(title.primary)}</div>
            <div class="muted" style="font-size:12px;">${esc(tr('questionsCount', { n: q.questions.length }))}</div>
          </div>
        </div>
      `;
    }).join('');

    const questionsHtml = quiz.questions.map((q, qIdx) => {
      const optsHtml = q.options.map((opt, oIdx) => `
        <div class="option-edit-row">
          <input
            type="radio"
            name="correct-${qIdx}"
            value="${oIdx}"
            ${q.correctIndex === oIdx ? 'checked' : ''}
            data-q="${qIdx}"
            data-correct="${oIdx}"
            title="${esc(tr('correctOption'))}"
          />
          <span class="pill" style="min-width:26px; justify-content:center;">${SHAPES[oIdx]}</span>
          <input type="text" class="input" placeholder="🇬🇧 English" value="${esc(opt.en)}" data-q="${qIdx}" data-opt="${oIdx}" data-lang="en" />
          <input type="text" class="input" placeholder="🇱🇻 Latviešu" value="${esc(opt.lv)}" data-q="${qIdx}" data-opt="${oIdx}" data-lang="lv" />
        </div>
      `).join('');

      return `
        <div class="q-card">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
            <strong>${esc(tr('questionN', { n: qIdx + 1 }))}</strong>
            ${quiz.questions.length > 1
              ? `<button type="button" class="btn btn-danger btn-sm" data-del-q="${qIdx}">${esc(tr('removeQuestion'))}</button>`
              : ''}
          </div>
          <div class="bilingual-cols" style="margin-bottom:12px;">
            <div>
              <label class="field-label">${esc(tr('promptEn'))}</label>
              <input type="text" class="input" value="${esc(q.prompt.en)}" data-q="${qIdx}" data-prompt="en" />
            </div>
            <div>
              <label class="field-label">${esc(tr('promptLv'))}</label>
              <input type="text" class="input" value="${esc(q.prompt.lv)}" data-q="${qIdx}" data-prompt="lv" />
            </div>
          </div>
          <label class="field-label">${esc(tr('optionsEn'))} / ${esc(tr('optionsLv'))} (${esc(tr('correctOption'))})</label>
          ${optsHtml}
        </div>
      `;
    }).join('');

    mainView.innerHTML = `
      <div class="studio-grid">
        <aside class="card" style="align-self:start;">
          <div class="section-header" style="margin-bottom:12px;">
            <h2 class="section-title" style="font-size:17px;">${esc(tr('myQuizzes'))}</h2>
          </div>
          <div style="display:flex; gap:8px; flex-wrap:wrap; margin-bottom:12px;">
            <button type="button" id="studio-new" class="btn btn-primary btn-sm" style="flex:1;">${esc(tr('newQuiz'))}</button>
            <label class="btn btn-secondary btn-sm" style="cursor:pointer;">
              ${esc(tr('importBtn'))}
              <input type="file" id="studio-import-file" accept=".json,application/json" style="display:none;" />
            </label>
          </div>
          <div class="quiz-list">${sidebarHtml}</div>
        </aside>

        <section class="card">
          <div class="section-header">
            <div>
              <h2 class="section-title">${esc(tr('studioTitle'))}</h2>
              <p class="muted" style="margin:4px 0 0;">${esc(tr('studioSubtitle'))}</p>
            </div>
            <div style="display:flex; gap:8px; flex-wrap:wrap;">
              <button type="button" id="studio-share" class="btn btn-secondary btn-sm">${esc(tr('shareLink'))}</button>
              <button type="button" id="studio-export" class="btn btn-secondary btn-sm">${esc(tr('exportJson'))}</button>
              <button type="button" id="studio-dup" class="btn btn-secondary btn-sm">${esc(tr('duplicate'))}</button>
              ${state.quizzes.length > 1
                ? `<button type="button" id="studio-del" class="btn btn-danger btn-sm">${esc(tr('deleteQuiz'))}</button>`
                : ''}
              <button type="button" id="studio-save" class="btn btn-primary btn-sm">${esc(tr('saveQuiz'))}</button>
            </div>
          </div>

          <div class="bilingual-cols" style="margin-bottom:16px;">
            <div>
              <label class="field-label">${esc(tr('quizTitleEn'))}</label>
              <input type="text" id="ed-title-en" class="input" value="${esc(quiz.title.en)}" />
            </div>
            <div>
              <label class="field-label">${esc(tr('quizTitleLv'))}</label>
              <input type="text" id="ed-title-lv" class="input" value="${esc(quiz.title.lv)}" />
            </div>
          </div>

          ${questionsHtml}

          <div style="display:flex; justify-content:space-between; align-items:center; gap:10px; flex-wrap:wrap;">
            <button type="button" id="studio-add-q" class="btn btn-secondary">${esc(tr('addQuestion'))}</button>
            <button type="button" id="studio-play-now" class="btn btn-primary">${esc(tr('startGame'))} →</button>
          </div>
        </section>
      </div>
    `;

    mainView.querySelectorAll('[data-studio-pick]').forEach((el) => {
      el.addEventListener('click', () => {
        state.editingQuizId = el.dataset.studioPick;
        renderStudio();
      });
    });

    document.getElementById('studio-new').addEventListener('click', createNewQuizInStudio);

    document.getElementById('studio-import-file').addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(String(reader.result));
          if (parsed && parsed.title && Array.isArray(parsed.questions)) {
            parsed.id = 'quiz-' + Date.now();
            state.quizzes.unshift(parsed);
            state.editingQuizId = parsed.id;
            state.selectedQuizId = parsed.id;
            Store.saveAll(state.quizzes);
            showToast(tr('importedToast'));
            renderStudio();
          } else {
            showToast(tr('importErrorToast'));
          }
        } catch (_) {
          showToast(tr('importErrorToast'));
        }
      };
      reader.readAsText(file);
    });

    document.getElementById('ed-title-en').addEventListener('input', (e) => {
      quiz.title.en = e.target.value;
      Store.saveAll(state.quizzes);
    });
    document.getElementById('ed-title-lv').addEventListener('input', (e) => {
      quiz.title.lv = e.target.value;
      Store.saveAll(state.quizzes);
    });

    mainView.querySelectorAll('[data-prompt]').forEach((inp) => {
      inp.addEventListener('input', () => {
        const qIdx = Number(inp.dataset.q);
        quiz.questions[qIdx].prompt[inp.dataset.prompt] = inp.value;
        Store.saveAll(state.quizzes);
      });
    });

    mainView.querySelectorAll('[data-opt]').forEach((inp) => {
      inp.addEventListener('input', () => {
        const qIdx = Number(inp.dataset.q);
        const oIdx = Number(inp.dataset.opt);
        quiz.questions[qIdx].options[oIdx][inp.dataset.lang] = inp.value;
        Store.saveAll(state.quizzes);
      });
    });

    mainView.querySelectorAll('[data-correct]').forEach((radio) => {
      radio.addEventListener('change', () => {
        const qIdx = Number(radio.dataset.q);
        quiz.questions[qIdx].correctIndex = Number(radio.dataset.correct);
        Store.saveAll(state.quizzes);
      });
    });

    mainView.querySelectorAll('[data-del-q]').forEach((btn) => {
      btn.addEventListener('click', () => {
        quiz.questions.splice(Number(btn.dataset.delQ), 1);
        Store.saveAll(state.quizzes);
        renderStudio();
      });
    });

    document.getElementById('studio-add-q').addEventListener('click', () => {
      quiz.questions.push(Store.createBlankQuestion());
      Store.saveAll(state.quizzes);
      renderStudio();
    });

    document.getElementById('studio-save').addEventListener('click', () => {
      Store.saveAll(state.quizzes);
      showToast(tr('savedToast'));
      renderStudio();
    });

    document.getElementById('studio-dup').addEventListener('click', () => {
      const copy = JSON.parse(JSON.stringify(quiz));
      copy.id = 'quiz-' + Date.now();
      copy.title.en = (copy.title.en || 'Quiz') + ' (Copy)';
      copy.title.lv = (copy.title.lv || 'Viktorīna') + ' (Kopija)';
      state.quizzes.unshift(copy);
      state.editingQuizId = copy.id;
      Store.saveAll(state.quizzes);
      renderStudio();
    });

    const delBtn = document.getElementById('studio-del');
    if (delBtn) {
      delBtn.addEventListener('click', () => {
        state.quizzes = state.quizzes.filter((q) => q.id !== quiz.id);
        state.editingQuizId = state.quizzes[0] ? state.quizzes[0].id : null;
        state.selectedQuizId = state.editingQuizId;
        Store.saveAll(state.quizzes);
        renderStudio();
      });
    }

    document.getElementById('studio-export').addEventListener('click', () => {
      const blob = new Blob([JSON.stringify(quiz, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${(quiz.title.en || 'family-quiz').toLowerCase().replace(/[^a-z0-9]+/g, '-')}.json`;
      a.click();
      URL.revokeObjectURL(url);
    });

    document.getElementById('studio-share').addEventListener('click', async () => {
      const hash = Store.encodeShareHash(quiz);
      const shareUrl = window.location.origin + window.location.pathname + hash;
      try {
        await navigator.clipboard.writeText(shareUrl);
        showToast(tr('copiedLinkToast'));
      } catch (_) {
        window.location.hash = hash;
        showToast(tr('copiedLinkToast'));
      }
    });

    document.getElementById('studio-play-now').addEventListener('click', () => {
      state.tab = 'play';
      state.selectedQuizId = quiz.id;
      syncTopbar();
      startGame();
    });
  }

  // --- MAIN RENDER ---
  function render() {
    if (state.tab === 'studio') {
      renderStudio();
    } else if (state.screen === 'game' && state.game) {
      renderGame();
    } else if (state.screen === 'podium' && state.game) {
      renderPodium();
    } else {
      renderLobby();
    }
  }

  // --- INIT & GLOBAL EVENTS ---
  function checkIncomingHash() {
    const imported = Store.decodeShareHash(window.location.hash);
    if (imported) {
      imported.id = 'shared-' + Date.now();
      state.quizzes.unshift(imported);
      state.selectedQuizId = imported.id;
      state.editingQuizId = imported.id;
      Store.saveAll(state.quizzes);
      history.replaceState(null, '', window.location.pathname);
      showToast(tr('importedToast'));
    }
  }

  tabPlay.addEventListener('click', () => {
    clearGameTimer();
    state.tab = 'play';
    state.screen = 'lobby';
    syncTopbar();
    render();
  });

  tabStudio.addEventListener('click', () => {
    clearGameTimer();
    state.tab = 'studio';
    syncTopbar();
    render();
  });

  document.querySelectorAll('.lang-btn').forEach((btn) => {
    btn.addEventListener('click', () => setLanguage(btn.dataset.lang));
  });

  btnSound.addEventListener('click', () => {
    AudioFX.toggle();
    syncTopbar();
  });

  checkIncomingHash();
  syncTopbar();
  render();
})();
