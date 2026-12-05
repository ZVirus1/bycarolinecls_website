<template>
  <header ref="hdr" class="hdr" :class="{ 'is-stuck': stuck, 'is-open': open }">
    <div ref="bar" class="hdr__bar shell shell--wide">
      <ul class="hdr__social">
        <li v-for="s in socials" :key="s.label">
          <a :href="s.href" target="_blank" rel="noopener noreferrer" :aria-label="s.label">
            <SocialIcon :name="s.icon" :size="19" />
          </a>
        </li>
      </ul>

      <router-link :to="lp('/')" class="hdr__logo" :aria-label="t('header.home')">
        <img :src="logo" alt="" width="756" height="325" />
      </router-link>

      <div class="hdr__end">
        <!-- A plain link, not a state toggle: the two languages are two URLs,
             which is the only reason Google can rank the Indonesian pages.
             The flag and code name the language you are READING, the way a
             language menu does; where the link goes is in its title and in the
             label underneath. -->
        <router-link :to="swap" class="hdr__lang" :title="t('locale.switch')" :hreflang="other">
          <FlagIcon :locale="locale" />
          <span class="hdr__lang-code" aria-hidden="true">{{ t('locale.label') }}</span>
          <span class="visually-hidden">{{ t('locale.switch') }}</span>
        </router-link>

        <router-link :to="lp('/book')" class="btn hdr__cta">{{ t('nav.cta') }}</router-link>

        <button
          ref="burger"
          class="hdr__burger"
          :aria-expanded="String(open)"
          aria-controls="primary-nav"
          @click="toggle"
        >
          <span class="visually-hidden">{{
            open ? t('header.closeMenu') : t('header.openMenu')
          }}</span>
          <!-- Two drawn bars rather than the ☰ / ✕ glyphs, which render
               differently per platform (some Android builds show emoji).
               They fold into an X when the menu is open. -->
          <span class="hdr__burger-bars" aria-hidden="true"></span>
        </button>
      </div>
    </div>

    <nav id="primary-nav" class="hdr__nav" :class="{ 'is-open': open }" aria-label="Primary">
      <ul>
        <!-- Desktop, pinned row only: the mark, small, so the brand stays on
             screen once the big logo has scrolled away. -->
        <li class="hdr__pin-logo" aria-hidden="true">
          <router-link :to="lp('/')" tabindex="-1">
            <img :src="logo" alt="" width="756" height="325" />
          </router-link>
        </li>

        <!-- The same five links as the footer, Book included. -->
        <li v-for="item in nav" :key="item.to">
          <router-link :to="lp(item.to)" @click="open = false">{{
            t(`nav.${item.key}`)
          }}</router-link>
        </li>

        <!-- The "Book now" pill. Desktop: pinned row only, once the bar (with
             its own pill) has scrolled away, travelling with the language
             link. Phones: a full pill at the foot of the menu. -->
        <li class="hdr__nav-cta">
          <router-link
            :to="swap"
            class="hdr__pin-lang"
            :title="t('locale.switch')"
            :hreflang="other"
            :tabindex="stuck ? null : -1"
          >
            <FlagIcon :locale="locale" />
            <span aria-hidden="true">{{ t('locale.label') }}</span>
            <span class="visually-hidden">{{ t('locale.switch') }}</span>
          </router-link>
          <router-link
            :to="lp('/book')"
            class="hdr__pill"
            :tabindex="!stuck && !open ? -1 : null"
            @click="open = false"
            >{{ t('nav.cta') }}</router-link
          >
        </li>

        <!-- Phones: the social marks live in the menu, not the bar. Three
             icons, the mark, the language pill and the burger in 375px was a
             crowd; the bar now carries only what is needed on every screen. -->
        <li class="hdr__menu-social">
          <a
            v-for="s in socials"
            :key="s.label"
            :href="s.href"
            target="_blank"
            rel="noopener noreferrer"
            :aria-label="s.label"
          >
            <SocialIcon :name="s.icon" :size="22" />
          </a>
        </li>
      </ul>
    </nav>
  </header>
</template>

<script setup>
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import SocialIcon from './SocialIcon.vue'
import FlagIcon from './FlagIcon.vue'
import logo from '../assets/logo.svg'
import { nav, socials } from '../content/site.js'
import { useI18n } from '../i18n/index.js'

const { t, lp, swap, locale, other } = useI18n()

const open = ref(false)
const route = useRoute()
watch(
  () => route.fullPath,
  () => (open.value = false),
)

const hdr = ref(null)
const bar = ref(null)
const burger = ref(null)

// The open menu is a full-height sheet; the page behind it must not scroll.
watch(open, (v) => document.documentElement.classList.toggle('menu-open', v))

async function toggle() {
  open.value = !open.value
  if (open.value) {
    await nextTick()
    hdr.value?.querySelector('#primary-nav li:not(.hdr__pin-logo) a')?.focus()
  }
}

function onKey(e) {
  if (e.key === 'Escape' && open.value) {
    open.value = false
    burger.value?.focus()
  }
}

/* The header is sticky. On desktop only the nav row should stay - the logo
   bar scrolls away - which is a negative `top` equal to the bar's height.
   That height changes with the breakpoints and the logo's clamp(), so it is
   measured rather than hard-coded. `stuck` is what brings the compact Contact
   pill into the pinned row, so the booking route never scrolls out of reach. */
const stuck = ref(false)
let ro = null
let barH = 0
function onScroll() {
  stuck.value = window.scrollY > barH + 4
}
onMounted(() => {
  ro = new ResizeObserver(([e]) => {
    barH = e.borderBoxSize?.[0]?.blockSize ?? e.target.offsetHeight
    hdr.value?.style.setProperty('--hdr-bar-h', `${barH}px`)
    onScroll()
  })
  ro.observe(bar.value)
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('keydown', onKey)
})
onBeforeUnmount(() => {
  document.documentElement.classList.remove('menu-open')
  ro?.disconnect()
  window.removeEventListener('scroll', onScroll)
  window.removeEventListener('keydown', onKey)
})
</script>

<style scoped>
/* Frosted glass, Apple-style. Desktop: the bar scrolls away under a negative
   top and the nav row stays pinned (see the script). Phones: the whole single
   bar stays, in the 720px block. */
.hdr {
  position: sticky;
  top: calc(var(--hdr-bar-h, 0px) * -1);
  z-index: 50;
  border-bottom: 1px solid var(--hairline);
  background: var(--glass);
  -webkit-backdrop-filter: saturate(180%) blur(20px);
  backdrop-filter: saturate(180%) blur(20px);
}

@supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
  .hdr {
    background: var(--paper);
  }
}

.hdr__bar {
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  padding-block: 22px;
}

.hdr__end {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 14px;
}

/* Flag plus code, in the same micro voice as the nav. */
.hdr__lang {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  /* Same 44px floor as .btn, so the pill and the Contact button beside it
     are the same height without either chasing the other's padding. */
  min-height: 44px;
  padding: 0 14px;
  border: 1px solid var(--rule);
  /* A pill rather than the square this used to be. It is the one control in
     the header that is neither a word nor an icon, and the shape is what
     separates it from both. */
  border-radius: 999px;
  font-size: var(--micro);
  text-transform: uppercase;
  color: var(--ink-soft);
  text-decoration: none;
  transition:
    color 0.2s ease,
    border-color 0.2s ease,
    background-color 0.2s ease;
}

/* Tracking on the span, not the link: on the link it would also push the flag
   away from the text. The negative margin eats the trailing letter's space so
   the pill looks optically centred. */
.hdr__lang-code {
  letter-spacing: var(--micro-track);
  margin-right: calc(var(--micro-track) * -1);
}

/* One size in both languages: the button keeps the English width and the
   pill's 44px height, so switching language does not reshuffle the bar. */
.hdr__cta {
  box-sizing: border-box;
  min-width: 125px;
  height: 44px;
  justify-content: center;
  text-align: center;
}

.hdr__lang:hover {
  color: var(--ink);
  border-color: var(--ink);
  background: var(--paper-alt);
}

/* The gap moved inside the links. A 19px icon with a 16px gap is a 19x19 tap
   target; padding makes it 41x41 without moving the icon, and the negative
   margin keeps the first one flush with the page gutter. */
.hdr__social {
  display: flex;
  align-items: center;
  gap: 0;
  list-style: none;
  margin: 0 0 0 -11px;
  padding: 0;
}

.hdr__social a {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 11px;
  text-decoration: none;
  color: var(--ink-soft);
  transition: color 0.2s;
}
.hdr__social a:hover {
  color: var(--ink);
}

.hdr__logo {
  justify-self: center;
  display: block;
  line-height: 0;
}

/* Sized by width, height auto: the mark is 756x325 and carries "MAKEUP
   ARTIST" in its lower fifth, so forcing it into a square box (as this once
   did, at 88x88 with object-fit) shrinks that line to nothing. */
.hdr__logo img {
  width: clamp(160px, 15vw, 210px);
  height: auto;
}

.hdr__burger {
  display: none;
  position: relative;
  background: none;
  border: 0;
  cursor: pointer;
  padding: 8px;
  color: var(--ink);
}

/* One span, two bars: ::before and ::after, 18x1.5px, 6px apart. Open, they
   rotate into an X about the same centre. */
.hdr__burger-bars,
.hdr__burger-bars::before,
.hdr__burger-bars::after {
  position: absolute;
  left: 50%;
  top: 50%;
  width: 18px;
  height: 1.5px;
  margin-left: -9px;
  background: currentColor;
  border-radius: 1px;
}
.hdr__burger-bars {
  background: none;
}
.hdr__burger-bars::before,
.hdr__burger-bars::after {
  content: '';
  transition: transform var(--dur-2) var(--ease-out);
}
.hdr__burger-bars::before {
  transform: translateY(-3.5px);
}
.hdr__burger-bars::after {
  transform: translateY(3.5px);
}
.hdr.is-open .hdr__burger-bars::before {
  transform: rotate(45deg);
}
.hdr.is-open .hdr__burger-bars::after {
  transform: rotate(-45deg);
}

.hdr__nav ul {
  position: relative;
  display: flex;
  justify-content: center;
  align-items: center;
  gap: clamp(20px, 3.5vw, 44px);
  list-style: none;
  margin: 0;
  min-height: 52px;
  padding: 0 var(--gutter);
}

/* An overlay extends the touch area without moving the underline, which is
   this element's own border. The row gap never drops below 20px, so these do
   not collide with one another. */
.hdr__nav a::after {
  content: '';
  position: absolute;
  inset: -14px -8px;
}

/* Sentence case at the UI size, not the tracked capitals this used to share
   with everything small. The underline grows out from the centre. */
.hdr__nav a {
  position: relative;
  text-decoration: none;
  font-size: 15px;
  font-weight: 400;
  letter-spacing: 0.06em;
  color: var(--ink-soft);
  padding-bottom: 4px;
  background: linear-gradient(currentColor 0 0) 50% 100% / 0 1px no-repeat;
  transition:
    color var(--dur-1) var(--ease),
    background-size var(--dur-2) var(--ease-out);
}

.hdr__nav a:hover,
.hdr__nav a.router-link-exact-active {
  color: var(--ink);
  background-size: 100% 1px;
}

/* Desktop: the Contact item is the compact pill at the right of the pinned
   row. It only appears once the bar - and its own Contact button - has
   scrolled away, so the two are never on screen together. */
.hdr__nav-cta {
  position: absolute;
  right: var(--gutter);
  top: 50%;
  translate: 0 -50%;
  opacity: 0;
  visibility: hidden;
  transition:
    opacity var(--dur-2) var(--ease),
    visibility 0s linear var(--dur-2);
}
.hdr.is-stuck .hdr__nav-cta {
  opacity: 1;
  visibility: visible;
  transition: opacity var(--dur-2) var(--ease);
}
.hdr__nav-cta .hdr__pill {
  display: inline-flex;
  align-items: center;
  min-height: 32px;
  padding: 0 14px;
  border-radius: var(--radius-pill);
  background: var(--ink);
  color: var(--paper);
  font-size: 13px;
}
.hdr__nav-cta .hdr__pill:hover,
.hdr__nav-cta .hdr__pill.router-link-exact-active {
  color: var(--paper);
  background: var(--ink-hover);
}
.hdr__nav-cta a::after {
  inset: -6px -4px;
}

.hdr__nav-cta {
  display: flex;
  align-items: center;
  gap: 14px;
}

/* The pinned-row extras share the Contact pill's fade. */
.hdr__pin-logo {
  position: absolute;
  left: var(--gutter);
  top: 50%;
  translate: 0 -50%;
  opacity: 0;
  visibility: hidden;
  transition:
    opacity var(--dur-2) var(--ease),
    visibility 0s linear var(--dur-2);
}
.hdr.is-stuck .hdr__pin-logo {
  opacity: 1;
  visibility: visible;
  transition: opacity var(--dur-2) var(--ease);
}
.hdr__pin-logo a {
  display: block;
  padding: 0;
  background: none;
}
.hdr__pin-logo img {
  width: 118px;
  height: auto;
}

.hdr__nav .hdr__pin-lang {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: 32px;
  padding: 0 10px;
  border-radius: var(--radius-pill);
  font-size: 12px;
  letter-spacing: 0.08em;
  color: var(--ink-soft);
  background: none;
}
.hdr__nav .hdr__pin-lang:hover {
  color: var(--ink);
  background: rgb(29 29 29 / 0.05);
}

.hdr__menu-social {
  display: none;
}

.visually-hidden {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
}

/* Just above the mobile breakpoint the gutter is at its widest and the logo at
   its narrowest, and the Indonesian CTA ("Hubungi Saya") is longer than the
   English one - enough, between 722 and 735px, to wrap it onto two lines and
   make the whole bar taller. Tighten both controls rather than let the longer
   of the two languages set the header's height.
   This block must stay ABOVE the 720px one: they overlap, the selectors have
   equal specificity, and the later rule would otherwise win on phones. */
@media (max-width: 860px) {
  .hdr__end {
    gap: 10px;
  }
  .hdr__lang {
    padding: 0 10px;
  }
  .hdr__cta {
    padding: 12px 20px;
    white-space: nowrap;
  }
}

/* Three marks, not two: TikTok joined the row, and on a phone the left column
   is min-content wide - so the extra 41px box was pushing the logo off centre
   and then crushing it. The gap between marks is what gives way, not the marks
   themselves, and never the height: a thumb misses sideways far less often
   than it misses up and down, so these stay 41px tall throughout.
   Each step below was measured at the width it names rather than picked to
   look tidy, which is why the numbers are not round. The negative margin
   tracks the padding so the first mark stays flush with the page gutter. */
@media (max-width: 430px) {
  .hdr__social {
    margin-left: -10px;
  }
  .hdr__social a {
    padding: 11px 10px;
  }
}

@media (max-width: 720px) {
  /* The whole single bar stays put on phones: the burger has to stay in
     reach. Lighter blur - mid-range Android pays for every pixel of it. */
  .hdr {
    top: 0;
    background: rgb(250 248 245 / 0.92);
    -webkit-backdrop-filter: saturate(180%) blur(12px);
    backdrop-filter: saturate(180%) blur(12px);
  }
  .hdr__bar {
    padding-block: 14px;
  }
  /* Smaller here or the mark crowds the icons and burger on a 375px screen. */
  .hdr__logo img {
    width: 132px;
  }
  .hdr__cta {
    display: none;
  }
  .hdr__burger {
    display: block;
    min-width: 42px;
    min-height: 42px;
  }
  /* The toggle and the burger share the right-hand column once the CTA drops
     out. They fit from 375px up with room to spare. */
  .hdr__end {
    gap: 8px;
  }
  /* Measured at 375px: the right-hand column has 109px of usable width and
     this pill plus the burger comes to 106px. Every part of that budget is
     spent, which is why the paddings here are odd numbers. */
  .hdr__lang {
    gap: 5px;
    min-height: 40px;
    padding: 0 8px;
  }
  .hdr__lang :deep(.flag) {
    width: 18px;
    height: 12px;
  }
  /* Flag only on phones; the hidden label still names the switch. */
  .hdr__lang-code {
    display: none;
  }
  .hdr__lang {
    min-width: 40px;
    justify-content: center;
  }
  .hdr__nav {
    display: none;
  }
  /* The open menu is a sheet under the pinned bar, scrolling on its own if a
     short landscape phone cannot fit it. */
  .hdr.is-open {
    background: var(--paper);
  }
  /* The socials leave the bar for the menu. */
  .hdr__social {
    display: none;
  }
  /* Mark on the left, controls on the right - the iOS bar layout. */
  .hdr__bar {
    grid-template-columns: auto 1fr;
  }
  .hdr__logo {
    justify-self: start;
  }
  .hdr__pin-logo,
  .hdr__nav .hdr__pin-lang,
  .hdr.is-stuck .hdr__pin-logo {
    display: none;
  }
  .hdr__nav.is-open {
    display: block;
    /* Full height under the bar: a half-height sheet left the page showing
       below it, live-looking but unreachable. */
    height: calc(100dvh - var(--hdr-bar-h, 80px));
    overflow-y: auto;
    border-top: 1px solid var(--hairline);
    animation: menu-in var(--dur-2) var(--ease-out);
  }
  .hdr__nav ul {
    flex-direction: column;
    align-items: stretch;
    /* Real padding rather than the desktop overlay: stacked 42px targets only
       20px apart would overlap each other. */
    gap: 0;
    padding-block: 12px 28px;
  }
  .hdr__nav li {
    display: flex;
    justify-content: center;
  }
  .hdr__nav a {
    padding: 12px 12px 10px;
    font-family: var(--display);
    font-size: 26px;
    font-weight: 400;
    letter-spacing: 0;
    color: var(--ink);
    background: none;
  }
  /* The current page stays black (grey read as disabled) and carries a
     small dot instead. */
  .hdr__nav a.router-link-exact-active::before {
    content: '';
    position: absolute;
    left: -14px;
    top: 50%;
    width: 6px;
    height: 6px;
    margin-top: -1px;
    border-radius: 50%;
    background: var(--accent);
  }
  .hdr__nav a::after {
    inset: 0;
  }
  /* In the menu the Contact item is back in the flow, as a full pill. */
  .hdr__nav-cta,
  .hdr.is-stuck .hdr__nav-cta {
    position: static;
    translate: none;
    opacity: 1;
    visibility: visible;
    display: flex;
    transition: none;
  }
  .hdr__nav-cta .hdr__pill {
    font-family: var(--body);
    font-size: 16px;
    min-height: 48px;
    padding: 0 32px;
    margin-top: 16px;
    color: var(--paper);
    background: var(--ink);
  }
  .hdr__nav-cta .hdr__pill.router-link-exact-active {
    color: var(--paper);
  }
  .hdr__nav-cta .hdr__pill.router-link-exact-active::before {
    display: none;
  }
  .hdr__menu-social {
    display: flex;
    justify-content: center;
    gap: 8px;
    margin-top: 28px;
  }
  .hdr__nav .hdr__menu-social a {
    display: flex;
    align-items: center;
    justify-content: center;
    min-width: 48px;
    min-height: 48px;
    padding: 0;
    color: var(--ink-soft);
  }
  .hdr__nav .hdr__menu-social a::before {
    display: none;
  }
}

@keyframes menu-in {
  from {
    opacity: 0;
    transform: translateY(-8px);
  }
}

/* Measured, not guessed: at 375px the right-hand column has ~20px of slack,
   but a 320px handset is 8px short. The mark gives that back.
   Nothing about the menu belongs here - it broke once already by living in
   this block instead of the one above, which left every phone wider than
   380px with a desktop nav row and no Contact button. */
@media (max-width: 380px) {
  .hdr__logo img {
    width: 118px;
  }
  .hdr__social {
    margin-left: -9px;
  }
  .hdr__social a {
    padding: 11px 9px;
  }
  .hdr__end {
    gap: 6px;
  }
  .hdr__lang {
    padding: 0 7px;
  }
}

/* (Phones show the flag alone: see the 720px block.) */

/* 360px is the commonest Android width and the logo is at its full 118px here,
   so the marks give the next few pixels rather than the mark. */
@media (max-width: 360px) {
  .hdr__social {
    margin-left: -7px;
  }
  .hdr__social a {
    padding: 11px 7px;
  }
}

/* The last of the room. A 320px handset has nothing left to give: the marks
   sit 8px apart here, which is as close as three of them can come before they
   read as one smudge. */
@media (max-width: 330px) {
  .hdr__social {
    margin-left: -4px;
  }
  .hdr__social a {
    padding: 11px 4px;
  }
}
</style>
