/* =========================================================
   MDmedical® — Kẹo Xuân Sắc (Authentic Candy Crush Engine)
   ========================================================= */

document.addEventListener('DOMContentLoaded', () => {
  initPetals();
  new CandyGame();
});

/* Ambient falling petals matching index.html */
function initPetals() {
  const layer = document.getElementById('petals-layer');
  if (!layer) return;
  const count = 14;
  for (let i = 0; i < count; i++) {
    const p = document.createElement('span');
    p.className = 'petal';
    const size = 9 + Math.random() * 10;
    p.style.width = `${size}px`;
    p.style.height = `${size * 0.72}px`;
    p.style.left = `${Math.random() * 100}%`;
    p.style.animationDuration = `${8 + Math.random() * 8}s`;
    p.style.animationDelay = `${-Math.random() * 12}s`;
    layer.appendChild(p);
  }
}

/* Lightweight Web Audio Synthesizer (no external audio files needed) */
class SoundFX {
  constructor() {
    this.enabled = true;
    this.ctx = null;
  }

  ensureCtx() {
    if (!this.enabled) return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  playTone(freq, duration = 0.12, type = 'sine', gainVal = 0.12, slideTo = null) {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
    gain.gain.setValueAtTime(gainVal, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration);
  }

  swap() {
    this.playTone(340, 0.08, 'triangle', 0.08, 460);
  }

  invalid() {
    this.playTone(210, 0.14, 'sawtooth', 0.06, 150);
  }

  match() {
    this.playTone(460, 0.13, 'sine', 0.12, 580);
  }

  special() {
    this.playTone(580, 0.22, 'triangle', 0.15, 220);
    setTimeout(() => this.playTone(760, 0.18, 'sine', 0.11, 980), 60);
  }

  bomb() {
    this.playTone(220, 0.35, 'sawtooth', 0.14, 70);
    setTimeout(() => this.playTone(660, 0.25, 'sine', 0.12, 1120), 50);
  }
}

/* 6 Jewel/Candy SVG Definitions + Color Bomb */
const CANDY_PALETTE = [
  { name: 'ruby', main: '#E11D68', dark: '#880E3B', light: '#FF8AB8' },
  { name: 'gold', main: '#F59E0B', dark: '#B45309', light: '#FDE68A' },
  { name: 'emerald', main: '#10B981', dark: '#047857', light: '#A7F3D0' },
  { name: 'sapphire', main: '#3B82F6', dark: '#1D4ED8', light: '#BFDBFE' },
  { name: 'amethyst', main: '#9333EA', dark: '#581C87', light: '#E9D5FF' },
  { name: 'coral', main: '#F97316', dark: '#C2410C', light: '#FED7AA' }
];

function getCandySVG(colorIdx, special) {
  if (special === 'bomb') {
    return `
      <svg viewBox="0 0 64 64" aria-hidden="true">
        <defs>
          <radialGradient id="bombCore" cx="42%" cy="38%" r="60%">
            <stop offset="0%" stop-color="#FFFFFF"/>
            <stop offset="32%" stop-color="#FFE8A3"/>
            <stop offset="68%" stop-color="#740D2A"/>
            <stop offset="100%" stop-color="#3B1222"/>
          </radialGradient>
        </defs>
        <circle cx="32" cy="32" r="27" fill="url(#bombCore)" stroke="#FFE8A3" stroke-width="2.5"/>
        <circle cx="32" cy="32" r="22" fill="none" stroke="#F6DFB0" stroke-width="1.4" stroke-dasharray="4 3" opacity="0.9"/>
        <!-- 8 Prismatic Jewel Petals -->
        <circle cx="32" cy="11" r="4.5" fill="#E11D68" stroke="#FFF" stroke-width="1.2"/>
        <circle cx="46.8" cy="17.2" r="4.5" fill="#F59E0B" stroke="#FFF" stroke-width="1.2"/>
        <circle cx="53" cy="32" r="4.5" fill="#10B981" stroke="#FFF" stroke-width="1.2"/>
        <circle cx="46.8" cy="46.8" r="4.5" fill="#3B82F6" stroke="#FFF" stroke-width="1.2"/>
        <circle cx="32" cy="53" r="4.5" fill="#9333EA" stroke="#FFF" stroke-width="1.2"/>
        <circle cx="17.2" cy="46.8" r="4.5" fill="#F97316" stroke="#FFF" stroke-width="1.2"/>
        <circle cx="11" cy="32" r="4.5" fill="#FF8AB8" stroke="#FFF" stroke-width="1.2"/>
        <circle cx="17.2" cy="17.2" r="4.5" fill="#A7F3D0" stroke="#FFF" stroke-width="1.2"/>
        <!-- Radiant Star Core -->
        <path d="M32 19 L35.5 28.5 L45 32 L35.5 35.5 L32 45 L28.5 35.5 L19 32 L28.5 28.5 Z" fill="#FFFFFF" stroke="#F6DFB0" stroke-width="1.2"/>
      </svg>`;
  }

  const c = CANDY_PALETTE[colorIdx];
  const gid = `g-${colorIdx}-${Math.random().toString(36).slice(2, 6)}`;
  const gloss = `<ellipse cx="24" cy="20" rx="8" ry="4.5" transform="rotate(-24 24 20)" fill="#FFFFFF" opacity="0.55"/>`;

  const shapes = [
    // 0: Ruby Rose Cushion
    `<rect x="9" y="9" width="46" height="46" rx="15" fill="url(#${gid})" stroke="${c.light}" stroke-width="2"/>
     <rect x="16" y="16" width="32" height="32" rx="10" fill="none" stroke="#FFF" stroke-width="1.4" opacity="0.35"/>`,
    // 1: Champagne Gold Star
    `<path d="M32 6 L39.5 21.5 L56.5 24 L44 36 L47 53 L32 45 L17 53 L20 36 L7.5 24 L24.5 21.5 Z" fill="url(#${gid})" stroke="${c.light}" stroke-width="2" stroke-linejoin="round"/>`,
    // 2: Emerald Droplet
    `<path d="M32 7 C44 20 53 30 53 40 C53 51.5 43.6 58 32 58 C20.4 58 11 51.5 11 40 C11 30 20 20 32 7 Z" fill="url(#${gid})" stroke="${c.light}" stroke-width="2"/>`,
    // 3: Sapphire Diamond
    `<path d="M32 6 L56 32 L32 58 L8 32 Z" fill="url(#${gid})" stroke="${c.light}" stroke-width="2" stroke-linejoin="round"/>
     <path d="M32 15 L47 32 L32 49 L17 32 Z" fill="none" stroke="#FFF" stroke-width="1.5" opacity="0.38"/>`,
    // 4: Amethyst Hexagon
    `<polygon points="32,6 54,19 54,45 32,58 10,45 10,19" fill="url(#${gid})" stroke="${c.light}" stroke-width="2" stroke-linejoin="round"/>`,
    // 5: Coral Blossom Circle
    `<circle cx="32" cy="32" r="24" fill="url(#${gid})" stroke="${c.light}" stroke-width="2"/>
     <circle cx="32" cy="32" r="14" fill="none" stroke="#FFF" stroke-width="1.5" opacity="0.35"/>`
  ];

  let specialOverlay = '';
  if (special === 'striped-h') {
    specialOverlay = `
      <g opacity="0.92">
        <rect x="8" y="18" width="48" height="4.5" rx="2.2" fill="#FFFFFF"/>
        <rect x="8" y="29.8" width="48" height="4.5" rx="2.2" fill="#FFE8A3"/>
        <rect x="8" y="41.5" width="48" height="4.5" rx="2.2" fill="#FFFFFF"/>
        <path d="M12 32 L19 27 L19 37 Z M52 32 L45 27 L45 37 Z" fill="#FFFFFF" stroke="#740D2A" stroke-width="1"/>
      </g>`;
  } else if (special === 'striped-v') {
    specialOverlay = `
      <g opacity="0.92">
        <rect x="18" y="8" width="4.5" height="48" rx="2.2" fill="#FFFFFF"/>
        <rect x="29.8" y="8" width="4.5" height="48" rx="2.2" fill="#FFE8A3"/>
        <rect x="41.5" y="8" width="4.5" height="48" rx="2.2" fill="#FFFFFF"/>
        <path d="M32 12 L27 19 L37 19 Z M32 52 L27 45 L37 45 Z" fill="#FFFFFF" stroke="#740D2A" stroke-width="1"/>
      </g>`;
  } else if (special === 'wrapped') {
    specialOverlay = `
      <g>
        <rect x="27.5" y="6" width="9" height="52" rx="3" fill="#FFE8A3" opacity="0.88" stroke="#740D2A" stroke-width="1"/>
        <rect x="6" y="27.5" width="52" height="9" rx="3" fill="#FFE8A3" opacity="0.88" stroke="#740D2A" stroke-width="1"/>
        <circle cx="32" cy="32" r="8.5" fill="#FFFFFF" stroke="#B81251" stroke-width="2"/>
        <path d="M32 25.5 L34 30 L38.5 32 L34 34 L32 38.5 L30 34 L25.5 32 L30 30 Z" fill="#B81251"/>
      </g>`;
  }

  return `
    <svg viewBox="0 0 64 64" aria-hidden="true">
      <defs>
        <linearGradient id="${gid}" x1="15%" y1="10%" x2="85%" y2="92%">
          <stop offset="0%" stop-color="${c.light}"/>
          <stop offset="45%" stop-color="${c.main}"/>
          <stop offset="100%" stop-color="${c.dark}"/>
        </linearGradient>
      </defs>
      ${shapes[colorIdx]}
      ${gloss}
      ${specialOverlay}
    </svg>`;
}

const sleep = (ms) => new Promise((res) => setTimeout(res, ms));
const keyOf = (r, c) => `${r},${c}`;
const SESSION_KEY = 'md_candy_daily_session';

function getTodayKey() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

class CandyGame {
  constructor() {
    this.size = 8;
    this.numColors = 6;
    this.board = [];
    this.cells = [];
    this.score = 0;
    this.bestScore = Number(localStorage.getItem('md_candy_best') || 0);
    this.maxMoves = 20;
    this.movesLeft = this.maxMoves;
    this.sessionDate = getTodayKey();
    this.claimedGoogle = false;
    this.claimedZalo = false;
    this.isGameOver = false;
    this.isProcessing = false;
    this.selected = null;
    this.dragStart = null;
    this.hintTimer = null;

    this.gridEl = document.getElementById('grid');
    this.fxLayer = document.getElementById('fx-layer');
    this.boardFrame = document.querySelector('.board-frame');
    this.scoreEl = document.getElementById('score');
    this.movesEl = document.getElementById('moves');
    this.bestEl = document.getElementById('best-score');
    this.toastEl = document.getElementById('banner-toast');
    this.gameOverModal = document.getElementById('gameover-modal');
    this.finalScoreEl = document.getElementById('final-score');
    this.finalBestEl = document.getElementById('final-best');
    this.btnBonusGoogle = document.getElementById('btn-bonus-google');
    this.btnBonusZalo = document.getElementById('btn-bonus-zalo');
    this.bonusQuestsEl = document.getElementById('bonus-quests');
    this.dailyDoneNoteEl = document.getElementById('daily-done-note');
    this.sound = new SoundFX();

    this.bindUI();
    this.loadOrStartDailySession();
  }

  bindUI() {
    this.btnBonusGoogle?.addEventListener('click', () => this.claimBonus('google'));
    this.btnBonusZalo?.addEventListener('click', () => this.claimBonus('zalo'));

    const soundBtn = document.getElementById('btn-sound');
    soundBtn?.addEventListener('click', () => {
      this.sound.enabled = !this.sound.enabled;
      soundBtn.textContent = this.sound.enabled ? '🔊' : '🔇';
    });

    const modal = document.getElementById('rules-modal');
    const openModal = () => { if (modal) modal.hidden = false; };
    const closeModal = () => { if (modal) modal.hidden = true; };
    document.getElementById('btn-rules')?.addEventListener('click', openModal);
    document.getElementById('btn-close-rules')?.addEventListener('click', closeModal);
    document.getElementById('btn-start-playing')?.addEventListener('click', closeModal);
    modal?.addEventListener('click', (e) => {
      if (e.target === modal) closeModal();
    });

    // Pointer (Mouse + Touch) swipe & tap handling
    this.gridEl.addEventListener('pointerdown', (e) => this.onPointerDown(e));
    window.addEventListener('pointermove', (e) => this.onPointerMove(e));
    window.addEventListener('pointerup', () => { this.dragStart = null; });
    window.addEventListener('pointercancel', () => { this.dragStart = null; });
  }

  getCellSize() {
    return this.gridEl.clientWidth / this.size || 56;
  }

  loadOrStartDailySession() {
    const today = getTodayKey();
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      if (raw) {
        const data = JSON.parse(raw);
        if (data && data.date === today && Array.isArray(data.board) && data.board.length === this.size) {
          this.sessionDate = today;
          this.score = Number(data.score) || 0;
          this.movesLeft = Math.max(0, Number(data.movesLeft ?? this.maxMoves));
          this.claimedGoogle = Boolean(data.claimedGoogle);
          this.claimedZalo = Boolean(data.claimedZalo);
          this.board = data.board;
          this.isGameOver = this.movesLeft <= 0;
          this.isProcessing = this.isGameOver;

          this.buildGridDOM();
          this.renderBoard();
          this.updateHUD();
          if (this.isGameOver) {
            this.showGameOverModal();
          } else {
            this.resetHintTimer();
          }
          return;
        }
      }
    } catch {
      // Fallback to fresh daily board if storage is corrupted
    }
    this.initBoard();
  }

  saveDailySession() {
    const payload = {
      date: this.sessionDate,
      score: this.score,
      movesLeft: this.movesLeft,
      claimedGoogle: this.claimedGoogle,
      claimedZalo: this.claimedZalo,
      board: this.board
    };
    try {
      localStorage.setItem(SESSION_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors
    }
  }

  initBoard() {
    this.sessionDate = getTodayKey();
    this.score = 0;
    this.movesLeft = this.maxMoves;
    this.claimedGoogle = false;
    this.claimedZalo = false;
    this.isGameOver = false;
    this.isProcessing = false;
    this.selected = null;
    if (this.gameOverModal) this.gameOverModal.hidden = true;
    this.updateHUD();

    this.board = Array.from({ length: this.size }, () => Array(this.size).fill(null));
    for (let r = 0; r < this.size; r++) {
      for (let c = 0; c < this.size; c++) {
        let color;
        do {
          color = Math.floor(Math.random() * this.numColors);
        } while (
          (c >= 2 && this.board[r][c - 1]?.color === color && this.board[r][c - 2]?.color === color) ||
          (r >= 2 && this.board[r - 1][c]?.color === color && this.board[r - 2][c]?.color === color)
        );
        this.board[r][c] = { color, special: null };
      }
    }

    if (!this.findAnyValidMove()) {
      this.shuffleBoard();
    }

    this.buildGridDOM();
    this.renderBoard();
    this.saveDailySession();
    this.resetHintTimer();
  }

  buildGridDOM() {
    this.gridEl.innerHTML = '';
    this.cells = [];
    for (let r = 0; r < this.size; r++) {
      this.cells[r] = [];
      for (let c = 0; c < this.size; c++) {
        const cell = document.createElement('div');
        cell.className = 'cell' + ((r + c) % 2 === 1 ? ' alt' : '');
        cell.dataset.r = r;
        cell.dataset.c = c;
        this.gridEl.appendChild(cell);
        this.cells[r][c] = cell;
      }
    }
  }

  renderBoard(animMoves = null) {
    const cellSize = this.getCellSize();

    for (let r = 0; r < this.size; r++) {
      for (let c = 0; c < this.size; c++) {
        const cell = this.cells[r][c];
        cell.classList.remove('selected', 'hint');
        if (this.selected && this.selected.r === r && this.selected.c === c) {
          cell.classList.add('selected');
        }

        const item = this.board[r][c];
        cell.innerHTML = '';
        if (!item) continue;

        const candy = document.createElement('div');
        candy.className = 'candy';
        if (item.special) candy.classList.add(`special-${item.special}`);
        if (item.justSpawned) {
          candy.classList.add('spawn-special');
          delete item.justSpawned;
        }
        candy.innerHTML = getCandySVG(item.color, item.special);

        if (animMoves) {
          const move = animMoves.get(keyOf(r, c));
          if (move && move.dropRows > 0) {
            const distPx = move.dropRows * cellSize;
            const dur = Math.min(680, 260 + move.dropRows * 70);
            candy.style.setProperty('--fall-duration', `${dur}ms`);
            candy.style.transition = 'none';
            candy.style.transform = `translateY(${-distPx}px)`;
            cell.appendChild(candy);
            requestAnimationFrame(() => {
              // Force layout
              void candy.offsetHeight;
              candy.classList.add('falling');
              candy.style.transition = '';
              candy.style.transform = 'translateY(0)';
            });
            continue;
          }
        }
        cell.appendChild(candy);
      }
    }
  }

  /* =========================================================
     INPUT: TAP-TO-SWAP & SWIPE/DRAG-TO-SWAP
     ========================================================= */
  onPointerDown(e) {
    if (this.sessionDate !== getTodayKey()) {
      this.initBoard();
      this.showToast('NGÀY MỚI — 20 LƯỢT MỚI!');
      return;
    }
    if (this.isProcessing) return;
    const cell = e.target.closest('.cell');
    if (!cell) return;

    this.clearHints();
    this.resetHintTimer();

    const r = Number(cell.dataset.r);
    const c = Number(cell.dataset.c);
    this.dragStart = { r, c, x: e.clientX, y: e.clientY, swiped: false };

    if (!this.selected) {
      this.selected = { r, c };
      this.cells[r][c].classList.add('selected');
    } else {
      const dr = Math.abs(this.selected.r - r);
      const dc = Math.abs(this.selected.c - c);
      if (dr + dc === 1) {
        const prev = this.selected;
        this.selected = null;
        this.dragStart = null;
        this.attemptSwap(prev.r, prev.c, r, c);
      } else if (dr === 0 && dc === 0) {
        this.selected = null;
        this.cells[r][c].classList.remove('selected');
      } else {
        this.cells[this.selected.r][this.selected.c].classList.remove('selected');
        this.selected = { r, c };
        this.cells[r][c].classList.add('selected');
      }
    }
  }

  onPointerMove(e) {
    if (!this.dragStart || this.dragStart.swiped || this.isProcessing) return;
    const dx = e.clientX - this.dragStart.x;
    const dy = e.clientY - this.dragStart.y;
    const threshold = Math.max(18, this.getCellSize() * 0.35);

    if (Math.abs(dx) < threshold && Math.abs(dy) < threshold) return;

    this.dragStart.swiped = true;
    const { r, c } = this.dragStart;
    let nr = r;
    let nc = c;
    if (Math.abs(dx) > Math.abs(dy)) {
      nc += dx > 0 ? 1 : -1;
    } else {
      nr += dy > 0 ? 1 : -1;
    }

    if (nr >= 0 && nr < this.size && nc >= 0 && nc < this.size) {
      this.selected = null;
      this.attemptSwap(r, c, nr, nc);
    }
  }

  /* =========================================================
     SWAP & SPECIAL COMBO EXECUTION
     ========================================================= */
  async attemptSwap(r1, c1, r2, c2) {
    this.isProcessing = true;
    this.clearHints();
    this.sound.swap();

    await this.animateSwapDOM(r1, c1, r2, c2);
    this.swapBoardData(r1, c1, r2, c2);
    this.renderBoard();

    const a = this.board[r1][c1];
    const b = this.board[r2][c2];

    // Check special-special or Color Bomb swap
    const hasBombOrDoubleSpecial = (a?.special === 'bomb' || b?.special === 'bomb' || (a?.special && b?.special));
    if (hasBombOrDoubleSpecial) {
      this.movesLeft = Math.max(0, this.movesLeft - 1);
      this.updateHUD();
    }

    const comboHandled = await this.handleSpecialSwap(r1, c1, r2, c2, a, b);
    if (comboHandled) {
      await this.collapseAndCascade();
      this.finishTurn();
      return;
    }

    const matchGroups = this.findMatchGroups();
    if (matchGroups.length === 0) {
      // Swap back (invalid move does not cost a move)
      this.sound.invalid();
      await this.animateSwapDOM(r1, c1, r2, c2);
      this.swapBoardData(r1, c1, r2, c2);
      this.renderBoard();
      this.isProcessing = false;
      this.resetHintTimer();
      return;
    }

    this.movesLeft = Math.max(0, this.movesLeft - 1);
    this.updateHUD();
    const swapPair = [keyOf(r1, c1), keyOf(r2, c2)];
    await this.resolveMatches(matchGroups, swapPair);
    await this.collapseAndCascade();
    this.finishTurn();
  }

  swapBoardData(r1, c1, r2, c2) {
    const tmp = this.board[r1][c1];
    this.board[r1][c1] = this.board[r2][c2];
    this.board[r2][c2] = tmp;
  }

  async animateSwapDOM(r1, c1, r2, c2) {
    const cellSize = this.getCellSize();
    const dx = (c2 - c1) * cellSize;
    const dy = (r2 - r1) * cellSize;
    const candy1 = this.cells[r1][c1].querySelector('.candy');
    const candy2 = this.cells[r2][c2].querySelector('.candy');

    if (candy1) candy1.style.transform = `translate(${dx}px, ${dy}px)`;
    if (candy2) candy2.style.transform = `translate(${-dx}px, ${-dy}px)`;
    await sleep(260);
  }

  async handleSpecialSwap(r1, c1, r2, c2, a, b) {
    if (!a || !b) return false;

    const toClear = new Set();

    // 1. Color Bomb + Color Bomb -> Concentric ring bloom across entire board!
    if (a.special === 'bomb' && b.special === 'bomb') {
      this.sound.bomb();
      this.showToast('ĐẠI TIỆC XUÂN SẮC!');
      this.shakeBoard();
      this.spawnShockwaveFX(r2, c2, 7);

      const maxRing = 7;
      for (let ring = 0; ring <= maxRing; ring++) {
        for (let r = 0; r < this.size; r++) {
          for (let c = 0; c < this.size; c++) {
            const dist = Math.max(Math.abs(r - r2), Math.abs(c - c2));
            if (dist === ring && this.board[r][c]) {
              const candyEl = this.cells[r][c]?.querySelector('.candy');
              if (candyEl) candyEl.classList.add('bomb-target');
              this.spawnParticlesFX(r, c, this.board[r][c].color);
              toClear.add(keyOf(r, c));
            }
          }
        }
        await sleep(75);
      }
      await sleep(180);
      await this.clearCellsWithFX(toClear, new Map(), 28);
      return true;
    }

    // 2. Color Bomb + Anything -> Staggered laser rays & emotional buildup!
    if (a.special === 'bomb' || b.special === 'bomb') {
      const bombPos = a.special === 'bomb' ? { r: r1, c: c1 } : { r: r2, c: c2 };
      const other = a.special === 'bomb' ? b : a;
      const targetColor = other.color;
      const targets = [];

      for (let r = 0; r < this.size; r++) {
        for (let c = 0; c < this.size; c++) {
          if (this.board[r][c]?.color === targetColor) {
            targets.push({ r, c });
          }
        }
      }

      this.sound.bomb();
      toClear.add(keyOf(bombPos.r, bombPos.c));

      if (other.special === 'striped-h' || other.special === 'striped-v' || other.special === 'wrapped') {
        this.showToast('NGŨ SẮC CHUYỂN VẬN!');
        for (const t of targets) {
          this.spawnRayFX(bombPos.r, bombPos.c, t.r, t.c);
          const cell = this.board[t.r][t.c];
          if (cell) {
            cell.special = other.special === 'wrapped'
              ? 'wrapped'
              : (Math.random() < 0.5 ? 'striped-h' : 'striped-v');
            cell.justSpawned = true;
            toClear.add(keyOf(t.r, t.c));
          }
          this.renderBoard();
          this.sound.match();
          await sleep(65);
        }
        await sleep(420);
      } else {
        this.showToast('LAN TỎA SẮC XUÂN!');
        for (const t of targets) {
          this.spawnRayFX(bombPos.r, bombPos.c, t.r, t.c);
          const candyEl = this.cells[t.r][t.c]?.querySelector('.candy');
          if (candyEl) candyEl.classList.add('bomb-target');
          toClear.add(keyOf(t.r, t.c));
          this.sound.match();
          await sleep(55);
        }
        await sleep(280);
      }

      await this.clearCellsWithFX(toClear, new Map(), 20);
      return true;
    }

    // 3. Two Special Candies combined (Striped / Wrapped)
    if (a.special && b.special) {
      this.sound.special();
      this.shakeBoard();
      const isStripedA = a.special.startsWith('striped');
      const isStripedB = b.special.startsWith('striped');

      if (isStripedA && isStripedB) {
        this.showToast('GIAO THỜI CHỮ THẬP!');
        this.spawnBeamFX(r2, c2, 'h');
        await sleep(160);
        this.spawnBeamFX(r2, c2, 'v');
        for (let i = 0; i < this.size; i++) {
          toClear.add(keyOf(r2, i));
          toClear.add(keyOf(i, c2));
        }
        await sleep(200);
      } else if (a.special === 'wrapped' && b.special === 'wrapped') {
        // Double 5x5 Explosion!
        this.showToast('BỪNG NỞ CÁT TƯỜNG ×2!');
        this.spawnShockwaveFX(r2, c2, 5);
        for (let r = r2 - 2; r <= r2 + 2; r++) {
          for (let c = c2 - 2; c <= c2 + 2; c++) {
            if (r >= 0 && r < this.size && c >= 0 && c < this.size) {
              toClear.add(keyOf(r, c));
            }
          }
        }
        toClear.add(keyOf(r1, c1));
        toClear.add(keyOf(r2, c2));
        await this.clearCellsWithFX(toClear, new Map(), 22);

        // Collapse slightly and trigger 2nd 5x5 explosion wave!
        await this.collapseOnlyOnce();
        await sleep(220);
        this.sound.special();
        this.shakeBoard();
        this.spawnShockwaveFX(r2, c2, 5.4);
        const wave2 = new Set();
        for (let r = r2 - 2; r <= r2 + 2; r++) {
          for (let c = c2 - 2; c <= c2 + 2; c++) {
            if (r >= 0 && r < this.size && c >= 0 && c < this.size) {
              wave2.add(keyOf(r, c));
            }
          }
        }
        await this.clearCellsWithFX(wave2, new Map(), 22);
        return true;
      } else {
        // Striped + Wrapped -> Wave 1: 3 rows beam + immediate clear; Wave 2: 3 cols beam + immediate clear!
        this.showToast('HÀO QUANG 3 TẦNG XUÂN!');
        const rowSet = new Set();
        rowSet.add(keyOf(r1, c1));
        rowSet.add(keyOf(r2, c2));
        for (let d = -1; d <= 1; d++) {
          if (r2 + d >= 0 && r2 + d < this.size) {
            this.spawnBeamFX(r2 + d, c2, 'h');
            for (let c = 0; c < this.size; c++) rowSet.add(keyOf(r2 + d, c));
          }
        }
        await this.clearCellsWithFX(rowSet, new Map(), 22);

        await sleep(140);
        this.sound.special();
        this.shakeBoard();
        const colSet = new Set();
        for (let d = -1; d <= 1; d++) {
          if (c2 + d >= 0 && c2 + d < this.size) {
            this.spawnBeamFX(r2, c2 + d, 'v');
            for (let r = 0; r < this.size; r++) colSet.add(keyOf(r, c2 + d));
          }
        }
        await this.clearCellsWithFX(colSet, new Map(), 22);
        return true;
      }

      toClear.add(keyOf(r1, c1));
      toClear.add(keyOf(r2, c2));
      await this.clearCellsWithFX(toClear, new Map(), 22);
      return true;
    }

    return false;
  }

  /* =========================================================
     AUTHENTIC MATCH DETECTION (3, 4, L/T, 5+)
     ========================================================= */
  findMatchGroups() {
    const hRuns = [];
    const vRuns = [];

    // Horizontal runs
    for (let r = 0; r < this.size; r++) {
      let c = 0;
      while (c < this.size) {
        const item = this.board[r][c];
        if (!item || item.special === 'bomb') { c++; continue; }
        let end = c + 1;
        while (end < this.size && this.board[r][end]?.color === item.color && this.board[r][end]?.special !== 'bomb') {
          end++;
        }
        if (end - c >= 3) {
          const cells = [];
          for (let k = c; k < end; k++) cells.push({ r, c: k });
          hRuns.push({ color: item.color, dir: 'h', len: end - c, cells });
        }
        c = end;
      }
    }

    // Vertical runs
    for (let c = 0; c < this.size; c++) {
      let r = 0;
      while (r < this.size) {
        const item = this.board[r][c];
        if (!item || item.special === 'bomb') { r++; continue; }
        let end = r + 1;
        while (end < this.size && this.board[end][c]?.color === item.color && this.board[end][c]?.special !== 'bomb') {
          end++;
        }
        if (end - r >= 3) {
          const cells = [];
          for (let k = r; k < end; k++) cells.push({ r: k, c });
          vRuns.push({ color: item.color, dir: 'v', len: end - r, cells });
        }
        r = end;
      }
    }

    // Merge intersecting runs of the same color into groups
    const allRuns = [...hRuns, ...vRuns];
    const used = new Array(allRuns.length).fill(false);
    const groups = [];

    for (let i = 0; i < allRuns.length; i++) {
      if (used[i]) continue;
      used[i] = true;
      const queue = [allRuns[i]];
      const groupCells = new Map();
      let hasH = false;
      let hasV = false;
      let maxLen = 0;
      let primaryDir = allRuns[i].dir;

      while (queue.length > 0) {
        const cur = queue.shift();
        if (cur.dir === 'h') hasH = true;
        else hasV = true;
        if (cur.len > maxLen) {
          maxLen = cur.len;
          primaryDir = cur.dir;
        }
        for (const pt of cur.cells) {
          groupCells.set(keyOf(pt.r, pt.c), pt);
        }

        for (let j = 0; j < allRuns.length; j++) {
          if (used[j] || allRuns[j].color !== cur.color) continue;
          const intersects = allRuns[j].cells.some((pt) => groupCells.has(keyOf(pt.r, pt.c)));
          if (intersects) {
            used[j] = true;
            queue.push(allRuns[j]);
          }
        }
      }

      let spawnSpecial = null;
      if (maxLen >= 5) {
        spawnSpecial = 'bomb';
      } else if (hasH && hasV) {
        spawnSpecial = 'wrapped';
      } else if (maxLen === 4) {
        spawnSpecial = primaryDir === 'h' ? 'striped-v' : 'striped-h';
      }

      groups.push({
        color: allRuns[i].color,
        cells: Array.from(groupCells.values()),
        spawnSpecial
      });
    }

    return groups;
  }

  async resolveMatches(groups, swapPair = []) {
    const toClear = new Set();
    const spawnMap = new Map(); // key -> { color, special }

    for (const g of groups) {
      let spawnKey = null;
      if (g.spawnSpecial) {
        const preferred = g.cells.find((pt) => swapPair.includes(keyOf(pt.r, pt.c)));
        const targetPt = preferred || g.cells[Math.floor(g.cells.length / 2)];
        spawnKey = keyOf(targetPt.r, targetPt.c);
        spawnMap.set(spawnKey, {
          color: g.spawnSpecial === 'bomb' ? -1 : g.color,
          special: g.spawnSpecial,
          justSpawned: true
        });
      }

      for (const pt of g.cells) {
        toClear.add(keyOf(pt.r, pt.c));
      }
    }

    if (groups.some((g) => g.spawnSpecial === 'bomb')) {
      this.showToast('NGỌC XUÂN NGŨ SẮC!');
    } else if (groups.some((g) => g.spawnSpecial === 'wrapped')) {
      this.showToast('HỘP QUÀ CÁT TƯỜNG!');
    } else if (groups.some((g) => g.spawnSpecial?.startsWith('striped'))) {
      this.showToast('TIA SÁNG KHỞI SẮC!');
    }

    this.sound.match();
    await this.clearCellsWithFX(toClear, spawnMap, 10);
  }

  /* Expand special candies caught in blasts (chain reactions!) */
  async clearCellsWithFX(initialSet, spawnMap, pointsPerCandy) {
    const expanded = new Set(initialSet);
    const queue = Array.from(initialSet);
    const triggered = new Set();

    while (queue.length > 0) {
      const k = queue.shift();
      if (triggered.has(k)) continue;
      // Do not detonate a candy that is being newly created on this exact spot unless already special
      const [r, c] = k.split(',').map(Number);
      const item = this.board[r][c];
      if (!item || !item.special) continue;
      triggered.add(k);

      if (item.special === 'striped-h') {
        this.sound.special();
        this.spawnBeamFX(r, c, 'h');
        for (let col = 0; col < this.size; col++) {
          const nk = keyOf(r, col);
          if (!expanded.has(nk)) { expanded.add(nk); queue.push(nk); }
        }
      } else if (item.special === 'striped-v') {
        this.sound.special();
        this.spawnBeamFX(r, c, 'v');
        for (let row = 0; row < this.size; row++) {
          const nk = keyOf(row, c);
          if (!expanded.has(nk)) { expanded.add(nk); queue.push(nk); }
        }
      } else if (item.special === 'wrapped') {
        this.sound.special();
        this.shakeBoard();
        this.spawnShockwaveFX(r, c, 3);
        for (let rr = r - 1; rr <= r + 1; rr++) {
          for (let cc = c - 1; cc <= c + 1; cc++) {
            if (rr >= 0 && rr < this.size && cc >= 0 && cc < this.size) {
              const nk = keyOf(rr, cc);
              if (!expanded.has(nk)) { expanded.add(nk); queue.push(nk); }
            }
          }
        }
      } else if (item.special === 'bomb' && !spawnMap.has(k)) {
        // Chain-triggered Color Bomb picks a random color present on board
        const targetColor = Math.floor(Math.random() * this.numColors);
        this.sound.bomb();
        for (let rr = 0; rr < this.size; rr++) {
          for (let cc = 0; cc < this.size; cc++) {
            if (this.board[rr][cc]?.color === targetColor) {
              const nk = keyOf(rr, cc);
              if (!expanded.has(nk)) { expanded.add(nk); queue.push(nk); }
            }
          }
        }
      }
    }

    // Pop animation & particles
    let clearedCount = 0;
    let sumR = 0;
    let sumC = 0;

    for (const k of expanded) {
      const [r, c] = k.split(',').map(Number);
      const item = this.board[r][c];
      if (item) {
        clearedCount++;
        sumR += r;
        sumC += c;
        const candyEl = this.cells[r][c]?.querySelector('.candy');
        if (candyEl) candyEl.classList.add('popping');
        this.spawnParticlesFX(r, c, item.color);
      }
    }

    const earned = clearedCount * pointsPerCandy;
    if (earned > 0) {
      this.score += earned;
      if (this.score > this.bestScore) {
        this.bestScore = this.score;
        localStorage.setItem('md_candy_best', String(this.bestScore));
      }
      this.updateHUD(true);
      this.spawnScoreFX(sumR / clearedCount, sumC / clearedCount, `+${earned}`);
    }

    await sleep(390);

    // Apply clears & spawn new specials
    for (const k of expanded) {
      const [r, c] = k.split(',').map(Number);
      if (spawnMap.has(k)) {
        this.board[r][c] = spawnMap.get(k);
      } else {
        this.board[r][c] = null;
      }
    }
    this.renderBoard();
  }

  /* =========================================================
     GRAVITY COLLAPSE & CASCADE LOOP
     ========================================================= */
  async collapseOnlyOnce() {
    const animMoves = new Map();
    let maxDrop = 0;

    for (let c = 0; c < this.size; c++) {
      let writeRow = this.size - 1;
      for (let r = this.size - 1; r >= 0; r--) {
        if (this.board[r][c] !== null) {
          if (writeRow !== r) {
            this.board[writeRow][c] = this.board[r][c];
            this.board[r][c] = null;
            const dropRows = writeRow - r;
            maxDrop = Math.max(maxDrop, dropRows);
            animMoves.set(keyOf(writeRow, c), { dropRows });
          }
          writeRow--;
        }
      }

      for (let r = writeRow; r >= 0; r--) {
        this.board[r][c] = {
          color: Math.floor(Math.random() * this.numColors),
          special: null
        };
        const dropRows = writeRow + 1;
        maxDrop = Math.max(maxDrop, dropRows);
        animMoves.set(keyOf(r, c), { dropRows });
      }
    }

    if (maxDrop > 0) {
      this.renderBoard(animMoves);
      const waitMs = Math.min(700, 280 + maxDrop * 70);
      await sleep(waitMs);
    }
  }

  async collapseAndCascade() {
    while (true) {
      await this.collapseOnlyOnce();

      const nextMatches = this.findMatchGroups();
      if (nextMatches.length === 0) break;

      await sleep(120);
      await this.resolveMatches(nextMatches);
    }
  }

  finishTurn() {
    this.updateHUD();
    this.saveDailySession();
    if (this.movesLeft <= 0) {
      this.isGameOver = true;
      this.isProcessing = true;
      this.clearHints();
      this.showGameOverModal();
      return;
    }

    if (!this.findAnyValidMove()) {
      this.showToast('XÁO TRỘN BÀN KẸO!');
      this.shuffleBoard();
      this.renderBoard();
      this.saveDailySession();
    }
    this.isProcessing = false;
    this.resetHintTimer();
  }

  showGameOverModal() {
    if (this.finalScoreEl) this.finalScoreEl.textContent = this.score.toLocaleString('vi-VN');
    if (this.finalBestEl) this.finalBestEl.textContent = this.bestScore.toLocaleString('vi-VN');

    if (this.btnBonusGoogle) {
      this.btnBonusGoogle.classList.toggle('claimed', this.claimedGoogle);
      const tag = this.btnBonusGoogle.querySelector('.bonus-tag');
      if (tag) tag.textContent = this.claimedGoogle ? '✓ Đã nhận' : '+10 lượt';
    }
    if (this.btnBonusZalo) {
      this.btnBonusZalo.classList.toggle('claimed', this.claimedZalo);
      const tag = this.btnBonusZalo.querySelector('.bonus-tag');
      if (tag) tag.textContent = this.claimedZalo ? '✓ Đã nhận' : '+10 lượt';
    }

    const allClaimed = this.claimedGoogle && this.claimedZalo;
    if (this.dailyDoneNoteEl) this.dailyDoneNoteEl.hidden = !allClaimed;
    if (this.gameOverModal) this.gameOverModal.hidden = false;
  }

  claimBonus(type) {
    if (type === 'google' && this.claimedGoogle) return;
    if (type === 'zalo' && this.claimedZalo) return;

    if (type === 'google') this.claimedGoogle = true;
    if (type === 'zalo') this.claimedZalo = true;

    this.movesLeft += 10;
    this.isGameOver = false;
    this.isProcessing = false;
    if (this.gameOverModal) this.gameOverModal.hidden = true;
    this.updateHUD();
    this.saveDailySession();
    this.sound.special();
    this.showToast('+10 LƯỢT CHƠI XUÂN SẮC!');
    this.resetHintTimer();
  }

  /* =========================================================
     VALID MOVE CHECK & HINT SYSTEM
     ========================================================= */
  findAnyValidMove() {
    for (let r = 0; r < this.size; r++) {
      for (let c = 0; c < this.size; c++) {
        const cur = this.board[r][c];
        if (!cur) continue;
        if (cur.special === 'bomb') return [{ r, c }, { r, c: c + 1 < this.size ? c + 1 : c - 1 }];

        const dirs = [[0, 1], [1, 0]];
        for (const [dr, dc] of dirs) {
          const nr = r + dr;
          const nc = c + dc;
          if (nr >= this.size || nc >= this.size) continue;
          const nxt = this.board[nr][nc];
          if (!nxt) continue;
          if (nxt.special === 'bomb' || (cur.special && nxt.special)) return [{ r, c }, { r: nr, c: nc }];

          this.swapBoardData(r, c, nr, nc);
          const hasMatch = this.hasQuickMatchAt(r, c) || this.hasQuickMatchAt(nr, nc);
          this.swapBoardData(r, c, nr, nc);
          if (hasMatch) return [{ r, c }, { r: nr, c: nc }];
        }
      }
    }
    return null;
  }

  hasQuickMatchAt(r, c) {
    const item = this.board[r][c];
    if (!item || item.special === 'bomb') return false;
    const color = item.color;

    let h = 1;
    for (let i = c - 1; i >= 0 && this.board[r][i]?.color === color && this.board[r][i]?.special !== 'bomb'; i--) h++;
    for (let i = c + 1; i < this.size && this.board[r][i]?.color === color && this.board[r][i]?.special !== 'bomb'; i++) h++;
    if (h >= 3) return true;

    let v = 1;
    for (let i = r - 1; i >= 0 && this.board[i][c]?.color === color && this.board[i][c]?.special !== 'bomb'; i--) v++;
    for (let i = r + 1; i < this.size && this.board[i][c]?.color === color && this.board[i][c]?.special !== 'bomb'; i++) v++;
    return v >= 3;
  }

  shuffleBoard() {
    const flat = [];
    for (let r = 0; r < this.size; r++) {
      for (let c = 0; c < this.size; c++) flat.push(this.board[r][c]);
    }
    for (let i = flat.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [flat[i], flat[j]] = [flat[j], flat[i]];
    }
    let idx = 0;
    for (let r = 0; r < this.size; r++) {
      for (let c = 0; c < this.size; c++) this.board[r][c] = flat[idx++];
    }
    if (this.findMatchGroups().length > 0 || !this.findAnyValidMove()) {
      // Fallback fresh colors if shuffle created instant matches or deadlock
      for (let r = 0; r < this.size; r++) {
        for (let c = 0; c < this.size; c++) {
          let color;
          do {
            color = Math.floor(Math.random() * this.numColors);
          } while (
            (c >= 2 && this.board[r][c - 1]?.color === color && this.board[r][c - 2]?.color === color) ||
            (r >= 2 && this.board[r - 1][c]?.color === color && this.board[r - 2][c]?.color === color)
          );
          this.board[r][c] = { color, special: null };
        }
      }
    }
  }

  resetHintTimer() {
    clearTimeout(this.hintTimer);
    this.hintTimer = setTimeout(() => {
      if (this.isProcessing) return;
      const move = this.findAnyValidMove();
      if (move) {
        move.forEach(({ r, c }) => this.cells[r][c]?.classList.add('hint'));
      }
    }, 4800);
  }

  clearHints() {
    clearTimeout(this.hintTimer);
    this.gridEl.querySelectorAll('.cell.hint').forEach((el) => el.classList.remove('hint'));
  }

  /* =========================================================
     VISUAL FX & HUD
     ========================================================= */
  updateHUD(bump = false) {
    if (this.scoreEl) {
      this.scoreEl.textContent = this.score.toLocaleString('vi-VN');
      if (bump) {
        this.scoreEl.classList.remove('bump');
        void this.scoreEl.offsetWidth;
        this.scoreEl.classList.add('bump');
      }
    }
    if (this.movesEl) {
      this.movesEl.textContent = String(this.movesLeft);
      this.movesEl.classList.toggle('low-moves', this.movesLeft > 0 && this.movesLeft <= 5);
    }
    if (this.bestEl) this.bestEl.textContent = this.bestScore.toLocaleString('vi-VN');
  }

  showToast(text) {
    if (!this.toastEl) return;
    this.toastEl.textContent = text;
    this.toastEl.classList.remove('show');
    void this.toastEl.offsetWidth;
    this.toastEl.classList.add('show');
  }

  shakeBoard() {
    if (!this.boardFrame) return;
    this.boardFrame.classList.remove('shake');
    void this.boardFrame.offsetWidth;
    this.boardFrame.classList.add('shake');
  }

  spawnBeamFX(r, c, dir) {
    const cellSize = this.getCellSize();
    const beam = document.createElement('div');
    beam.className = dir === 'h' ? 'fx-beam-h' : 'fx-beam-v';
    if (dir === 'h') beam.style.top = `${(r + 0.5) * cellSize}px`;
    else beam.style.left = `${(c + 0.5) * cellSize}px`;
    this.fxLayer.appendChild(beam);
    setTimeout(() => beam.remove(), 650);
  }

  spawnShockwaveFX(r, c, span = 3) {
    const cellSize = this.getCellSize();
    const wave = document.createElement('div');
    wave.className = 'fx-shockwave';
    wave.style.left = `${(c + 0.5) * cellSize}px`;
    wave.style.top = `${(r + 0.5) * cellSize}px`;
    wave.style.width = `${cellSize * span}px`;
    wave.style.height = `${cellSize * span}px`;
    this.fxLayer.appendChild(wave);
    setTimeout(() => wave.remove(), 840);
  }

  spawnRayFX(r1, c1, r2, c2) {
    const cellSize = this.getCellSize();
    const x1 = (c1 + 0.5) * cellSize;
    const y1 = (r1 + 0.5) * cellSize;
    const x2 = (c2 + 0.5) * cellSize;
    const y2 = (r2 + 0.5) * cellSize;
    const dist = Math.hypot(x2 - x1, y2 - y1);
    const angle = Math.atan2(y2 - y1, x2 - x1);

    const ray = document.createElement('div');
    ray.className = 'fx-ray';
    ray.style.left = `${x1}px`;
    ray.style.top = `${y1}px`;
    ray.style.width = `${dist}px`;
    ray.style.setProperty('--ang', `${angle}rad`);
    this.fxLayer.appendChild(ray);
    setTimeout(() => ray.remove(), 450);
  }

  spawnParticlesFX(r, c, colorIdx) {
    const cellSize = this.getCellSize();
    const cx = (c + 0.5) * cellSize;
    const cy = (r + 0.5) * cellSize;
    const color = colorIdx >= 0 && CANDY_PALETTE[colorIdx] ? CANDY_PALETTE[colorIdx].light : '#FFE8A3';

    for (let i = 0; i < 6; i++) {
      const p = document.createElement('div');
      p.className = 'fx-particle';
      const angle = (Math.PI * 2 * i) / 6 + (Math.random() - 0.5) * 0.5;
      const dist = cellSize * (0.45 + Math.random() * 0.55);
      p.style.left = `${cx}px`;
      p.style.top = `${cy}px`;
      p.style.background = color;
      p.style.boxShadow = `0 0 6px ${color}`;
      p.style.setProperty('--dx', `${Math.cos(angle) * dist}px`);
      p.style.setProperty('--dy', `${Math.sin(angle) * dist}px`);
      this.fxLayer.appendChild(p);
      setTimeout(() => p.remove(), 800);
    }
  }

  spawnScoreFX(r, c, text) {
    const cellSize = this.getCellSize();
    const el = document.createElement('div');
    el.className = 'fx-score';
    el.textContent = text;
    el.style.left = `${(c + 0.5) * cellSize}px`;
    el.style.top = `${(r + 0.5) * cellSize}px`;
    this.fxLayer.appendChild(el);
    setTimeout(() => el.remove(), 1080);
  }
}
