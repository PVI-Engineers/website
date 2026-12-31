<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'

const props = defineProps({
  images: {
    type: Array,
    default: () => [],
  },
  intervalMs: {
    type: Number,
    default: 5000,
  },
})

const currentIndex = ref(0)
const paused = ref(false)
const reduceMotion = ref(false)
let timerId = 0

const slides = computed(() =>
  props.images.filter((image) => Number(image.width) > Number(image.height)),
)
const hasImages = computed(() => slides.value.length > 0)
const hasMultiple = computed(() => slides.value.length > 1)
const currentImage = computed(() => slides.value[currentIndex.value] || null)

function goTo(index) {
  if (!hasImages.value) return
  const total = slides.value.length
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
  if (!hasMultiple.value || paused.value || reduceMotion.value) return
  timerId = window.setInterval(() => {
    next()
  }, props.intervalMs)
}

function onKeydown(event) {
  if (!hasMultiple.value) return
  if (event.key === 'ArrowRight') next()
  if (event.key === 'ArrowLeft') previous()
}

watch(
  () => [paused.value, slides.value.length, reduceMotion.value],
  () => {
    if (currentIndex.value >= slides.value.length) currentIndex.value = 0
    startTimer()
  },
)

onMounted(() => {
  currentIndex.value = 0
  reduceMotion.value = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  startTimer()
  window.addEventListener('keydown', onKeydown)
})

onBeforeUnmount(() => {
  stopTimer()
  window.removeEventListener('keydown', onKeydown)
})
</script>

<template>
  <section
    class="home-slideshow"
    aria-roledescription="carousel"
    aria-label="Landscape project photos"
    @mouseenter="paused = true"
    @mouseleave="paused = false"
    @focusin="paused = true"
    @focusout="paused = false"
  >
    <div v-if="!hasImages" class="home-slideshow-empty">
      Landscape project photos are not available yet.
    </div>

    <template v-else>
      <Transition name="home-slide-fade" mode="out-in">
        <img
          :key="currentImage.src"
          :src="currentImage.src"
          :alt="currentImage.alt"
          class="home-slideshow-image"
          decoding="async"
        />
      </Transition>

      <div class="home-slideshow-shade" aria-hidden="true"></div>

      <p v-if="currentImage.projectTitle" class="home-slideshow-caption">{{ currentImage.projectTitle }}</p>

      <button
        v-if="hasMultiple"
        class="home-slideshow-arrow home-slideshow-arrow-prev"
        type="button"
        aria-label="Previous landscape project photo"
        @click="previous"
      >
        <v-icon icon="mdi-chevron-left" size="30" />
      </button>
      <button
        v-if="hasMultiple"
        class="home-slideshow-arrow home-slideshow-arrow-next"
        type="button"
        aria-label="Next landscape project photo"
        @click="next"
      >
        <v-icon icon="mdi-chevron-right" size="30" />
      </button>

      <p class="home-slideshow-scroll">Scroll for more</p>
    </template>
  </section>
</template>

<style scoped>
.home-slideshow {
  position: relative;
  z-index: 1;
  width: 100%;
  height: calc(100dvh - var(--v-layout-top, 110px));
  min-height: 420px;
  overflow: hidden;
  background: #07111f;
}

.home-slideshow-image,
.home-slideshow-empty {
  display: block;
  width: 100%;
  height: 100%;
}

.home-slideshow-image {
  object-fit: cover;
  object-position: center;
}

.home-slideshow-empty {
  display: grid;
  place-items: center;
  color: #eaf5ff;
  padding: 24px;
  text-align: center;
}

.home-slideshow-shade {
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, rgba(7, 17, 31, 0.08) 40%, rgba(7, 17, 31, 0.58) 100%);
  pointer-events: none;
}

.home-slideshow-caption,
.home-slideshow-scroll {
  position: absolute;
  z-index: 2;
  margin: 0;
  color: #f4f9ff;
}

.home-slideshow-caption {
  left: 24px;
  bottom: 28px;
  max-width: min(70vw, 640px);
  font-size: clamp(1.05rem, 2.2vw, 1.55rem);
  font-weight: 700;
  line-height: 1.3;
  text-shadow: 0 8px 24px rgba(0, 0, 0, 0.45);
}

.home-slideshow-scroll {
  left: 50%;
  bottom: 18px;
  transform: translateX(-50%);
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  opacity: 0.86;
}

.home-slideshow-arrow {
  position: absolute;
  top: 50%;
  z-index: 2;
  display: grid;
  place-items: center;
  width: 46px;
  height: 46px;
  border: 0;
  border-radius: 999px;
  background: rgba(8, 18, 36, 0.72);
  color: #f8fbff;
  transform: translateY(-50%);
  cursor: pointer;
}

.home-slideshow-arrow-prev {
  left: 16px;
}

.home-slideshow-arrow-next {
  right: 16px;
}

.home-slide-fade-enter-active,
.home-slide-fade-leave-active {
  transition: opacity 0.45s ease;
}

.home-slide-fade-enter-from,
.home-slide-fade-leave-to {
  opacity: 0;
}

@media (max-width: 700px) {
  .home-slideshow {
    min-height: 360px;
  }

  .home-slideshow-caption {
    left: 16px;
    right: 16px;
    bottom: 52px;
    max-width: none;
  }

  .home-slideshow-scroll {
    display: none;
  }

  .home-slideshow-arrow {
    width: 40px;
    height: 40px;
  }
}
</style>
