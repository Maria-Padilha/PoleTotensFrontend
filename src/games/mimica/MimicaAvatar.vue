<template>
  <span
    class="flex shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-white shadow-md"
    :style="{ width: `${size}px`, height: `${size}px`, backgroundColor: color }"
  >
    <img v-if="avatar?.url" :src="avatar.url" alt="" class="h-full w-full object-cover" draggable="false" />
    <MdiIcon v-else-if="avatar?.path" :path="avatar.path" :size="Math.round(size * 0.62)" color="#fff" />
  </span>
</template>

<script setup>
import MdiIcon from '@/components/MdiIcon.vue'

// avatar: { url } (boneco enviado pelo organizador) ou { path } (ícone MDI padrão)
defineProps({
  avatar: { type: Object, default: null },
  color: { type: String, default: '#999' },
  size: { type: Number, default: 40 },
})
</script>
