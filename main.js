(() => {
  'use strict';

  const MIN_NUMBER = 1;
  const MAX_NUMBER = 100;
  const MAX_ATTEMPTS = 10;
  const STORAGE_KEY = 'number-club-stats-v1';
  const DEFAULT_STATS = {
    score: 0,
    gamesPlayed: 0,
    wins: 0,
    streak: 0,
    bestStreak: 0,
    bestRound: 0,
  };

  const state = {
    status: 'ready',
    target: null,
    guess: '',
    guesses: [],
    feedback: null,
    validation: '',
    roundPoints: 0,
    roundNumber: 1,
    stats: readStats(),
  };

  const gameCard = document.getElementById('game-card');
  const totalScore = document.getElementById('total-score');
  const headerPlay = document.getElementById('header-play');

  function readStats() {
    try {
      const stored = JSON.parse(localStorage.getItem(STORAGE_KEY));
      if (!stored || typeof stored !== 'object') return { ...DEFAULT_STATS };
      const clean = { ...DEFAULT_STATS };
      for (const key of Object.keys(DEFAULT_STATS)) {
        const value = Number(stored[key]);
        clean[key] = Number.isFinite(value) && value >= 0 ? Math.floor(value) : DEFAULT_STATS[key];
      }
      return clean;
    } catch {
      return { ...DEFAULT_STATS };
    }
  }

  function persistStats() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.stats));
    } catch {
      // The game remains playable when browser storage is unavailable.
    }
  }

  function formatScore(value) {
    return new Intl.NumberFormat('en-IN').format(value);
  }

  function startRound() {
    state.status = 'playing';
    state.roundNumber = state.stats.gamesPlayed + 1;
    state.target = Math.floor(Math.random() * (MAX_NUMBER - MIN_NUMBER + 1)) + MIN_NUMBER;
    state.guess = '';
    state.guesses = [];
    state.feedback = { type: 'neutral', title: 'Your move.', body: 'Enter a whole number from 1 to 100.' };
    state.validation = '';
    state.roundPoints = 0;
    render();
    focusGuessInput();
  }

  function goHome() {
    state.status = 'ready';
    state.target = null;
    state.guess = '';
    state.guesses = [];
    state.feedback = null;
    state.validation = '';
    state.roundPoints = 0;
    render();
  }

  function focusGuessInput() {
    const input = document.getElementById('guess-input');
    if (input && window.matchMedia('(min-width: 760px)').matches) {
      input.focus({ preventScroll: true });
    }
  }

  function submitGuess(event) {
    event.preventDefault();
    if (state.status !== 'playing') return;

    const rawValue = state.guess.trim();
    const value = Number(rawValue);
    if (rawValue === '' || !Number.isInteger(value) || value < MIN_NUMBER || value > MAX_NUMBER) {
      state.validation = 'Enter a whole number between 1 and 100.';
      render();
      focusGuessInput();
      return;
    }

    if (state.guesses.some((item) => item.value === value)) {
      state.validation = 'You have already tried that number. Choose a different one.';
      render();
      focusGuessInput();
      return;
    }

    state.validation = '';
    const result = value === state.target ? 'correct' : value < state.target ? 'low' : 'high';
    state.guesses.push({ value, result });
    state.guess = '';

    if (result === 'correct') {
      const points = 100 + (MAX_ATTEMPTS - state.guesses.length) * 15;
      state.roundPoints = points;
      state.feedback = {
        type: 'success',
        title: 'That is the one.',
        body: `You found ${state.target} in ${state.guesses.length} ${state.guesses.length === 1 ? 'guess' : 'guesses'}.`,
      };
      state.status = 'won';
      state.stats = {
        ...state.stats,
        score: state.stats.score + points,
        gamesPlayed: state.stats.gamesPlayed + 1,
        wins: state.stats.wins + 1,
        streak: state.stats.streak + 1,
        bestStreak: Math.max(state.stats.bestStreak, state.stats.streak + 1),
        bestRound: Math.max(state.stats.bestRound, points),
      };
      persistStats();
      render();
      return;
    }

    if (state.guesses.length === MAX_ATTEMPTS) {
      state.feedback = {
        type: 'danger',
        title: 'That was the final attempt.',
        body: `The hidden number was ${state.target}. Every round is a fresh start.`,
      };
      state.status = 'lost';
      state.stats = {
        ...state.stats,
        gamesPlayed: state.stats.gamesPlayed + 1,
        streak: 0,
      };
      persistStats();
      render();
      return;
    }

    state.feedback = result === 'low'
      ? { type: 'low', title: 'Go a little higher.', body: `${value} is below the hidden number.` }
      : { type: 'high', title: 'Come down a little.', body: `${value} is above the hidden number.` };
    render();
    focusGuessInput();
  }

  function render() {
    renderHeader();
    renderAnnouncer();
    renderStats();
    gameCard.className = `game-card${state.status === 'won' ? ' game-card-won' : ''}${state.status === 'lost' ? ' game-card-lost' : ''}`;

    if (state.status === 'ready') gameCard.innerHTML = readyMarkup();
    if (state.status === 'playing') gameCard.innerHTML = playingMarkup();
    if (state.status === 'won') gameCard.innerHTML = resultMarkup(true);
    if (state.status === 'lost') gameCard.innerHTML = resultMarkup(false);

    if (state.status === 'won' || state.status === 'lost') {
      document.getElementById('result-primary')?.focus({ preventScroll: true });
    }
  }

  function roundStamp() {
    const value = state.status === 'ready' ? state.stats.gamesPlayed + 1 : state.roundNumber;
    return `ROUND ${String(value).padStart(2, '0')}`;
  }

  function renderAnnouncer() {
    const announcer = document.getElementById('game-announcer');
    if (!announcer) return;
    if (state.status === 'playing' && state.feedback) {
      announcer.textContent = `${state.feedback.title} ${state.feedback.body} ${MAX_ATTEMPTS - state.guesses.length} guesses remaining.`;
    } else if (state.status === 'won') {
      announcer.textContent = `You won. The hidden number was ${state.target}. You earned ${state.roundPoints} points.`;
    } else if (state.status === 'lost') {
      announcer.textContent = `Round over. The hidden number was ${state.target}.`;
    } else {
      announcer.textContent = '';
    }
  }

  function renderHeader() {
    totalScore.textContent = formatScore(state.stats.score);
    totalScore.parentElement.setAttribute('aria-label', `Total score ${formatScore(state.stats.score)} points`);
    if (state.status === 'ready') {
      headerPlay.innerHTML = 'Play now <span aria-hidden="true">↗</span>';
      headerPlay.dataset.action = 'start';
    } else {
      headerPlay.innerHTML = 'Exit round <span aria-hidden="true">↗</span>';
      headerPlay.dataset.action = 'home';
    }
  }

  function renderStats() {
    document.getElementById('games-played').textContent = String(state.stats.gamesPlayed).padStart(2, '0');
    document.getElementById('wins').textContent = String(state.stats.wins).padStart(2, '0');
    document.getElementById('best-streak').textContent = String(state.stats.bestStreak).padStart(2, '0');
    document.getElementById('best-round').textContent = formatScore(state.stats.bestRound);
  }

  function readyMarkup() {
    return `
      <div class="card-topline">
        <div class="round-label"><span class="status-light"></span> READY WHEN YOU ARE</div>
        <div class="round-number">${roundStamp()}</div>
      </div>
      <div class="ready-state">
        <div class="ready-art" aria-hidden="true">
          <div class="orbit orbit-one"></div><div class="orbit orbit-two"></div>
          <div class="big-question">?</div>
          <span class="orbit-number orbit-number-a">17</span>
          <span class="orbit-number orbit-number-b">64</span>
          <span class="orbit-number orbit-number-c">08</span>
          <span class="tiny-star star-a">✳</span><span class="tiny-star star-b">✦</span>
        </div>
        <div class="ready-copy">
          <span class="mini-label">THE RULES ARE SIMPLE</span>
          <h2>Find what<br />you can’t see.</h2>
          <p>We’re thinking of a number. Your job is to get closer with every guess.</p>
          <button class="primary-button" data-action="start">Start a round <span aria-hidden="true">↗</span></button>
          <span class="button-note">NO TIMER. JUST TEN GUESSES.</span>
        </div>
      </div>`;
  }

  function playingMarkup() {
    const attemptsLeft = MAX_ATTEMPTS - state.guesses.length;
    const usedPercent = Math.round((state.guesses.length / MAX_ATTEMPTS) * 100);
    const progress = Array.from({ length: MAX_ATTEMPTS }, (_, index) => {
      const item = state.guesses[index];
      return `<span class="progress-segment${item ? ` segment-${item.result}` : ''}" aria-hidden="true"></span>`;
    }).join('');

    const history = state.guesses.length === 0
      ? `<div class="history-empty"><span class="history-empty-mark">＋</span><span>Your guesses will show up here.</span></div>`
      : `<div class="guess-list" aria-label="Previous guesses">${state.guesses.map((item, index) => `
          <div class="guess-chip guess-${item.result}">
            <span class="guess-index">${String(index + 1).padStart(2, '0')}</span>
            <strong>${item.value}</strong>
            <span class="guess-indicator" aria-label="${item.result === 'low' ? 'Too low' : item.result === 'high' ? 'Too high' : 'Correct'}">${item.result === 'low' ? '↑' : item.result === 'high' ? '↓' : '✓'}</span>
          </div>`).join('')}</div>`;

    const feedback = state.feedback || { type: 'neutral', title: 'Your move.', body: 'Enter a number to get your first clue.' };
    const feedbackIcon = feedback.type === 'low' ? '↑' : feedback.type === 'high' ? '↓' : '✳';

    return `
      <div class="card-topline">
        <div class="round-label"><span class="status-light is-live"></span> ROUND IN PLAY</div>
        <div class="round-number">${roundStamp()}</div>
      </div>
      <div class="playing-state">
        <div class="play-heading-row">
          <div><span class="mini-label">THE NUMBER IS SOMEWHERE OUT THERE</span><h2>Make your<br />best guess.</h2></div>
          <div class="question-stamp" aria-hidden="true">?</div>
        </div>
        <div class="range-track" aria-label="Number range from 1 to 100"><span>01</span><div class="range-line"><i></i></div><span>100</span></div>
        <form class="guess-form" id="guess-form" novalidate>
          <label for="guess-input">YOUR GUESS <span>WHOLE NUMBER ONLY</span></label>
          <div class="input-row">
            <input id="guess-input" name="guess" type="number" inputmode="numeric" min="1" max="100" step="1" value="${state.guess}" placeholder="e.g. 42" aria-describedby="guess-help guess-error" autocomplete="off" />
            <button class="submit-button" type="submit">Guess <span aria-hidden="true">→</span></button>
          </div>
          <div class="input-helper" id="guess-help">Hit <kbd>ENTER</kbd> to submit your guess.</div>
          <p class="validation-message" id="guess-error" role="alert">${state.validation}</p>
        </form>
        <div class="feedback-box feedback-${feedback.type}" aria-live="polite" aria-atomic="true">
          <span class="feedback-icon" aria-hidden="true">${feedbackIcon}</span>
          <div><strong>${feedback.title}</strong><span>${feedback.body}</span></div>
        </div>
        <div class="progress-section">
          <div class="progress-heading"><span>ATTEMPTS</span><strong><b>${attemptsLeft}</b> <small>LEFT</small></strong></div>
          <div class="progress-track" aria-label="${state.guesses.length} of ${MAX_ATTEMPTS} attempts used">${progress}</div>
          <div class="progress-caption"><span>START</span><span>${usedPercent}% USED</span><span>FINAL TRY</span></div>
        </div>
        <div class="history-section">
          <div class="history-heading"><span>YOUR GUESS TRAIL</span><small>${String(state.guesses.length).padStart(2, '0')} / 10</small></div>
          ${history}
        </div>
        <div class="card-footer-actions">
          <button class="quiet-button" data-action="reset" type="button"><span aria-hidden="true">↻</span> Reset round</button>
          <button class="quiet-button" data-action="home" type="button"><span aria-hidden="true">⌂</span> Home</button>
        </div>
      </div>`;
  }

  function resultMarkup(won) {
    const attempts = state.guesses.length;
    if (won) {
      return `
        <div class="card-topline"><div class="round-label"><span class="status-light is-done"></span> ROUND COMPLETE</div><div class="round-number">${roundStamp()}</div></div>
        <div class="result-state result-win">
          <div class="result-symbol" aria-hidden="true"><span>✓</span></div>
          <span class="mini-label">A VERY GOOD READ</span>
          <h2>You found<br /><em>the one.</em></h2>
          <p class="result-description">The hidden number was</p>
          <div class="answer-number">${state.target}</div>
          <div class="result-summary"><span>ROUND SCORE</span><strong>+${formatScore(state.roundPoints)} <small>PTS</small></strong></div>
          <div class="result-detail">Solved in ${attempts} of ${MAX_ATTEMPTS} guesses. Nicely done.</div>
          <button class="primary-button result-primary" id="result-primary" data-action="start">Play another round <span aria-hidden="true">↗</span></button>
          <button class="result-home" data-action="home">Back to home <span aria-hidden="true">↗</span></button>
        </div>`;
    }

    return `
      <div class="card-topline"><div class="round-label"><span class="status-light is-done"></span> ROUND COMPLETE</div><div class="round-number">${roundStamp()}</div></div>
      <div class="result-state result-loss">
        <div class="result-symbol" aria-hidden="true"><span>×</span></div>
        <span class="mini-label">THE NUMBER GOT AWAY</span>
        <h2>So close.<br /><em>Next round.</em></h2>
        <p class="result-description">The hidden number was</p>
        <div class="answer-number">${state.target}</div>
        <div class="result-summary"><span>GUESSES USED</span><strong>${MAX_ATTEMPTS} <small>／ 10</small></strong></div>
        <div class="result-detail">A fresh number is waiting. Take what you learned into the next round.</div>
        <button class="primary-button result-primary" id="result-primary" data-action="start">Try again <span aria-hidden="true">↗</span></button>
        <button class="result-home" data-action="home">Back to home <span aria-hidden="true">↗</span></button>
      </div>`;
  }

  document.addEventListener('click', (event) => {
    const control = event.target.closest('[data-action]');
    if (!control) return;
    const action = control.dataset.action;
    if (action === 'start') startRound();
    if (action === 'home') {
      event.preventDefault();
      goHome();
    }
    if (action === 'reset') startRound();
  });

  document.addEventListener('input', (event) => {
    if (event.target && event.target.id === 'guess-input') {
      state.guess = event.target.value;
      if (state.validation) {
        state.validation = '';
        const error = document.getElementById('guess-error');
        if (error) error.textContent = '';
      }
    }
  });

  document.addEventListener('submit', (event) => {
    if (event.target && event.target.id === 'guess-form') {
      state.guess = event.target.querySelector('#guess-input').value;
      submitGuess(event);
    }
  });

  render();
})();
