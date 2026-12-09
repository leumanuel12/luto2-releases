// Back-to-top button: shown once the hero has scrolled out of view.
// The scroll is smooth through `scroll-behavior` in style.css, which turns
// itself off when the visitor asks for reduced motion.

const button = document.getElementById('to-top');
const hero = document.getElementById('top');
const homeLink = document.querySelector('.nav-logo');

// CSS keeps the button invisible until this adds `is-visible`, so it never
// shows without JavaScript.
new IntersectionObserver(([entry]) => {
  button.classList.toggle('is-visible', !entry.isIntersecting);
}).observe(hero);

button.addEventListener('click', () => {
  window.scrollTo({ top: 0 });
  // Keyboard users continue from the top of the page, not from the button.
  homeLink?.focus({ preventScroll: true });
});
