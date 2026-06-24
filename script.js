'use strict';

/* ── DOM REFS ── */
const hamburger    = document.getElementById('hamburger-btn');
const navList      = document.getElementById('nav-list');
const navLinks     = document.querySelectorAll('.nav-link');
const floatingNav  = document.querySelector('.floating-nav');
const sections     = document.querySelectorAll('section[id]');

// Gallery
const galItems  = document.querySelectorAll('.gal-item');
const lightbox  = document.getElementById('lightbox');
const lbImg     = document.getElementById('lb-img');
const lbClose   = document.getElementById('lb-close');
const lbPrev    = document.getElementById('lb-prev');
const lbNext    = document.getElementById('lb-next');

// Forum
const likeBtns   = document.querySelectorAll('.post-like-btn');
const textarea   = document.getElementById('new-post-input');
const charCount  = document.getElementById('char-count');
const submitBtn  = document.getElementById('submit-btn');
const forumList  = document.getElementById('forum-posts-list');

// Stream
const playBtn = document.getElementById('play-btn');

/* ── STATE ── */
let currentIdx = 0;
const gallery = [];

/* ================================================
   1. HAMBURGER MENU
   ================================================ */
if (hamburger && navList) {
  hamburger.addEventListener('click', (e) => {
    e.stopPropagation();
    const open = hamburger.classList.toggle('open');
    navList.classList.toggle('open', open);
    hamburger.setAttribute('aria-expanded', open);
  });

  navLinks.forEach(link => {
    link.addEventListener('click', () => {
      hamburger.classList.remove('open');
      navList.classList.remove('open');
      hamburger.setAttribute('aria-expanded', 'false');
    });
  });

  document.addEventListener('click', (e) => {
    if (!floatingNav || !floatingNav.contains(e.target)) {
      hamburger.classList.remove('open');
      navList.classList.remove('open');
      hamburger.setAttribute('aria-expanded', 'false');
    }
  });
}

/* ================================================
   2. ACTIVE NAV LINK ON SCROLL
   ================================================ */
function updateActiveNav() {
  let current = '';
  sections.forEach(sec => {
    if (window.scrollY >= sec.offsetTop - 80) {
      current = sec.id;
    }
  });

  navLinks.forEach(link => {
    link.classList.remove('active');
    const href = link.getAttribute('href').slice(1);
    if (href === current) link.classList.add('active');
  });
}

window.addEventListener('scroll', updateActiveNav, { passive: true });
updateActiveNav();

/* ================================================
   3. SMOOTH SCROLL
   ================================================ */
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', (e) => {
    const id = a.getAttribute('href').slice(1);
    const el = document.getElementById(id);
    if (el) {
      e.preventDefault();
      const top = el.getBoundingClientRect().top + window.scrollY - 16;
      window.scrollTo({ top, behavior: 'smooth' });
    }
  });
});

/* ================================================
   4. REVEAL ON SCROLL
   ================================================ */
function initReveal() {
  const targets = document.querySelectorAll(
    '.sec-title, .char-card, .forum-post, .gal-item, ' +
    '.stream-thumb-wrap, .personajes-desc, .new-post-box'
  );

  targets.forEach((el, i) => {
    el.classList.add('reveal');
    el.style.transitionDelay = `${(i % 6) * 80}ms`;
  });

  const obs = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -30px 0px' });

  targets.forEach(el => obs.observe(el));
}

initReveal();

/* ================================================
   5. GALLERY LIGHTBOX
   ================================================ */
function buildGallery() {
  galItems.forEach(item => {
    const img = item.querySelector('.gal-img');
    gallery.push({ src: img?.src || '', alt: img?.alt || '' });
  });
}
buildGallery();

function openLb(idx) {
  currentIdx = idx;
  updateLb();
  lightbox.removeAttribute('hidden');
  document.body.style.overflow = 'hidden';
}

function closeLb() {
  lightbox.setAttribute('hidden', '');
  document.body.style.overflow = '';
}

function updateLb() {
  const d = gallery[currentIdx];
  if (!d) return;
  lbImg.style.opacity = '0';
  setTimeout(() => {
    lbImg.src = d.src;
    lbImg.alt = d.alt;
    lbImg.style.opacity = '1';
    lbImg.style.transition = 'opacity 0.2s ease';
  }, 120);
}

galItems.forEach((item, i) => {
  item.addEventListener('click', () => openLb(i));
  item.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openLb(i); }
  });
});

if (lbClose) lbClose.addEventListener('click', closeLb);
if (lbNext)  lbNext.addEventListener('click', () => { currentIdx = (currentIdx + 1) % gallery.length; updateLb(); });
if (lbPrev)  lbPrev.addEventListener('click', () => { currentIdx = (currentIdx - 1 + gallery.length) % gallery.length; updateLb(); });
if (lightbox) {
  lightbox.addEventListener('click', e => { if (e.target === lightbox) closeLb(); });
}

document.addEventListener('keydown', e => {
  if (!lightbox || lightbox.hasAttribute('hidden')) return;
  if (e.key === 'Escape')     closeLb();
  if (e.key === 'ArrowRight') { currentIdx = (currentIdx + 1) % gallery.length; updateLb(); }
  if (e.key === 'ArrowLeft')  { currentIdx = (currentIdx - 1 + gallery.length) % gallery.length; updateLb(); }
});

// Swipe
let tx = 0;
if (lightbox) {
  lightbox.addEventListener('touchstart', e => { tx = e.changedTouches[0].clientX; }, { passive: true });
  lightbox.addEventListener('touchend', e => {
    const dx = e.changedTouches[0].clientX - tx;
    if (Math.abs(dx) > 50) {
      currentIdx = dx < 0
        ? (currentIdx + 1) % gallery.length
        : (currentIdx - 1 + gallery.length) % gallery.length;
      updateLb();
    }
  }, { passive: true });
}

/* ================================================
   6. FORUM LIKES
   ================================================ */
function attachLike(btn) {
  btn.addEventListener('click', () => {
    const span = btn.querySelector('.like-count');
    if (!span) return;
    const liked = btn.classList.toggle('liked');
    span.textContent = liked
      ? parseInt(span.textContent) + 1
      : Math.max(0, parseInt(span.textContent) - 1);
    // Mini bounce
    btn.style.transform = 'scale(1.3)';
    setTimeout(() => { btn.style.transform = ''; }, 180);
  });
}
likeBtns.forEach(attachLike);

/* ================================================
   7. FORUM — NEW POST
   ================================================ */
const MAX = 280;

if (textarea && charCount) {
  textarea.addEventListener('input', () => {
    const len = textarea.value.length;
    charCount.textContent = `${len}/${MAX}`;
    charCount.style.color = len >= MAX ? 'var(--magenta)' : '';
  });
}

if (submitBtn && textarea && forumList) {
  submitBtn.addEventListener('click', () => {
    const text = textarea.value.trim();
    if (!text) {
      textarea.style.borderColor = 'var(--magenta)';
      setTimeout(() => { textarea.style.borderColor = ''; }, 1000);
      return;
    }

    const names = ['@Zaun_Lurker', '@PiltoverSpy', '@JinxFanatic', '@ViSimp99', '@EkkoClock'];
    const user = names[Math.floor(Math.random() * names.length)];

    const article = document.createElement('article');
    article.className = 'forum-post reveal';
    article.innerHTML = `
      <div class="post-bar">
        <span class="post-user">${user}</span>
      </div>
      <p class="post-text">${esc(text)}</p>
      <button class="post-like-btn" aria-label="Me gusta">💥 <span class="like-count">0</span></button>
    `;

    forumList.insertBefore(article, forumList.firstChild);
    requestAnimationFrame(() => requestAnimationFrame(() => article.classList.add('visible')));
    attachLike(article.querySelector('.post-like-btn'));

    textarea.value = '';
    charCount.textContent = `0/${MAX}`;
    article.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
}

function esc(s) {
  return s
    .replace(/&/g,'&amp;')
    .replace(/</g,'&lt;')
    .replace(/>/g,'&gt;')
    .replace(/"/g,'&quot;');
}

/* ================================================
   8. STREAM PLAY BUTTON
   ================================================ */
if (playBtn) {
  playBtn.addEventListener('click', () => {
    playBtn.style.transform = 'translate(-50%,-50%) scale(1.3)';
    setTimeout(() => { playBtn.style.transform = ''; }, 220);

    if (!document.getElementById('stream-tip')) {
      const tip = document.createElement('div');
      tip.id = 'stream-tip';
      tip.textContent = '¡Próximamente! 🎉';
      Object.assign(tip.style, {
        position: 'absolute',
        bottom: 'calc(100% + 10px)',
        left: '50%',
        transform: 'translateX(-50%)',
        background: 'var(--magenta)',
        color: '#fff',
        fontSize: '11px',
        fontFamily: 'Poppins,sans-serif',
        fontWeight: '700',
        padding: '5px 12px',
        whiteSpace: 'nowrap',
        zIndex: '10',
        borderRadius: '2px',
        opacity: '1',
        transition: 'opacity 0.4s ease'
      });
      const wrap = playBtn.closest('.stream-thumb-wrap');
      if (wrap) {
        wrap.style.overflow = 'visible';
        wrap.appendChild(tip);
        setTimeout(() => {
          tip.style.opacity = '0';
          setTimeout(() => { tip.remove(); wrap.style.overflow = 'hidden'; }, 450);
        }, 2000);
      }
    }
  });
}
