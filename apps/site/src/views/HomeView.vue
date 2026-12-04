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

  <CtaBand />
</template>

<script setup>
import { computed, onMounted } from 'vue'
import InstagramGrid from '../components/InstagramGrid.vue'
import CtaBand from '../components/CtaBand.vue'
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
  /* The categories hold different numbers of services; top-aligned cards
     simply end at different heights instead of the shorter one trailing a
     band of empty white. */
  align-items: start;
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
  /* Stacked, two 5:4 photographs alone ran past a full phone screen; a
     letterbox crop keeps the picture and gives the list the space. */
  .svc-card__img {
    aspect-ratio: 16 / 9;
    object-position: 50% 30%;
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
  /* One column on a phone: the numeral moves beside the title instead of
     standing on its own line above it, which keeps the sequence readable
     at roughly half the height. */
  .steps__list {
    grid-template-columns: 1fr;
    gap: 22px;
  }
  .step {
    display: grid;
    grid-template-columns: 30px 1fr;
    column-gap: 10px;
    align-items: baseline;
    padding-top: 18px;
  }
  /* Row 1 only, so it shares the title's baseline; the body drops into
     column 2 underneath. */
  .step__num {
    font-size: 40px;
    margin-bottom: 0;
  }
  .step__title {
    margin-bottom: 6px;
  }
  .step__body {
    grid-column: 2;
  }
}

</style>
