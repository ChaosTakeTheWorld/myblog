<template>
  <RouterView />
  <!-- 全局提示：删除撤销、登录成功等 -->
  <LxToast />
</template>

<script setup>
import LxToast from '@/components/lucian/LxToast.vue'
</script>
