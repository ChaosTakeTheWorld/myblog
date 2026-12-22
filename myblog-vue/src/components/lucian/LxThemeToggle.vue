<!-- Lucian UX/UI Prompt #447 · MIT License (c) 2026 Seokwoooo · https://lucianlabs.dev/uxui-prompt/#447 -->
<!--
  移植自 #447 Day–night dark mode toggle
  用在哪里：站点顶栏右侧的主题开关
  适配：脚本状态改为 Vue 响应式（aria-checked 由 theme 驱动），尺寸缩放到 44×18.5 以适配顶栏高度；
        内部配色与全部动效数值（.75s spring、.6s ease、7s 漂移、2.4s 闪烁）原样保留。
-->
<template>
  <div class="ux u447">
    <button
      type="button"
      class="u447-b"
      role="switch"
      :aria-checked="isDark ? 'true' : 'false'"
      :aria-label="isDark ? '切换到浅色主题' : '切换到深色主题'"
      @click="onToggle"
    >
      <span class="u447-sky"></span>
      <span class="u447-ngt"></span>
      <svg class="u447-sr" viewBox="0 0 90 58" aria-hidden="true">
        <path d="M14 9Q14 14 19 14Q14 14 14 19Q14 14 9 14Q14 14 14 9Z" />
        <path d="M42 6Q42 10 46 10Q42 10 42 14Q42 10 38 10Q42 10 42 6Z" />
        <path d="M28 31Q28 35 32 35Q28 35 28 39Q28 35 24 35Q28 35 28 31Z" />
        <path d="M60 23Q60 26 63 26Q60 26 60 29Q60 26 57 26Q60 26 60 23Z" />
        <circle cx="7" cy="31" r="1.3" />
        <circle cx="50" cy="42" r="1.1" />
        <circle cx="68" cy="10" r="1.3" />
        <circle cx="36" cy="51" r="1" />
        <circle cx="76" cy="38" r="1" />
      </svg>
      <span class="u447-halo"><i></i><i></i><i></i></span>
      <svg class="u447-cl" viewBox="0 0 136 68" aria-hidden="true">
        <g fill="#CFE7FF">
          <circle cx="34" cy="46" r="18" />
          <circle cx="58" cy="36" r="20" />
          <circle cx="86" cy="40" r="18" />
          <circle cx="110" cy="28" r="21" />
          <circle cx="132" cy="40" r="18" />
        </g>
        <g fill="#FFFFFF">
          <circle cx="22" cy="60" r="16" />
          <circle cx="46" cy="52" r="18" />
          <circle cx="74" cy="56" r="18" />
          <circle cx="98" cy="46" r="19" />
          <circle cx="124" cy="54" r="19" />
        </g>
      </svg>
      <span class="u447-th">
        <svg viewBox="0 0 62 62" aria-hidden="true">
          <circle cx="22" cy="24" r="6.5" />
          <circle cx="40" cy="38" r="8" />
          <circle cx="39" cy="18" r="3.6" />
        </svg>
      </span>
    </button>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useTheme } from '@/composables/useTheme'

const { theme, toggleTheme } = useTheme()
const isDark = computed(() => theme.value === 'dark')

function onToggle() {
  toggleTheme()
}
</script>

<style>
@import '@/styles/lucian/u447.css';

/* 顶栏适配：用布局级缩放而非 transform: scale，圆形边缘由浏览器按目标尺寸
   重新抗锯齿渲染，避免缩放位图产生的毛边；同时顶栏内垂直居中、不再被顶部裁切 */
.u447 {
  display: block;
  width: auto;
  height: auto;
}

.u447-b {
  display: block;
  zoom: 0.62;
  transition: transform 0.45s var(--ux-spring), background-color 0.6s;
}

.u447-b:active {
  transform: scale(0.97);
}

/* 暗色态：除夜色层外的所有蓝色（按钮底色与天空层）都要退场，
   否则在圆角抗锯齿边缘会漏出一圈亮蓝色描边（暗色背景下呈毛边） */
.u447-b[aria-checked='true'] {
  background-color: #151840;
}

.u447-b[aria-checked='true'] .u447-sky {
  opacity: 0;
}

/* 暗色态：月亮是覆盖在太阳上的同尺寸圆盘，其抗锯齿边缘会漏出底层太阳的暖黄色，
   在深色背景上形成明显毛边；外扩 1px 让月亮完整盖住太阳轮廓 */
.u447-th::before {
  inset: -1px;
}
</style>
