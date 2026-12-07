<script setup lang="ts">
// =====================================================================
// [ICONOS] Octicons de GitHub (@primer/octicons), SVG inline con currentColor
// =====================================================================
import { computed } from 'vue';
import alert from '@primer/octicons/build/svg/alert-16.svg?raw';
import arrowLeft from '@primer/octicons/build/svg/arrow-left-16.svg?raw';
import arrowRight from '@primer/octicons/build/svg/arrow-right-16.svg?raw';
import calendar from '@primer/octicons/build/svg/calendar-16.svg?raw';
import check from '@primer/octicons/build/svg/check-16.svg?raw';
import checkCircle from '@primer/octicons/build/svg/check-circle-16.svg?raw';
import checklist from '@primer/octicons/build/svg/checklist-16.svg?raw';
import deviceDesktop from '@primer/octicons/build/svg/device-desktop-16.svg?raw';
import globe from '@primer/octicons/build/svg/globe-16.svg?raw';
import graph from '@primer/octicons/build/svg/graph-16.svg?raw';
import history from '@primer/octicons/build/svg/history-16.svg?raw';
import info from '@primer/octicons/build/svg/info-16.svg?raw';
import issueClosed from '@primer/octicons/build/svg/issue-closed-16.svg?raw';
import issueReopened from '@primer/octicons/build/svg/issue-reopened-16.svg?raw';
import key from '@primer/octicons/build/svg/key-16.svg?raw';
import lock from '@primer/octicons/build/svg/lock-16.svg?raw';
import mail from '@primer/octicons/build/svg/mail-16.svg?raw';
import paperAirplane from '@primer/octicons/build/svg/paper-airplane-16.svg?raw';
import people from '@primer/octicons/build/svg/people-16.svg?raw';
import person from '@primer/octicons/build/svg/person-16.svg?raw';
import plus from '@primer/octicons/build/svg/plus-16.svg?raw';
import plusCircle from '@primer/octicons/build/svg/plus-circle-16.svg?raw';
import question from '@primer/octicons/build/svg/question-16.svg?raw';
import shieldCheck from '@primer/octicons/build/svg/shield-check-16.svg?raw';
import shieldLock from '@primer/octicons/build/svg/shield-lock-16.svg?raw';
import shieldX from '@primer/octicons/build/svg/shield-x-16.svg?raw';
import signOut from '@primer/octicons/build/svg/sign-out-16.svg?raw';
import sync from '@primer/octicons/build/svg/sync-16.svg?raw';
import threeBars from '@primer/octicons/build/svg/three-bars-16.svg?raw';
import trash from '@primer/octicons/build/svg/trash-16.svg?raw';
import verified from '@primer/octicons/build/svg/verified-16.svg?raw';
import x from '@primer/octicons/build/svg/x-16.svg?raw';

const ICONOS = {
  alert,
  'arrow-left': arrowLeft,
  'arrow-right': arrowRight,
  calendar,
  check,
  'check-circle': checkCircle,
  checklist,
  'device-desktop': deviceDesktop,
  globe,
  graph,
  history,
  info,
  'issue-closed': issueClosed,
  'issue-reopened': issueReopened,
  key,
  lock,
  mail,
  'paper-airplane': paperAirplane,
  people,
  person,
  plus,
  'plus-circle': plusCircle,
  question,
  'shield-check': shieldCheck,
  'shield-lock': shieldLock,
  'shield-x': shieldX,
  'sign-out': signOut,
  sync,
  'three-bars': threeBars,
  trash,
  verified,
  x,
} as const;

export type NombreIcono = keyof typeof ICONOS;

const props = withDefaults(defineProps<{ name: NombreIcono; size?: number }>(), { size: 16 });

const svg = computed(() =>
  ICONOS[props.name]
    .replace('width="16" height="16"', `width="${props.size}" height="${props.size}"`)
    .replace('<svg ', '<svg fill="currentColor" aria-hidden="true" focusable="false" '),
);
</script>

<template>
  <!-- eslint-disable-next-line vue/no-v-html -- SVG estatico del paquete @primer/octicons -->
  <span class="octicon" :style="{ width: `${size}px`, height: `${size}px` }" v-html="svg"></span>
</template>

<style scoped>
.octicon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  line-height: 0;
}
</style>
