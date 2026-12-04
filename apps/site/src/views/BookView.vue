<template>
  <section class="section">
    <div class="shell book">
      <div v-reveal class="book__intro">
        <h1 class="page-title">{{ t('book.title') }}</h1>
        <p class="lede">{{ t('book.note') }}</p>
      </div>

      <!-- One form, not two. Prices and dates used to be separate routes, but
           they are the same conversation: whether the message asks for the
           pricelist or about a date is decided by whether a date was picked,
           not by which button was pressed. -->
      <form v-reveal="120" class="book__form" @submit.prevent>
        <!-- The shared controls do not forward attributes to their button or
             input (they land on the wrapper div), so a label cannot point at
             the control itself. Naming the group is the most this page can
             do without changing the shared components. -->
        <div class="field" role="group" aria-labelledby="book-service-label">
          <span id="book-service-label" class="field__label">{{ t('book.service') }}</span>
          <BaseSelect
            v-model="service"
            :options="serviceOptions"
            :placeholder="t('book.servicePlaceholder')"
          />
        </div>

        <div class="field" role="group" aria-labelledby="book-date-label">
          <span id="book-date-label" class="field__label">{{ t('book.date') }}</span>
          <BaseDate v-model="date" />
        </div>

        <div class="field" role="group" aria-labelledby="book-time-label">
          <span id="book-time-label" class="field__label">{{ t('book.time') }}</span>
          <BaseTime v-model="time" />
        </div>

        <a :href="waHref" target="_blank" rel="noopener noreferrer" class="btn btn--lg book__go">
          <SocialIcon name="whatsapp" :size="19" />
          {{ t('book.submit') }}
        </a>

        <!-- What WhatsApp will open with, word for word, so nobody is
             surprised by the jump to another app. Collapsed: it is reassurance
             for those who want it, not a step for everyone. -->
        <details class="book__preview">
          <summary>{{ t('book.preview') }}</summary>
          <p class="book__bubble">{{ message }}</p>
        </details>

        <!-- No footnote under the card. 'book.footnote' said again what the
             steps beside it already say ("WhatsApp opens with your message
             ready" is step 1, "nothing is booked until we've talked" is step
             3), so the page said both twice. The steps carry them once; the
             key stays in messages.js for now and is unused. -->
      </form>

      <!-- Below the card on mobile: the form is what people came for, so it
           should be one short scroll away, and the steps read as the "what
           happens next" after it. Beside the intro on desktop, where there is
           room for both. -->
      <div v-reveal="200" class="book__steps">
        <p class="eyebrow">{{ t('steps.title') }}</p>
        <ol class="steps">
          <li v-for="n in 3" :key="n" class="step">
            <span class="step__num" aria-hidden="true">{{ n }}</span>
            <div>
              <h2 class="step__title">{{ t(`steps.${n}.title`) }}</h2>
              <p class="step__body">{{ t(`steps.${n}.body`) }}</p>
            </div>
          </li>
        </ol>
      </div>
    </div>
  </section>
</template>

<script setup>
import { computed, ref } from 'vue'
import BaseDate from '@bycarolinecls/shared/ui/BaseDate.vue'
import BaseSelect from '@bycarolinecls/shared/ui/BaseSelect.vue'
import BaseTime from '@bycarolinecls/shared/ui/BaseTime.vue'
import SocialIcon from '../components/SocialIcon.vue'
import { useI18n } from '../i18n/index.js'
import { publicServices } from '@bycarolinecls/shared/services'
import { whatsappLink, enquiryMessage } from '../lib/whatsapp.js'

const { t, locale } = useI18n()

const service = ref('')
const date = ref('')
const time = ref('')

// Same list the homepage names, so what is advertised and what can be asked
// for never drift apart. The blank option is how a chosen service is undone.
// Service names stay in English in both languages: they are the trade terms
// Caroline uses on the pricelist and the admin turns into invoice lines.
const serviceOptions = computed(() => [
  { value: '', label: t('book.servicePlaceholder') },
  // Wedding services first, as the homepage lists them; the catalogue order is
  // the admin's invoice order and stays as it is there.
  ...[...publicServices()]
    .sort((a, b) => (a.category === 'Wedding' ? 0 : 1) - (b.category === 'Wedding' ? 0 : 1))
    .map((s) => ({ value: s.description, label: s.description })),
])

// Built once: the preview shows exactly the text the link carries.
const message = computed(() =>
  enquiryMessage({
    service: service.value,
    date: date.value,
    time: time.value,
    locale: locale.value,
  }),
)

const waHref = computed(() => whatsappLink(message.value))
</script>

<style scoped>
/* ---------- layout ---------- */

.book {
  max-width: 1160px;
  display: grid;
  /* minmax(0, ...) or the single phone column grows to fit the form and
     eats the right-hand gutter at 320px. */
  grid-template-columns: minmax(0, 1fr);
  gap: clamp(32px, 5vw, 48px);
}

@media (min-width: 900px) {
  .book {
    grid-template-columns: minmax(0, 1fr) minmax(0, 440px);
    grid-template-areas:
      'intro form'
      'steps form';
    grid-template-rows: auto 1fr;
    column-gap: clamp(48px, 6vw, 88px);
    row-gap: 48px;
    align-items: start;
  }
  .book__intro {
    grid-area: intro;
    padding-top: 8px;
  }
  .book__form {
    grid-area: form;
  }
  .book__steps {
    grid-area: steps;
  }
}

.page-title {
  font-size: var(--step-h1);
  line-height: 1.04;
  letter-spacing: -0.015em;
  text-wrap: balance;
  margin: 0 0 20px;
}

.book__intro .lede {
  margin: 0;
  max-width: 34ch;
}

/* ---------- the card ---------- */

/* The softer field variant lives here and only here; main.css keeps the
   admin-matching defaults for everything else. 16px text so iOS Safari does
   not zoom into a field on focus. --fp-font/--fp-ls: the shared controls
   fall back to the display serif for values, placeholders and options, which
   under Inter labels read as a second form kit; this card sets them in the
   body face instead (the admin does the same through the same hooks). */
.book__form {
  --fp-font: var(--body);
  --fp-ls: 0;
  --fp-h: 52px;
  --fp-fs: 16px;
  --fp-pad: 13px 16px;
  --field-radius: 12px;
  --field-border: rgb(29 29 29 / 0.14);

  background: var(--surface);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-card);
  padding: clamp(24px, 3vw, 40px);
}

.field {
  margin-bottom: 20px;
}

.field__label {
  display: block;
  font-size: 14px;
  font-weight: 500;
  line-height: 1.3;
  color: var(--ink);
  margin-bottom: 8px;
}

/* A wider, softer ring than the shared default, to match the larger field. */
.book__form :deep(.fp__trigger:focus-visible),
.book__form :deep(.fp__trigger.is-open),
.book__form :deep(.fp__field:focus-within),
.book__form :deep(.fp__field.is-open) {
  border-color: var(--ink);
  box-shadow: 0 0 0 4px rgb(29 29 29 / 0.08);
}

.book__form :deep(.fp__panel) {
  border-radius: 14px;
  border-color: var(--hairline);
}

/* The button takes the field radius, not the site's pill. In a column of
   12px boxes a pill reads as a different kit dropped in at the bottom; at the
   same radius the fields and the button read as one form. */
.book__go {
  width: 100%;
  margin-top: 8px;
  border-radius: var(--field-radius);
  gap: 10px;
}

.book__go:active {
  transform: scale(0.99);
}

/* ---------- message preview ---------- */

.book__preview {
  margin-top: 18px;
}

.book__preview summary {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: 32px;
  font-size: 14px;
  font-weight: 500;
  color: var(--accent);
  cursor: pointer;
  list-style: none;
  border-radius: 6px;
}

.book__preview summary::-webkit-details-marker {
  display: none;
}

.book__preview summary::after {
  content: '';
  width: 6px;
  height: 6px;
  border-right: 1.5px solid currentColor;
  border-bottom: 1.5px solid currentColor;
  transform: translateY(-2px) rotate(45deg);
  transition: transform var(--dur-1) var(--ease);
}

.book__preview[open] summary::after {
  transform: translateY(1px) rotate(225deg);
}

.book__preview summary:hover {
  text-decoration: underline;
  text-underline-offset: 3px;
}

.book__bubble {
  white-space: pre-line;
  margin: 10px 0 0;
  padding: 12px 16px;
  background: #e8efe4;
  color: var(--ink);
  border-radius: 16px 16px 4px 16px;
  font-size: 14px;
  line-height: 1.5;
  overflow-wrap: anywhere;
  animation: bubble-in var(--dur-2) var(--ease-out);
}

@keyframes bubble-in {
  from {
    opacity: 0;
  }
}

/* ---------- how booking works ---------- */

/* The compact cousin of the homepage's steps: the same type families (display
   serif numerals in --ink-faint, display serif titles, ink-soft body), scaled
   down to sit as a list beside or under the form. */
.book__steps .eyebrow {
  margin-bottom: 8px;
}

.steps {
  list-style: none;
  margin: 0;
  padding: 0;
  max-width: 460px;
}

.step {
  display: grid;
  grid-template-columns: 48px 1fr;
  gap: 16px;
  padding: 22px 0;
  border-top: 1px solid var(--hairline);
}

.step:first-child {
  border-top: 0;
}

.step__num {
  font-family: var(--display);
  font-size: clamp(2.2rem, 3vw, 2.6rem);
  line-height: 0.9;
  color: var(--ink-faint);
}

.step__title {
  font-family: var(--display);
  font-size: clamp(1.2rem, 1.6vw, 1.35rem);
  font-weight: 400;
  line-height: 1.25;
  margin: 2px 0 6px;
}

.step__body {
  font-size: 15px;
  line-height: 1.55;
  color: var(--ink-soft);
  margin: 0;
}

/* Keep "Continue on WhatsApp" on one line on the narrowest phones. */
@media (max-width: 360px) {
  .book__go {
    font-size: 15px;
    padding-inline: 16px;
  }
}
</style>
