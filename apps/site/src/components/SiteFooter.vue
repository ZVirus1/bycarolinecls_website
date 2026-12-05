<template>
  <footer class="ftr">
    <div class="shell shell--wide ftr__inner">
      <div>
        <p class="ftr__name">{{ business.name }}</p>
        <p class="ftr__meta">{{ t('hero.tagline') }} · {{ business.location }}</p>
      </div>

      <!-- Words and marks are two lists, so on a phone the marks wrap as one
           group instead of leaving two icons stranded on a line of their own. -->
      <nav aria-label="Footer" class="ftr__nav">
        <ul class="ftr__links">
          <li v-for="item in nav" :key="item.to">
            <router-link :to="lp(item.to)">{{ t(`nav.${item.key}`) }}</router-link>
          </li>
        </ul>
        <ul class="ftr__links ftr__socials">
          <li v-for="s in socials" :key="s.label">
            <a
              :href="s.href"
              target="_blank"
              rel="noopener noreferrer"
              class="ftr__social"
              :aria-label="s.label"
            >
              <SocialIcon :name="s.icon" :size="17" />
            </a>
          </li>
        </ul>
      </nav>
    </div>

    <p class="ftr__legal shell shell--wide">{{ t('footer.rights', { year, name: business.name }) }}</p>
  </footer>
</template>

<script setup>
import SocialIcon from './SocialIcon.vue'
import { business, nav, socials } from '../content/site.js'
import { useI18n } from '../i18n/index.js'

const { t, lp } = useI18n()
const year = new Date().getFullYear()
</script>

<style scoped>
.ftr {
  border-top: 1px solid var(--hairline);
  background: var(--paper-alt);
  padding-block: clamp(48px, 6vw, 80px) 32px;
}

.ftr__inner {
  display: flex;
  flex-wrap: wrap;
  gap: 32px;
  justify-content: space-between;
  align-items: flex-start;
}

.ftr__name {
  font-family: var(--display);
  font-size: 26px;
  letter-spacing: 0.03em;
  margin: 0 0 8px;
}

/* Sentence case, like the nav: the site's small text no longer shouts. */
.ftr__meta {
  margin: 0;
  color: var(--ink-soft);
  font-size: 14px;
}

/* Centre, not baseline. The social links are inline-flex around an svg, and
   an svg has no baseline of its own - left to align on baselines they sit a
   few pixels off the plain text links beside them. */
/* Row gap goes to zero because each link now carries its own 44px height;
   keeping both would space the wrapped rows twice. */
.ftr__nav {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0 40px;
}

.ftr__socials {
  gap: 0 26px;
  padding-inline: 13px;
}

.ftr__links {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0 26px;
  list-style: none;
  margin: 0;
  padding: 0;
}

.ftr__links a {
  display: inline-flex;
  align-items: center;
  min-height: 44px;
  text-decoration: none;
  font-size: 14px;
  color: var(--ink-soft);
  transition: color var(--dur-1) var(--ease);
}
.ftr__links a:hover {
  color: var(--ink);
}

/* Icon only - the mark says Instagram and WhatsApp more quickly than the word
   does, and the label lives on aria-label for anyone who cannot see it. */
/* A 17px icon needs a box around it, and a tighter one than the 26px word gap
   or the two icons drift apart from each other. */
.ftr__social {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 44px;
  min-height: 44px;
  margin-inline: -13px;
}

/* Phones: five words do not fit one line, and a flex wrap strands the last
   one alone. A three-column grid makes the second row look intended. */
@media (max-width: 560px) {
  .ftr__links:not(.ftr__socials) {
    display: grid;
    grid-template-columns: repeat(3, max-content);
    column-gap: 32px;
  }
}

/* Small sans, Apple-quiet: the business name above it, in the display face,
   is what should be left in mind - not the legal line. */
.ftr__legal {
  /* `auto` sides, not 0 - this element also carries .shell, whose
     margin-inline: auto is what centres the block itself. A margin shorthand
     with 0 sides silently overrides it and pins it flush left. */
  margin: 48px auto 0;
  text-align: center;
  font-size: 12px;
  color: var(--ink-faint);
}
</style>
