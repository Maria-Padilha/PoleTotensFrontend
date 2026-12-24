<template>
  <div class="w-full">
    <div class="relative w-full overflow-hidden rounded-3xl border-2 bg-white shadow-xl" :style="{ borderColor: color, aspectRatio: '4 / 3' }">
      <canvas
        ref="canvas"
        class="absolute inset-0 h-full w-full"
        style="touch-action: none"
        @pointerdown.prevent="start"
        @pointermove.prevent="move"
        @pointerup="end"
        @pointerleave="end"
        @pointercancel="end"
      />
    </div>
    <button type="button" class="mt-2 inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold opacity-70 sm:text-lg" @click="clear">
      <MdiIcon :path="mdiEraser" :size="20" /> Apagar tudo
    </button>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { mdiEraser } from '@mdi/js'
import MdiIcon from '@/components/MdiIcon.vue'

// quadro de desenho livre pro modo "Só desenho": o mímico risca com o dedo na tela do totem
defineProps({ color: { type: String, default: '#333' } })

const canvas = ref(null)
let ctx = null
let drawing = false
let last = null
let observer = null

function setup() {
  const el = canvas.value
  if (!el) return
  const ratio = window.devicePixelRatio || 1
  const { width, height } = el.getBoundingClientRect()
  el.width = Math.max(1, Math.round(width * ratio))
  el.height = Math.max(1, Math.round(height * ratio))
  ctx = el.getContext('2d')
  ctx.scale(ratio, ratio)
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  ctx.lineWidth = 5
  ctx.strokeStyle = '#1f2937'
}

function point(event) {
  const rect = canvas.value.getBoundingClientRect()
  return { x: event.clientX - rect.left, y: event.clientY - rect.top }
}

function start(event) {
  drawing = true
  last = point(event)
  canvas.value.setPointerCapture?.(event.pointerId)
  // um toque sem arrastar vira um ponto
  ctx.beginPath()
  ctx.moveTo(last.x, last.y)
  ctx.lineTo(last.x + 0.01, last.y + 0.01)
  ctx.stroke()
}

function move(event) {
  if (!drawing) return
  const p = point(event)
  ctx.beginPath()
  ctx.moveTo(last.x, last.y)
  ctx.lineTo(p.x, p.y)
  ctx.stroke()
  last = p
}

function end() {
  drawing = false
}

function clear() {
  const el = canvas.value
  ctx.save()
  ctx.setTransform(1, 0, 0, 1, 0, 0)
  ctx.clearRect(0, 0, el.width, el.height)
  ctx.restore()
}

onMounted(() => {
  setup()
  observer = new ResizeObserver(setup)
  observer.observe(canvas.value)
})
onBeforeUnmount(() => observer?.disconnect())
</script>
