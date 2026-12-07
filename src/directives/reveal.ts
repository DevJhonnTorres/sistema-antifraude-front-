// =====================================================================
// [ANIMACION] v-reveal: aparece al entrar al viewport (opacity + translateY), una sola vez.
// Sin IntersectionObserver o con prefers-reduced-motion el contenido queda visible.
// =====================================================================
import type { Directive } from 'vue';

const observadores = new WeakMap<HTMLElement, IntersectionObserver>();

export const vReveal: Directive<HTMLElement, number | undefined> = {
  mounted(el, binding) {
    if (typeof IntersectionObserver === 'undefined' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }
    el.classList.add('reveal');
    if (binding.value) el.style.setProperty('--reveal-delay', `${binding.value}ms`);
    const io = new IntersectionObserver(
      ([entrada]) => {
        if (entrada?.isIntersecting) {
          el.classList.add('is-visible');
          io.disconnect();
        }
      },
      { rootMargin: '0px 0px -40px 0px' },
    );
    io.observe(el);
    observadores.set(el, io);
  },
  unmounted(el) {
    observadores.get(el)?.disconnect();
    observadores.delete(el);
  },
};
