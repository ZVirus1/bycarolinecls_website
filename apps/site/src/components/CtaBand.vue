<template>
  <!-- The closing invitation, over a photograph: one question, one line, one
       button. Shared by every page that shows work. -->
  <section class="cta">
    <!-- Three portraits side by side rather than one stretched across the
         width: each is shot at 900px, so one alone goes soft at 1440. -->
    <div class="cta__bg" aria-hidden="true">
      <img v-for="src in images" :key="src" :src="src" alt="" loading="lazy" decoding="async" />
    </div>
    <div v-reveal class="shell cta__inner">
      <h2 class="cta__title">{{ t('cta.title') }}</h2>
      <p class="cta__sub">{{ t('cta.sub') }}</p>
      <router-link :to="lp('/book')" class="btn btn--light btn--lg">{{ t('hero.cta') }}</router-link>
    </div>
  </section>
</template>

<script setup>
import { useI18n } from '../i18n/index.js'

defineProps({
  images: {
    type: Array,
    default: () => [
      '/portfolio/evening-silver.webp',
      '/portfolio/bridal-beaded-cape.webp',
      '/portfolio/editorial-tailored.webp',
    ],
  },
})
const { t, lp } = useI18n()
</script>

<style scoped>
.cta {
  position: relative;
  isolation: isolate;
  overflow: hidden;
  background: var(--ink);
  color: #fff;
  text-align: center;
  padding-block: clamp(110px, 16vw, 220px);
}

.cta__bg {
  position: absolute;
  inset: 0;
  z-index: -2;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 4px;
}
.cta__bg img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: 50% 25%;
}
@media (max-width: 700px) {
  .cta__bg {
    grid-template-columns: 1fr;
  }
  .cta__bg img:not(:nth-child(2)) {
    display: none;
  }
}

.cta::before {
  content: '';
  position: absolute;
  inset: 0;
  z-index: -1;
  background: linear-gradient(180deg, rgb(20 18 16 / 0.55), rgb(20 18 16 / 0.7));
}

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
  font-family: var(--serif);
  font-style: italic;
  color: rgba(255, 255, 255, 0.86);
  font-size: var(--step-lede);
  max-width: 34ch;
  margin: 18px 0 36px;
}
</style>
