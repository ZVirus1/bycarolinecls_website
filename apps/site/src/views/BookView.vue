<template>
  <section class="section book-sec">
    <div class="shell book">
      <div class="book__intro">
        <p v-reveal class="eyebrow">{{ t('book.eyebrow') }}</p>
        <h1 v-reveal="60" class="page-title" v-html="t('book.title')"></h1>
        <p v-reveal="120" class="lede">{{ t('book.note') }}</p>
        <router-link v-reveal="160" :to="lp('/pricelist')" class="link-more">{{
          t('book.pricesLink')
        }}</router-link>
      </div>

      <!-- Caroline's own booking form ("WAJIB ISI FORM DENGAN LENGKAP"):
           Nama, Tanggal, Alamat, Jam harus READY, Acara, No telp, Instagram.
           Every field but Instagram is required. On send it opens WhatsApp
           with the form written out in her exact format. -->
      <form v-reveal="120" class="book__form" novalidate @submit.prevent="send">
        <div class="field" :class="{ 'is-bad': bad('name') }">
          <label for="bk-name" class="field__label">{{ t('book.name') }}</label>
          <input
            id="bk-name"
            v-model="form.name"
            class="input"
            type="text"
            autocomplete="name"
            required
            :aria-invalid="bad('name') || null"
            aria-describedby="bk-name-err"
          />
          <p v-if="bad('name')" id="bk-name-err" class="field__err">{{ err('name') }}</p>
        </div>

        <div class="field-row">
          <div class="field" :class="{ 'is-bad': bad('date') }" role="group" aria-labelledby="bk-date-l">
            <span id="bk-date-l" class="field__label">{{ t('book.date') }}</span>
            <BaseDate v-model="form.date" :locale="locale" />
            <p v-if="bad('date')" class="field__err">{{ err('date') }}</p>
          </div>

          <div class="field" :class="{ 'is-bad': bad('ready') }" role="group" aria-labelledby="bk-ready-l">
            <span id="bk-ready-l" class="field__label">{{ t('book.ready') }}</span>
            <BaseTime v-model="form.ready" :locale="locale" />
            <p v-if="bad('ready')" class="field__err">{{ err('ready') }}</p>
          </div>
        </div>

        <div class="field" :class="{ 'is-bad': bad('event') }" role="group" aria-labelledby="bk-event-l">
          <span id="bk-event-l" class="field__label">{{ t('book.event') }}</span>
          <BaseSelect
            v-model="form.event"
            :options="eventOptions"
            :placeholder="t('book.eventPlaceholder')"
          />
          <p v-if="bad('event')" class="field__err">{{ err('event') }}</p>
        </div>

        <div class="field" :class="{ 'is-bad': bad('address') }">
          <label for="bk-address" class="field__label">{{ t('book.address') }}</label>
          <textarea
            id="bk-address"
            v-model="form.address"
            class="input input--area"
            rows="2"
            autocomplete="street-address"
            required
            :placeholder="t('book.addressHint')"
            :aria-invalid="bad('address') || null"
          ></textarea>
          <p v-if="bad('address')" class="field__err">{{ err('address') }}</p>
        </div>

        <div class="field-row">
          <div class="field" :class="{ 'is-bad': bad('phone') }">
            <label for="bk-phone" class="field__label">{{ t('book.phone') }}</label>
            <input
              id="bk-phone"
              v-model="form.phone"
              class="input"
              type="tel"
              inputmode="tel"
              autocomplete="tel"
              placeholder="08…"
              required
              :aria-invalid="bad('phone') || null"
            />
            <p v-if="bad('phone')" class="field__err">{{ err('phone') }}</p>
          </div>

          <div class="field">
            <label for="bk-ig" class="field__label"
              >{{ t('book.instagram') }}
              <span class="field__opt">({{ t('book.optional') }})</span></label
            >
            <div class="input-wrap">
              <span class="input-wrap__at" aria-hidden="true">@</span>
              <input
                id="bk-ig"
                v-model="form.instagram"
                class="input input--at"
                type="text"
                autocapitalize="off"
                autocorrect="off"
                spellcheck="false"
              />
            </div>
          </div>
        </div>

        <p v-if="tried && !valid" class="book__missing" role="alert">{{ t('book.missing') }}</p>

        <button type="submit" class="btn btn--lg book__go">
          <SocialIcon name="whatsapp" :size="19" />
          {{ t('book.submit') }}
        </button>

        <!-- What WhatsApp will open with, word for word. -->
        <details class="book__preview">
          <summary>{{ t('book.preview') }}</summary>
          <p class="book__bubble">{{ message }}</p>
        </details>
      </form>

      <div class="book__steps">
        <img
          v-reveal
          src="/portfolio/bridal-lace-pearls.webp"
          alt=""
          class="book__img"
          loading="lazy"
          decoding="async"
        />
        <p v-reveal class="eyebrow">{{ t('steps.title') }}</p>
        <ol class="steps">
          <li v-for="n in 4" :key="n" v-reveal="n * 60" class="step">
            <span class="step__num" aria-hidden="true">0{{ n }}</span>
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
import { computed, reactive, ref } from 'vue'
import BaseDate from '@bycarolinecls/shared/ui/BaseDate.vue'
import BaseSelect from '@bycarolinecls/shared/ui/BaseSelect.vue'
import BaseTime from '@bycarolinecls/shared/ui/BaseTime.vue'
import SocialIcon from '../components/SocialIcon.vue'
import { useI18n } from '../i18n/index.js'
import { bookingMessage, whatsappLink } from '../lib/whatsapp.js'

const { t, lp, locale } = useI18n()

const form = reactive({
  name: '',
  date: '',
  address: '',
  ready: '',
  event: '',
  phone: '',
  instagram: '',
})

// The pricelist's packages and event types, in her trade words (identical in
// both languages, as on the PDFs). The value is what lands after "Acara :".
const eventOptions = computed(() => [
  { value: 'Wedding Day (Half Day)', label: 'Wedding Day · Half Day' },
  { value: 'Wedding Day (Full Day)', label: 'Wedding Day · Full Day' },
  { value: 'Wedding Day (Half Day 2x)', label: 'Wedding Day · Half Day 2×' },
  { value: 'Engagement / Sangjit', label: 'Engagement · Sangjit' },
  { value: 'Holy Matrimony', label: 'Holy Matrimony' },
  { value: 'Party', label: 'Party', rule: true },
  { value: 'Sister / Bridesmaid', label: 'Sister · Bridesmaid' },
  { value: 'Graduation', label: 'Graduation' },
  { value: 'Mom / Mature', label: 'Mom · Mature' },
  { value: t('book.eventOther'), label: t('book.eventOther'), rule: true },
])

const REQUIRED = ['name', 'date', 'ready', 'event', 'address', 'phone']
const tried = ref(false)

// Today in Medan, as YYYY-MM-DD, so a past date can be caught.
const todayIso = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jakarta' }).format(new Date())

// Per field: '' when fine, otherwise the message key to show.
const problems = computed(() => {
  const out = {}
  for (const k of REQUIRED) if (!String(form[k]).trim()) out[k] = 'book.required'
  if (form.date && form.date < todayIso) out.date = 'book.pastDate'
  // Digits, spaces, dashes, brackets and a leading +; at least 8 digits.
  const phone = form.phone.trim()
  if (phone && (!/^\+?[\d\s\-()]+$/.test(phone) || phone.replace(/\D/g, '').length < 8))
    out.phone = 'book.badPhone'
  return out
})
const missing = computed(() => Object.keys(problems.value))
const valid = computed(() => missing.value.length === 0)
const bad = (k) => tried.value && k in problems.value
const err = (k) => t(problems.value[k] ?? 'book.required')

// Built once: the preview shows exactly the text the link carries.
const message = computed(() => bookingMessage(form, locale.value))

function send() {
  tried.value = true
  if (!valid.value) {
    // Take the visitor to the first empty field.
    const first = missing.value[0]
    document
      .querySelector(`.field.is-bad, #bk-${first}`)
      ?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    return
  }
  window.open(whatsappLink(message.value), '_blank', 'noopener')
}
</script>

<style scoped>
.book-sec {
  padding-top: clamp(40px, 6vw, 88px);
}

/* ---------- layout ---------- */
.book {
  max-width: 1200px;
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: clamp(32px, 5vw, 48px);
}

@media (min-width: 960px) {
  .book {
    grid-template-columns: minmax(0, 1fr) minmax(0, 540px);
    grid-template-areas:
      'intro form'
      'steps form';
    grid-template-rows: auto 1fr;
    column-gap: clamp(48px, 6vw, 96px);
    row-gap: 40px;
    align-items: start;
  }
  .book__intro {
    grid-area: intro;
  }
  .book__form {
    grid-area: form;
    position: sticky;
    top: 84px;
  }
  .book__steps {
    grid-area: steps;
  }
}

.page-title {
  font-size: var(--step-h1);
  margin: 0 0 20px;
}

.book__intro .lede {
  margin: 0 0 12px;
  max-width: 32ch;
}

/* ---------- the card ---------- */
.book__form {
  --fp-font: var(--body);
  --fp-ls: 0.01em;
  --fp-h: 52px;
  --fp-fs: 16px;
  --fp-pad: 13px 16px;
  --field-radius: 12px;
  --field-border: rgb(29 29 29 / 0.16);

  background: var(--surface);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-card);
  padding: clamp(24px, 3vw, 40px);
}

.field {
  margin-bottom: 20px;
  min-width: 0;
}

.field-row {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0 16px;
  /* A label that wraps (the Indonesian "ready" one does) must not push its
     field below its neighbour's. */
  align-items: end;
}

@media (max-width: 520px) {
  .field-row {
    grid-template-columns: 1fr;
  }
}

.field__label {
  display: block;
  font-size: 15px;
  font-weight: 500;
  line-height: 1.3;
  letter-spacing: 0.01em;
  color: var(--ink);
  margin-bottom: 8px;
}

.field__opt {
  font-weight: 400;
  color: var(--ink-faint);
}

.input {
  display: block;
  width: 100%;
  min-height: var(--fp-h);
  padding: var(--fp-pad);
  border: 1px solid var(--field-border);
  border-radius: var(--field-radius);
  background: var(--field-bg);
  color: var(--ink);
  font: inherit;
  font-size: 16px;
  line-height: 1.4;
  transition:
    border-color var(--dur-1) var(--ease),
    box-shadow var(--dur-1) var(--ease);
}

.input--area {
  resize: vertical;
  min-height: 84px;
}

.input::placeholder {
  color: var(--ink-faint);
  opacity: 0.8;
}

.input:focus {
  outline: none;
  border-color: var(--ink);
  box-shadow: 0 0 0 4px rgb(29 29 29 / 0.08);
}

.input-wrap {
  position: relative;
}
.input-wrap__at {
  position: absolute;
  left: 16px;
  top: 50%;
  translate: 0 -50%;
  color: var(--ink-faint);
  pointer-events: none;
}
.input--at {
  padding-left: 34px;
}

/* Missing fields: a red edge and a short note. */
.is-bad .input,
.is-bad :deep(.fp__trigger),
.is-bad :deep(.fp__field) {
  border-color: #b4412f;
}
.field__err {
  margin: 6px 0 0;
  font-size: 14px;
  color: #a63a2a;
}
.book__missing {
  margin: 0 0 14px;
  padding: 12px 14px;
  border-radius: 10px;
  background: #f8ece8;
  color: #8f3121;
  font-size: 15px;
}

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
  font-size: 15px;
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
.book__bubble {
  white-space: pre-line;
  margin: 10px 0 0;
  padding: 12px 16px;
  background: #e8efe4;
  color: var(--ink);
  border-radius: 16px 16px 4px 16px;
  font-size: 15px;
  line-height: 1.55;
  overflow-wrap: anywhere;
}

/* ---------- how to book ---------- */
.book__img {
  width: 100%;
  max-width: 460px;
  aspect-ratio: 16 / 10;
  object-fit: cover;
  object-position: 50% 28%;
  border-radius: var(--radius-lg);
  margin-bottom: 28px;
  background: var(--paper-alt);
}
.book__steps .eyebrow {
  margin-bottom: 4px;
}
.steps {
  list-style: none;
  margin: 0;
  padding: 0;
  max-width: 460px;
}
.step {
  display: grid;
  grid-template-columns: 44px 1fr;
  gap: 12px;
  padding: 18px 0;
  border-top: 1px solid var(--hairline);
}
.step:first-child {
  border-top: 0;
}
.step__num {
  font-family: var(--serif);
  font-style: italic;
  font-size: 1.6rem;
  line-height: 1;
  color: var(--accent);
}
.step__title {
  font-family: var(--body);
  font-size: 17px;
  font-weight: 500;
  line-height: 1.3;
  margin: 2px 0 4px;
}
.step__body {
  font-size: 16px;
  line-height: 1.55;
  color: var(--ink-soft);
  margin: 0;
}

@media (max-width: 360px) {
  .book__go {
    font-size: 15px;
    padding-inline: 16px;
  }
}
</style>
