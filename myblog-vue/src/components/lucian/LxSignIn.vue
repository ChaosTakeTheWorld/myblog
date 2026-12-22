<!-- Lucian UX/UI Prompt #403 · MIT License (c) 2026 Seokwoooo · https://lucianlabs.dev/uxui-prompt/#403 -->
<!--
  移植自 #403 Email sign-in form
  用在哪里：登录页（博主登录 / 系统管理员登录，对应原 Header.ascx 的登录条与 Admin/Index.aspx）
  适配：字段改为用户名 + 密码（不再要求邮箱格式），校验交给外部 verify 函数；
        浮动标签、眼睛图标开合、错误时字段抖动与红色下划线扫过、按钮收缩为转圈再到对勾
        的全部动效与时长原样保留。
-->
<template>
  <div ref="rootEl" class="ux u403">
    <form class="u403-form" novalidate @submit.prevent="onSubmit">
      <div ref="f0" class="u403-f" :class="fieldClass(0)">
        <input
          ref="in0"
          v-model="userName"
          class="u403-in"
          type="text"
          autocomplete="username"
          spellcheck="false"
          :id="uid + '0'"
          :aria-invalid="errField === 0 ? 'true' : undefined"
          :aria-describedby="errField === 0 ? uid + 'm' : undefined"
          @focus="onFocus(0)"
          @blur="onBlur(0)"
          @input="clearErr"
        />
        <label :for="uid + '0'">{{ userLabel }}</label>
      </div>
      <div ref="f1" class="u403-f u403-pw" :class="fieldClass(1)">
        <input
          ref="in1"
          v-model="passWord"
          class="u403-in"
          :type="showPwd ? 'text' : 'password'"
          autocomplete="current-password"
          :id="uid + '1'"
          :aria-invalid="errField === 1 ? 'true' : undefined"
          :aria-describedby="errField === 1 ? uid + 'm' : undefined"
          @focus="onFocus(1)"
          @blur="onBlur(1)"
          @input="clearErr"
        />
        <label :for="uid + '1'">密码</label>
        <button
          type="button"
          class="u403-eye"
          :aria-pressed="showPwd ? 'true' : 'false'"
          :aria-label="showPwd ? '隐藏密码' : '显示密码'"
          @click="showPwd = !showPwd"
        >
          <svg viewBox="0 0 20 20" aria-hidden="true">
            <g class="lid">
              <path d="M2 10s3-5.2 8-5.2S18 10 18 10s-3 5.2-8 5.2S2 10 2 10z" />
              <circle cx="10" cy="10" r="2.4" />
            </g>
            <g class="lash">
              <path d="M3 10.4c2 2.4 4.4 3.4 7 3.4s5-1 7-3.4M6 13l-1 1.6M10 14v1.8M14 13l1 1.6" />
            </g>
          </svg>
        </button>
      </div>
      <p :id="uid + 'm'" ref="msgEl" class="u403-msg" :class="{ 'is-on': !!error }" aria-live="polite">
        {{ error }}
      </p>
      <button
        ref="goEl"
        type="submit"
        class="u403-go"
        :class="{ 'is-busy': state === 'busy', 'is-ok': state === 'ok' }"
        :aria-busy="state === 'busy' ? 'true' : undefined"
      >
        <span>{{ submitText }}</span>
        <i aria-hidden="true"></i>
        <svg viewBox="0 0 22 22" aria-hidden="true"><path d="M5.5 11.5l4 4L17 7.5" /></svg>
      </button>
    </form>
    <p class="u403-live" role="status">{{ liveText }}</p>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'

const props = defineProps({
  userLabel: { type: String, default: '用户名' },
  submitText: { type: String, default: '登录' },
  /** 校验函数：返回 { ok: true } 或 { ok: false, error, field } */
  verify: { type: Function, required: true }
})
const emit = defineEmits(['success'])

const uid = 'u403' + Math.random().toString(36).slice(2, 7)
const f0 = ref(null)
const f1 = ref(null)
const in0 = ref(null)
const in1 = ref(null)
const goEl = ref(null)
const userName = ref('')
const passWord = ref('')
const showPwd = ref(false)
const focused = ref(-1)
const errField = ref(-1)
const error = ref('')
const state = ref('idle')
const liveText = ref('')
let gen = 0

const reducedMotion = () =>
  window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches

const shakeTick = ref(false)

function fieldClass(i) {
  return {
    'is-f': focused.value === i,
    'is-up': focused.value === i || (i === 0 ? userName.value : passWord.value).length > 0,
    'is-err': errField.value === i,
    'is-shake': errField.value === i && shakeTick.value
  }
}

function onFocus(i) {
  focused.value = i
}
function onBlur(i) {
  if (focused.value === i) focused.value = -1
}

function clearErr() {
  if (errField.value >= 0) {
    errField.value = -1
    error.value = ''
  }
}

function shake(i) {
  errField.value = i
  shakeTick.value = false
  requestAnimationFrame(() => {
    shakeTick.value = true
  })
}

function later(fn, ms) {
  const g = gen
  setTimeout(() => {
    if (g === gen) fn()
  }, ms)
}

function onSubmit() {
  if (state.value !== 'idle') return
  focused.value = -1
  gen += 1
  state.value = 'busy'
  liveText.value = '正在验证'
  later(async () => {
    // verify 支持返回 Promise（登录要请求后端），异常统一转成失败结果
    let res
    try {
      res = await props.verify({ userName: userName.value.trim(), passWord: passWord.value })
    } catch (err) {
      res = { ok: false, error: (err && err.message) || '登录失败', field: 0 }
    }
    if (res && res.ok) {
      state.value = 'ok'
      liveText.value = '登录成功'
      later(() => {
        state.value = 'idle'
        passWord.value = ''
        showPwd.value = false
        emit('success', res)
      }, reducedMotion() ? 1200 : 2400)
      return
    }
    state.value = 'idle'
    const field = res && res.field === 0 ? 0 : 1
    error.value = (res && res.error) || '用户名或密码错误'
    shake(field)
    const inp = field === 0 ? in0.value : in1.value
    if (inp) inp.focus({ preventScroll: true })
  }, reducedMotion() ? 200 : 650)
}
</script>

<style>
@import '@/styles/lucian/u403.css';

/* 布局适配：原元素是 340×300 演示框，改为随登录卡片宽度 */
.u403 {
  width: 100%;
  height: auto;
  display: block;
}

.u403-form {
  width: 100%;
}

.u403-go {
  width: 100%;
}
</style>
