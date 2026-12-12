window.I18N = (() => {
  const strings = {
    en: {
      appTitle: 'FamilyQuiz',
      appSubtitle: 'Multilingual Family Game Night',
      navPlay: 'Play',
      navStudio: 'Quiz Studio',
      langBoth: 'EN + LV',
      chooseQuiz: 'Choose a Quiz',
      chooseQuizHint: 'Switch languages anytime — even mid-question.',
      questionsCount: '{n} questions',
      playersTitle: 'Family Players',
      playersHint: 'Each player can pick their own preferred language.',
      addPlayer: '+ Add Player',
      playerNamePlaceholder: 'Player name',
      followGlobal: 'Auto (Top Bar)',
      englishOnly: '🇬🇧 English',
      latvianOnly: '🇱🇻 Latviešu',
      bothLangs: '🇬🇧+🇱🇻 Both',
      timerLabel: 'Seconds per question',
      noTimer: 'No timer',
      startGame: 'Start Quiz',
      questionProgress: 'Question {i} of {n}',
      turnLabel: "{name}'s turn",
      scoreLabel: '{pts} pts',
      streakLabel: '🔥 {s} streak',
      correctMsg: 'Correct! +{pts} points',
      wrongMsg: 'Not quite! Correct answer: {ans}',
      timeUpMsg: "Time's up! Correct answer: {ans}",
      nextQuestion: 'Next Question →',
      finishQuiz: 'See Podium 🏆',
      quitGame: 'Back to Lobby',
      podiumTitle: 'Family Podium!',
      playAgain: 'Play Again',
      backLobby: 'Choose Another Quiz',
      studioTitle: 'Quiz Studio',
      studioSubtitle: 'Build a quiz in English, Latvian, or both.',
      newQuiz: '+ New Quiz',
      importBtn: 'Import JSON',
      quizTitleEn: 'Title (English)',
      quizTitleLv: 'Title (Latvian)',
      addQuestion: '+ Add Question',
      saveQuiz: 'Save Quiz',
      shareLink: 'Copy Share Link',
      exportJson: 'Download JSON',
      deleteQuiz: 'Delete',
      questionN: 'Question {n}',
      promptEn: 'Question (English)',
      promptLv: 'Question (Latvian)',
      optionsEn: 'Options (English)',
      optionsLv: 'Options (Latvian)',
      correctOption: 'Correct answer',
      removeQuestion: 'Remove',
      savedToast: 'Quiz saved!',
      copiedLinkToast: 'Share link copied! Open it on any device.',
      importedToast: 'Quiz imported!',
      importErrorToast: 'Could not read that quiz file.',
      missingTranslationNote: 'Shown in available language',
      needTwoQuestions: 'Add at least 1 question with text to play.',
      myQuizzes: 'Saved Quizzes',
      duplicate: 'Duplicate'
    },
    lv: {
      appTitle: 'ĢimenesViktorīna',
      appSubtitle: 'Daudzvalodu spēļu vakars ģimenei',
      navPlay: 'Spēlēt',
      navStudio: 'Viktorīnu studija',
      langBoth: 'EN + LV',
      chooseQuiz: 'Izvēlies viktorīnu',
      chooseQuizHint: 'Maini valodu jebkurā brīdī — pat jautājuma laikā.',
      questionsCount: '{n} jautājumi',
      playersTitle: 'Ģimenes spēlētāji',
      playersHint: 'Katrs spēlētājs var izvēlēties sev ērtāko valodu.',
      addPlayer: '+ Pievienot spēlētāju',
      playerNamePlaceholder: 'Spēlētāja vārds',
      followGlobal: 'Automātiski',
      englishOnly: '🇬🇧 English',
      latvianOnly: '🇱🇻 Latviešu',
      bothLangs: '🇬🇧+🇱🇻 Abas',
      timerLabel: 'Sekundes jautājumam',
      noTimer: 'Bez laika limita',
      startGame: 'Sākt viktorīnu',
      questionProgress: '{i}. jautājums no {n}',
      turnLabel: 'Spēlē: {name}',
      scoreLabel: '{pts} p.',
      streakLabel: '🔥 {s} pēc kārtas',
      correctMsg: 'Pareizi! +{pts} punkti',
      wrongMsg: 'Šoreiz garām! Pareizā atbilde: {ans}',
      timeUpMsg: 'Laiks beidzās! Pareizā atbilde: {ans}',
      nextQuestion: 'Nākamais jautājums →',
      finishQuiz: 'Skatīt goda pjedestālu 🏆',
      quitGame: 'Atpakaļ uz sākumu',
      podiumTitle: 'Ģimenes goda pjedestāls!',
      playAgain: 'Spēlēt vēlreiz',
      backLobby: 'Izvēlēties citu viktorīnu',
      studioTitle: 'Viktorīnu studija',
      studioSubtitle: 'Veido viktorīnu latviski, angliski vai abās valodās.',
      newQuiz: '+ Jauna viktorīna',
      importBtn: 'Importēt JSON',
      quizTitleEn: 'Nosaukums (angliski)',
      quizTitleLv: 'Nosaukums (latviski)',
      addQuestion: '+ Pievienot jautājumu',
      saveQuiz: 'Saglabāt',
      shareLink: 'Kopēt saiti',
      exportJson: 'Lejupielādēt JSON',
      deleteQuiz: 'Dzēst',
      questionN: '{n}. jautājums',
      promptEn: 'Jautājums (angliski)',
      promptLv: 'Jautājums (latviski)',
      optionsEn: 'Atbildes (angliski)',
      optionsLv: 'Atbildes (latviski)',
      correctOption: 'Pareizā atbilde',
      removeQuestion: 'Noņemt',
      savedToast: 'Viktorīna saglabāta!',
      copiedLinkToast: 'Saite nokopēta! Atver to jebkurā ierīcē.',
      importedToast: 'Viktorīna importēta!',
      importErrorToast: 'Neizdevās nolasīt viktorīnas failu.',
      missingTranslationNote: 'Rādīts pieejamajā valodā',
      needTwoQuestions: 'Lai spēlētu, pievieno vismaz 1 aizpildītu jautājumu.',
      myQuizzes: 'Saglabātās viktorīnas',
      duplicate: 'Dublēt'
    }
  };

  function t(lang, key, vars = {}) {
    const active = lang === 'lv' ? 'lv' : 'en';
    let str = (strings[active] && strings[active][key]) || strings.en[key] || key;
    Object.entries(vars).forEach(([k, v]) => {
      str = str.replace(new RegExp(`\\{${k}\\}`, 'g'), String(v));
    });
    return str;
  }

  /**
   * Resolve a bilingual value `{ en, lv }` for display mode `'en' | 'lv' | 'both'`.
   */
  function pickBilingual(obj, mode) {
    const en = (obj && obj.en ? String(obj.en) : '').trim();
    const lv = (obj && obj.lv ? String(obj.lv) : '').trim();

    if (mode === 'both') {
      if (en && lv && en !== lv) return { primary: en, secondary: lv, fallback: false };
      return { primary: en || lv || '—', secondary: '', fallback: false };
    }
    if (mode === 'lv') {
      if (lv) return { primary: lv, secondary: '', fallback: false };
      return { primary: en || '—', secondary: '', fallback: Boolean(en) };
    }
    if (en) return { primary: en, secondary: '', fallback: false };
    return { primary: lv || '—', secondary: '', fallback: Boolean(lv) };
  }

  return { t, pickBilingual };
})();
