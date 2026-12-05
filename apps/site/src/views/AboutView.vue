<template>
  <!-- Portrait beside the story. -->
  <section class="section about">
    <div class="shell about__hero">
      <!-- Her portrait once aboutImage is set in content/site.js. Until then a
           framed panel in her own type says one is coming - never a client's
           photo, which beside "About Caroline" would read as her. -->
      <figure v-reveal class="about__media" :class="{ 'is-empty': !aboutImage }">
        <img
          v-if="aboutImage"
          :src="aboutImage"
          :alt="`${business.artist}, makeup artist in Medan`"
          width="900"
          height="1125"
          fetchpriority="high"
        />
        <figcaption v-else class="about__soon">
          <img :src="logo" alt="" class="about__soon-logo" width="756" height="325" />
          <span>{{ t('about.portraitSoon') }}</span>
        </figcaption>
      </figure>

      <div class="about__text">
        <p v-reveal class="eyebrow">{{ t('about.eyebrow') }}</p>
        <h1 v-reveal="60" class="about__title">
          {{ t('about.title', { artist: business.artist }) }}
        </h1>
        <p v-reveal="120" class="about__lead">{{ t('about.lead') }}</p>
        <p
          v-for="(k, i) in ['about.p1', 'about.p2', 'about.p3']"
          :key="k"
          v-reveal="160 + i * 40"
          class="about__para"
        >
          {{ t(k) }}
        </p>
        <div v-reveal="280" class="about__ctas">
          <router-link :to="lp('/book')" class="btn">{{ t('about.book') }}</router-link>
          <router-link :to="lp('/portfolio')" class="link-more">{{
            t('about.portfolioCta')
          }}</router-link>
        </div>
      </div>
    </div>
  </section>

  <!-- Where she trained. -->
  <section class="section section--alt certs">
    <div class="shell">
      <div class="sec-head sec-head--center">
        <h2 v-reveal v-html="t('about.certTitle')"></h2>
        <p v-reveal="80" class="lede">{{ t('about.certNote') }}</p>
      </div>
      <ul class="certs__list">
        <li v-for="n in 3" :key="n" v-reveal="n * 90" class="cert">
          <span class="cert__num" aria-hidden="true">0{{ n }}</span>
          <span class="cert__place">{{ t(`about.cert.${n}`) }}</span>
          <CertFlag :code="certFlags[n - 1]" class="cert__flag" />
        </li>
      </ul>
    </div>
  </section>

  <!-- A strip of work. -->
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

  <!-- Where to find her: location, WhatsApp, Instagram, TikTok. No phone
       line and no email, by choice. -->
  <section class="section">
    <div class="shell">
      <div class="sec-head sec-head--center">
        <h2 v-reveal>{{ t('about.findMe') }}</h2>
      </div>
      <ul class="find">
        <li v-reveal class="find__card">
          <span class="find__icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.5">
              <path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21Z" />
              <circle cx="12" cy="9.5" r="2.5" />
            </svg>
          </span>
          <span class="find__label">{{ t('about.location') }}</span>
          <span class="find__value">{{ business.location }}</span>
        </li>
        <li v-for="(s, i) in socials" :key="s.label" v-reveal="(i + 1) * 80">
          <a
            :href="s.icon === 'whatsapp' ? waHref : s.href"
            target="_blank"
            rel="noopener noreferrer"
            class="find__card find__card--link"
          >
            <span class="find__icon" aria-hidden="true"><SocialIcon :name="s.icon" :size="22" /></span>
            <span class="find__label">{{ s.label }}</span>
            <span class="find__value">{{ s.icon === 'whatsapp' ? t('soon.whatsapp') : '@bycarolinecls' }}</span>
          </a>
        </li>
      </ul>
    </div>
  </section>

  <CtaBand :images="ctaImages" />
</template>

<script setup>
import { computed } from 'vue'
import CtaBand from '../components/CtaBand.vue'
import SocialIcon from '../components/SocialIcon.vue'
import CertFlag from '../components/CertFlag.vue'
import logo from '../assets/logo.svg'
import { aboutImage, business, socials } from '../content/site.js'
import { useI18n } from '../i18n/index.js'
import { whatsappLink, enquiryMessage } from '../lib/whatsapp.js'

const { t, lp, locale } = useI18n()
// The prefilled WhatsApp text follows the page's language.
const waHref = computed(() => whatsappLink(enquiryMessage({ locale: locale.value })))

// Flags for about.cert.1-3, in the same order: Bangkok, Australia, Indonesia.
const certFlags = ['th', 'au', 'id']

const ctaImages = [
  '/portfolio/traditional-indian.webp',
  '/portfolio/bridal-lace-pearls.webp',
  '/portfolio/evening-gold.webp',
]

const stripImages = [
  '/portfolio/evening-velvet.webp',
  '/portfolio/bridal-feather.webp',
  '/portfolio/traditional-kebaya.webp',
  '/portfolio/editorial-monochrome.webp',
]
</script>

<style scoped>
.about {
  padding-top: clamp(40px, 6vw, 96px);
}

.about__hero {
  display: grid;
  grid-template-columns: minmax(0, 0.85fr) minmax(0, 1.15fr);
  gap: clamp(40px, 7vw, 112px);
  align-items: center;
}

.about__media {
  margin: 0;
  aspect-ratio: 4 / 5;
  border-radius: var(--radius-lg);
  overflow: hidden;
  background: var(--paper-alt);
}
.about__media img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

/* The empty frame: a quiet, deliberate panel, not a broken image. */
.about__media.is-empty {
  display: grid;
  place-items: center;
  background:
    radial-gradient(120% 90% at 30% 20%, #fff 0%, transparent 60%),
    linear-gradient(160deg, #efe8de, #e4d9ca);
  outline: 1px solid var(--hairline);
  outline-offset: -14px;
}
.about__soon {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 18px;
  font-family: var(--serif);
  font-style: italic;
  font-size: 1.25rem;
  color: var(--ink-soft);
}
.about__media .about__soon-logo {
  width: min(220px, 60%);
  height: auto;
  opacity: 0.75;
}

.about__title {
  font-size: var(--step-hero);
  margin-bottom: clamp(18px, 2vw, 28px);
}

.about__lead {
  font-family: var(--serif);
  font-style: italic;
  font-size: var(--step-lede);
  line-height: 1.35;
  color: var(--ink);
  max-width: 28ch;
  margin: 0 0 24px;
}

.about__para {
  max-width: var(--measure);
  color: var(--ink-soft);
  margin: 0 0 16px;
}

.about__ctas {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px 28px;
  margin-top: 32px;
}

@media (max-width: 860px) {
  .about__hero {
    grid-template-columns: 1fr;
  }
  .about__media {
    max-width: 460px;
    width: 100%;
  }
}

/* ---------- certifications ---------- */
.certs__list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: clamp(12px, 2vw, 24px);
}
.cert {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: clamp(28px, 3.4vw, 44px);
  background: var(--surface);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-card);
}
.cert__num {
  font-family: var(--serif);
  font-style: italic;
  font-size: 1.3rem;
  color: var(--accent);
}
.cert__place {
  font-family: var(--display);
  font-size: var(--step-h2);
  line-height: 1;
}
.cert__flag {
  position: absolute;
  right: clamp(24px, 3vw, 36px);
  top: clamp(28px, 3.4vw, 44px);
}
@media (max-width: 700px) {
  .certs__list {
    grid-template-columns: 1fr;
  }
}

/* ---------- strip ---------- */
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

/* ---------- find me ---------- */
.find {
  list-style: none;
  margin: 0 auto;
  padding: 0;
  max-width: 1080px;
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: clamp(12px, 1.6vw, 20px);
}
.find > li {
  display: flex;
}
.find__card {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 26px 24px;
  background: var(--surface);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-card);
  text-decoration: none;
  color: var(--ink);
}
.find__card--link {
  transition: transform var(--dur-1) var(--ease);
}
.find__card--link:hover {
  transform: translateY(-3px);
}
.find__icon {
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  margin-bottom: 10px;
  border-radius: 50%;
  background: var(--paper-alt);
  color: var(--accent);
}
.find__label {
  font-size: var(--micro);
  letter-spacing: var(--micro-track);
  text-transform: uppercase;
  color: var(--ink-faint);
}
.find__value {
  font-size: 17px;
  line-height: 1.4;
}
@media (max-width: 960px) {
  .find {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
@media (max-width: 480px) {
  .find {
    grid-template-columns: 1fr;
  }
}
</style>
