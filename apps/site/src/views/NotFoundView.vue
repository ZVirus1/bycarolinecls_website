<template>
  <section class="section nf">
    <div class="shell nf__inner">
      <!-- The number is decoration; the heading says what happened. -->
      <p class="nf__code" aria-hidden="true">404</p>
      <h1 class="nf__title">{{ t('notfound.title') }}</h1>
      <p class="lede nf__body">{{ t('notfound.body') }}</p>
      <!-- The copy offers the portfolio "or get in touch", so both are here,
           not just a way home. -->
      <div class="nf__actions">
        <router-link :to="lp('/')" class="btn">{{ t('notfound.home') }}</router-link>
        <router-link :to="lp('/portfolio')" class="btn btn--ghost">{{
          t('nav.portfolio')
        }}</router-link>
        <router-link :to="lp('/book')" class="btn btn--ghost">{{ t('nav.contact') }}</router-link>
      </div>
    </div>
  </section>
</template>

<script setup>
import { useI18n } from '../i18n/index.js'

const { t, lp } = useI18n()
</script>

<style scoped>
/* Generous on both sides, so the footer is not crammed up under the
   buttons and the message sits near the middle of a typical screen. */
.nf {
  padding-block: clamp(64px, 10vw, 140px) clamp(96px, 14vw, 200px);
}

.nf__inner {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
}

.nf__code {
  font-family: var(--display);
  font-size: clamp(7rem, 18vw, 12rem);
  line-height: 0.9;
  letter-spacing: -0.02em;
  color: var(--rule);
  margin: 0 0 clamp(16px, 2vw, 28px);
  user-select: none;
}

.nf__title {
  font-size: var(--step-h2);
  margin-bottom: 16px;
}

.nf__body {
  margin: 0 auto;
}

.nf__actions {
  display: flex;
  justify-content: center;
  gap: 12px;
  flex-wrap: wrap;
  margin-top: 36px;
}

/* Three pills wrap two-and-one on a phone, which looks accidental. Stacked
   at one width they read as a list of choices instead. */
@media (max-width: 520px) {
  .nf__actions {
    flex-direction: column;
    align-items: stretch;
    width: min(100%, 300px);
  }
}
</style>
