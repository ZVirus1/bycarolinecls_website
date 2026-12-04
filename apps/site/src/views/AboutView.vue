<template>
  <section class="section about">
    <div class="shell">
      <div class="about__hero" :class="{ 'about__hero--solo': !aboutImage }">
        <!-- Her portrait once there is one. Until then no panel at all, on any
             viewport: a beige 4:5 box holding only the wordmark read as an
             image that failed to load, and was the third wordmark in view.
             Never a portfolio photo in its place either: those are clients,
             and beside "Hello, I'm Caroline" one would read as her. Without
             the photo the page is a single editorial column instead. -->
        <figure v-if="aboutImage" class="about__media" v-reveal>
          <img
            :src="aboutImage"
            alt="Caroline, bridal makeup artist"
            width="900"
            height="1125"
            fetchpriority="high"
          />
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

      <!-- The page's contact points, closing the page rather than a sidebar
           competing with the copy. Still a description list: each card is one
           dt/dd pair. The wrapper is a size container: wide (the two-column
           layout on desktop) they are a strip of three cards; narrow (a phone,
           or the single text column) one grouped card of rows. -->
      <div class="contact-wrap" :class="{ 'contact-wrap--solo': !aboutImage }">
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
    </div>
  </section>
</template>

<script setup>
import { computed } from 'vue'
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

/* ---- with a portrait: photo beside the copy ---- */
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

/* ---- without one: a single editorial column ----
   Centred on the page, text set left, as an article would be. The type does
   the work the photo would have: the headline at hero size and the lead a
   step up, so at 1440 the column reads as a composed page, not a gap. */
.about__hero--solo {
  display: block;
  max-width: 760px;
  margin-inline: auto;
}

.about__hero--solo .about__title {
  font-size: var(--step-hero);
  line-height: 1.02;
  letter-spacing: -0.015em;
  text-wrap: balance;
  margin-bottom: clamp(24px, 3vw, 40px);
}

.about__hero--solo .about__lead {
  font-size: clamp(1.45rem, 2.5vw, 2.1rem);
  line-height: 1.28;
  max-width: 26ch;
  margin-bottom: clamp(28px, 3vw, 40px);
}

.about__hero--solo .about__para {
  font-size: clamp(var(--text-body), 1.3vw, 18px);
  line-height: 1.65;
}

.about__hero--solo .about__ctas {
  margin-top: clamp(32px, 3.5vw, 44px);
}

/* ---- contact points ---- */
.contact-wrap {
  container-type: inline-size;
  margin-top: clamp(64px, 9vw, 128px);
}

/* Under the single column: the same width, opened by a hairline so the
   cards read as the page's close rather than a second section. */
.contact-wrap--solo {
  max-width: 760px;
  margin-inline: auto;
  margin-top: clamp(56px, 7vw, 96px);
  padding-top: clamp(40px, 5vw, 64px);
  border-top: 1px solid var(--hairline);
}

.contact {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px;
  margin: 0;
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

/* Narrow: one grouped card of rows, as in a settings list, rather than three
   floating boxes. */
@container (max-width: 820px) {
  .contact {
    grid-template-columns: 1fr;
    gap: 0;
    background: var(--surface);
    border-radius: var(--radius-lg);
    box-shadow: var(--shadow-card);
  }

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

/* In the wider single column the rows get a little more room and keep the
   display face for the values, so the close still sounds like the page. */
@container (min-width: 560px) and (max-width: 820px) {
  .contact__card {
    padding: 20px 28px;
    min-height: 72px;
  }

  .contact dd {
    font-family: var(--display);
    font-size: 1.25rem;
    font-weight: 400;
  }
}

@media (max-width: 860px) {
  .about__hero {
    grid-template-columns: 1fr;
  }
}
</style>
