<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'

const props = defineProps({
  images: {
    type: Array,
    default: () => [],
  },
  projectName: {
    type: String,
    default: 'Project',
  },
  intervalMs: {
    type: Number,
    default: 5000,
  },  
})

const currentIndex = ref(0)
const paused = ref(false)
const lightboxOpen = ref(false)
let timerId = 0

const hasImages = computed(() => props.images.length > 0)
const hasMultiple = computed(() => props.images.length > 1)
const currentImage = computed(() => props.images[currentIndex.value] || null)

function goTo(index) {
  if (!hasImages.value) return
  const total = props.images.length
  currentIndex.value = (index + total) % total
}

function next() {
  goTo(currentIndex.value + 1)
}

function previous() {
  goTo(currentIndex.value - 1)
}

function stopTimer() {
  if (timerId) {
    window.clearInterval(timerId)
    timerId = 0
  }
}

function startTimer() {
  stopTimer()
  if (!hasMultiple.value || paused.value || lightboxOpen.value) return
  timerId = window.setInterval(() => {
    next()
  }, props.intervalMs)
}

function openLightbox() {
  if (!currentImage.value) return
  lightboxOpen.value = true
}

function closeLightbox() {
  lightboxOpen.value = false
}

function onKeydown(event) {
  if (!lightboxOpen.value) return
  if (event.key === 'Escape') closeLightbox()
  if (event.key === 'ArrowRight') next()
  if (event.key === 'ArrowLeft') previous()
}

watch(
  () => [paused.value, lightboxOpen.value, props.images.length],
  () => {
    startTimer()
  },
)

onMounted(() => {
  startTimer()
  window.addEventListener('keydown', onKeydown)
})

onBeforeUnmount(() => {
  stopTimer()
  window.removeEventListener('keydown', onKeydown)
})
</script>

<template>
  <div
    class="slideshow"
    @mouseenter="paused = true"
    @mouseleave="paused = false"
    @focusin="paused = true"
    @focusout="paused = false"
  >
    <div v-if="!hasImages" class="slideshow-empty">
      Project photos are not available yet.
    </div>

    <template v-else>
      <button class="slideshow-stage" type="button" @click="openLightbox">
        <Transition name="slide-fade" mode="out-in">
          <img
            :key="currentImage.src"
            :src="currentImage.src"
            :alt="currentImage.alt"
            class="slideshow-image"
            loading="lazy"
            decoding="async"
          />
        </Transition>
        <span class="slideshow-zoom">View larger</span>
      </button>

      <button
        v-if="hasMultiple"
        class="slideshow-arrow slideshow-arrow-prev"
        type="button"
        :aria-label="`Previous ${projectName} photo`"
        @click.stop="previous"
      >
        <v-icon icon="mdi-chevron-left" size="26" />
      </button>
      <button
        v-if="hasMultiple"
        class="slideshow-arrow slideshow-arrow-next"
        type="button"
        :aria-label="`Next ${projectName} photo`"
        @click.stop="next"
      >
        <v-icon icon="mdi-chevron-right" size="26" />
      </button>

      <div v-if="hasMultiple" class="slideshow-dots" role="tablist" :aria-label="`${projectName} photos`">
        <button
          v-for="(image, index) in images"
          :key="image.src"
          class="slideshow-dot"
          :class="{ 'slideshow-dot-active': index === currentIndex }"
          type="button"
          :aria-label="`Show ${projectName} photo ${index + 1}`"
          :aria-selected="index === currentIndex"
          @click="goTo(index)"
        />
      </div>
    </template>

    <v-dialog v-model="lightboxOpen" max-width="1100">
      <v-card class="lightbox-card">
        <div class="lightbox-toolbar">
          <p>{{ projectName }}</p>
          <button class="lightbox-close" type="button" aria-label="Close photo" @click="closeLightbox">
            <v-icon icon="mdi-close" size="22" />
          </button>
        </div>
        <div class="lightbox-stage">
          <button
            v-if="hasMultiple"
            class="slideshow-arrow slideshow-arrow-prev"
            type="button"
            :aria-label="`Previous ${projectName} photo`"
            @click="previous"
          >
            <v-icon icon="mdi-chevron-left" size="28" />
          </button>
          <img
            v-if="currentImage"
            :src="currentImage.src"
            :alt="currentImage.alt"
            class="lightbox-image"
          />
          <button
            v-if="hasMultiple"
            class="slideshow-arrow slideshow-arrow-next"
            type="button"
            :aria-label="`Next ${projectName} photo`"
            @click="next"
          >
            <v-icon icon="mdi-chevron-right" size="28" />
          </button>
        </div>
      </v-card>
    </v-dialog>
  </div>
</template>

<style scoped>
.slideshow {
  position: relative;
  overflow: hidden;
  border-radius: 22px;
  border: 1px solid var(--surface-card-border);
  background: color-mix(in srgb, var(--surface-card-bg) 88%, #0b1b33);
}

.slideshow-stage {
  display: block;
  width: 100%;
  padding: 0;
  border: 0;
  background: transparent;
  cursor: zoom-in;
}

.slideshow-image,
.slideshow-empty {
  display: block;
  width: 100%;
  aspect-ratio: 16 / 10;
  object-fit: cover;
}

.slideshow-empty {
  display: grid;
  place-items: center;
  color: var(--text-card-copy);
  padding: 24px;
  text-align: center;
}

.slideshow-zoom {
  position: absolute;
  right: 12px;
  bottom: 42px;
  padding: 6px 10px;
  border-radius: 999px;
  background: rgba(8, 18, 36, 0.72);
  color: #f8fbff;
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.04em;
}

.slideshow-arrow {
  position: absolute;
  top: 50%;
  z-index: 2;
  display: grid;
  place-items: center;
  width: 40px;
  height: 40px;
  border: 0;
  border-radius: 999px;
  background: rgba(8, 18, 36, 0.72);
  color: #f8fbff;
  transform: translateY(-50%);
  cursor: pointer;
}

.slideshow-arrow-prev {
  left: 12px;
}

.slideshow-arrow-next {
  right: 12px;
}

.slideshow-dots {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 12px;
  display: flex;
  justify-content: center;
  gap: 7px;
}

.slideshow-dot {
  width: 8px;
  height: 8px;
  padding: 0;
  border: 0;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.48);
  cursor: pointer;
}

.slideshow-dot-active {
  width: 18px;
  background: #ffffff;
}

.slide-fade-enter-active,
.slide-fade-leave-active {
  transition: opacity 0.45s ease, transform 0.45s ease;
}

.slide-fade-enter-from {
  opacity: 0;
  transform: translateX(18px);
}

.slide-fade-leave-to {
  opacity: 0;
  transform: translateX(-18px);
}

.lightbox-card {
  background: #0c1630;
  color: #f8fbff;
}

.lightbox-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 14px 16px 0;
}

.lightbox-toolbar p {
  margin: 0;
  font-weight: 700;
}

.lightbox-close {
  display: grid;
  place-items: center;
  width: 36px;
  height: 36px;
  border: 0;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.08);
  color: inherit;
  cursor: pointer;
}

.lightbox-stage {
  position: relative;
  display: grid;
  place-items: center;
  padding: 16px;
}

.lightbox-image {
  display: block;
  width: 100%;
  max-height: min(78vh, 760px);
  object-fit: contain;
}

@media (max-width: 700px) {
  .slideshow-arrow {
    width: 36px;
    height: 36px;
  }

  .slideshow-zoom {
    bottom: 38px;
  }
}
</style>
