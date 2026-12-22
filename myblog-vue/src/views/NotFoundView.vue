<template>
  <div class="wrap nf-page">
    <LxEmpty
      title="页面走丢了"
      description="这个地址没有对应的内容"
      :suggestions="[{ label: '回到首页' }, { label: '去留言板' }]"
      @suggest="onSuggest"
    />
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router'
import LxEmpty from '@/components/lucian/LxEmpty.vue'

const router = useRouter()

function onSuggest(s) {
  router.push(s.label === '去留言板' ? '/messages' : '/')
}
</script>

<style scoped>
.nf-page {
  max-width: 560px;
  padding: 40px 0;
}
</style>
