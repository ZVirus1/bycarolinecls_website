<template>
  <ul class="ig-grid" :class="{ 'ig-grid--rail': rail, 'ig-grid--full-rows': fullRows }">
    <!-- Placeholder tiles while the first page is in flight, at the same 4:5
         as the real ones, so the section has its final height from the start
         and nothing below it jumps when the photos arrive. -->
    <template v-if="!items.length">
      <li v-for="n in placeholders" :key="`ph${n}`" aria-hidden="true">
        <span class="ig-tile ig-tile--ph"></span>
      </li>
    </template>

    <li v-for="(item, i) in items" :key="item.id" v-reveal="i >= eager && (i % 5) * 60">
      <!-- A post tile is a link out to Instagram; a bundled fallback image is
           not a post, so it renders as a plain figure with no dead link. -->
      <component
        :is="item.permalink ? 'a' : 'div'"
        class="ig-tile"
        :class="{ 'is-link': item.permalink }"
        v-bind="
          item.permalink
            ? { href: item.permalink, target: '_blank', rel: 'noopener noreferrer' }
            : {}
        "
      >
        <!-- The first row is above the fold on any screen, so it loads
             eagerly. Lazy-loading what is already in view just delays the
             largest paint. Everything after it stays lazy. -->
        <img
          :src="item.src"
          :alt="item.alt"
          :loading="i < eager ? 'eager' : 'lazy'"
          :fetchpriority="i < eager ? 'high' : 'auto'"
          decoding="async"
          referrerpolicy="no-referrer"
          :class="{ 'is-loaded': i < eager }"
          @load="loaded"
          @vue:mounted="checkCached"
        />

        <span v-if="item.type === 'carousel'" class="ig-badge" aria-hidden="true">
          <svg viewBox="0 0 24 24">
            <rect x="7.5" y="2.5" width="14" height="14" rx="3" />
            <path d="M16.5 21.5h-11a3 3 0 0 1-3-3v-11" />
          </svg>
        </span>

        <span v-if="item.type === 'video'" class="ig-play" aria-hidden="true">
          <svg viewBox="0 0 24 24"><path d="M8 5.5v13l11-6.5z" /></svg>
        </span>

        <!-- Says where a click goes: out to the post on Instagram. -->
        <span v-if="item.permalink" class="ig-out" aria-hidden="true">
          <svg viewBox="0 0 24 24">
            <rect x="3" y="3" width="18" height="18" rx="5" />
            <circle cx="12" cy="12" r="4.2" />
            <circle cx="17.3" cy="6.7" r="0.6" />
          </svg>
        </span>

        <span v-if="item.permalink" class="visually-hidden">View this post on Instagram</span>
      </component>
    </li>
  </ul>
</template>

<script setup>
defineProps({
  items: { type: Array, required: true },
  // How many leading tiles load eagerly - roughly one row.
  eager: { type: Number, default: 4 },
  // Empty tiles to show while `items` is still empty.
  placeholders: { type: Number, default: 0 },
  // On phones, one swipeable row instead of a tall two-column grid.
  rail: { type: Boolean, default: false },
  // A fixed taster (the home page's ten): drop the tiles that would sit in a
  // part-filled last row at the 4- and 3-column widths.
  fullRows: { type: Boolean, default: false },
})

// Lazy tiles fade in once decoded instead of painting top-to-bottom. The first
// row is marked loaded up front (it is the LCP candidate and must not wait),
// and a tile whose image was already cached - so `load` may have fired before
// Vue attached the listener - is caught on mount.
const loaded = (e) => e.target.classList.add('is-loaded')
const checkCached = ({ el }) => {
  if (el.complete && el.naturalWidth) el.classList.add('is-loaded')
}
</script>

<style scoped>
/* Rows fill from the left, the way a feed reads. A centred part-filled last
   row looked like a mistake, and on the portfolio it jumped sideways each
   time another page of posts arrived. The home taster avoids a part-filled
   row altogether with `fullRows`. */
.ig-grid {
  --ig-cols: 5;
  --ig-gap: 12px;
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-start;
  gap: var(--ig-gap);
  list-style: none;
  margin: 0;
  padding: 0;
}

.ig-grid > li {
  flex: 0 1 calc((100% - (var(--ig-cols) - 1) * var(--ig-gap)) / var(--ig-cols));
  min-width: 0;
}

@media (max-width: 1180px) {
  .ig-grid {
    --ig-cols: 4;
  }
}

@media (max-width: 900px) {
  .ig-grid {
    --ig-cols: 3;
  }
}

/* 10 tiles: two full rows of five, then 8 at four columns, 9 at three. */
@media (max-width: 1180px) and (min-width: 901px) {
  .ig-grid--full-rows > li:nth-child(n + 9) {
    display: none;
  }
}
@media (max-width: 900px) and (min-width: 621px) {
  .ig-grid--full-rows > li:nth-child(n + 10) {
    display: none;
  }
}

@media (max-width: 620px) {
  .ig-grid {
    --ig-cols: 2;
    --ig-gap: 8px;
  }

  /* The home page's taster: one row you swipe, with the next tile peeking in
     so it is obvious there is more. Saves ~1,600px of scrolling past ten
     tiles in two columns. Bleeds to the screen edges, then snaps back to the
     gutter. */
  .ig-grid--rail {
    flex-wrap: nowrap;
    justify-content: flex-start;
    overflow-x: auto;
    scroll-snap-type: x mandatory;
    scroll-padding-inline: var(--gutter);
    margin-inline: calc(var(--gutter) * -1);
    padding-inline: var(--gutter);
    padding-bottom: 4px;
    scrollbar-width: none;
  }
  .ig-grid--rail::-webkit-scrollbar {
    display: none;
  }
  .ig-grid--rail > li {
    flex: 0 0 72vw;
    scroll-snap-align: start;
  }
}

.ig-tile {
  position: relative;
  display: block;
  overflow: hidden;
  border-radius: var(--radius-md);
  background: var(--paper-alt);
  /* Safari drops the rounded clip while a child is transforming without
     this. */
  isolation: isolate;
}

.ig-tile--ph {
  aspect-ratio: 4 / 5;
  background: linear-gradient(180deg, var(--paper-alt), #ebe6de);
}

@media (max-width: 620px) {
  .ig-tile {
    border-radius: 10px;
  }
}

/* 4:5, the shape the rest of the site is built on. Instagram serves a mix of
   1:1, 4:5 and 9:16, and 4:5 is the crop that takes the least off any of them. */
.ig-tile img {
  width: 100%;
  aspect-ratio: 4 / 5;
  object-fit: cover;
  transition:
    transform 0.9s var(--ease-out),
    opacity 0.6s var(--ease-out);
}

/* Only once JS is running (the directive marks those tiles), so without it
   nothing is ever left at zero opacity. */
[data-reveal] .ig-tile img:not(.is-loaded) {
  opacity: 0;
}

/* No dimming: it greys the photograph, which works against the work. */
.ig-tile.is-link:hover img,
.ig-tile.is-link:focus-visible img {
  transform: scale(1.04);
}

.ig-out {
  position: absolute;
  right: 12px;
  bottom: 12px;
  width: 30px;
  height: 30px;
  display: grid;
  place-items: center;
  border-radius: 50%;
  color: var(--ink);
  background: rgb(255 255 255 / 0.85);
  -webkit-backdrop-filter: blur(8px);
  backdrop-filter: blur(8px);
  opacity: 0;
  transform: translateY(4px);
  transition:
    opacity var(--dur-2) var(--ease),
    transform var(--dur-2) var(--ease-out);
  pointer-events: none;
}
.ig-out svg {
  width: 16px;
  height: 16px;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.8;
}
.ig-tile.is-link:hover .ig-out,
.ig-tile.is-link:focus-visible .ig-out {
  opacity: 1;
  transform: none;
}

.ig-tile.is-link:focus-visible {
  outline: 2px solid var(--ink);
  outline-offset: 2px;
}

.ig-badge,
.ig-play {
  position: absolute;
  color: #fff;
  /* The tile underneath can be any brightness, so the mark carries its own
     contrast rather than trusting the photo. */
  filter: drop-shadow(0 1px 4px rgba(0, 0, 0, 0.5));
  pointer-events: none;
}

.ig-badge {
  top: 12px;
  right: 12px;
}

/* Fixed px, deliberately. A percentage here cannot resolve against a
   shrink-to-fit parent, and the parent ends up spanning the whole tile - which
   drags the badge from the top right over to the top left. */
.ig-badge svg {
  width: 18px;
  height: 18px;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.9;
  stroke-linejoin: round;
  stroke-linecap: round;
}

.ig-play {
  inset: 0;
  display: grid;
  place-items: center;
}

.ig-play svg {
  width: clamp(42px, 24%, 68px);
  height: auto;
  fill: currentColor;
}

.visually-hidden {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
}
</style>
