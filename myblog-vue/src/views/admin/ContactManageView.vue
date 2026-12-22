<template>
  <div class="adm">
    <div class="page-head">
      <div>
        <h1>联系人管理</h1>
        <p>共 {{ rows.length }} 位联系人 · 原系统的通讯录模块</p>
      </div>
      <div class="head-actions">
        <button class="btn" type="button" @click="openEditor(null)">新增联系人</button>
      </div>
    </div>

    <div class="toolbar">
      <div class="field grow">
        <label for="ct-kw" class="sr-only">关键词</label>
        <input id="ct-kw" v-model="keyword" class="input" type="search" placeholder="搜索姓名、邮箱、手机或地址…" />
      </div>
    </div>

    <!-- 新增 / 编辑 -->
    <section v-if="editorOpen" class="panel">
      <div class="panel-head">
        <h2 class="panel-title">{{ editing ? '修改联系人' : '新增联系人' }}</h2>
      </div>
      <form class="ct-form" @submit.prevent="save">
        <div class="field">
          <label for="ct-name">姓名</label>
          <input id="ct-name" v-model="form.FriendName" class="input" type="text" maxlength="20" />
        </div>
        <div class="field">
          <span class="field-label">性别</span>
          <LxRadio v-model="form.Sex" :options="sexOptions" name="ct-sex" />
        </div>
        <div class="field">
          <label for="ct-birth">生日</label>
          <input id="ct-birth" v-model="form.Birthday" class="input" type="date" />
        </div>
        <div class="field">
          <label for="ct-qq">QQ</label>
          <input id="ct-qq" v-model="form.QQ" class="input" type="text" maxlength="20" />
        </div>
        <div class="field">
          <label for="ct-mail">邮箱</label>
          <input id="ct-mail" v-model="form.Email" class="input" type="email" />
        </div>
        <div class="field">
          <label for="ct-phone">手机</label>
          <input id="ct-phone" v-model="form.MobilePhone" class="input" type="tel" maxlength="20" />
        </div>
        <div class="field span-2">
          <label for="ct-addr">地址</label>
          <input id="ct-addr" v-model="form.Address" class="input" type="text" maxlength="60" />
        </div>
        <div class="ct-actions span-2">
          <p v-if="error" class="field-error">{{ error }}</p>
          <button class="btn btn-ghost" type="button" @click="closeEditor">取消</button>
          <button class="btn" type="submit">{{ editing ? '保存修改' : '添加联系人' }}</button>
        </div>
      </form>
    </section>

    <section class="panel">
      <div v-if="!paged.length" class="adm-empty">没有符合条件的联系人</div>
      <div v-else class="table-wrap">
        <table class="table">
          <thead>
            <tr>
              <th>姓名</th>
              <th class="w-80">性别</th>
              <th class="w-120">生日</th>
              <th class="w-140">QQ</th>
              <th>邮箱</th>
              <th class="w-140">手机</th>
              <th>地址</th>
              <th class="w-140">操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="c in paged" :key="c.MessageID">
              <td>
                <b>{{ c.FriendName }}</b>
              </td>
              <td>{{ c.Sex }}</td>
              <td class="num">{{ c.Birthday }}</td>
              <td class="num">{{ c.QQ }}</td>
              <td>{{ c.Email }}</td>
              <td class="num">{{ c.MobilePhone }}</td>
              <td>{{ c.Address }}</td>
              <td>
                <div class="row-actions">
                  <button class="link-btn" type="button" @click="openEditor(c)">修改</button>
                  <button class="link-btn is-danger" type="button" @click="askDelete(c)">删除</button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div v-if="totalPages > 1" class="pager">
        <LxPagination :page="page" :total="totalPages" @update:page="(p) => (page = p)" />
      </div>
    </section>

    <LxConfirm
      v-model:open="confirmOpen"
      title="删除这位联系人？"
      :description="`「${pending ? pending.FriendName : ''}」的联系方式将被删除，此操作无法撤销。`"
      confirm-text="删除"
      @confirm="doDelete"
    />
  </div>
</template>

<script setup>
import { computed, reactive, ref, watch } from 'vue'
import LxRadio from '@/components/lucian/LxRadio.vue'
import LxPagination from '@/components/lucian/LxPagination.vue'
import LxConfirm from '@/components/lucian/LxConfirm.vue'
import {
  listContacts,
  addContact,
  updateContact,
  deleteContact
} from '@/data/store'
import { useBlogScope } from '@/composables/useBlogScope'
import { pushToast } from '@/composables/useToast'

const { blogId } = useBlogScope()

const PAGE_SIZE = 8

const keyword = ref('')
const page = ref(1)

const rows = computed(() => {
  const kw = keyword.value.trim().toLowerCase()
  return listContacts(blogId.value).filter((c) =>
    kw
      ? [c.FriendName, c.Email, c.MobilePhone, c.Address, c.QQ].some((v) => String(v || '').toLowerCase().includes(kw))
      : true
  )
})

const totalPages = computed(() => Math.max(1, Math.ceil(rows.value.length / PAGE_SIZE)))
const paged = computed(() => rows.value.slice((page.value - 1) * PAGE_SIZE, page.value * PAGE_SIZE))

watch(keyword, () => {
  page.value = 1
})

const sexOptions = [
  { value: '男', label: '男' },
  { value: '女', label: '女' }
]

/* ===== 编辑器 ===== */

const editorOpen = ref(false)
const editing = ref(null)
const error = ref('')
const form = reactive({
  FriendName: '',
  Sex: '男',
  Birthday: '',
  QQ: '',
  Email: '',
  MobilePhone: '',
  Address: ''
})

function openEditor(c) {
  editing.value = c
  error.value = ''
  if (c) {
    Object.assign(form, {
      FriendName: c.FriendName,
      Sex: c.Sex,
      Birthday: c.Birthday,
      QQ: c.QQ,
      Email: c.Email,
      MobilePhone: c.MobilePhone,
      Address: c.Address
    })
  } else {
    Object.assign(form, {
      FriendName: '',
      Sex: '男',
      Birthday: '',
      QQ: '',
      Email: '',
      MobilePhone: '',
      Address: ''
    })
  }
  editorOpen.value = true
}

function closeEditor() {
  editorOpen.value = false
  editing.value = null
}

async function save() {
  if (!form.FriendName.trim()) {
    error.value = '姓名不能为空'
    return
  }
  error.value = ''
  try {
    if (editing.value) {
      await updateContact(editing.value.MessageID, { ...form })
      pushToast('联系人已更新')
    } else {
      await addContact({ ...form })
      pushToast('联系人已添加')
    }
  } catch (err) {
    error.value = (err && err.message) || '保存失败，请重试'
    return
  }
  closeEditor()
}

/* ===== 删除 ===== */

const confirmOpen = ref(false)
const pending = ref(null)

function askDelete(c) {
  pending.value = c
  confirmOpen.value = true
}

async function doDelete() {
  if (!pending.value) return
  const name = pending.value.FriendName
  try {
    await deleteContact(pending.value.MessageID)
  } catch (err) {
    pushToast((err && err.message) || '删除联系人失败')
    return
  }
  pending.value = null
  pushToast(`已删除联系人「${name}」`)
}
</script>

<style scoped>
/* ===== 联系人管理 ===== */

.adm {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.head-actions {
  display: flex;
  gap: 10px;
}

.grow {
  flex: 1;
  min-width: 200px;
}

.ct-form {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
}

.span-2 {
  grid-column: span 2;
}

.ct-actions {
  grid-column: 1 / -1;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 10px;
}

.ct-actions .field-error {
  margin-right: auto;
}

.field-label {
  font-size: 12.5px;
  font-weight: 700;
  color: var(--ink-3);
}

.w-80 {
  width: 80px;
}

.w-120 {
  width: 120px;
}

.w-140 {
  width: 140px;
}

.adm-empty {
  padding: 28px 0;
  text-align: center;
  font-size: 14px;
  color: var(--ink-3);
}

.pager {
  display: flex;
  justify-content: center;
  margin-top: 18px;
}

@media (max-width: 860px) {
  .ct-form {
    grid-template-columns: 1fr 1fr;
  }

  .span-2 {
    grid-column: 1 / -1;
  }
}

@media (max-width: 560px) {
  .ct-form {
    grid-template-columns: 1fr;
  }
}
</style>
