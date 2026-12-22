<template>
  <div class="wrap album-page">
    <div class="page-head">
      <div>
        <h1>相册</h1>
        <p>共 {{ items.length }} 张图片 · 点按图片可放大查看，双击缩放、左右滑动切换</p>
      </div>
    </div>

    <div v-if="items.length" class="panel album-box">
      <LxLightbox :items="items" />
    </div>

    <LxEmpty
      v-else
      title="相册里还没有图片"
      description="博主可以在后台「图片管理」中上传"
    />
  </div>
</template>

<script setup>
import { computed } from 'vue'
import LxLightbox from '@/components/lucian/LxLightbox.vue'
import LxEmpty from '@/components/lucian/LxEmpty.vue'
import { listPictures, db } from '@/data/store'
import { pictureSrc } from '@/utils/format'

const items = computed(() =>
  listPictures().map((p) => {
    const blog = db.blogs.find((b) => b.BlogID === p.BlogID)
    return {
      src: pictureSrc(p.ImageUrl),
      title: p.Subject,
      meta: blog ? `${blog.ReallyName || blog.UserName} 的博客` : ''
    }
  })
)
</script>

<style scoped>
/* ===== 相册页 ===== */

.album-page {
  max-width: 1000px;
}

.album-box {
  padding: 20px;
}
</style>
