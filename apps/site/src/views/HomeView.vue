<template>
  <!-- Banner: three portraits, the mark and headline over the middle one.
       The outer two are clean - only the centre carries a scrim, and only
       because white type has to stay legible over a photograph. -->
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
        <!-- The mark is black artwork on transparency, so invert paints it
             white without shipping a second copy that can drift. -->
        <img :src="logo" alt="" class="hero__mark" width="756" height="325" />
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

  <!-- Intro: one statement, centred, with room around it. -->
  <section class="section intro">
    <div class="shell">
      <h2 v-reveal class="intro__heading">{{ t('home.introHeading') }}</h2>
      <p v-reveal="80" class="lede intro__body">
        {{ t('home.intro', { artist: business.artist }) }}
      </p>
      <router-link v-reveal="160" :to="lp('/about')" class="link-more">{{
        t('home.aboutCta')
      }}</router-link>
    </div>
  </section>

  <!-- Featured work -->
  <section class="featured">
    <div class="shell shell--wide">
      <div class="sec-head sec-head--split">
        <div>
          <h2 v-reveal>{{ t('home.portfolio') }}</h2>
          <p v-reveal="80" class="lede">{{ t('home.portfolioSub') }}</p>
        </div>
        <router-link :to="lp('/portfolio')" class="link-more">{{ t('home.viewAll') }}</router-link>
      </div>

      <!-- Placeholder tiles hold the section's height while the first page
           is in flight; the message only shows if the feed came back empty. -->
      <InstagramGrid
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

  <!-- Services. No prices: the pricelist goes out over WhatsApp so every
       quote can account for date, location and party size. -->
  <section class="section section--alt services">
    <div class="shell">
      <div class="sec-head sec-head--center">
        <h2 v-reveal>{{ t('home.services') }}</h2>
        <p v-reveal="80" class="lede">{{ t('home.servicesSub') }}</p>
      </div>

      <div class="services__cards">
        <article
          v-for="(group, gi) in serviceGroups"
          :key="group.category"
          v-reveal="gi * 100"
          class="svc-card"
        >
          <img
            :src="group.image.src"
            :alt="group.image.alt"
            class="svc-card__img"
            loading="lazy"
            decoding="async"
          />
          <div class="svc-card__body">
            <h3 class="svc-card__title">{{ groupLabel(group.category) }}</h3>
            <ul class="svc-card__list">
              <li v-for="s in group.items" :key="s.id">{{ s.description }}</li>
            </ul>
          </div>
        </article>
      </div>

      <div class="services__tail">
        <p class="services__note">{{ t('home.servicesNote') }}</p>
        <router-link :to="lp('/book')" class="btn">{{ t('home.pricelist') }}</router-link>
      </div>
    </div>
  </section>

  <!-- How booking works -->
  <section class="section steps">
    <div class="shell">
      <div class="sec-head sec-head--center">
        <h2 v-reveal>{{ t('steps.title') }}</h2>
      </div>
      <ol class="steps__list">
        <li v-for="(n, i) in [1, 2, 3]" :key="n" v-reveal="i * 100" class="step">
          <span class="step__num" aria-hidden="true">{{ n }}</span>
          <h3 class="step__title">{{ t(`steps.${n}.title`) }}</h3>
          <p class="step__body">{{ t(`steps.${n}.body`) }}</p>
        </li>
      </ol>
    </div>
  </section>

  <!-- CTA -->
  <section class="cta">
    <div v-reveal class="shell cta__inner">
      <h2 class="cta__title">{{ t('home.ctaTitle') }}</h2>
      <p class="cta__sub">{{ t('home.ctaSub') }}</p>
      <router-link :to="lp('/book')" class="btn btn--light btn--lg">{{ t('hero.cta') }}</router-link>
    </div>
  </section>
</template>

<script setup>
import { computed, onMounted } from 'vue'
import InstagramGrid from '../components/InstagramGrid.vue'
import logo from '../assets/logo.svg'
import { business, heroImages, instagramUrl } from '../content/site.js'
import { publicServices } from '@bycarolinecls/shared/services'
import { useInstagramFeed } from '../lib/instagram.js'
import { useI18n } from '../i18n/index.js'

const { t, lp } = useI18n()

// One page only. The home grid is a taster - "View full portfolio" is what
// leads to the feed that keeps loading.
const { items, done, start } = useInstagramFeed({ pageSize: 10 })
onMounted(start)

// The bundled fallback (items with no permalink) includes the three banner
// photographs; drop those so the same pictures are not shown twice on one
// screen. Live Instagram posts are left exactly as they come. Either source
// is then trimmed to the same ten tiles so the section keeps its shape.
const heroSrcs = new Set(heroImages.map((h) => h.src))
const featured = computed(() =>
  items.value.filter((it) => it.permalink || !heroSrcs.has(it.src)).slice(0, 10),
)

// Every service, not a sample: these cards and the dropdown on /book are the
// same catalogue, and a visitor should not find options there that the
// homepage never mentioned. Grouped by category, Wedding first; a category
// without a picture here still gets a card, so nothing can drop out.
const GROUP_IMAGES = {
  Wedding: {
    src: '/portfolio/bridal-lace-pearls.webp',
    alt: 'Bridal makeup with a lace bodice, pearls and a luminous base',
  },
  Makeup: {
    src: '/portfolio/traditional-kebaya.webp',
    alt: 'Kebaya makeup in soft daylight with a satin skin finish',
  },
}
const ORDER = ['Wedding', 'Makeup']
const serviceGroups = (() => {
  const all = publicServices()
  const cats = [...new Set(all.map((s) => s.category))].sort(
    (a, b) => (ORDER.indexOf(a) + 1 || 99) - (ORDER.indexOf(b) + 1 || 99),
  )
  return cats.map((category) => ({
    category,
    image: GROUP_IMAGES[category] ?? GROUP_IMAGES.Makeup,
    items: all.filter((s) => s.category === category),
  }))
})()

// translate() returns the key itself when neither language has it, so a new
// category shows its raw name rather than "services.group.X".
const groupLabel = (cat) => {
  const key = `services.group.${cat}`
  const label = t(key)
  return label === key ? cat : label
}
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
  height: min(88svh, 900px);
  margin: 0;
  overflow: hidden;
  background: var(--paper-alt);
}

/* Direct child only. Without the combinator this also matches the mark inside
   the overlay and stretches it to fill the panel, cropping the wordmark. */
.hero__panel > img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: 50% 22%;
}

/* Only the centre panel. It does dim that photograph, which is the cost of
   putting white type over a face - so the other two stay completely clean and
   the work still gets shown undimmed either side of it. */
.hero__panel.is-centre::after {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(
    180deg,
    rgba(0, 0, 0, 0.5) 0%,
    rgba(0, 0, 0, 0.42) 34%,
    rgba(0, 0, 0, 0.42) 66%,
    rgba(0, 0, 0, 0.56) 100%
  );
}

.hero__overlay {
  position: absolute;
  inset: 0;
  z-index: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 14px;
  padding: var(--gutter);
  text-align: center;
}

.hero__mark {
  width: clamp(150px, 15vw, 230px);
  height: auto;
  /* Black-on-transparent artwork; invert paints it white and keeps the alpha,
     so there is no second file to keep in step with the header's. */
  filter: invert(1) drop-shadow(0 1px 12px rgba(0, 0, 0, 0.45));
}

/* The display face, white only because it sits over a photograph. */
.hero__title {
  font-size: clamp(2rem, 3.4vw, 3.2rem);
  line-height: 1.08;
  color: #fff;
  margin: 0;
  text-shadow: 0 1px 14px rgba(0, 0, 0, 0.5);
}

.hero__meta {
  font-size: var(--micro);
  letter-spacing: var(--micro-track);
  text-transform: uppercase;
  text-indent: var(--micro-track);
  color: rgba(255, 255, 255, 0.82);
  margin: 0;
  text-shadow: 0 1px 10px rgba(0, 0, 0, 0.5);
}

.hero__actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 8px 24px;
  margin-top: 14px;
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
.hero__mark,
.hero__title,
.hero__meta,
.hero__actions {
  animation: hero-in 1100ms var(--ease-out) backwards;
}
.hero__mark {
  animation-delay: 100ms;
}
.hero__title {
  animation-delay: 220ms;
}
.hero__meta {
  animation-delay: 340ms;
}
.hero__actions {
  animation-delay: 460ms;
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

  .hero__panel.is-centre {
    height: auto;
    aspect-ratio: 4 / 5;
    max-height: 82svh;
  }
}

/* ---------------- intro ---------------- */

.intro {
  text-align: center;
}
.intro__heading {
  font-size: var(--step-hero);
  max-width: 14ch;
  margin-inline: auto;
}
.intro__body {
  margin: 28px auto 20px;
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
  font-size: 14px;
  padding: 32px 0;
  border-top: 1px solid var(--rule);
  border-bottom: 1px solid var(--rule);
}

/* ---------------- services ---------------- */

.services__cards {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: clamp(16px, 2.4vw, 32px);
  max-width: 1080px;
  margin-inline: auto;
}

.svc-card {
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
  padding: clamp(24px, 3vw, 40px);
}

.svc-card__title {
  font-size: var(--step-h3);
  margin-bottom: 12px;
}

.svc-card__list {
  list-style: none;
  margin: 0;
  padding: 0;
}

.svc-card__list li {
  font-family: var(--display);
  font-size: 18px;
  line-height: 1.3;
  padding: 14px 0;
  border-bottom: 1px solid var(--hairline);
}
.svc-card__list li:last-child {
  border-bottom: 0;
  padding-bottom: 0;
}

.services__tail {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 18px;
  margin-top: clamp(36px, 4vw, 56px);
  text-align: center;
}

.services__note {
  color: var(--ink-soft);
  font-size: var(--text-ui);
  max-width: 52ch;
  margin: 0;
}

@media (max-width: 760px) {
  .services__cards {
    grid-template-columns: 1fr;
    max-width: 520px;
  }
}

/* ---------------- how booking works ---------------- */

.steps__list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: clamp(28px, 4vw, 56px);
}

.step {
  border-top: 1px solid var(--hairline);
  padding-top: 24px;
}

.step__num {
  display: block;
  font-family: var(--display);
  font-size: clamp(3.2rem, 5vw, 4.5rem);
  line-height: 1;
  color: var(--ink-faint);
  margin-bottom: 20px;
}

.step__title {
  font-size: var(--step-h3);
  margin-bottom: 10px;
}

.step__body {
  color: var(--ink-soft);
  margin: 0;
}

@media (max-width: 760px) {
  .steps__list {
    grid-template-columns: 1fr;
  }
}

/* ---------------- CTA ---------------- */

.cta {
  background: var(--ink);
  color: #fff;
  text-align: center;
  padding-block: clamp(96px, 14vw, 180px);
}

/* Always a column: question, one line of reassurance, then the one button. */
.cta__inner {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.cta__title {
  font-size: var(--step-h1);
  margin: 0;
}

.cta__sub {
  color: rgba(255, 255, 255, 0.7);
  font-size: var(--step-lede);
  margin: 18px 0 36px;
}
</style>
