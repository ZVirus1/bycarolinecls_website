<template>
  <section class="section portfolio">
    <div class="shell shell--wide">
      <!-- Heading and the follow link share a row: the grid is the page, so
           this should not cost it a whole band of vertical space. -->
      <div class="page-head">
        <div>
          <h1 class="page-title">{{ t('portfolio.title') }}</h1>
          <!-- Says where the tiles come from, which is what explains the
               link-out. `live` starts true and only turns false once the
               first page has failed over to the bundled set, so the line
               keeps its space but stays hidden until that is settled -
               otherwise it would read "straight from Instagram" and then
               change its mind. -->
          <p class="lede page-lede" :class="{ 'is-pending': !settled }">
            {{ live ? t('portfolio.lede') : t('portfolio.ledeFallback') }}
          </p>
        </div>

        <a
          :href="instagramUrl"
          target="_blank"
          rel="noopener noreferrer"
          class="btn btn--ghost page-follow"
        >
          <SocialIcon name="instagram" :size="16" />
          {{ t('home.follow') }}
        </a>
      </div>

      <!-- Placeholder tiles stand in until page one lands, so the page has
           its final shape from the first paint. They live inside the grid
           and never in `items`, so the feed and the sentinel below are none
           the wiser. -->
      <InstagramGrid v-if="items.length || !done" :items="items" :placeholders="12" :eager="5" />

      <div v-else class="closing">
        <p class="closing__line">
          {{ t('portfolio.emptyBefore') }}
          <a :href="instagramUrl" target="_blank" rel="noopener noreferrer">Instagram</a
          >{{ t('portfolio.emptyAfter') }}
        </p>
        <a :href="instagramUrl" target="_blank" rel="noopener noreferrer" class="btn btn--ghost">
          <SocialIcon name="instagram" :size="16" />
          {{ t('home.follow') }}
        </a>
      </div>

      <!-- Infinite scroll: the sentinel sits below the grid and asks for the
           next page while it is still 600px off screen, so the grid fills in
           before the reader reaches the bottom of it. -->
      <div v-if="!done" ref="sentinel" class="sentinel" aria-hidden="true"></div>
      <p v-if="loading && items.length" class="loading" role="status">
        {{ t('portfolio.loading') }}
      </p>
      <div v-else-if="done && live && items.length" class="closing">
        <p class="closing__line">{{ t('portfolio.caughtUp') }}</p>
        <a :href="instagramUrl" target="_blank" rel="noopener noreferrer" class="btn btn--ghost">
          <SocialIcon name="instagram" :size="16" />
          {{ t('home.follow') }}
        </a>
      </div>
    </div>
  </section>

  <CtaBand />
</template>

<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import InstagramGrid from '../components/InstagramGrid.vue'
import CtaBand from '../components/CtaBand.vue'
import SocialIcon from '../components/SocialIcon.vue'
import { instagramUrl } from '../content/site.js'
import { useInstagramFeed } from '../lib/instagram.js'
import { useI18n } from '../i18n/index.js'

const { t } = useI18n()

const { items, loading, done, live, loadMore, start } = useInstagramFeed({ pageSize: 12 })

// Whether we know yet if this is the live feed or the bundled fallback.
const settled = computed(() => items.value.length > 0 || done.value)

const sentinel = ref(null)
let observer = null

/**
 * Re-arm the observer.
 *
 * IntersectionObserver only reports *changes*, and observing an element makes
 * it report the current state once. Both of those matter here: the very first
 * callback arrives while page one is still in flight and gets dropped, and a
 * page of tiles may not be tall enough to push the sentinel back out of view,
 * so no further change is ever reported. Re-observing after each load asks the
 * question again instead of waiting for a change that will not come.
 */
function rearm() {
  if (!observer || !sentinel.value || done.value) return
  observer.unobserve(sentinel.value)
  observer.observe(sentinel.value)
}

// A load finishing is the cue to ask again - see rearm().
watch(loading, async (busy) => {
  if (busy || done.value) return
  await nextTick()
  rearm()
})

onMounted(async () => {
  start()
  await nextTick()

  observer = new IntersectionObserver(
    (entries) => {
      if (entries.some((e) => e.isIntersecting)) loadMore()
    },
    { rootMargin: '600px 0px' },
  )
  if (sentinel.value) observer.observe(sentinel.value)
})

onBeforeUnmount(() => observer?.disconnect())
</script>

<style scoped>
/* Less air above than a regular section: the header is right there, and the
   photographs should start high on the first screen. */
.portfolio {
  padding-top: clamp(40px, 6vw, 88px);
}

.page-head {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: 20px 32px;
  margin-bottom: clamp(28px, 3.5vw, 48px);
}

.page-title {
  font-size: var(--step-h1);
}

.page-lede {
  margin: 12px 0 0;
}

.page-lede.is-pending {
  visibility: hidden;
}

.page-follow {
  flex: none;
}

.sentinel {
  height: 1px;
}

.loading {
  text-align: center;
  font-size: var(--text-small);
  color: var(--ink-faint);
  margin: 32px 0 0;
}

/* The end of the feed, and the (rare) empty state: a destination rather than
   a page that just trails off. */
.closing {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 20px;
  text-align: center;
  margin-top: clamp(56px, 7vw, 96px);
}

.closing__line {
  margin: 0;
  max-width: 40ch;
  font-family: var(--display);
  font-size: var(--step-h3);
  line-height: 1.25;
}

.closing__line a {
  text-underline-offset: 4px;
  text-decoration-thickness: 1px;
}

/* On phones the button drops under the title at its own width: full width
   it reads as the page's main action, and the photos are that. */
@media (max-width: 620px) {
  .page-head {
    gap: 16px;
  }
}
</style>
