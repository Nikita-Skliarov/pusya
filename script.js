// === State ===
let currentIndex = 0;
let heartsCollected = 0;
let typing = false;

const screens = {
  intro: document.getElementById('intro'),
  game: document.getElementById('game'),
  milestone: document.getElementById('milestone'),
  finale: document.getElementById('finale')
};

function showScreen(name) {
  Object.values(screens).forEach(s => s.classList.remove('active'));
  screens[name].classList.add('active');
}

// === Start ===
document.getElementById('start-btn').addEventListener('click', () => {
  showScreen('game');
  showReason(0);
  fireConfetti(40);
});

// === Reason display ===
function showReason(idx) {
  if (idx >= REASONS.length) {
    showFinale();
    return;
  }

  currentIndex = idx;

  document.getElementById('current-reason').textContent = idx + 1;
  document.getElementById('progress-fill').style.width = `${(idx + 1)}%`;
  document.getElementById('reason-number').textContent = `Причина №${idx + 1}`;

  const card = document.getElementById('reason-card');
  card.classList.remove('pop');
  void card.offsetWidth;
  card.classList.add('pop');

  const textEl = document.getElementById('reason-text');
  textEl.textContent = '';
  textEl.classList.remove('done');

  document.getElementById('interaction-zone').innerHTML = '';

  typeText(textEl, REASONS[idx], 28, () => {
    textEl.classList.add('done');
    setupInteraction(idx);
  });
}

function typeText(el, text, speed, cb) {
  typing = true;
  let i = 0;
  el.textContent = '';
  const typer = setInterval(() => {
    el.textContent = text.slice(0, ++i);
    if (i >= text.length) {
      clearInterval(typer);
      typing = false;
      cb && cb();
    }
  }, speed);

  // Click anywhere to skip typing
  const skip = (e) => {
    if (typing) {
      clearInterval(typer);
      el.textContent = text;
      typing = false;
      document.removeEventListener('click', skip);
      cb && cb();
    }
  };
  setTimeout(() => document.addEventListener('click', skip, { once: true }), 100);
}

// === Interactions ===
function setupInteraction(idx) {
  const zone = document.getElementById('interaction-zone');
  zone.innerHTML = '';

  const type = getInteractionType(idx);

  switch (type) {
    case 'catch': return setupCatchMe(zone);
    case 'hearts': return setupClickHearts(zone);
    case 'type': return setupTypeWord(zone);
    case 'hold': return setupHold(zone);
    case 'choose': return setupChoose(zone);
    default: return setupSimple(zone);
  }
}

function getInteractionType(idx) {
  // The first reason is always simple — no surprise on the very first one
  if (idx === 0) return 'simple';
  // The last reason before finale: simple, important moment
  if (idx === REASONS.length - 1) return 'simple';

  if ([7, 23, 38, 51, 67, 82, 95].includes(idx)) return 'catch';
  if ([13, 29, 44, 58, 73, 88].includes(idx)) return 'hearts';
  if ([18, 34, 49, 63, 78, 92].includes(idx)) return 'type';
  if ([4, 26, 41, 56, 71, 86].includes(idx)) return 'hold';
  if ([2, 11, 32, 53, 76, 91].includes(idx)) return 'choose';
  return 'simple';
}

function nextReason() {
  heartsCollected++;
  const counter = document.getElementById('hearts-count');
  counter.textContent = heartsCollected;
  counter.parentElement.classList.add('shake');
  setTimeout(() => counter.parentElement.classList.remove('shake'), 400);

  const newIdx = currentIndex + 1;

  if (newIdx % 10 === 0 && newIdx < REASONS.length) {
    showMilestone(newIdx);
  } else {
    showReason(newIdx);
  }
}

// === Interaction: simple ===
function setupSimple(zone) {
  const btn = document.createElement('button');
  btn.className = 'next-btn';
  const labels = ['Дальше 💕', 'Ещё 🌸', 'Хочу ещё 💖', 'Продолжай ✨', 'Дальше-дальше 🥰', 'Ещё причина 💗'];
  btn.textContent = labels[Math.floor(Math.random() * labels.length)];
  btn.onclick = nextReason;
  zone.appendChild(btn);
}

// === Interaction: catch me ===
function setupCatchMe(zone) {
  const wrapper = document.createElement('div');
  wrapper.className = 'catch-wrapper';

  const hint = document.createElement('p');
  hint.className = 'hint-text';
  hint.textContent = 'Поймай меня 🏃‍♀️';
  wrapper.appendChild(hint);

  const btnHolder = document.createElement('div');
  btnHolder.style.minHeight = '60px';
  btnHolder.style.display = 'flex';
  btnHolder.style.justifyContent = 'center';
  btnHolder.style.alignItems = 'center';

  const btn = document.createElement('button');
  btn.className = 'next-btn catch-btn';
  btn.textContent = 'Поймай 💨';

  let dodgeCount = 0;
  const maxDodges = 5;

  const dodge = () => {
    if (dodgeCount >= maxDodges) return;
    dodgeCount++;
    const x = (Math.random() - 0.5) * 220;
    const y = (Math.random() - 0.5) * 80;
    btn.style.transform = `translate(${x}px, ${y}px)`;

    if (dodgeCount === 2) hint.textContent = 'Эй, серьёзно 😅';
    if (dodgeCount === 3) hint.textContent = 'Не убегу, не убегу...';
    if (dodgeCount === 4) hint.textContent = 'Ладно, последний раз 🥺';
    if (dodgeCount >= maxDodges) {
      hint.textContent = 'Поймала! ❤️';
      btn.textContent = 'Жми 💖';
      btn.style.transform = '';
    }
  };

  btn.addEventListener('mouseenter', dodge);
  btn.addEventListener('touchstart', (e) => {
    if (dodgeCount < maxDodges) {
      e.preventDefault();
      dodge();
    }
  });

  btn.addEventListener('click', () => {
    if (dodgeCount >= maxDodges) nextReason();
  });

  btnHolder.appendChild(btn);
  wrapper.appendChild(btnHolder);
  zone.appendChild(wrapper);
}

// === Interaction: click hearts ===
function setupClickHearts(zone) {
  const wrapper = document.createElement('div');
  wrapper.className = 'hearts-wrapper';

  const hint = document.createElement('p');
  hint.className = 'hint-text';
  hint.textContent = 'Собери все сердечки 💕';
  wrapper.appendChild(hint);

  const area = document.createElement('div');
  area.className = 'hearts-area';

  const total = 5;
  let collected = 0;
  const emojis = ['💖', '💕', '💗', '💓', '💝'];

  for (let i = 0; i < total; i++) {
    const h = document.createElement('span');
    h.className = 'clickable-heart';
    h.textContent = emojis[i];
    h.style.left = `${10 + (i * 18) + (Math.random() * 6 - 3)}%`;
    h.style.top = `${20 + Math.random() * 50}%`;
    h.style.animationDelay = `${Math.random() * 1.5}s`;
    h.addEventListener('click', () => {
      if (h.classList.contains('collected')) return;
      h.classList.add('collected');
      collected++;
      hint.textContent = collected === total ? 'Молодец 💖' : `Ещё ${total - collected}...`;
      if (collected >= total) {
        setTimeout(nextReason, 700);
      }
    });
    area.appendChild(h);
  }

  wrapper.appendChild(area);
  zone.appendChild(wrapper);
}

// === Interaction: type word ===
function setupTypeWord(zone) {
  const wrapper = document.createElement('div');
  wrapper.className = 'type-wrapper';

  const words = ['люблю', 'да', 'мяу', 'обнимаю', 'пуся', 'котик', 'счастье'];
  const word = words[Math.floor(Math.random() * words.length)];

  const hint = document.createElement('p');
  hint.className = 'hint-text';
  hint.innerHTML = `Напечатай "<strong>${word}</strong>" 🌸`;
  wrapper.appendChild(hint);

  const input = document.createElement('input');
  input.type = 'text';
  input.className = 'type-input';
  input.placeholder = '...';
  input.autocomplete = 'off';
  input.spellcheck = false;

  input.addEventListener('input', () => {
    if (input.value.toLowerCase().trim() === word) {
      input.classList.add('correct');
      hint.textContent = 'Какая ты умница 💖';
      setTimeout(nextReason, 700);
    }
  });

  wrapper.appendChild(input);
  zone.appendChild(wrapper);
  setTimeout(() => input.focus(), 200);
}

// === Interaction: hold ===
function setupHold(zone) {
  const wrapper = document.createElement('div');
  wrapper.className = 'hold-wrapper';

  const hint = document.createElement('p');
  hint.className = 'hint-text';
  hint.textContent = 'Зажми сердечко на 2 секунды 💖';
  wrapper.appendChild(hint);

  const btn = document.createElement('button');
  btn.className = 'hold-btn';

  const fill = document.createElement('div');
  fill.className = 'hold-fill';
  btn.appendChild(fill);

  const icon = document.createElement('span');
  icon.className = 'heart-icon';
  icon.textContent = '💖';
  btn.appendChild(icon);

  let holding = false;
  let holdTimer = null;

  const startHold = (e) => {
    e.preventDefault();
    if (holding) return;
    holding = true;
    fill.style.transition = 'width 2s linear';
    fill.style.width = '100%';
    hint.textContent = 'Держиииии 🥺';
    holdTimer = setTimeout(() => {
      if (holding) {
        hint.textContent = 'Вот это любовь 💕';
        setTimeout(nextReason, 400);
      }
    }, 2000);
  };

  const endHold = (e) => {
    if (!holding) return;
    holding = false;
    clearTimeout(holdTimer);
    fill.style.transition = 'width 0.25s ease';
    fill.style.width = '0%';
    hint.textContent = 'Не отпускай 🥲';
  };

  btn.addEventListener('mousedown', startHold);
  btn.addEventListener('touchstart', startHold, { passive: false });
  btn.addEventListener('mouseup', endHold);
  btn.addEventListener('mouseleave', endHold);
  btn.addEventListener('touchend', endHold);
  btn.addEventListener('touchcancel', endHold);

  wrapper.appendChild(btn);
  zone.appendChild(wrapper);
}

// === Interaction: choose ===
function setupChoose(zone) {
  const wrapper = document.createElement('div');
  wrapper.className = 'choose-wrapper';

  const questions = [
    { q: 'Ты сейчас улыбаешься?', a: ['Да 😊', 'Самую малость 😏', 'Ого ещё как 😄'] },
    { q: 'Любишь меня?', a: ['Да 💕', 'Очень 💖', 'Бесконечно 💗'] },
    { q: 'Готова дальше?', a: ['Конечно ✨', 'Давай 🌸', 'Ну быстрее 😤'] },
    { q: 'Ты лучшая?', a: ['Да 👑', 'Очевидно 💅', 'Не знаю...'] },
    { q: 'Хочешь обняться?', a: ['Да 🤗', 'Очень 🥺', 'Срочно 🫂'] },
    { q: 'Я тебя достал уже?', a: ['Нет 🥰', 'Никогда 💖', 'Чуть-чуть 😏'] }
  ];
  const item = questions[Math.floor(Math.random() * questions.length)];

  const hint = document.createElement('p');
  hint.className = 'hint-text';
  hint.textContent = item.q;
  wrapper.appendChild(hint);

  const opts = document.createElement('div');
  opts.className = 'choose-options';

  item.a.forEach(label => {
    const b = document.createElement('button');
    b.className = 'choose-btn';
    b.textContent = label;
    b.onclick = () => {
      hint.textContent = 'Знал, что ты это выберешь 😉';
      [...opts.children].forEach(c => c.disabled = true);
      setTimeout(nextReason, 600);
    };
    opts.appendChild(b);
  });

  wrapper.appendChild(opts);
  zone.appendChild(wrapper);
}

// === Milestones ===
function showMilestone(num) {
  const messages = {
    10: { title: '10 причин ✨', text: 'Это только начало... готова к продолжению?' },
    20: { title: '20 причин 🌸', text: 'Я только разогреваюсь, не уходи!' },
    30: { title: 'Треть пути 💕', text: 'Ты прекрасна, и я тебе это докажу. Ещё 70 раз.' },
    40: { title: '40! 🎀', text: 'Ты уже улыбаешься? Надеюсь да.' },
    50: { title: 'ПОЛОВИНА 🎊', text: '50 позади. Если ты дочитала до сих пор — я самый счастливый.' },
    60: { title: '60 ❤️', text: 'Спасибо что ты со мной. Просто. Спасибо.' },
    70: { title: '70 🌺', text: 'Совсем чуть-чуть осталось. И я волнуюсь.' },
    80: { title: '80 причин 🥰', text: 'Финиш близко, но самое главное впереди.' },
    90: { title: '90 💗', text: 'Последние десять. Возьми салфетки на всякий случай.' }
  };

  const msg = messages[num] || { title: `${num}!`, text: 'Продолжаем 💖' };

  document.getElementById('milestone-title').textContent = msg.title;
  document.getElementById('milestone-text').textContent = msg.text;

  showScreen('milestone');
  fireConfetti(80);
}

document.getElementById('milestone-continue').onclick = () => {
  showScreen('game');
  showReason(currentIndex + 1);
};

// === Finale ===
function showFinale() {
  showScreen('finale');
  fireConfetti(150);
  setTimeout(() => fireConfetti(100), 600);
  setTimeout(() => fireConfetti(100), 1200);
  setTimeout(() => fireConfetti(80), 2000);

  const list = document.getElementById('all-reasons-list');
  list.innerHTML = '';
  REASONS.forEach((r, i) => {
    const div = document.createElement('div');
    div.className = 'reason-item';
    div.innerHTML = `<span class="reason-item-num">${i + 1}.</span> ${r}`;
    list.appendChild(div);
  });
}

document.getElementById('show-all-btn').onclick = (e) => {
  const list = document.getElementById('all-reasons-list');
  list.classList.toggle('visible');
  e.target.textContent = list.classList.contains('visible')
    ? 'Скрыть список 🙈'
    : 'Посмотреть все 100 причин';
};

// === Background floating hearts ===
function spawnFloatingHeart() {
  const bg = document.getElementById('hearts-bg');
  if (!bg) return;
  const heart = document.createElement('span');
  heart.className = 'floating-heart-bg';
  const emojis = ['💖', '💕', '💗', '💓', '💝', '🌸', '✨', '🌷', '🦋'];
  heart.textContent = emojis[Math.floor(Math.random() * emojis.length)];
  heart.style.left = `${Math.random() * 100}%`;
  heart.style.animationDuration = `${6 + Math.random() * 6}s`;
  heart.style.fontSize = `${1 + Math.random() * 1.5}em`;
  bg.appendChild(heart);
  setTimeout(() => heart.remove(), 13000);
}
setInterval(spawnFloatingHeart, 700);

// === Confetti ===
const canvas = document.getElementById('confetti-canvas');
const ctx = canvas.getContext('2d');

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
resizeCanvas();
window.addEventListener('resize', resizeCanvas);

const confettiParticles = [];

function fireConfetti(count = 100) {
  const colors = ['#ff6b9d', '#ffc3d8', '#ff8fa3', '#ffd1dc', '#c9a0ff', '#ffb3c1', '#ff85a1', '#ffafcc', '#ffe5ec'];
  for (let i = 0; i < count; i++) {
    confettiParticles.push({
      x: Math.random() * canvas.width,
      y: -20 - Math.random() * 100,
      vx: (Math.random() - 0.5) * 7,
      vy: Math.random() * 3 + 2,
      size: Math.random() * 8 + 5,
      color: colors[Math.floor(Math.random() * colors.length)],
      rotation: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() - 0.5) * 0.25,
      shape: Math.random() < 0.5 ? 'heart' : (Math.random() < 0.5 ? 'rect' : 'circle')
    });
  }
}

function drawHeart(ctx, size) {
  const s = size;
  ctx.beginPath();
  ctx.moveTo(0, s * 0.3);
  ctx.bezierCurveTo(-s, -s * 0.5, -s * 0.7, -s * 1.3, 0, -s * 0.4);
  ctx.bezierCurveTo(s * 0.7, -s * 1.3, s, -s * 0.5, 0, s * 0.3);
  ctx.closePath();
  ctx.fill();
}

function animateConfetti() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  for (let i = confettiParticles.length - 1; i >= 0; i--) {
    const p = confettiParticles[i];
    p.x += p.vx;
    p.y += p.vy;
    p.vy += 0.06;
    p.rotation += p.rotSpeed;

    if (p.y > canvas.height + 30) {
      confettiParticles.splice(i, 1);
      continue;
    }

    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rotation);
    ctx.fillStyle = p.color;
    if (p.shape === 'heart') {
      drawHeart(ctx, p.size / 1.5);
    } else if (p.shape === 'circle') {
      ctx.beginPath();
      ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
    }
    ctx.restore();
  }
  requestAnimationFrame(animateConfetti);
}
animateConfetti();
