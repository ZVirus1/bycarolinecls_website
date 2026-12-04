<template>
  <section class="section about">
    <div class="shell">
      <div class="about__hero">
        <!-- Her portrait once there is one. Until then a quiet panel with the
             wordmark - never a portfolio photo: those are clients, and beside
             "Hello, I'm Caroline" one would read as her. -->
        <figure class="about__media" :class="{ 'about__media--brand': !aboutImage }" v-reveal>
          <img
            v-if="aboutImage"
            :src="aboutImage"
            alt="Caroline, bridal makeup artist"
            width="900"
            height="1125"
            fetchpriority="high"
          />
          <img v-else :src="logo" alt="" class="about__mark" width="756" height="325" />
        </figure>

        <div class="about__text">
          <p class="eyebrow" v-reveal>{{ t('about.eyebrow') }}</p>
          <h1 class="about__title" v-reveal="60">
            {{ t('about.title', { artist: business.artist }) }}
          </h1>
          <p class="about__lead" v-reveal="120">{{ t('about.lead') }}</p>
          <p v-for="k in ['about.p1', 'about.p2']" :key="k" class="about__para" v-reveal="180">
            {{ t(k) }}
          </p>
          <div class="about__ctas" v-reveal="240">
            <router-link :to="lp('/book')" class="btn">{{ t('about.book') }}</router-link>
            <router-link :to="lp('/portfolio')" class="link-more">{{
              t('about.portfolioCta')
            }}</router-link>
          </div>
        </div>
      </div>

      <!-- The page's contact points, as a strip of cards closing the page
           rather than a sidebar competing with the copy. Still a description
           list: each card is one dt/dd pair. -->
      <dl class="contact">
        <div class="contact__card" v-reveal>
          <dt>{{ t('about.basedIn') }}</dt>
          <dd>{{ business.location }}</dd>
        </div>
        <div class="contact__card" v-reveal="80">
          <dt>{{ t('about.enquiries') }}</dt>
          <dd><a :href="waHref">WhatsApp</a></dd>
        </div>
        <div class="contact__card" v-reveal="160">
          <dt>Instagram</dt>
          <dd>
            <a :href="socials[0].href" target="_blank" rel="noopener noreferrer">@bycarolinecls</a>
          </dd>
        </div>
      </dl>
    </div>
  </section>
</template>

<script setup>
import { computed } from 'vue'
import logo from '../assets/logo.svg'
import { aboutImage, business, socials } from '../content/site.js'
import { useI18n } from '../i18n/index.js'
import { whatsappLink, enquiryMessage } from '../lib/whatsapp.js'

const { t, lp, locale } = useI18n()
// The prefilled WhatsApp text follows the page, so an Indonesian visitor does
// not land in a chat that opens in English.
const waHref = computed(() => whatsappLink(enquiryMessage({ locale: locale.value })))
</script>

<style scoped>
.about {
  padding-top: clamp(40px, 6vw, 96px);
}

.about__hero {
  display: grid;
  grid-template-columns: minmax(0, 0.8fr) minmax(0, 1.2fr);
  gap: clamp(40px, 6vw, 96px);
  align-items: center;
}

.about__media {
  margin: 0;
  aspect-ratio: 4 / 5;
  border-radius: var(--radius-lg);
  overflow: hidden;
  background: var(--paper-alt);
  isolation: isolate;
}

.about__media img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.about__media--brand {
  display: grid;
  place-items: center;
}

.about__media--brand .about__mark {
  width: 55%;
  height: auto;
  object-fit: contain;
}

.about__title {
  font-size: var(--step-h1);
  margin-bottom: clamp(20px, 2.4vw, 32px);
}

.about__lead {
  font-family: var(--display);
  font-size: var(--step-h3);
  line-height: 1.3;
  color: var(--ink);
  max-width: 30ch;
  margin: 0 0 24px;
  text-wrap: balance;
}

.about__para {
  max-width: var(--measure);
  color: var(--ink-soft);
  margin: 0 0 18px;
}

.about__ctas {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px 28px;
  margin-top: 32px;
}

/* ---- contact strip ---- */
.contact {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px;
  margin: clamp(64px, 9vw, 128px) 0 0;
}

.contact__card {
  background: var(--surface);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-card);
  padding: 28px 28px 24px;
}

.contact dt {
  font-size: var(--micro);
  font-weight: 500;
  letter-spacing: var(--micro-track);
  text-transform: uppercase;
  color: var(--ink-faint);
  margin-bottom: 10px;
}

.contact dd {
  margin: 0;
  font-family: var(--display);
  font-size: var(--step-h3);
  line-height: 1.25;
}

/* These two are the page's actual contact points. As bare inline links they
   were 19px tall - a thumb's worth of box, with the spacing absorbed so the
   card keeps its rhythm. */
.contact dd a {
  display: inline-flex;
  align-items: center;
  min-height: 44px;
  margin-block: -8px;
  text-decoration: none;
  transition: color var(--dur-1) var(--ease);
}

.contact dd a::after {
  content: '›';
  font-family: var(--body);
  margin-left: 6px;
  color: var(--ink-faint);
  transition: transform var(--dur-1) var(--ease);
}

.contact dd a:hover {
  color: var(--accent);
}

.contact dd a:hover::after {
  transform: translateX(2px);
}

@media (max-width: 860px) {
  .about__hero {
    grid-template-columns: 1fr;
  }

  /* While there is no portrait the panel is only a brand moment, and on a
     phone it would land directly under the same wordmark in the header -
     the logo twice in a row, with the headline pushed below the fold. So it
     steps aside until there is a real photo; a portrait keeps its 4:5. */
  .about__media--brand {
    display: none;
  }

  .contact {
    grid-template-columns: 1fr;
    gap: 0;
    background: var(--surface);
    border-radius: var(--radius-lg);
    box-shadow: var(--shadow-card);
  }

  /* One grouped card of rows, as in a settings list, rather than three
     floating boxes. */
  .contact__card {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    background: none;
    box-shadow: none;
    border-radius: 0;
    padding: 16px 20px;
    min-height: 64px;
  }

  .contact__card + .contact__card {
    border-top: 1px solid var(--hairline);
  }

  .contact dt {
    margin: 0;
  }

  .contact dd {
    font-family: var(--body);
    font-size: var(--text-ui);
    font-weight: 500;
    text-align: right;
  }
}
</style>
