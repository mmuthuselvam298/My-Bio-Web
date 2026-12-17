import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  SKILL_CATEGORIES,
  SKILLS_DATA,
  PROJECT_CATEGORIES,
  PROJECTS_DATA,
  CERTIFICATE_CATEGORIES,
  CERTIFICATES_DATA,
} from './data.js';

export function initDevIdCardTilt() {
  const card = document.getElementById('devIdCard');
  if (!card) return;

  const maxTilt = 12;

  card.addEventListener('mousemove', (e) => {
    const rect = card.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    const rotateY = (x - 0.5) * (maxTilt * 2);
    const rotateX = (0.5 - y) * (maxTilt * 2);

    card.style.transform = `rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-4px)`;
  });

  card.addEventListener('mouseleave', () => {
    card.style.transform = 'rotateX(0deg) rotateY(0deg) translateY(0px)';
  });
}

export function initPeriodicTable() {
  const filtersEl = document.getElementById('skillsFilters');
  const gridEl = document.getElementById('periodicGrid');
  const inspectorCat = document.getElementById('inspectorCat');
  const inspectorNum = document.getElementById('inspectorNum');
  const inspectorSymbol = document.getElementById('inspectorSymbol');
  const inspectorName = document.getElementById('inspectorName');
  const inspectorNote = document.getElementById('inspectorNote');

  if (!filtersEl || !gridEl) return;

  let activeCat = 'All';
  let selectedNum = SKILLS_DATA[0].num;

  const updateInspector = (skill) => {
    selectedNum = skill.num;
    inspectorCat.textContent = skill.cat;
    inspectorNum.textContent = skill.num;
    inspectorSymbol.textContent = skill.symbol;
    inspectorName.textContent = skill.name;
    inspectorNote.textContent = skill.note;

    gridEl.querySelectorAll('.element-tile').forEach((tile) => {
      tile.classList.toggle('is-selected', tile.dataset.num === selectedNum);
    });
  };

  SKILL_CATEGORIES.forEach((cat) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `filter-pill${cat === activeCat ? ' is-active' : ''}`;
    btn.textContent = cat;
    btn.setAttribute('role', 'tab');
    btn.setAttribute('aria-selected', cat === activeCat ? 'true' : 'false');

    btn.addEventListener('click', () => {
      activeCat = cat;
      filtersEl.querySelectorAll('.filter-pill').forEach((p) => {
        const isCurrent = p.textContent === activeCat;
        p.classList.toggle('is-active', isCurrent);
        p.setAttribute('aria-selected', isCurrent ? 'true' : 'false');
      });

      gridEl.querySelectorAll('.element-tile').forEach((tile) => {
        const match = activeCat === 'All' || tile.dataset.cat === activeCat;
        tile.classList.toggle('is-dimmed', !match);
      });

      const firstMatch = SKILLS_DATA.find((s) => activeCat === 'All' || s.cat === activeCat);
      if (firstMatch) updateInspector(firstMatch);
    });

    filtersEl.appendChild(btn);
  });

  SKILLS_DATA.forEach((skill) => {
    const tile = document.createElement('button');
    tile.type = 'button';
    tile.className = `element-tile${skill.num === selectedNum ? ' is-selected' : ''}`;
    tile.dataset.cat = skill.cat;
    tile.dataset.num = skill.num;
    tile.setAttribute('aria-label', `${skill.name} (${skill.symbol}) — ${skill.cat}`);

    tile.innerHTML = `
      <span class="element-num">${skill.num}</span>
      <span class="element-symbol">${skill.symbol}</span>
      <span class="element-name">${skill.name}</span>
    `;

    tile.addEventListener('mouseenter', () => updateInspector(skill));
    tile.addEventListener('focus', () => updateInspector(skill));
    tile.addEventListener('click', () => updateInspector(skill));

    gridEl.appendChild(tile);
  });
}

export function initWorkAccordion() {
  const filtersEl = document.getElementById('workFilters');
  const accordionEl = document.getElementById('workAccordion');
  const prevBtn = document.getElementById('workPrevBtn');
  const nextBtn = document.getElementById('workNextBtn');
  const counterEl = document.getElementById('workCounter');
  if (!filtersEl || !accordionEl) return;

  let activeCat = 'All';
  let activeIndex = 0;
  let visibleItems = PROJECTS_DATA;

  const formatNum = (n) => String(n).padStart(2, '0');

  const updateCounter = () => {
    if (!counterEl) return;
    const total = visibleItems.length;
    const current = total ? activeIndex + 1 : 0;
    counterEl.textContent = `${formatNum(current)} / ${formatNum(total)}`;
  };

  const setActive = (idx) => {
    if (!visibleItems.length) return;
    activeIndex = (idx + visibleItems.length) % visibleItems.length;

    accordionEl.querySelectorAll('.project-tab-card').forEach((card, i) => {
      const isActive = i === activeIndex;
      card.classList.toggle('is-active', isActive);
      card.setAttribute('aria-expanded', isActive ? 'true' : 'false');
    });

    updateCounter();
  };

  const renderAccordion = (animate = false) => {
    visibleItems = PROJECTS_DATA.filter(
      (p) => activeCat === 'All' || p.category === activeCat
    );
    activeIndex = 0;

    accordionEl.classList.toggle('is-filtered', activeCat !== 'All');
    accordionEl.innerHTML = '';

    visibleItems.forEach((project, idx) => {
      const card = document.createElement('article');
      card.className = `project-tab-card${idx === activeIndex ? ' is-active' : ''}`;
      card.dataset.accent = project.accent;
      card.setAttribute('tabindex', '0');
      card.setAttribute('aria-expanded', idx === activeIndex ? 'true' : 'false');

      const spineNum = project.index.replace('#', '');

      const highlightsHtml = project.highlights
        .map((h) => `<li>${h}</li>`)
        .join('');

      const techHtml = project.tech
        .map((t) => `<span class="tech-tag">${t}</span>`)
        .join('');

      const links = [];
      if (project.liveUrl) {
        links.push(
          `<a href="${project.liveUrl}" target="_blank" rel="noopener noreferrer" class="sketch-btn sketch-btn-primary">Live Demo &#8599;</a>`
        );
      }
      if (project.githubUrl) {
        links.push(
          `<a href="${project.githubUrl}" target="_blank" rel="noopener noreferrer" class="sketch-btn">GitHub &#8599;</a>`
        );
      }

      const footerContent = links.length
        ? `<div class="project-actions">${links.join('')}</div>`
        : `<span class="project-footer-badge">${project.focusBadge || 'Core Build'}</span>`;

      card.innerHTML = `
        <div class="project-spine" role="button" aria-label="Open ${project.title}">
          <span class="project-spine-num">${spineNum}</span>
          <span class="project-spine-title">${project.title}</span>
        </div>

        <div class="project-body">
          <div class="project-meta-row">
            <div class="project-meta-left">
              <span class="project-badge">${project.category}</span>
              <span class="project-status-tag">${project.status}</span>
            </div>
            <span class="project-index">${project.index}</span>
          </div>

          <h3 class="project-title">${project.title}</h3>
          <p class="project-tagline">${project.tagline}</p>
          <p class="project-desc">${project.overview}</p>

          <div class="project-highlights-label">What I Built</div>
          <ul class="project-highlights">
            ${highlightsHtml}
          </ul>

          <div class="project-tags">
            ${techHtml}
          </div>

          <footer class="project-footer">
            ${footerContent}
          </footer>
        </div>
      `;

      card.addEventListener('click', (e) => {
        if (e.target.closest('a')) return;
        setActive(idx);
      });

      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          setActive(idx);
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          setActive(activeIndex + 1);
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          setActive(activeIndex - 1);
        }
      });

      accordionEl.appendChild(card);
    });

    updateCounter();

    if (animate) {
      gsap.fromTo(
        accordionEl.querySelectorAll('.project-tab-card'),
        { y: 16, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.36,
          stagger: 0.03,
          ease: 'power2.out',
          clearProps: 'transform',
        }
      );
      ScrollTrigger.refresh();
    }
  };

  PROJECT_CATEGORIES.forEach((cat) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `filter-pill${cat.id === activeCat ? ' is-active' : ''}`;
    btn.textContent = cat.label;
    btn.dataset.catId = cat.id;
    btn.setAttribute('role', 'tab');
    btn.setAttribute('aria-selected', cat.id === activeCat ? 'true' : 'false');

    btn.addEventListener('click', () => {
      if (activeCat === cat.id) return;
      activeCat = cat.id;

      filtersEl.querySelectorAll('.filter-pill').forEach((p) => {
        const isCurrent = p.dataset.catId === activeCat;
        p.classList.toggle('is-active', isCurrent);
        p.setAttribute('aria-selected', isCurrent ? 'true' : 'false');
      });

      renderAccordion(true);
    });

    filtersEl.appendChild(btn);
  });

  if (prevBtn) {
    prevBtn.addEventListener('click', () => setActive(activeIndex - 1));
  }
  if (nextBtn) {
    nextBtn.addEventListener('click', () => setActive(activeIndex + 1));
  }

  // Global Left/Right arrow support when #work section is in view
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;

    const workSection = document.getElementById('work');
    if (!workSection) return;
    const rect = workSection.getBoundingClientRect();
    const inView = rect.top < window.innerHeight * 0.75 && rect.bottom > window.innerHeight * 0.25;
    if (!inView) return;

    e.preventDefault();
    setActive(e.key === 'ArrowRight' ? activeIndex + 1 : activeIndex - 1);
  });

  renderAccordion(false);
}

export function initCopyEmail() {
  const btn = document.getElementById('copyEmailBtn');
  const toast = document.getElementById('copiedToast');
  if (!btn || !toast) return;

  let timer = null;

  btn.addEventListener('click', async () => {
    const email = btn.dataset.email || 'mmuthuselvam298@gmail.com';
    try {
      await navigator.clipboard.writeText(email);
    } catch {
      const input = document.createElement('input');
      input.value = email;
      document.body.appendChild(input);
      input.select();
      document.execCommand('copy');
      input.remove();
    }

    toast.classList.add('is-visible');
    clearTimeout(timer);
    timer = setTimeout(() => {
      toast.classList.remove('is-visible');
    }, 2100);
  });
}

export function initMobileNav() {
  const toggle = document.getElementById('navToggle');
  const drawer = document.getElementById('mobileNav');
  if (!toggle || !drawer) return;

  toggle.addEventListener('click', () => {
    const isOpen = drawer.classList.toggle('is-open');
    toggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
  });

  drawer.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      drawer.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
    });
  });
}

export function initCertificatesDeck() {
  const filtersEl = document.getElementById('certFilters');
  const deckStackEl = document.getElementById('certDeckStack');
  const prevBtn = document.getElementById('certPrevBtn');
  const nextBtn = document.getElementById('certNextBtn');
  const counterEl = document.getElementById('certCounter');
  const filmstripEl = document.getElementById('certFilmstrip');

  const detailsPanel = document.getElementById('certDetailsPanel');
  const issuerEl = document.getElementById('certIssuer');
  const dateEl = document.getElementById('certDate');
  const titleSwashEl = document.getElementById('certTitleSwash');
  const narrativeEl = document.getElementById('certNarrative');
  const skillsEl = document.getElementById('certSkills');
  const openBtn = document.getElementById('certOpenBtn');

  const lightboxEl = document.getElementById('certLightbox');
  const lightboxBackdrop = document.getElementById('certLightboxBackdrop');
  const lightboxClose = document.getElementById('certLightboxClose');
  const lightboxIssuer = document.getElementById('certLightboxIssuer');
  const lightboxTitle = document.getElementById('certLightboxTitle');
  const lightboxNewTab = document.getElementById('certLightboxNewTab');
  const lightboxBody = document.getElementById('certLightboxBody');

  if (!filtersEl || !deckStackEl || !detailsPanel) return;

  let activeCat = 'All';
  let activeIndex = 0;
  let visibleCerts = CERTIFICATES_DATA;

  const formatNum = (n) => String(n).padStart(2, '0');

  const openLightbox = (cert) => {
    if (!lightboxEl || !cert) return;
    const encodedFile = encodeURI(cert.file);
    lightboxIssuer.textContent = `${cert.issuer} • ${cert.date}`;
    lightboxTitle.textContent = cert.title;
    lightboxNewTab.href = encodedFile;

    if (cert.isPdf) {
      lightboxBody.innerHTML = `<iframe class="cert-lightbox-pdf" src="${encodedFile}" title="${cert.title}"></iframe>`;
    } else {
      lightboxBody.innerHTML = `<img class="cert-lightbox-img" src="${encodedFile}" alt="${cert.title}" />`;
    }

    lightboxEl.hidden = false;
    document.body.style.overflow = 'hidden';
  };

  const closeLightbox = () => {
    if (!lightboxEl || lightboxEl.hidden) return;
    lightboxEl.hidden = true;
    lightboxBody.innerHTML = '';
    document.body.style.overflow = '';
  };

  if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
  if (lightboxBackdrop) lightboxBackdrop.addEventListener('click', closeLightbox);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeLightbox();
  });

  const renderDeck = (animate = false) => {
    const cert = visibleCerts[activeIndex];
    if (!cert) return;

    const total = visibleCerts.length;
    if (counterEl) {
      counterEl.textContent = `${formatNum(activeIndex + 1)} / ${formatNum(total)}`;
    }

    // Build peeking cards + active card
    const next1 = visibleCerts[(activeIndex + 1) % total];
    const next2 = visibleCerts[(activeIndex + 2) % total];

    deckStackEl.innerHTML = '';

    if (total > 2 && next2) {
      const peek2 = document.createElement('div');
      peek2.className = 'cert-peek-card peek-2';
      peek2.innerHTML = `<img src="${encodeURI(next2.thumb)}" alt="" loading="lazy" />`;
      deckStackEl.appendChild(peek2);
    }

    if (total > 1 && next1) {
      const peek1 = document.createElement('div');
      peek1.className = 'cert-peek-card peek-1';
      peek1.innerHTML = `<img src="${encodeURI(next1.thumb)}" alt="" loading="lazy" />`;
      deckStackEl.appendChild(peek1);
    }

    const activeCard = document.createElement('div');
    activeCard.className = 'cert-active-card';
    activeCard.setAttribute('role', 'button');
    activeCard.setAttribute('tabindex', '0');
    activeCard.setAttribute('aria-label', `Inspect ${cert.title}`);

    activeCard.innerHTML = `
      <div class="cert-tape-tl" aria-hidden="true"></div>
      <div class="cert-tape-tr" aria-hidden="true"></div>
      <div class="cert-preview-frame">
        <img src="${encodeURI(cert.thumb)}" alt="${cert.title}" />
      </div>
      <span class="cert-zoom-badge">Click to Zoom &#128269;</span>
    `;

    // Subtle 3D hover tilt on active certificate
    activeCard.addEventListener('mousemove', (e) => {
      const rect = activeCard.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width;
      const y = (e.clientY - rect.top) / rect.height;
      const rotateY = (x - 0.5) * 10;
      const rotateX = (0.5 - y) * 10;
      activeCard.style.transform = `rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg)`;
    });

    activeCard.addEventListener('mouseleave', () => {
      activeCard.style.transform = 'rotateX(0deg) rotateY(0deg)';
    });

    activeCard.addEventListener('click', () => openLightbox(cert));
    activeCard.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openLightbox(cert);
      }
    });

    deckStackEl.appendChild(activeCard);

    // Update right-side details panel
    issuerEl.textContent = cert.issuer;
    dateEl.textContent = cert.date;
    titleSwashEl.textContent = cert.title;
    titleSwashEl.className = `hl-swash hl-${cert.accent}`;
    narrativeEl.textContent = cert.text;
    skillsEl.innerHTML = cert.skills
      .map((s) => `<span class="tech-tag">${s}</span>`)
      .join('');

    if (openBtn) {
      openBtn.onclick = () => openLightbox(cert);
    }

    // Update filmstrip active state
    if (filmstripEl) {
      filmstripEl.querySelectorAll('.cert-chip').forEach((chip, i) => {
        chip.classList.toggle('is-active', i === activeIndex);
      });
    }

    if (animate) {
      gsap.fromTo(
        activeCard,
        { scale: 0.94, rotate: 3, opacity: 0.6 },
        { scale: 1, rotate: 0, opacity: 1, duration: 0.45, ease: 'power3.out', clearProps: 'transform' }
      );

      titleSwashEl.style.setProperty('--hl-scale', '0');
      gsap.fromTo(
        [issuerEl, dateEl, titleSwashEl, narrativeEl, skillsEl],
        { y: 16, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.36,
          stagger: 0.04,
          ease: 'power2.out',
          clearProps: 'transform',
          onStart: () => {
            requestAnimationFrame(() => {
              titleSwashEl.style.setProperty('--hl-scale', '1');
            });
          },
        }
      );
    }
  };

  const renderFilmstrip = () => {
    if (!filmstripEl) return;
    filmstripEl.innerHTML = '';

    visibleCerts.forEach((cert, idx) => {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = `cert-chip${idx === activeIndex ? ' is-active' : ''}`;
      chip.textContent = cert.index;
      chip.title = cert.title;
      chip.setAttribute('aria-label', `Jump to ${cert.title}`);

      chip.addEventListener('click', () => {
        if (idx === activeIndex) return;
        activeIndex = idx;
        renderDeck(true);
      });

      filmstripEl.appendChild(chip);
    });
  };

  const applyFilter = (catId, animate = true) => {
    activeCat = catId;
    visibleCerts = CERTIFICATES_DATA.filter(
      (c) => activeCat === 'All' || c.category === activeCat
    );
    activeIndex = 0;

    filtersEl.querySelectorAll('.filter-pill').forEach((p) => {
      const isCurrent = p.dataset.catId === activeCat;
      p.classList.toggle('is-active', isCurrent);
      p.setAttribute('aria-selected', isCurrent ? 'true' : 'false');
    });

    renderFilmstrip();
    renderDeck(animate);
    if (animate) ScrollTrigger.refresh();
  };

  CERTIFICATE_CATEGORIES.forEach((cat) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `filter-pill${cat.id === activeCat ? ' is-active' : ''}`;
    btn.textContent = cat.label;
    btn.dataset.catId = cat.id;
    btn.setAttribute('role', 'tab');
    btn.setAttribute('aria-selected', cat.id === activeCat ? 'true' : 'false');

    btn.addEventListener('click', () => {
      if (activeCat !== cat.id) applyFilter(cat.id, true);
    });

    filtersEl.appendChild(btn);
  });

  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      activeIndex = (activeIndex - 1 + visibleCerts.length) % visibleCerts.length;
      renderDeck(true);
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      activeIndex = (activeIndex + 1) % visibleCerts.length;
      renderDeck(true);
    });
  }

  document.addEventListener('keydown', (e) => {
    if (lightboxEl && !lightboxEl.hidden) return;
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;

    const certSection = document.getElementById('certificates');
    if (!certSection) return;
    const rect = certSection.getBoundingClientRect();
    const inView = rect.top < window.innerHeight * 0.75 && rect.bottom > window.innerHeight * 0.25;
    if (!inView) return;

    e.preventDefault();
    activeIndex =
      e.key === 'ArrowRight'
        ? (activeIndex + 1) % visibleCerts.length
        : (activeIndex - 1 + visibleCerts.length) % visibleCerts.length;
    renderDeck(true);
  });

  renderFilmstrip();
  renderDeck(false);
}
