import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function initSmoothMotion() {
  // 1. Initialize Lenis for Apple-style momentum scrolling
  const lenis = new Lenis({
    duration: 1.15,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
    wheelMultiplier: 0.95,
    touchMultiplier: 1.5,
  });

  lenis.on('scroll', ScrollTrigger.update);

  gsap.ticker.add((time) => {
    lenis.raf(time * 1000);
  });
  gsap.ticker.lagSmoothing(0);

  // Smooth anchor scrolling with generous clearance for the floating navbar
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const targetId = anchor.getAttribute('href');
      if (!targetId || targetId === '#') return;
      const targetEl = document.querySelector(targetId);
      if (targetEl) {
        e.preventDefault();
        lenis.scrollTo(targetEl, { offset: -108 });
      }
    });
  });

  // Top Scroll Progress Highlighter Bar
  const progressBar = document.getElementById('scrollProgressBar');
  if (progressBar) {
    gsap.to(progressBar, {
      scaleX: 1,
      ease: 'none',
      scrollTrigger: {
        trigger: document.documentElement,
        start: 'top top',
        end: 'bottom bottom',
        scrub: true,
      },
    });
  }

  // Floating Back-to-Top Doodle Button
  const backToTopBtn = document.getElementById('backToTopBtn');
  if (backToTopBtn) {
    ScrollTrigger.create({
      trigger: '#hero',
      start: 'bottom 80%',
      onEnter: () => backToTopBtn.classList.add('is-visible'),
      onLeaveBack: () => backToTopBtn.classList.remove('is-visible'),
    });

    backToTopBtn.addEventListener('click', () => {
      lenis.scrollTo('#hero', { offset: 0 });
    });
  }

  // 2. Hero Entrance & Scroll Parallax
  const heroBgWord = document.getElementById('heroBgWord');
  const heroPortrait = document.getElementById('heroPortrait');

  gsap.from('.hero-title-block, .hero-cta-block', {
    y: 26,
    opacity: 0,
    duration: 0.85,
    stagger: 0.12,
    ease: 'power3.out',
    clearProps: 'transform',
  });

  if (heroPortrait) {
    gsap.from(heroPortrait, {
      y: 36,
      scale: 0.96,
      opacity: 0,
      duration: 0.95,
      ease: 'power3.out',
      clearProps: 'transform',
    });

    gsap.to(heroPortrait, {
      y: -48,
      ease: 'none',
      scrollTrigger: {
        trigger: '#hero',
        start: 'top top',
        end: 'bottom top',
        scrub: true,
      },
    });
  }

  if (heroBgWord) {
    gsap.to(heroBgWord, {
      y: 90,
      xPercent: -3,
      ease: 'none',
      scrollTrigger: {
        trigger: '#hero',
        start: 'top top',
        end: 'bottom top',
        scrub: true,
      },
    });
  }

  // 3. Scroll-Triggered Card & Header Reveals
  gsap.utils.toArray('.reveal-up').forEach((el) => {
    gsap.from(el, {
      y: 34,
      opacity: 0,
      duration: 0.72,
      ease: 'power3.out',
      clearProps: 'transform',
      scrollTrigger: {
        trigger: el,
        start: 'top 86%',
        once: true,
      },
    });
  });

  // 4. Highlighter Swash Swipe Reveals (scaleX 0 -> 1)
  gsap.utils.toArray('.hl-swash').forEach((swash) => {
    swash.style.setProperty('--hl-scale', '0');
    ScrollTrigger.create({
      trigger: swash,
      start: 'top 88%',
      once: true,
      onEnter: () => {
        swash.style.setProperty('--hl-scale', '1');
      },
    });
  });

  // 5. Timeline Ink-Line Drawing Animation
  const timelineLine = document.getElementById('timelineInkLine');
  const timelineWrap = document.getElementById('timelineWrap');
  if (timelineLine && timelineWrap) {
    gsap.to(timelineLine, {
      scaleY: 1,
      ease: 'none',
      scrollTrigger: {
        trigger: timelineWrap,
        start: 'top 78%',
        end: 'bottom 70%',
        scrub: true,
      },
    });
  }

  // 6. Active Nav Pill Highlighting on Scroll
  const sections = ['about', 'skills', 'work', 'experience', 'hackathons', 'certificates', 'contact'];
  const navLinks = document.querySelectorAll('.nav-link[data-section]');

  const setActiveNav = (id) => {
    navLinks.forEach((link) => {
      link.classList.toggle('is-active', link.dataset.section === id);
    });
  };

  sections.forEach((id) => {
    const sectionEl = document.getElementById(id);
    if (!sectionEl) return;

    ScrollTrigger.create({
      trigger: sectionEl,
      start: 'top 45%',
      end: 'bottom 45%',
      onEnter: () => setActiveNav(id),
      onEnterBack: () => setActiveNav(id),
    });
  });

  ScrollTrigger.create({
    trigger: '#hero',
    start: 'top top',
    end: 'bottom 55%',
    onEnterBack: () => setActiveNav(''),
  });
}
