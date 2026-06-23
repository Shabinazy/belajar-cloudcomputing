/* ══════════════════════════════════════════════════════════
   SISTEM PREDIKSI KELULUSAN MAHASISWA
   JavaScript — Core Engine (Pure JS, No ML Library)
   ══════════════════════════════════════════════════════════ */

'use strict';

/* ──────────────────────────────────────────────
   1. CONSTANTS & CONFIG
   ────────────────────────────────────────────── */
const BOBOT = { TUGAS: 0.3, UTS: 0.3, UAS: 0.4 };
const THRESHOLD = 60;          // Batas kelulusan minimum

/* ──────────────────────────────────────────────
   2. BEST-FIRST SEARCH ENGINE
   ────────────────────────────────────────────── */

/**
 * Merepresentasikan sebuah "state" dalam ruang pencarian.
 * Setiap state memiliki nilai komponen dan skor heuristik h(n).
 */
class SearchState {
  constructor(tugas, uts, uas) {
    this.tugas = tugas;
    this.uts   = uts;
    this.uas   = uas;
    this.hScore = this.heuristic();   // h(n)
  }

  /** Fungsi heuristik: h(n) = (Tugas×0.3) + (UTS×0.3) + (UAS×0.4) */
  heuristic() {
    return (this.tugas * BOBOT.TUGAS) +
           (this.uts   * BOBOT.UTS)   +
           (this.uas   * BOBOT.UAS);
  }

  /** Apakah state ini merupakan goal state? (h(n) ≥ threshold) */
  isGoal() {
    return this.hScore >= THRESHOLD;
  }
}

/**
 * Priority Queue sederhana (min-heap) untuk Best-First Search.
 * Elemen dengan hScore TERTINGGI diproses pertama (max-priority).
 */
class PriorityQueue {
  constructor() { this.heap = []; }

  push(state) {
    this.heap.push(state);
    this.heap.sort((a, b) => b.hScore - a.hScore);  // descending h(n)
  }

  pop() { return this.heap.shift(); }

  isEmpty() { return this.heap.length === 0; }
}

/**
 * Best-First Search Algorithm
 * ----------------------------
 * Mengeksplorasi kandidat state dari antrian prioritas berdasarkan h(n).
 * Dalam kasus ini, ruang pencarian adalah satu state tunggal (input user).
 * Algoritma mengevaluasi apakah state tersebut adalah goal state.
 *
 * @param {number} tugas - Nilai tugas (0-100)
 * @param {number} uts   - Nilai UTS (0-100)
 * @param {number} uas   - Nilai UAS (0-100)
 * @returns {{ state: SearchState, trace: string[], verdict: string }}
 */
function bestFirstSearch(tugas, uts, uas) {
  const trace = [];
  const pq    = new PriorityQueue();

  // --- Step 1: Inisialisasi state awal ---
  const initialState = new SearchState(tugas, uts, uas);
  pq.push(initialState);
  trace.push({
    text : 'Inisialisasi state awal',
    val  : `h(n) = ${initialState.hScore.toFixed(2)}`
  });

  // --- Step 2: Ekspansi node dari antrian prioritas ---
  const currentState = pq.pop();
  trace.push({
    text : 'Ekspansi node dengan h(n) tertinggi',
    val  : `Tugas=${tugas}, UTS=${uts}, UAS=${uas}`
  });

  // --- Step 3: Hitung kontribusi tiap komponen ---
  const cTugas = tugas * BOBOT.TUGAS;
  const cUts   = uts   * BOBOT.UTS;
  const cUas   = uas   * BOBOT.UAS;
  trace.push({
    text : 'Evaluasi komponen heuristik',
    val  : `${cTugas.toFixed(2)} + ${cUts.toFixed(2)} + ${cUas.toFixed(2)}`
  });

  // --- Step 4: Bandingkan dengan threshold ---
  trace.push({
    text : `Bandingkan h(n) dengan threshold`,
    val  : `${currentState.hScore.toFixed(2)} ${currentState.isGoal() ? '≥' : '<'} ${THRESHOLD}`
  });

  // --- Step 5: Goal test ---
  const verdict = currentState.isGoal() ? 'LULUS' : 'TIDAK LULUS';
  trace.push({
    text : 'Goal Test',
    val  : verdict
  });

  return {
    state  : currentState,
    trace  : trace,
    verdict: verdict
  };
}

/* ──────────────────────────────────────────────
   3. PARTICLE CANVAS (Background Animation)
   ────────────────────────────────────────────── */
function initParticles() {
  const canvas = document.getElementById('particle-canvas');
  const ctx    = canvas.getContext('2d');
  let W, H, particles;

  function resize() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }

  function createParticle() {
    return {
      x  : Math.random() * W,
      y  : Math.random() * H,
      r  : Math.random() * 1.5 + 0.3,
      vx : (Math.random() - 0.5) * 0.35,
      vy : (Math.random() - 0.5) * 0.35,
      a  : Math.random() * 0.5 + 0.1,
    };
  }

  function init() {
    resize();
    particles = Array.from({ length: 90 }, createParticle);
  }

  function drawLines() {
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const d  = Math.sqrt(dx * dx + dy * dy);
        if (d < 130) {
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = `rgba(59,130,246,${0.12 * (1 - d / 130)})`;
          ctx.lineWidth = 0.7;
          ctx.stroke();
        }
      }
    }
  }

  function animate() {
    ctx.clearRect(0, 0, W, H);
    drawLines();
    particles.forEach(p => {
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0 || p.x > W) p.vx *= -1;
      if (p.y < 0 || p.y > H) p.vy *= -1;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(99,153,255,${p.a})`;
      ctx.fill();
    });
    requestAnimationFrame(animate);
  }

  window.addEventListener('resize', () => { resize(); });
  init();
  animate();
}

/* ──────────────────────────────────────────────
   4. GAUGE SVG ANIMATION
   ────────────────────────────────────────────── */
function updateGauge(score, isLulus) {
  const arc      = document.getElementById('gauge-arc');
  const needle   = document.getElementById('gauge-needle');
  const scoreEl  = document.getElementById('gauge-score-text');

  // Arc: semicircle r=90, total arc length ≈ π×90
  const totalLen  = Math.PI * 90;
  const fillRatio = Math.min(score / 100, 1);
  const fillLen   = fillRatio * totalLen;
  const gapLen    = totalLen - fillLen;

  arc.style.strokeDasharray  = `${fillLen} ${gapLen + 1}`;
  arc.style.strokeDashoffset = '0';
  arc.style.stroke           = isLulus ? '#16A34A' : '#DC2626';

  // Needle: -90deg (left=0) → +90deg (right=100)
  const angle = -90 + fillRatio * 180;
  needle.style.transform = `rotate(${angle}deg)`;

  // Animate score counter
  let current = 0;
  const step  = score / 40;
  const timer = setInterval(() => {
    current += step;
    if (current >= score) { current = score; clearInterval(timer); }
    scoreEl.textContent = current.toFixed(1);
  }, 25);
}

/* ──────────────────────────────────────────────
   5. LIVE INPUT FEEDBACK
   ────────────────────────────────────────────── */
function bindLiveFeedback() {
  const fields = [
    { input: 'nilai-tugas', contrib: 'contrib-tugas', prog: 'prog-tugas', bobot: BOBOT.TUGAS },
    { input: 'nilai-uts',   contrib: 'contrib-uts',   prog: 'prog-uts',   bobot: BOBOT.UTS   },
    { input: 'nilai-uas',   contrib: 'contrib-uas',   prog: 'prog-uas',   bobot: BOBOT.UAS   },
  ];

  fields.forEach(({ input: id, contrib: cId, prog: pId, bobot }) => {
    const el = document.getElementById(id);
    el.addEventListener('input', () => {
      const raw = parseFloat(el.value);
      const val = isNaN(raw) ? 0 : Math.min(Math.max(raw, 0), 100);

      // Contribution
      document.getElementById(cId).textContent = (val * bobot).toFixed(2);

      // Progress bar (relative to max contribution)
      const pct = val;
      document.getElementById(pId).style.width = pct + '%';

      // Input styling
      if (el.value === '') {
        el.classList.remove('valid', 'invalid');
      } else if (val >= 0 && val <= 100) {
        el.classList.add('valid');
        el.classList.remove('invalid');
      } else {
        el.classList.add('invalid');
        el.classList.remove('valid');
      }
    });
  });
}

/* ──────────────────────────────────────────────
   6. RENDER RESULT
   ────────────────────────────────────────────── */
function renderResult(result) {
  const { state, trace, verdict } = result;
  const isLulus = verdict === 'LULUS';

  // Show / hide panels
  document.getElementById('result-idle').classList.add('hidden');
  const output = document.getElementById('result-output');
  output.classList.remove('hidden');

  // Gauge
  updateGauge(state.hScore, isLulus);

  // Verdict banner
  const banner = document.getElementById('verdict-banner');
  banner.className = 'verdict ' + (isLulus ? 'lulus' : 'gagal');

  document.getElementById('verdict-icon').textContent  = isLulus ? '🎓' : '❌';
  document.getElementById('verdict-text').textContent  = verdict;
  document.getElementById('verdict-sub').textContent   =
    isLulus
      ? `Skor ${state.hScore.toFixed(2)} ≥ ${THRESHOLD} — Mahasiswa memenuhi syarat kelulusan`
      : `Skor ${state.hScore.toFixed(2)} < ${THRESHOLD} — Mahasiswa belum memenuhi syarat kelulusan`;

  // Breakdown
  document.getElementById('bd-tugas').textContent = `${state.tugas} × 0.3 = ${(state.tugas * BOBOT.TUGAS).toFixed(2)}`;
  document.getElementById('bd-uts').textContent   = `${state.uts}   × 0.3 = ${(state.uts   * BOBOT.UTS).toFixed(2)}`;
  document.getElementById('bd-uas').textContent   = `${state.uas}   × 0.4 = ${(state.uas   * BOBOT.UAS).toFixed(2)}`;
  document.getElementById('bd-total').textContent = state.hScore.toFixed(2);

  // Search trace
  const container = document.getElementById('trace-steps');
  container.innerHTML = '';
  trace.forEach((step, i) => {
    const div = document.createElement('div');
    div.className = 'trace-step';
    div.style.animationDelay = `${i * 0.12}s`;
    div.innerHTML = `
      <div class="step-num">${i + 1}</div>
      <div>
        <span class="step-txt">${step.text}: </span>
        <span class="step-val">${step.val}</span>
      </div>`;
    container.appendChild(div);
  });

  // Scroll into view
  document.getElementById('result-card').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

/* ──────────────────────────────────────────────
   7. VALIDATION HELPER
   ────────────────────────────────────────────── */
function getValidatedValue(id) {
  const el  = document.getElementById(id);
  const raw = parseFloat(el.value);
  if (isNaN(raw) || raw < 0 || raw > 100) return null;
  return raw;
}

/* ──────────────────────────────────────────────
   8. FORM HANDLERS
   ────────────────────────────────────────────── */
function bindForm() {
  const form      = document.getElementById('prediction-form');
  const btnReset  = document.getElementById('btn-reset');

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const tugas = getValidatedValue('nilai-tugas');
    const uts   = getValidatedValue('nilai-uts');
    const uas   = getValidatedValue('nilai-uas');

    // Highlight invalid fields
    ['nilai-tugas', 'nilai-uts', 'nilai-uas'].forEach((id, idx) => {
      const vals = [tugas, uts, uas];
      const el   = document.getElementById(id);
      if (vals[idx] === null) {
        el.classList.add('invalid');
        el.classList.remove('valid');
        el.focus();
      }
    });

    if (tugas === null || uts === null || uas === null) {
      showToast('⚠️ Isi semua nilai antara 0 hingga 100');
      return;
    }

    // Run Best-First Search
    const result = bestFirstSearch(tugas, uts, uas);
    renderResult(result);
  });

  btnReset.addEventListener('click', () => {
    form.reset();
    ['nilai-tugas', 'nilai-uts', 'nilai-uas'].forEach(id => {
      const el = document.getElementById(id);
      el.classList.remove('valid', 'invalid');
    });
    ['contrib-tugas', 'contrib-uts', 'contrib-uas'].forEach(id => {
      document.getElementById(id).textContent = '0.00';
    });
    ['prog-tugas', 'prog-uts', 'prog-uas'].forEach(id => {
      document.getElementById(id).style.width = '0%';
    });
    // Reset result panel
    document.getElementById('result-idle').classList.remove('hidden');
    document.getElementById('result-output').classList.add('hidden');
  });
}

/* ──────────────────────────────────────────────
   9. TOAST NOTIFICATION
   ────────────────────────────────────────────── */
function showToast(message) {
  const existing = document.querySelector('.toast');
  if (existing) existing.remove();

  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = message;
  toast.style.cssText = `
    position: fixed;
    bottom: 2rem;
    left: 50%;
    transform: translateX(-50%) translateY(20px);
    background: #fff;
    border: 1.5px solid #FCA5A5;
    color: #DC2626;
    padding: 0.75rem 1.5rem;
    border-radius: 10px;
    font-size: 0.85rem;
    font-weight: 600;
    z-index: 9999;
    box-shadow: 0 4px 20px rgba(0,0,0,0.12);
    transition: all 0.3s ease;
    opacity: 0;
  `;
  document.body.appendChild(toast);

  requestAnimationFrame(() => {
    toast.style.opacity = '1';
    toast.style.transform = 'translateX(-50%) translateY(0)';
  });

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(-50%) translateY(20px)';
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

/* ──────────────────────────────────────────────
   10. INIT GAUGE BASE (static path setup)
   ────────────────────────────────────────────── */
function initGaugeBase() {
  const arc = document.getElementById('gauge-arc');
  arc.style.strokeDasharray = '0 300';
  arc.style.strokeDashoffset = '0';
}

/* ──────────────────────────────────────────────
   11. SCROLL ANIMATIONS
   ────────────────────────────────────────────── */
function initScrollAnimations() {
  if (!('IntersectionObserver' in window)) return;

  const items = document.querySelectorAll('.info-card, .card, .formula-bar');
  items.forEach((el, i) => {
    el.style.opacity   = '0';
    el.style.transform = 'translateY(20px)';
    el.style.transition = `opacity 0.45s ease ${i * 0.07}s, transform 0.45s ease ${i * 0.07}s`;
  });

  const obs = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.style.opacity   = '1';
        entry.target.style.transform = 'translateY(0)';
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08 });

  items.forEach(el => obs.observe(el));
}

/* ──────────────────────────────────────────────
   13. BOOT
   ────────────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
  initGaugeBase();
  bindLiveFeedback();
  bindForm();
  initScrollAnimations();
});
