// Entrance animations with GSAP + ScrollTrigger. Content is fully visible
// without them: they only run when GSAP loaded and the visitor allows motion.

const { gsap, ScrollTrigger } = window;
const allowMotion = window.matchMedia('(prefers-reduced-motion: no-preference)').matches;

// Clearing GSAP's inline styles afterwards lets the CSS hover effects work.
const settle = { clearProps: 'transform,opacity' };

// Animates each group of elements as it scrolls into view, staggered.
function revealOnScroll(selector, from, stagger = 0.1) {
  const targets = gsap.utils.toArray(selector);
  if (targets.length === 0) {
    return;
  }
  gsap.set(targets, from);
  ScrollTrigger.batch(targets, {
    start: 'top 88%',
    once: true,
    onEnter: (batch) => {
      gsap.to(batch, {
        opacity: 1,
        x: 0,
        y: 0,
        scale: 1,
        rotate: 0,
        duration: 0.8,
        ease: 'power3.out',
        stagger,
        overwrite: true,
        onComplete: () => {
          gsap.set(batch, settle);
        },
      });
    },
  });
}

function animateHero() {
  const timeline = gsap.timeline({ defaults: { ease: 'power3.out', duration: 0.9 } });
  timeline
    .from('.hero-copy > *', { opacity: 0, y: 28, stagger: 0.1, clearProps: 'transform,opacity' })
    .from('.phone-front', { opacity: 0, y: 120, rotate: -4, duration: 1.1, clearProps: 'transform,opacity' }, '-=0.7')
    .from('.phone-back', { opacity: 0, y: 160, rotate: 4, duration: 1.1, clearProps: 'transform,opacity' }, '-=0.95');
}

if (gsap && ScrollTrigger && allowMotion) {
  gsap.registerPlugin(ScrollTrigger);

  animateHero();

  // Section headings, intros and copy.
  revealOnScroll('main .section .eyebrow, main .section .section-title, main .section .section-lead', { opacity: 0, y: 24 }, 0.08);
  revealOnScroll('.spotlight-copy p', { opacity: 0, y: 24 }, 0.1);

  // Feature cards rise in a wave.
  revealOnScroll('.feature', { opacity: 0, y: 40 }, 0.08);

  // Spotlight phones tilt up into place.
  revealOnScroll('.spotlight-phones .phone', { opacity: 0, y: 80, rotate: 3 }, 0.15);

  // Gallery screenshots slide in from the right.
  revealOnScroll('.gallery li', { opacity: 0, y: 40 }, 0.06);

  // Download cards, questions and the support card.
  revealOnScroll('.download .card', { opacity: 0, y: 40 }, 0.12);
  revealOnScroll('.video-card', { opacity: 0, y: 40 }, 0.12);
  revealOnScroll('#faq details', { opacity: 0, y: 16 }, 0.06);
  revealOnScroll('.support-card', { opacity: 0, scale: 0.94 });
  revealOnScroll('.gallery-arrows .arrow', { opacity: 0, scale: 0.6 }, 0.1);
}
