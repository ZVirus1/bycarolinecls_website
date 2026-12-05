<template>
  <!-- A small national flag for the certification cards. Plain inline SVG so
       it needs no image request and stays crisp; decorative, because the
       place name sits beside it as text. -->
  <span class="flag" :class="`flag--${code}`" aria-hidden="true">
    <svg v-if="code === 'th'" viewBox="0 0 900 600" focusable="false">
      <rect width="900" height="600" fill="#A51931" />
      <rect y="100" width="900" height="400" fill="#F4F5F8" />
      <rect y="200" width="900" height="200" fill="#2D2A4A" />
    </svg>
    <svg v-else-if="code === 'au'" viewBox="0 0 10080 5040" focusable="false">
      <rect width="10080" height="5040" fill="#012169" />
      <g stroke-linecap="square">
        <path d="M0,0 L5040,2520 M5040,0 L0,2520" stroke="#fff" stroke-width="504" />
        <path d="M0,0 L5040,2520 M5040,0 L0,2520" stroke="#C8102E" stroke-width="168" />
        <path d="M2520,0 V2520 M0,1260 H5040" stroke="#fff" stroke-width="840" />
        <path d="M2520,0 V2520 M0,1260 H5040" stroke="#C8102E" stroke-width="504" />
      </g>
      <g fill="#fff">
          <polygon points="2520,2700 2728,3348 3364,3107 2988,3673 3573,4020 2895,4079 2989,4753 2520,4260 2051,4753 2145,4079 1467,4020 2052,3673 1676,3107 2312,3348" />
          <polygon points="7560,3480 7699,3912 8123,3751 7872,4129 8262,4360 7810,4400 7872,4849 7560,4520 7248,4849 7310,4400 6858,4360 7248,4129 6997,3751 7421,3912" />
          <polygon points="6300,1485 6439,1917 6863,1756 6612,2134 7002,2365 6550,2405 6612,2854 6300,2525 5988,2854 6050,2405 5598,2365 5988,2134 5737,1756 6161,1917" />
          <polygon points="7560,120 7699,552 8123,391 7872,769 8262,1000 7810,1040 7872,1489 7560,1160 7248,1489 7310,1040 6858,1000 7248,769 6997,391 7421,552" />
          <polygon points="8680,1149 8819,1581 9243,1420 8992,1798 9382,2029 8930,2069 8992,2518 8680,2189 8368,2518 8430,2069 7978,2029 8368,1798 8117,1420 8541,1581" />
          <polygon points="8064,2310 8163,2594 8463,2600 8224,2782 8311,3070 8064,2898 7817,3070 7904,2782 7665,2600 7965,2594" />
      </g>
    </svg>
    <svg v-else-if="code === 'id'" viewBox="0 0 900 600" focusable="false">
      <rect width="900" height="600" fill="#F4F5F8" />
      <rect width="900" height="300" fill="#CE1126" />
    </svg>
  </span>
</template>

<script setup>
defineProps({
  // ISO 3166 alpha-2, lower case: th, au or id.
  code: { type: String, required: true },
})
</script>

<style scoped>
.flag {
  display: inline-block;
  height: 26px;
  border-radius: 4px;
  overflow: hidden;
  line-height: 0;
  /* A hairline ring so the white of Indonesia and Thailand reads on paper. */
  box-shadow: 0 0 0 1px var(--hairline), 0 1px 3px rgb(0 0 0 / 0.08);
}
.flag svg {
  height: 100%;
  width: auto;
  display: block;
}
.flag--th,
.flag--id {
  aspect-ratio: 3 / 2;
}
.flag--au {
  aspect-ratio: 2 / 1;
}
</style>
