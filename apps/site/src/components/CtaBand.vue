<template>
  <!-- The closing invitation: one question, one line, one button. Shared by
       Home and Portfolio so that every page that shows work ends with a way
       to ask about a date. -->
  <section class="cta">
    <div v-reveal class="shell cta__inner">
      <h2 class="cta__title">{{ t('home.ctaTitle') }}</h2>
      <p class="cta__sub">{{ t('home.ctaSub') }}</p>
      <router-link :to="lp('/book')" class="btn btn--light btn--lg">{{ t('hero.cta') }}</router-link>
    </div>
  </section>
</template>

<script setup>
import { useI18n } from '../i18n/index.js'

const { t, lp } = useI18n()
</script>

<style scoped>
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
