<template>
  <!-- Head: title on the left, a photograph trio on the right. -->
  <section class="section pl-head">
    <div class="shell pl-head__grid">
      <div>
        <p v-reveal class="eyebrow">{{ t('pricelist.eyebrow', { year: pricelistYear }) }}</p>
        <h1 v-reveal="60" class="pl-head__title" v-html="t('pricelist.title')"></h1>
        <p v-reveal="120" class="lede">{{ t('pricelist.lede') }}</p>
        <div v-reveal="180" class="pl-head__ctas">
          <router-link :to="lp('/book')" class="btn">{{ t('pricelist.book') }}</router-link>
          <a :href="pricelistFiles.wedding" class="link-more" download>{{
            t('pricelist.downloadWedding')
          }}</a>
        </div>
      </div>
      <div class="pl-head__photos" aria-hidden="true">
        <img
          v-for="(src, i) in headImages"
          :key="src"
          v-reveal="i * 90"
          :src="src"
          alt=""
          decoding="async"
          :fetchpriority="i === 0 ? 'high' : 'auto'"
        />
      </div>
    </div>
  </section>

  <!-- Wedding packages: one card each. -->
  <section class="section section--alt pl-sec">
    <div class="shell">
      <div class="sec-head sec-head--split">
        <div>
          <h2 v-reveal>{{ t('pricelist.wedding') }}</h2>
          <p v-reveal="80" class="lede">{{ t('pricelist.weddingSub') }}</p>
        </div>
        <a :href="pricelistFiles.wedding" class="link-more" download>{{ t('pricelist.download') }}</a>
      </div>

      <ul class="pkgs">
        <li
          v-for="(p, i) in weddingPackages"
          :key="p.name"
          v-reveal="i * 80"
          class="pkg"
          :class="{ 'pkg--featured': p.featured }"
        >
          <p v-if="p.featured" class="pkg__badge">{{ t('pricelist.popular') }}</p>
          <h3 class="pkg__name">
            <span class="pkg__kind">{{ p.kind }}</span>
            <span class="pkg__variant">{{ p.variant }}</span>
          </h3>
          <p class="pkg__price">{{ rupiah(p.price) }}</p>
          <ul class="pkg__incl">
            <li v-for="line in p.includes[locale] ?? p.includes.en" :key="line">{{ line }}</li>
          </ul>
        </li>
      </ul>
    </div>
  </section>

  <!-- Party & family: a photo beside two simple price tables. -->
  <section class="section pl-sec">
    <div class="shell">
      <div class="sec-head sec-head--split">
        <div>
          <h2 v-reveal>{{ t('pricelist.general') }}</h2>
          <p v-reveal="80" class="lede">{{ t('pricelist.generalSub') }}</p>
        </div>
        <a :href="pricelistFiles.general" class="link-more" download>{{ t('pricelist.download') }}</a>
      </div>

      <div class="gen">
        <img
          v-reveal
          src="/portfolio/evening-glow.webp"
          alt=""
          class="gen__img"
          loading="lazy"
          decoding="async"
        />
        <div class="gen__tables">
          <div v-for="(g, i) in generalGroups" :key="g.title" v-reveal="i * 100" class="gen__group">
            <h3 class="gen__title">{{ g.title }}</h3>
            <dl class="gen__list">
              <div v-for="item in g.items" :key="item.name" class="gen__row">
                <dt>{{ item.name }}</dt>
                <dd>{{ rupiah(item.price) }}</dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </div>
  </section>

  <!-- Her five printed terms, plus the two PDFs. -->
  <section class="section section--alt pl-terms">
    <div class="shell pl-terms__grid">
      <div>
        <h2 v-reveal class="pl-terms__title">{{ t('pricelist.terms') }}</h2>
        <ol class="terms">
          <li v-for="n in 5" :key="n" v-reveal="n * 50">{{ t(`pricelist.terms.${n}`) }}</li>
        </ol>
      </div>
      <div v-reveal="120" class="dl">
        <a :href="pricelistFiles.wedding" class="dl__card" download>
          <span class="dl__icon" aria-hidden="true">PDF</span>
          <span class="dl__text">{{ t('pricelist.downloadWedding') }}</span>
          <span class="dl__arrow" aria-hidden="true">↓</span>
        </a>
        <a :href="pricelistFiles.general" class="dl__card" download>
          <span class="dl__icon" aria-hidden="true">PDF</span>
          <span class="dl__text">{{ t('pricelist.downloadGeneral') }}</span>
          <span class="dl__arrow" aria-hidden="true">↓</span>
        </a>
      </div>
    </div>
  </section>

  <CtaBand :images="ctaImages" />
</template>

<script setup>
import CtaBand from '../components/CtaBand.vue'
import {
  generalGroups,
  pricelistFiles,
  pricelistYear,
  rupiah,
  weddingPackages,
} from '../content/pricelist.js'
import { useI18n } from '../i18n/index.js'

const { t, lp, locale } = useI18n()

const ctaImages = [
  '/portfolio/evening-velvet.webp',
  '/portfolio/traditional-gold.webp',
  '/portfolio/evening-teal.webp',
]

const headImages = [
  '/portfolio/bridal-feather.webp',
  '/portfolio/traditional-sangjit.webp',
  '/portfolio/bridal-hijab-headpiece.webp',
]
</script>

<style scoped>
/* ---------- head ---------- */
.pl-head {
  padding-top: clamp(40px, 6vw, 88px);
}
.pl-head__grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1.1fr);
  gap: clamp(40px, 6vw, 96px);
  align-items: center;
}
.pl-head__title {
  font-size: var(--step-hero);
  margin-bottom: 20px;
}
.pl-head .lede {
  margin: 0;
  max-width: 30ch;
}
.pl-head__ctas {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px 28px;
  margin-top: 32px;
}
.pl-head__photos {
  display: grid;
  grid-template-columns: 1fr 1fr 1fr;
  gap: 12px;
  align-items: center;
}
.pl-head__photos img {
  width: 100%;
  aspect-ratio: 3 / 4.4;
  object-fit: cover;
  object-position: 50% 25%;
  border-radius: var(--radius-lg);
  background: var(--paper-alt);
}
.pl-head__photos img:nth-child(2) {
  aspect-ratio: 3 / 5;
}

@media (max-width: 860px) {
  .pl-head__grid {
    grid-template-columns: 1fr;
  }
  .pl-head__photos {
    order: -1;
    gap: 8px;
  }
  .pl-head__photos img {
    border-radius: var(--radius-md);
  }
}

/* ---------- wedding packages ---------- */
.pkgs {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: clamp(12px, 1.6vw, 20px);
  align-items: stretch;
}

.pkg {
  position: relative;
  display: flex;
  flex-direction: column;
  background: var(--surface);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-card);
  padding: clamp(24px, 2.4vw, 32px);
}

.pkg--featured {
  background: var(--ink);
  color: var(--paper);
}

.pkg__badge {
  position: absolute;
  top: -12px;
  left: clamp(24px, 2.4vw, 32px);
  margin: 0;
  padding: 4px 12px;
  border-radius: var(--radius-pill);
  background: var(--accent);
  color: #fff;
  font-size: 12px;
  letter-spacing: 0.08em;
}

.pkg__name {
  display: flex;
  flex-direction: column;
  gap: 6px;
  font: inherit;
  min-height: 4.6em;
}
.pkg__kind {
  font-size: var(--micro);
  font-weight: 500;
  letter-spacing: var(--micro-track);
  text-transform: uppercase;
  color: var(--accent);
}
.pkg--featured .pkg__kind {
  color: #d9c2a5;
}
.pkg__variant {
  font-family: var(--body);
  font-size: 19px;
  font-weight: 500;
  line-height: 1.3;
}

.pkg__price {
  font-family: var(--display);
  font-size: clamp(1.7rem, 2.3vw, 2.15rem);
  line-height: 1.1;
  margin: 14px 0 18px;
  white-space: nowrap;
}

.pkg__incl {
  list-style: none;
  margin: 0;
  padding: 16px 0 0;
  border-top: 1px solid var(--hairline);
}
.pkg--featured .pkg__incl {
  border-top-color: rgb(255 255 255 / 0.18);
}
.pkg__incl li {
  position: relative;
  padding: 5px 0 5px 24px;
  font-size: 16px;
  line-height: 1.45;
  color: var(--ink-soft);
}
.pkg--featured .pkg__incl li {
  color: rgb(255 255 255 / 0.82);
}
.pkg__incl li::before {
  content: '';
  position: absolute;
  left: 2px;
  top: 0.8em;
  width: 10px;
  height: 5px;
  border-left: 1.5px solid var(--accent);
  border-bottom: 1.5px solid var(--accent);
  transform: rotate(-45deg);
}
.pkg--featured .pkg__incl li::before {
  border-color: #d9c2a5;
}

@media (max-width: 1100px) {
  .pkgs {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    row-gap: 28px;
  }
}
@media (max-width: 560px) {
  .pkgs {
    grid-template-columns: 1fr;
  }
  .pkg__name {
    min-height: 0;
  }
}

/* ---------- party & family ---------- */
.gen {
  display: grid;
  grid-template-columns: minmax(0, 0.8fr) minmax(0, 1.2fr);
  gap: clamp(32px, 5vw, 80px);
  align-items: center;
}
.gen__img {
  width: 100%;
  aspect-ratio: 4 / 5;
  object-fit: cover;
  object-position: 50% 25%;
  border-radius: var(--radius-lg);
  background: var(--paper-alt);
}
.gen__tables {
  display: grid;
  gap: clamp(28px, 3vw, 44px);
}
.gen__title {
  font-size: var(--step-h3);
  margin-bottom: 8px;
}
.gen__list {
  margin: 0;
}
.gen__row {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 16px;
  padding: 16px 0;
  border-bottom: 1px solid var(--hairline);
}
.gen__row dt {
  color: var(--ink-soft);
}
.gen__row dd {
  margin: 0;
  font-weight: 500;
  white-space: nowrap;
}
@media (max-width: 860px) {
  .gen {
    grid-template-columns: 1fr;
  }
  .gen__img {
    aspect-ratio: 16 / 10;
  }
}

/* ---------- terms + downloads ---------- */
.pl-terms__grid {
  display: grid;
  grid-template-columns: minmax(0, 1.2fr) minmax(0, 0.8fr);
  gap: clamp(32px, 6vw, 96px);
  align-items: start;
}
.pl-terms__title {
  font-size: var(--step-h2);
  margin-bottom: 24px;
}
.terms {
  margin: 0;
  padding: 0;
  list-style: none;
  counter-reset: t;
}
.terms li {
  counter-increment: t;
  display: grid;
  grid-template-columns: 40px 1fr;
  padding: 14px 0;
  border-top: 1px solid var(--hairline);
  color: var(--ink-soft);
}
.terms li::before {
  content: counter(t);
  font-family: var(--serif);
  font-style: italic;
  font-size: 1.4rem;
  line-height: 1.2;
  color: var(--accent);
}

.dl {
  display: grid;
  gap: 12px;
}
.dl__card {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 18px 20px;
  background: var(--surface);
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-card);
  text-decoration: none;
  transition: transform var(--dur-1) var(--ease);
}
.dl__card:hover {
  transform: translateY(-2px);
}
.dl__icon {
  display: grid;
  place-items: center;
  flex: none;
  width: 44px;
  height: 52px;
  border-radius: 6px;
  background: var(--paper-alt);
  color: var(--accent);
  font-size: 11px;
  font-weight: 500;
  letter-spacing: 0.08em;
}
.dl__text {
  flex: 1;
  font-size: 16px;
  line-height: 1.35;
}
.dl__arrow {
  color: var(--accent);
  font-size: 18px;
}
@media (max-width: 860px) {
  .pl-terms__grid {
    grid-template-columns: 1fr;
  }
}
</style>
