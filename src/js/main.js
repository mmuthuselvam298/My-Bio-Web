import {
  initDevIdCardTilt,
  initPeriodicTable,
  initWorkAccordion,
  initCertificatesDeck,
  initCopyEmail,
  initMobileNav,
} from './interactions.js';
import { initSmoothMotion } from './motion.js';

document.addEventListener('DOMContentLoaded', () => {
  initPeriodicTable();
  initWorkAccordion();
  initCertificatesDeck();
  initDevIdCardTilt();
  initCopyEmail();
  initMobileNav();
  initSmoothMotion();
});
