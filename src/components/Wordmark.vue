<script setup lang="ts">
// [MARCA] wordmark tipografico: "Anti" en Space Grotesk + "Fraud" en mono
withDefaults(defineProps<{ size?: 'md' | 'lg' }>(), { size: 'md' });
</script>

<template>
  <span :class="['wordmark', `wordmark-${size}`]">Anti<span class="wordmark-mono">Fraud</span></span>
</template>

<style scoped>
.wordmark {
  font-family: var(--font-display);
  font-weight: 500;
  letter-spacing: -0.04em;
  color: var(--ink);
  line-height: 1;
}

.wordmark-md {
  font-size: 24px;
}

.wordmark-lg {
  font-size: 32px;
}

.wordmark-mono {
  font-family: var(--font-mono);
  font-size: 0.82em;
  font-weight: 400;
  letter-spacing: -0.02em;
}
</style>
