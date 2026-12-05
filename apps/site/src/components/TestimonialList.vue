<template>
  <!-- Photo-led quote cards. The content is TEMPORARY (see
       content/testimonials.js): placeholders say so in their own name line. -->
  <ul class="tm">
    <li v-for="(item, i) in testimonials" :key="i" v-reveal="i * 100" class="tm__card">
      <img
        v-if="item.image"
        :src="item.image"
        alt=""
        class="tm__img"
        loading="lazy"
        decoding="async"
      />
      <div v-else class="tm__mono" aria-hidden="true">
        <img :src="logo" alt="" width="756" height="325" />
      </div>
      <figure class="tm__body">
        <span v-if="item.placeholder" class="tm__sample">{{ t('testimonials.sample') }}</span>
        <span class="tm__mark" aria-hidden="true">“</span>
        <blockquote class="tm__quote">{{ item.quote[locale] ?? item.quote.en }}</blockquote>
        <figcaption class="tm__who">
          <span class="tm__name">{{ item.name[locale] ?? item.name.en }}</span>
          <span class="tm__event">{{ item.event[locale] ?? item.event.en }}</span>
        </figcaption>
      </figure>
    </li>
  </ul>
</template>

<script setup>
import { testimonials } from '../content/testimonials.js'
import { useI18n } from '../i18n/index.js'
import logo from '../assets/logo.svg'

const { t, locale } = useI18n()
</script>

<style scoped>
.tm {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: clamp(16px, 2.4vw, 32px);
}

.tm__card {
  display: flex;
  flex-direction: column;
  background: var(--surface);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-card);
  overflow: hidden;
}

.tm__img {
  width: 100%;
  aspect-ratio: 4 / 3;
  object-fit: cover;
  object-position: 50% 25%;
  background: var(--paper-alt);
}

.tm__mono {
  display: grid;
  place-items: center;
  aspect-ratio: 4 / 3;
  background:
    radial-gradient(120% 90% at 30% 20%, #fff 0%, transparent 60%),
    linear-gradient(160deg, #efe8de, #e4d9ca);
}
.tm__mono img {
  width: 48%;
  height: auto;
  opacity: 0.55;
}

.tm__sample {
  position: absolute;
  top: clamp(24px, 2.6vw, 36px);
  right: clamp(24px, 2.6vw, 36px);
  padding: 3px 10px;
  border-radius: var(--radius-pill);
  border: 1px dashed var(--ink-faint);
  font-size: 12px;
  letter-spacing: 0.08em;
  color: var(--ink-faint);
}

.tm__body {
  position: relative;
  flex: 1;
  display: flex;
  flex-direction: column;
  margin: 0;
  padding: clamp(24px, 2.6vw, 36px);
}

.tm__mark {
  font-family: var(--serif);
  font-size: 72px;
  line-height: 0.6;
  height: 30px;
  color: var(--accent);
}

.tm__quote {
  flex: 1;
  margin: 0 0 24px;
  font-family: var(--serif);
  font-style: italic;
  font-size: clamp(1.25rem, 1.5vw, 1.45rem);
  line-height: 1.4;
  color: var(--ink);
}

.tm__who {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding-top: 18px;
  border-top: 1px solid var(--hairline);
}

.tm__name {
  font-weight: 500;
  font-size: 15px;
  letter-spacing: 0.04em;
}

.tm__event {
  font-size: 14px;
  color: var(--ink-faint);
}

@media (max-width: 900px) {
  .tm {
    grid-template-columns: none;
    grid-auto-flow: column;
    grid-auto-columns: min(78vw, 360px);
    overflow-x: auto;
    scroll-snap-type: x mandatory;
    scrollbar-width: none;
    margin-inline: calc(var(--gutter) * -1);
    padding: 4px var(--gutter) 24px;
    scroll-padding-inline: var(--gutter);
  }
  .tm::-webkit-scrollbar {
    display: none;
  }
  .tm__card {
    scroll-snap-align: start;
  }
}
</style>
