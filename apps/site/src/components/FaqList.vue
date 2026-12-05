<template>
  <!-- Questions only, until one is tapped: the answer slides open under it.
       Buttons with aria-expanded rather than <details>, so the open and close
       can animate (grid-template-rows 0fr -> 1fr) in every browser. -->
  <div class="faq">
    <div v-for="n in count" :key="n" class="faq__item" :class="{ 'is-open': open === n }">
      <h3 class="faq__h">
        <button
          :id="`faq-q-${n}`"
          type="button"
          class="faq__q"
          :aria-expanded="String(open === n)"
          :aria-controls="`faq-a-${n}`"
          @click="open = open === n ? 0 : n"
        >
          <span>{{ t(`faq.${n}.q`) }}</span>
          <span class="faq__icon" aria-hidden="true"></span>
        </button>
      </h3>
      <div
        :id="`faq-a-${n}`"
        class="faq__a"
        role="region"
        :aria-labelledby="`faq-q-${n}`"
        :inert="open !== n || null"
      >
        <div class="faq__a-inner">
          <p>{{ t(`faq.${n}.a`) }}</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useI18n } from '../i18n/index.js'

defineProps({ count: { type: Number, default: 8 } })
const { t } = useI18n()
const open = ref(0)
</script>

<style scoped>
.faq {
  border-top: 1px solid var(--hairline);
}

.faq__item {
  border-bottom: 1px solid var(--hairline);
}

.faq__h {
  margin: 0;
  font: inherit;
}

.faq__q {
  display: flex;
  width: 100%;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
  padding: 24px 0;
  min-height: 64px;
  border: 0;
  background: none;
  color: var(--ink);
  font-family: var(--body);
  font-size: clamp(17px, 0.95rem + 0.35vw, 20px);
  font-weight: 400;
  letter-spacing: 0.01em;
  text-align: left;
  cursor: pointer;
  transition: color var(--dur-1) var(--ease);
}

.faq__q:hover {
  color: var(--accent);
}

/* A plus that turns into a minus. */
.faq__icon {
  position: relative;
  flex: none;
  width: 34px;
  height: 34px;
  border: 1px solid var(--hairline);
  border-radius: 50%;
  transition:
    background-color var(--dur-2) var(--ease),
    border-color var(--dur-2) var(--ease);
}
.faq__icon::before,
.faq__icon::after {
  content: '';
  position: absolute;
  left: 50%;
  top: 50%;
  width: 12px;
  height: 1.5px;
  margin: -0.75px 0 0 -6px;
  background: currentColor;
  transition: transform var(--dur-2) var(--ease-out);
}
.faq__icon::after {
  transform: rotate(90deg);
}
.is-open .faq__icon {
  background: var(--ink);
  border-color: var(--ink);
  color: var(--paper);
}
.is-open .faq__icon::after {
  transform: rotate(0deg);
}

.faq__a {
  display: grid;
  grid-template-rows: 0fr;
  transition: grid-template-rows var(--dur-2) var(--ease-out);
}
.is-open .faq__a {
  grid-template-rows: 1fr;
}
.faq__a-inner {
  overflow: hidden;
}
.faq__a p {
  margin: 0;
  padding: 0 64px 26px 0;
  max-width: 62ch;
  color: var(--ink-soft);
  opacity: 0;
  transition: opacity var(--dur-2) var(--ease);
}
.is-open .faq__a p {
  opacity: 1;
}

@media (max-width: 560px) {
  .faq__a p {
    padding-right: 0;
  }
}
</style>
