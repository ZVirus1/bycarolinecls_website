/**
 * v-reveal: fade-and-rise an element the first time it scrolls into view.
 *
 *   <h2 v-reveal>…</h2>
 *   <p v-reveal="80">…</p>            // start 80ms late (for staggering)
 *   <li v-reveal="cond && 60">…</li>  // `false` opts this element out
 *
 * Safe by construction:
 * - `data-reveal` is only ever set from here, so without JavaScript (crawlers,
 *   link-preview bots, a script error) every element is simply visible.
 * - No IntersectionObserver, reduced motion, or an automated browser means the
 *   directive does nothing at all.
 * - On the first page load anything already on screen is left alone, so
 *   nothing above the fold waits on an animation and LCP is untouched. After
 *   an in-app navigation the new page's visible items do play, which is what
 *   stands in for a page transition.
 * - It is a CSS `animation` with backwards fill, not a `transition`, so it
 *   never overrides a button's own hover transitions and never pins
 *   `transform` once it has finished. The keyframes live in main.css.
 */
const enabled =
  typeof window !== 'undefined' &&
  'IntersectionObserver' in window &&
  !navigator.webdriver &&
  !window.matchMedia('(prefers-reduced-motion: reduce)').matches

const firstLoadAt = performance.now()
let observer = null

function getObserver() {
  observer ??= new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue
        e.target.classList.add('is-revealed')
        observer.unobserve(e.target)
      }
    },
    { rootMargin: '0px 0px -40px 0px' },
  )
  return observer
}

export const reveal = {
  mounted(el, { value }) {
    if (!enabled || value === false) return

    const r = el.getBoundingClientRect()
    const inView = r.top < window.innerHeight && r.bottom > 0
    // The first paint of the first page: leave visible content alone.
    if (inView && performance.now() - firstLoadAt < 1200) return

    if (typeof value === 'number') el.style.setProperty('--reveal-delay', `${value}ms`)
    el.setAttribute('data-reveal', '')
    getObserver().observe(el)
  },
  unmounted(el) {
    observer?.unobserve(el)
  },
}
