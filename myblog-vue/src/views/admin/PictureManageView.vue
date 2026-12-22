<template>
  <div class="adm">
    <div class="page-head">
      <div>
        <h1>图片管理</h1>
        <p>共 {{ pictures.length }} 张图片 · 上传的图片会保存到服务器，并显示在前台「相册」</p>
      </div>
    </div>

    <!-- 上传（Lucian #432） -->
    <section class="panel upload-panel">
      <div class="panel-head">
        <h2 class="panel-title">上传新图片</h2>
      </div>
      <LxUpload @uploaded="onUploaded" @error="onUploadError" />
      <div v-if="pending" class="pending-row">
        <div class="field grow">
          <label for="pic-subject">图片说明</label>
          <input id="pic-subject" v-model="subject" class="input" type="text" maxlength="30" placeholder="例如：大连的海" />
        </div>
        <button class="btn" type="button" @click="confirmAdd">加入相册</button>
        <button class="btn btn-ghost" type="button" @click="cancelAdd">取消</button>
      </div>
      <p v-if="error" class="field-error">{{ error }}</p>
    </section>

    <!-- 图片网格，点击进入灯箱（Lucian #061） -->
    <section class="panel">
      <div v-if="!pictures.length" class="adm-empty">相册里还没有图片</div>
      <template v-else>
        <LxLightbox :items="items" />
        <ul class="pic-list">
          <li v-for="p in pictures" :key="p.PictureID">
            <span class="pic-name">{{ p.Subject }}</span>
            <button class="link-btn is-danger" type="button" @click="askDelete(p)">删除</button>
          </li>
        </ul>
      </template>
    </section>

    <LxConfirm
      v-model:open="confirmOpen"
      title="删除这张图片？"
      :description="`「${pendingDelete ? pendingDelete.Subject : ''}」将从相册中移除，此操作无法撤销。`"
      confirm-text="删除"
      @confirm="doDelete"
    />
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import LxUpload from '@/components/lucian/LxUpload.vue'
import LxLightbox from '@/components/lucian/LxLightbox.vue'
import LxConfirm from '@/components/lucian/LxConfirm.vue'
import { listPictures, addPicture, deletePicture, uploadImage } from '@/data/store'
import { useBlogScope } from '@/composables/useBlogScope'
import { pushToast } from '@/composables/useToast'
import { pictureSrc } from '@/utils/format'

const { blogId } = useBlogScope()

const pictures = computed(() => listPictures(blogId.value))

const items = computed(() =>
  pictures.value.map((p) => ({
    src: pictureSrc(p.ImageUrl),
    title: p.Subject,
    meta: p.PictureID ? `编号 ${p.PictureID}` : ''
  }))
)

/* ===== 上传后确认说明文字 ===== */

const pending = ref(null)
const subject = ref('')
const error = ref('')

async function onUploaded({ name, file }) {
  error.value = ''
  // 先调用 /api/upload 把文件存到后端，拿到可访问的 /uploads/xxx 地址后再等待确认说明
  try {
    const url = await uploadImage(file)
    pending.value = { name, url }
    subject.value = name.replace(/\.[^.]+$/, '')
  } catch (err) {
    pending.value = null
    error.value = (err && err.message) || '上传失败，请重试'
  }
}

function onUploadError(msg) {
  error.value = typeof msg === 'string' ? msg : '上传失败，请重试'
}

async function confirmAdd() {
  if (!pending.value) return
  try {
    await addPicture({
      subject: subject.value.trim() || pending.value.name,
      imageUrl: pending.value.url
    })
  } catch (err) {
    error.value = (err && err.message) || '图片加入相册失败'
    return
  }
  pending.value = null
  subject.value = ''
  pushToast('图片已加入相册')
}

function cancelAdd() {
  pending.value = null
  subject.value = ''
}

/* ===== 删除 ===== */

const confirmOpen = ref(false)
const pendingDelete = ref(null)

function askDelete(p) {
  pendingDelete.value = p
  confirmOpen.value = true
}

async function doDelete() {
  if (!pendingDelete.value) return
  const name = pendingDelete.value.Subject
  try {
    await deletePicture(pendingDelete.value.PictureID)
  } catch (err) {
    pushToast((err && err.message) || '删除图片失败')
    return
  }
  pendingDelete.value = null
  pushToast(`已删除图片「${name}」`)
}
</script>

<style scoped>
/* ===== 图片管理 ===== */

.adm {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.upload-panel {
  max-width: 560px;
}

.pending-row {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  gap: 10px;
  margin-top: 14px;
}

.grow {
  flex: 1;
  min-width: 180px;
}

.pic-list {
  display: flex;
  flex-direction: column;
  gap: 2px;
  margin-top: 18px;
  padding-top: 14px;
  border-top: 1px solid var(--line);
}

.pic-list li {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 6px 8px;
  border-radius: 10px;
  transition: background-color 0.15s;
}

.pic-list li:hover {
  background: var(--surface-2);
}

.pic-name {
  font-size: 13.5px;
  font-weight: 600;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.adm-empty {
  padding: 28px 0;
  text-align: center;
  font-size: 14px;
  color: var(--ink-3);
}
</style>
