window.QuizStore = (() => {
  const STORAGE_KEY = 'family_quiz_store_v1';

  const DEFAULT_QUIZZES = [
    {
      id: 'family-night-mix',
      title: { en: 'Family Night Mix', lv: 'Ģimenes vakara viktorīna' },
      description: {
        en: 'Fun general trivia for kids, parents, and grandparents.',
        lv: 'Jautri vispārīgo zināšanu jautājumi visai ģimenei.'
      },
      questions: [
        {
          prompt: {
            en: 'Which animal is known as the only mammal capable of true sustained flight?',
            lv: 'Kurš dzīvnieks ir vienīgais zīdītājs, kas spēj ilgstoši un patstāvīgi lidot?'
          },
          options: [
            { en: 'Flying squirrel', lv: 'Lidojošā vāvere' },
            { en: 'Bat', lv: 'Sikspārnis' },
            { en: 'Sugar glider', lv: 'Cukura posums' },
            { en: 'Penguin', lv: 'Pingvīns' }
          ],
          correctIndex: 1
        },
        {
          prompt: {
            en: 'How many hearts does an octopus have?',
            lv: 'Cik siržu ir astoņkājim?'
          },
          options: [
            { en: '1', lv: '1' },
            { en: '2', lv: '2' },
            { en: '3', lv: '3' },
            { en: '8', lv: '8' }
          ],
          correctIndex: 2
        },
        {
          prompt: {
            en: 'Which planet in our solar system is famous for its prominent rings?',
            lv: 'Kura Saules sistēmas planeta ir slavena ar saviem izteiktajiem gredzeniem?'
          },
          options: [
            { en: 'Mars', lv: 'Marss' },
            { en: 'Venus', lv: 'Venēra' },
            { en: 'Saturn', lv: 'Saturns' },
            { en: 'Mercury', lv: 'Merkurs' }
          ],
          correctIndex: 2
        },
        {
          prompt: {
            en: 'What color do you get when you mix blue and yellow paint?',
            lv: 'Kādu krāsu iegūst, sajaucot zilu un dzeltenu krāsu?'
          },
          options: [
            { en: 'Purple', lv: 'Violetu' },
            { en: 'Green', lv: 'Zaļu' },
            { en: 'Orange', lv: 'Oranžu' },
            { en: 'Brown', lv: 'Brūnu' }
          ],
          correctIndex: 1
        },
        {
          prompt: {
            en: 'Which fruit floats in water because about 25% of its volume is air?',
            lv: 'Kurš auglis peld ūdenī, jo aptuveni 25% tā tilpuma veido gaiss?'
          },
          options: [
            { en: 'Apple', lv: 'Ābols' },
            { en: 'Banana', lv: 'Banāns' },
            { en: 'Mango', lv: 'Mango' },
            { en: 'Avocado', lv: 'Avokado' }
          ],
          correctIndex: 0
        },
        {
          prompt: {
            en: 'In music, how many strings does a standard acoustic guitar have?',
            lv: 'Cik stīgu ir standarta akustiskajai ģitārai?'
          },
          options: [
            { en: '4', lv: '4' },
            { en: '5', lv: '5' },
            { en: '6', lv: '6' },
            { en: '8', lv: '8' }
          ],
          correctIndex: 2
        }
      ]
    },
    {
      id: 'latvia-and-world',
      title: { en: 'Latvia & World Wonders', lv: 'Latvija un pasaules brīnumi' },
      description: {
        en: 'Discover Latvian traditions, nature, and world landmarks.',
        lv: 'Iepazīsti Latvijas tradīcijas, dabu un pasaules ievērojamās vietas.'
      },
      questions: [
        {
          prompt: {
            en: 'What is the national bird of Latvia?',
            lv: 'Kurš ir Latvijas nacionālais putns?'
          },
          options: [
            { en: 'White wagtail', lv: 'Baltā cielava' },
            { en: 'White stork', lv: 'Baltais stārķis' },
            { en: 'Barn swallow', lv: 'Bezdelīga' },
            { en: 'Golden eagle', lv: 'Klinšu ērglis' }
          ],
          correctIndex: 0
        },
        {
          prompt: {
            en: 'Which Latvian city is home to Europe’s widest waterfall, Ventas Rumba?',
            lv: 'Kurā Latvijas pilsētā atrodas Eiropā platākais ūdenskritums — Ventas rumba?'
          },
          options: [
            { en: 'Cēsis', lv: 'Cēsīs' },
            { en: 'Sigulda', lv: 'Siguldā' },
            { en: 'Kuldīga', lv: 'Kuldīgā' },
            { en: 'Liepāja', lv: 'Liepājā' }
          ],
          correctIndex: 2
        },
        {
          prompt: {
            en: 'Which traditional Latvian solstice celebration happens on the night of June 23?',
            lv: 'Kuri tradicionālie Latvijas vasaras saulgriežu svētki tiek svinēti 23. jūnija naktī?'
          },
          options: [
            { en: 'Mārtiņi', lv: 'Mārtiņi' },
            { en: 'Līgo / Jāņi', lv: 'Līgo / Jāņi' },
            { en: 'Meteņi', lv: 'Meteņi' },
            { en: 'Miķeļi', lv: 'Miķeļi' }
          ],
          correctIndex: 1
        },
        {
          prompt: {
            en: 'What is the longest river flowing through Latvia?',
            lv: 'Kura ir garākā upe, kas plūst cauri Latvijai?'
          },
          options: [
            { en: 'Gauja', lv: 'Gauja' },
            { en: 'Lielupe', lv: 'Lielupe' },
            { en: 'Daugava', lv: 'Daugava' },
            { en: 'Venta', lv: 'Venta' }
          ],
          correctIndex: 2
        },
        {
          prompt: {
            en: 'Which famous landmark is located in Riga’s Old Town skyline?',
            lv: 'Kurš slavens dievnams un skatu tornis rotā Vecrīgas siluetu?'
          },
          options: [
            { en: 'St. Peter’s Church', lv: 'Svētā Pētera baznīca' },
            { en: 'Eiffel Tower', lv: 'Eifeļa tornis' },
            { en: 'Colosseum', lv: 'Kolizejs' },
            { en: 'Big Ben', lv: 'Bigbens' }
          ],
          correctIndex: 0
        }
      ]
    }
  ];

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function loadAll() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const initial = clone(DEFAULT_QUIZZES);
        saveAll(initial);
        return initial;
      }
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    } catch (_) {}
    return clone(DEFAULT_QUIZZES);
  }

  function saveAll(quizzes) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(quizzes));
    } catch (_) {}
  }

  function encodeShareHash(quiz) {
    const json = JSON.stringify(quiz);
    const bytes = new TextEncoder().encode(json);
    let bin = '';
    bytes.forEach((b) => { bin += String.fromCharCode(b); });
    return '#quiz=' + encodeURIComponent(btoa(bin));
  }

  function decodeShareHash(hashStr) {
    if (!hashStr || !hashStr.startsWith('#quiz=')) return null;
    try {
      const b64 = decodeURIComponent(hashStr.slice(6));
      const bin = atob(b64);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      const json = new TextDecoder().decode(bytes);
      const quiz = JSON.parse(json);
      if (quiz && quiz.title && Array.isArray(quiz.questions)) return quiz;
    } catch (_) {}
    return null;
  }

  function createBlankQuiz() {
    return {
      id: 'quiz-' + Date.now(),
      title: { en: 'New Family Quiz', lv: 'Jauna ģimenes viktorīna' },
      description: { en: 'Custom quiz', lv: 'Pašu veidota viktorīna' },
      questions: [createBlankQuestion()]
    };
  }

  function createBlankQuestion() {
    return {
      prompt: { en: '', lv: '' },
      options: [
        { en: '', lv: '' },
        { en: '', lv: '' },
        { en: '', lv: '' },
        { en: '', lv: '' }
      ],
      correctIndex: 0
    };
  }

  return {
    loadAll,
    saveAll,
    encodeShareHash,
    decodeShareHash,
    createBlankQuiz,
    createBlankQuestion
  };
})();
