<template>
  <!-- Banner: three portraits, the headline across the foot of the middle one.
       No wordmark here: the header directly above already carries it, and a
       second copy only covered the face. The outer two panels are clean; the
       centre has a scrim over its lower half only, so the makeup is shown at
       full colour and only the type's backdrop is darkened. -->
  <section class="hero">
    <figure
      v-for="(shot, i) in heroImages"
      :key="shot.src"
      class="hero__panel"
      :class="{ 'is-centre': i === 1 }"
    >
      <img
        :src="shot.src"
        :alt="i === 1 ? '' : shot.alt"
        loading="eager"
        :fetchpriority="i === 1 ? 'high' : 'auto'"
        decoding="async"
      />

      <figcaption v-if="i === 1" class="hero__overlay">
        <h1 class="hero__title">{{ t('hero.tagline') }}</h1>
        <p class="hero__meta">{{ business.location }}</p>
        <div class="hero__actions">
          <router-link :to="lp('/book')" class="btn btn--light">{{ t('hero.cta') }}</router-link>
          <router-link :to="lp('/portfolio')" class="link-more link-more--light">{{
            t('hero.work')
          }}</router-link>
        </div>
      </figcaption>
    </figure>
  </section>

  <!-- Intro: a pair of photographs beside a short hello. -->
  <section class="section intro">
    <div class="shell intro__grid">
      <div class="intro__media" aria-hidden="true">
        <img
          v-reveal
          src="/portfolio/bridal-tiara.webp"
          alt=""
          class="intro__img intro__img--a"
          loading="lazy"
          decoding="async"
        />
        <!-- A short film from Instagram, the larger of the two and in front.
             Muted and looping so it can play inline; it loads and plays only
             while on screen, and stays on its poster frame for readers who
             ask for reduced motion. -->
        <video
          ref="introFilm"
          v-reveal="120"
          class="intro__img intro__img--b"
          poster="/portfolio/bridal-veil-film.webp"
          muted
          loop
          playsinline
          preload="none"
          disablepictureinpicture
        >
          <source src="/portfolio/bridal-veil-film.mp4" type="video/mp4" />
        </video>
      </div>
      <div class="intro__text">
        <p v-reveal class="eyebrow">{{ t('home.introEyebrow') }}</p>
        <h2 v-reveal="60" class="intro__heading" v-html="t('home.introHeading')"></h2>
        <p v-reveal="120" class="intro__body">{{ t('home.intro') }}</p>
        <router-link v-reveal="160" :to="lp('/about')" class="link-more">{{
          t('home.aboutCta')
        }}</router-link>
      </div>
    </div>
  </section>

  <!-- Featured work -->
  <section class="featured">
    <div class="shell shell--wide">
      <div class="sec-head sec-head--split">
        <div>
          <h2 v-reveal>{{ t('home.portfolio') }}</h2>
        </div>
        <router-link :to="lp('/portfolio')" class="link-more">{{ t('home.viewAll') }}</router-link>
      </div>

      <InstagramGrid
        full-rows
        v-if="featured.length || !done"
        :items="featured"
        :placeholders="10"
        rail
      />
      <p v-else class="empty">{{ t('home.portfolioLoading') }}</p>

      <div class="featured__tail">
        <a :href="instagramUrl" target="_blank" rel="noopener noreferrer" class="link-more">{{
          t('home.follow')
        }}</a>
      </div>
    </div>
  </section>

  <!-- Services: two cards of equal height, each with its starting price.
       The full list and the PDFs are on /pricelist. -->
  <section class="section section--alt services">
    <div class="shell">
      <div class="sec-head sec-head--center">
        <h2 v-reveal>{{ t('home.services') }}</h2>
      </div>

      <div class="services__cards">
        <article
          v-for="(card, ci) in serviceCards"
          :key="card.key"
          v-reveal="ci * 100"
          class="svc-card"
        >
          <img
            :src="card.image"
            :alt="card.alt"
            class="svc-card__img"
            loading="lazy"
            decoding="async"
          />
          <div class="svc-card__body">
            <div class="svc-card__head">
              <h3 class="svc-card__title">{{ t(`svc.${card.key}.title`) }}</h3>
              <p class="svc-card__from">
                <span>{{ t('svc.from') }}</span> {{ rupiah(card.from) }}
              </p>
            </div>
            <ul class="svc-card__list">
              <li v-for="n in 4" :key="n">{{ t(`svc.${card.key}.${n}`) }}</li>
            </ul>
            <router-link :to="lp('/pricelist')" class="link-more svc-card__more">{{
              t('svc.prices')
            }}</router-link>
          </div>
        </article>
      </div>
    </div>
  </section>

  <!-- A breath of pure photography between the reading sections. -->
  <section class="strip" aria-hidden="true">
    <img
      v-for="(src, i) in stripImages"
      :key="src"
      v-reveal="i * 70"
      :src="src"
      alt=""
      loading="lazy"
      decoding="async"
    />
  </section>

  <!-- Testimonials (temporary content - see content/testimonials.js). -->
  <section class="section testimonials">
    <div class="shell">
      <div class="sec-head sec-head--center">
        <h2 v-reveal v-html="t('testimonials.title')"></h2>
      </div>
      <TestimonialList />
    </div>
  </section>

  <!-- How to book: her real flow, beside a photograph. -->
  <section class="section section--alt steps">
    <div class="shell steps__grid">
      <img
        v-reveal
        src="/portfolio/traditional-sangjit.webp"
        alt=""
        class="steps__img"
        loading="lazy"
        decoding="async"
      />
      <div>
        <div class="sec-head">
          <h2 v-reveal>{{ t('steps.title') }}</h2>
        </div>
        <ol class="steps__list">
          <li v-for="(n, i) in [1, 2, 3, 4]" :key="n" v-reveal="i * 80" class="step">
            <span class="step__num" aria-hidden="true">{{ String(n).padStart(2, '0') }}</span>
            <div>
              <h3 class="step__title">{{ t(`steps.${n}.title`) }}</h3>
              <p class="step__body">{{ t(`steps.${n}.body`) }}</p>
            </div>
          </li>
        </ol>
        <div class="steps__ctas">
          <router-link :to="lp('/book')" class="btn">{{ t('hero.cta') }}</router-link>
          <router-link :to="lp('/pricelist')" class="link-more">{{ t('svc.prices') }}</router-link>
        </div>
      </div>
    </div>
  </section>

  <!-- FAQ: questions only, tap to open. -->
  <section class="section faq-sec">
    <div class="shell faq-sec__grid">
      <div class="sec-head faq-sec__head">
        <h2 v-reveal v-html="t('faq.title')"></h2>
      </div>
      <FaqList />
    </div>
  </section>

  <CtaBand />
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import InstagramGrid from '../components/InstagramGrid.vue'
import CtaBand from '../components/CtaBand.vue'
import FaqList from '../components/FaqList.vue'
import TestimonialList from '../components/TestimonialList.vue'
import { business, heroImages, instagramUrl } from '../content/site.js'
import { generalFrom, rupiah, weddingFrom } from '../content/pricelist.js'
import { useInstagramFeed } from '../lib/instagram.js'
import { useI18n } from '../i18n/index.js'

const { t, lp } = useI18n()

// One page only. The home grid is a taster - "View full portfolio" is what
// leads to the feed that keeps loading.
const { items, done, start } = useInstagramFeed({ pageSize: 10 })
onMounted(start)

// Play the intro film only while it is on screen, and not at all for readers
// who prefer reduced motion: they keep the poster frame.
const introFilm = ref(null)
let filmObserver = null
onMounted(() => {
  const film = introFilm.value
  if (!film || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  filmObserver = new IntersectionObserver(
    ([entry]) => {
      if (entry.isIntersecting) film.play().catch(() => {})
      else film.pause()
    },
    { threshold: 0.25 },
  )
  filmObserver.observe(film)
})
onBeforeUnmount(() => filmObserver?.disconnect())

const stripImages = [
  '/portfolio/evening-gold.webp',
  '/portfolio/traditional-gold.webp',
  '/portfolio/editorial-waves.webp',
  '/portfolio/evening-lace.webp',
]

// The bundled fallback (items with no permalink) includes the banner and
// intro photographs; drop those so one picture is not shown twice in a row.
// Live Instagram posts are left exactly as they come.
const used = new Set([
  ...heroImages.map((h) => h.src),
  '/portfolio/bridal-tiara.webp',
  '/portfolio/bridal-lace-pearls.webp',
  '/portfolio/traditional-kebaya.webp',
])
const featured = computed(() =>
  items.value.filter((it) => it.permalink || !used.has(it.src)).slice(0, 10),
)

// "From" prices come from the same file as the pricelist page and the PDFs.
const serviceCards = [
  {
    key: 'wedding',
    from: weddingFrom,
    image: '/portfolio/bridal-lace-pearls.webp',
    alt: 'Bridal makeup with a lace bodice, pearls and a luminous base',
  },
  {
    key: 'general',
    from: generalFrom,
    image: '/portfolio/traditional-kebaya.webp',
    alt: 'Kebaya makeup in soft daylight with a satin skin finish',
  },
]

</script>

<style scoped>
/* ---------------- hero ---------------- */

.hero {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 4px;
  background: var(--paper);
}

.hero__panel {
  position: relative;
  /* The first screen, less the two-row desktop header (~186px at 1440), so
     the headline and its buttons sit above the fold on a 900px-tall laptop. */
  height: clamp(520px, calc(100svh - 186px), 900px);
  margin: 0;
  overflow: hidden;
  background: var(--paper-alt);
}

/* Direct child only, so nothing else inside the figure can pick up the
   fill-and-crop rule. */
.hero__panel > img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: 50% 22%;
}

/* Only the centre panel, and only its lower half: clear down to 45% so the
   face and the makeup keep their real colour, then deepening to the bottom
   edge where the type sits. The other two panels stay completely clean. */
.hero__panel.is-centre::after {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(
    180deg,
    rgba(0, 0, 0, 0) 45%,
    rgba(0, 0, 0, 0.22) 64%,
    rgba(0, 0, 0, 0.62) 100%
  );
  pointer-events: none;
}

.hero__overlay {
  position: absolute;
  inset: 0;
  z-index: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-end;
  gap: 10px;
  /* Narrower side padding than the page gutter: at 1440 the panel is only
     about 476px wide and the headline needs most of it. */
  padding: var(--gutter) clamp(16px, 2.2vw, 40px) clamp(32px, 7vh, 80px);
  text-align: center;
}

/* The page's largest type, so the banner outranks the intro heading below
   it. Sized to the one-third panel (about 476px at 1440): "Bridal Makeup
   Artist" breaks onto two balanced lines rather than overflowing. */
.hero__title {
  font-size: clamp(2.4rem, 4.6vw, 4.6rem);
  line-height: 1.02;
  letter-spacing: -0.01em;
  text-wrap: balance;
  color: #fff;
  margin: 0;
  text-shadow: 0 1px 18px rgba(0, 0, 0, 0.35);
}

.hero__meta {
  font-size: var(--micro);
  letter-spacing: var(--micro-track);
  text-transform: uppercase;
  text-indent: var(--micro-track);
  color: rgba(255, 255, 255, 0.88);
  margin: 0;
  text-shadow: 0 1px 10px rgba(0, 0, 0, 0.5);
}

.hero__actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 4px 24px;
  margin-top: 10px;
}

.hero__actions .link-more {
  text-shadow: 0 1px 10px rgba(0, 0, 0, 0.5);
}

/* Text load-in, CSS only so it does not wait for hydration. The photographs
   never fade: the centre one is the LCP and paints at full opacity on its
   first frame. Reduced motion is handled by the global kill-switch. */
@keyframes hero-in {
  from {
    opacity: 0;
    translate: 0 16px;
  }
}
.hero__title,
.hero__meta,
.hero__actions {
  animation: hero-in 1100ms var(--ease-out) backwards;
}
.hero__title {
  animation-delay: 120ms;
}
.hero__meta {
  animation-delay: 260ms;
}
.hero__actions {
  animation-delay: 400ms;
}

/* Scroll drift as the banner leaves the viewport. Scroll-driven animations
   follow scroll position rather than time, so the global reduced-motion rule
   cannot stop them - hence the explicit no-preference gate. Browsers without
   view() timelines simply keep a still banner. */
@keyframes hero-drift {
  to {
    /* 1.1 leaves 5% spare at each edge, so the 4.5% drift never shows a gap. */
    scale: 1.1;
    translate: 0 4.5%;
  }
}
@keyframes hero-fade {
  to {
    opacity: 0;
    translate: 0 -20px;
  }
}
@media (prefers-reduced-motion: no-preference) {
  @supports (animation-timeline: view()) {
    .hero__panel > img {
      animation: hero-drift linear both;
      animation-timeline: view();
      animation-range: exit 0% exit 100%;
    }
    .hero__overlay {
      animation: hero-fade linear both;
      animation-timeline: view();
      animation-range: exit 0% exit 60%;
    }
  }
}

@media (max-width: 860px) {
  /* Three panels on a narrow screen are three unreadable stripes, so the
     outer two step aside and the centre one carries the banner alone. */
  .hero {
    grid-template-columns: 1fr;
    gap: 0;
  }

  .hero__panel:not(.is-centre) {
    display: none;
  }

  /* Height is set directly rather than through aspect-ratio + max-height:
     that pair let the height cap feed back into the width and left a blank
     strip beside the photo on an upright iPad. Now the panel is always full
     width and the photo crops (object-fit) to whatever height it gets. */
  .hero__panel.is-centre {
    width: 100%;
    aspect-ratio: auto;
    height: min(125vw, 82svh);
  }

  /* Full width now, so the headline can be larger than in the one-third
     desktop panel. */
  .hero__title {
    font-size: clamp(2.3rem, 10.5vw, 4.6rem);
  }
}

@media (max-width: 560px) {
  /* On a phone the text block takes a larger share of the frame, so the
     photo gets a little more height (the face stays clear above the type)
     and the scrim starts slightly higher to sit behind all of it. */
  .hero__panel.is-centre {
    height: min(140vw, 82svh);
  }
  .hero__panel.is-centre::after {
    background: linear-gradient(
      180deg,
      rgba(0, 0, 0, 0) 40%,
      rgba(0, 0, 0, 0.24) 60%,
      rgba(0, 0, 0, 0.62) 100%
    );
  }
  .hero__actions {
    gap: 0 20px;
  }
}

/* ---------------- intro ---------------- */

.intro__grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  gap: clamp(40px, 7vw, 112px);
  align-items: center;
}

/* A photograph behind, and the portrait film stepped down and over it as
   the larger of the two. */
.intro__media {
  position: relative;
  aspect-ratio: 1 / 1.22;
}
.intro__img {
  position: absolute;
  object-fit: cover;
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-card);
  background: var(--paper-alt);
}
.intro__img--a {
  left: 0;
  top: 0;
  width: 54%;
  aspect-ratio: 4 / 5;
  object-position: 50% 25%;
}
.intro__img--b {
  right: 0;
  bottom: 0;
  width: 64%;
  aspect-ratio: 9 / 16;
  object-position: 50% 30%;
  outline: 8px solid var(--paper);
}

.intro__heading {
  font-size: var(--step-h1);
  max-width: 13ch;
}
.intro__body {
  max-width: 46ch;
  color: var(--ink-soft);
  margin: 24px 0 28px;
}

@media (max-width: 860px) {
  .intro__grid {
    grid-template-columns: 1fr;
  }
  .intro__media {
    max-width: 520px;
    width: 100%;
    margin-inline: auto;
  }
}

/* ---------------- recent work ---------------- */

.featured {
  padding-bottom: var(--section-y);
}

.featured__tail {
  display: flex;
  justify-content: center;
  margin-top: clamp(24px, 3vw, 40px);
}

.empty {
  color: var(--ink-faint);
  font-size: 15px;
  padding: 32px 0;
  border-top: 1px solid var(--rule);
  border-bottom: 1px solid var(--rule);
}

/* ---------------- services ---------------- */

/* Stretch, not start: both cards are the height of the taller one, and the
   "See prices" link sits on the same line at the foot of each. */
.services__cards {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: clamp(16px, 2.4vw, 32px);
  max-width: 1080px;
  margin-inline: auto;
  align-items: stretch;
}

.svc-card {
  display: flex;
  flex-direction: column;
  background: var(--surface);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-card);
  overflow: hidden;
}

.svc-card__img {
  width: 100%;
  aspect-ratio: 5 / 4;
  object-fit: cover;
  object-position: 50% 25%;
  background: var(--paper-alt);
}

.svc-card__body {
  flex: 1;
  display: flex;
  flex-direction: column;
  padding: clamp(24px, 3vw, 40px);
}

.svc-card__head {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: 4px 16px;
  margin-bottom: 10px;
}

.svc-card__title {
  font-size: var(--step-h3);
}

.svc-card__from {
  margin: 0;
  font-size: var(--text-ui);
  font-weight: 500;
  letter-spacing: 0.02em;
  color: var(--ink);
}
.svc-card__from span {
  font-family: var(--serif);
  font-style: italic;
  font-weight: 400;
  font-size: 1.1em;
  color: var(--ink-faint);
}

/* Body face, not the display serif: these are things to read, not titles. */
.svc-card__list {
  list-style: none;
  margin: 0 0 20px;
  padding: 0;
  flex: 1;
}

.svc-card__list li {
  font-size: var(--text-body);
  line-height: 1.45;
  padding: 13px 0 13px 22px;
  position: relative;
  border-bottom: 1px solid var(--hairline);
  color: var(--ink-soft);
}
.svc-card__list li::before {
  content: '';
  position: absolute;
  left: 2px;
  top: 50%;
  width: 6px;
  height: 6px;
  margin-top: -3px;
  border-radius: 50%;
  background: var(--accent);
  opacity: 0.6;
}
.svc-card__list li:last-child {
  border-bottom: 0;
}

.svc-card__more {
  align-self: flex-start;
}

@media (max-width: 760px) {
  .services__cards {
    grid-template-columns: 1fr;
    max-width: 520px;
  }
  .svc-card__img {
    aspect-ratio: 16 / 10;
    object-position: 50% 30%;
  }
}

/* ---------------- photo strip ---------------- */

.strip {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 4px;
}
.strip img {
  width: 100%;
  aspect-ratio: 3 / 4;
  object-fit: cover;
  object-position: 50% 25%;
  background: var(--paper-alt);
}
@media (max-width: 760px) {
  .strip {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
  .strip img:nth-child(n + 4) {
    display: none;
  }
}

/* ---------------- how to book ---------------- */

.steps__grid {
  display: grid;
  grid-template-columns: minmax(0, 0.85fr) minmax(0, 1.15fr);
  gap: clamp(40px, 7vw, 112px);
  align-items: center;
}

.steps__img {
  width: 100%;
  aspect-ratio: 4 / 5;
  object-fit: cover;
  object-position: 50% 25%;
  border-radius: var(--radius-lg);
  background: var(--paper);
}

.steps__list {
  list-style: none;
  margin: 0;
  padding: 0;
}

.step {
  display: grid;
  grid-template-columns: 56px 1fr;
  gap: 16px;
  padding: 22px 0;
  border-top: 1px solid var(--hairline);
}

.step__num {
  font-family: var(--serif);
  font-style: italic;
  font-size: 1.9rem;
  line-height: 1;
  color: var(--accent);
}

.step__title {
  font-family: var(--body);
  font-size: clamp(18px, 1rem + 0.3vw, 21px);
  font-weight: 500;
  letter-spacing: 0.01em;
  line-height: 1.3;
  margin-bottom: 6px;
}

.step__body {
  color: var(--ink-soft);
  margin: 0;
}

.steps__ctas {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px 28px;
  margin-top: 32px;
}

@media (max-width: 860px) {
  .steps__grid {
    grid-template-columns: 1fr;
  }
  .steps__img {
    aspect-ratio: 16 / 11;
  }
  .step {
    grid-template-columns: 44px 1fr;
  }
}

/* ---------------- FAQ ---------------- */

.faq-sec__grid {
  display: grid;
  grid-template-columns: minmax(0, 0.8fr) minmax(0, 1.2fr);
  gap: clamp(32px, 6vw, 96px);
  align-items: start;
}

.faq-sec__head .lede {
  max-width: 24ch;
}

@media (min-width: 861px) {
  .faq-sec__head {
    position: sticky;
    top: 96px;
  }
}

@media (max-width: 860px) {
  .faq-sec__grid {
    grid-template-columns: 1fr;
  }
}
</style>
