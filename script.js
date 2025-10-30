// ====== Robust interactive script for Editkaro ======

// If you already have portfolioItems/services arrays in your file, this code will use them.
// Wrap in DOMContentLoaded to ensure HTML is parsed.
document.addEventListener('DOMContentLoaded', () => {
  // Safe query helpers
  const qs = sel => document.querySelector(sel);
  const qsa = sel => Array.from(document.querySelectorAll(sel));

  const portfolioGrid = qs('.portfolio-grid');

  // Initialize portfolio if container exists
  if (portfolioGrid && typeof portfolioItems !== 'undefined' && Array.isArray(portfolioItems)) {
    portfolioGrid.innerHTML = '';
    portfolioItems.forEach(item => {
      const div = document.createElement('div');
      div.className = 'portfolio-item';
      div.setAttribute('data-category', item.category || '');

      div.innerHTML = `
        <div class="portfolio-card">
          <div class="video-container">
            <video class="portfolio-video" loop muted playsinline>
              <source src="${item.video || item.image || ''}" type="video/mp4">
            </video>
            <div class="video-overlay">
              <button class="play-btn" data-video="${item.video || item.image || ''}" aria-label="Play preview">
                <i class="fas fa-play"></i>
              </button>
            </div>
          </div>
          <div class="portfolio-content">
            <h3>${item.title || ''}</h3>
            <p>${item.description || ''}</p>
            <div class="portfolio-tags">${(item.tags||[]).map(t=>`<span class="tag">${t}</span>`).join('')}</div>
          </div>
        </div>
      `;
      portfolioGrid.appendChild(div);
    });
  }

  // If there is a services-grid element, populate it safely (some HTML versions don't have it)
  const servicesGrid = qs('.services-grid');
  if (servicesGrid && typeof services !== 'undefined' && Array.isArray(services)) {
    servicesGrid.innerHTML = '';
    services.forEach(s => {
      const card = document.createElement('div');
      card.className = 'service-card';
      card.innerHTML = `
        <div class="service-icon"><i class="${s.icon}"></i></div>
        <h3>${s.title}</h3>
        <p>${s.description}</p>
        <div class="service-video"><video loop muted playsinline>
          <source src="${s.video}" type="video/mp4">
        </video></div>
      `;
      servicesGrid.appendChild(card);
    });
  }

  // PLAY BUTTONS -> Use event delegation and Bootstrap modal API
  const bsModalEl = qs('#videoModal');
  const modalVideo = qs('#modalVideo');

  document.addEventListener('click', (e) => {
    const btn = e.target.closest('.play-btn');
    if (!btn) return;
    const src = btn.dataset.video || btn.getAttribute('data-video') || '';
    if (!src) return;

    // If the modal and video element exist, use Bootstrap modal
    if (bsModalEl && modalVideo && typeof bootstrap !== 'undefined') {
      modalVideo.src = src;
      // If <video> element, ensure it's loaded and play when modal shown.
      const modalInstance = new bootstrap.Modal(bsModalEl);
      modalInstance.show();

      // Wait a tick for modal to show then play (some browsers require user gesture; muted plays ok)
      setTimeout(() => {
        try { modalVideo.play().catch(()=>{}); } catch(_) {}
      }, 250);
    } else {
      // Fallback: open video in new tab if modal not present
      window.open(src, '_blank');
    }
  });

  // When bootstrap modal hides, stop and clear video src
  if (bsModalEl && modalVideo && typeof bootstrap !== 'undefined') {
    bsModalEl.addEventListener('hidden.bs.modal', () => {
      try {
        modalVideo.pause();
        modalVideo.removeAttribute('src');
        modalVideo.load && modalVideo.load();
      } catch (err) { /* ignore */ }
    });
  }

  // Smooth anchor scrolling (guarded)
  qsa('a[href^="#"]').forEach(a => {
    a.addEventListener('click', function (ev) {
      const href = this.getAttribute('href');
      if (!href || href === '#') return;
      ev.preventDefault();
      const target = document.querySelector(href);
      if (!target) return;
      const nav = document.querySelector('.navbar');
      const offset = nav ? nav.offsetHeight + 8 : 0;
      const top = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: 'smooth' });
      // If mobile collapsed menu is open (Bootstrap), close it:
      const bsCollapse = document.querySelector('.navbar-collapse.show');
      if (bsCollapse && typeof bootstrap !== 'undefined') {
        const bsCollapseInstance = bootstrap.Collapse.getInstance(bsCollapse);
        if (bsCollapseInstance) bsCollapseInstance.hide();
      }
    });
  });

  // Portfolio filtering (safe)
  qsa('.filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      qsa('.filter-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const filter = btn.dataset.filter;
      const items = qsa('.portfolio-item');
      items.forEach(it => {
        const cat = it.getAttribute('data-category') || '';
        if (filter === 'all' || filter === cat) {
          it.style.display = 'block';
          requestAnimationFrame(()=>{ it.style.opacity = '1'; it.style.transform = 'translateY(0)'; });
        } else {
          it.style.opacity = '0';
          it.style.transform = 'translateY(18px)';
          setTimeout(()=>{ it.style.display = 'none'; }, 260);
        }
      });
    });
  });

  // Hover play for portfolio videos (only when videos exist)
  function setupHoverPlay() {
    qsa('.portfolio-video').forEach(v => {
      v.addEventListener('mouseenter', () => {
        // some browsers require muted to autoplay; ensure muted
        v.muted = true;
        v.play().catch(()=>{});
      });
      v.addEventListener('mouseleave', () => {
        try { v.pause(); v.currentTime = 0; } catch(_) {}
      });
    });
    qsa('.service-video video').forEach(v => {
      v.addEventListener('mouseenter', () => { v.muted = true; v.play().catch(()=>{}); });
      v.addEventListener('mouseleave', () => { try { v.pause(); v.currentTime = 0; } catch(_){} });
    });
  }
  setupHoverPlay();

  // Navbar scroll class toggle (safe)
  window.addEventListener('scroll', () => {
    const navbar = document.querySelector('.navbar');
    if (!navbar) return;
    if (window.scrollY > 80) navbar.classList.add('scrolled');
    else navbar.classList.remove('scrolled');
  });

  // Contact form submit (guard)
  const contactForm = document.querySelector('.contact-form');
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      alert('Thanks! Your message has been sent. We will contact you soon.');
      contactForm.reset();
    });
  }
});
