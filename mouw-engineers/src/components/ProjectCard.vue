<script setup>
import ProjectSlideshow from './ProjectSlideshow.vue'

defineProps({
  project: {
    type: Object,
    required: true,
  },
})
</script>

<template>
  <article class="project-card glass-card">
    <div class="project-media">
      <ProjectSlideshow :images="project.images" :project-name="project.name" />
    </div>
    <div class="project-copy">
      <v-chip color="primary" variant="tonal" size="small">{{ project.category }}</v-chip>
      <h3 class="project-title">{{ project.title }}</h3>
      <p class="project-location">
        <v-icon icon="mdi-map-marker-outline" size="18" />
        {{ project.location }}
      </p>
      <p class="mini-kicker">Project overview</p>
      <p class="card-copy">{{ project.overview }}</p>
      <p class="mini-kicker mt-5">Scope of work</p>
      <ul class="detail-list">
        <li v-for="item in project.scope" :key="item">{{ item }}</li>
      </ul>
      <p class="mini-kicker mt-5">Technical details</p>
      <ul class="detail-list">
        <li v-for="item in project.details" :key="item">{{ item }}</li>
      </ul>
    </div>
  </article>
</template>

<style scoped>
.project-card {
  display: grid;
  grid-template-columns: minmax(280px, 0.95fr) minmax(0, 1.05fr);
  gap: 28px;
  margin-top: 24px;
  padding: 22px;
}

.glass-card {
  background: var(--surface-card-bg);
  border: 1px solid var(--surface-card-border);
}

.project-title {
  margin: 10px 0 0;
  color: var(--text-title);
  font-size: clamp(1.35rem, 2.4vw, 1.8rem);
  line-height: 1.2;
}

.project-location {
  display: flex;
  align-items: center;
  gap: 6px;
  margin: 12px 0 18px;
  color: var(--text-path);
}

.mini-kicker {
  margin: 0;
  color: var(--text-copy);
  text-transform: uppercase;
  letter-spacing: 0.12em;
  font-size: 0.72rem;
  font-weight: 700;
}

.card-copy {
  margin: 10px 0 0;
  color: var(--text-card-copy);
  line-height: 1.7;
}

.detail-list {
  margin: 10px 0 0;
  padding-left: 18px;
  color: var(--text-card-copy);
  line-height: 1.7;
}

@media (max-width: 960px) {
  .project-card {
    grid-template-columns: 1fr;
  }
}
</style>
