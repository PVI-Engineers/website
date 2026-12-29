<script setup>
import ProjectCard from '../components/ProjectCard.vue'
import { portfolioCategories, projectsByCategory } from '../data/portfolioProjects'

function scrollToCategory(categoryId) {
  document.getElementById(categoryId)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}
</script>

<template>
  <v-container class="page-shell">
    <section class="hero">
      <p class="section-kicker">Our Work</p>
      <h1 class="page-title">Civil and drainage projects delivered for Iowa communities and districts</h1>
      <p class="page-copy">
        These projects document municipal reconstruction and drainage district work completed for cities,
        landowners, trustees, and public partners. Each project includes the available field photographs
        and the documented scope of engineering services.
      </p>
      <div class="category-nav mt-7">
        <button
          v-for="category in portfolioCategories"
          :key="category.id"
          class="category-link"
          type="button"
          @click="scrollToCategory(category.id)"
        >
          {{ category.label }}
        </button>
      </div>
    </section>

    <section
      v-for="category in portfolioCategories"
      :id="category.id"
      :key="category.id"
      class="category-section"
    >
      <p class="section-kicker">{{ category.kicker }}</p>
      <h2 class="section-title">{{ category.label }}</h2>
      <p class="page-copy">{{ category.summary }}</p>

      <ProjectCard
        v-for="project in projectsByCategory(category.id)"
        :key="project.id"
        :project="project"
      />
    </section>

    <v-card class="glass-card pa-8 mt-16 mb-8">
      <v-row align="center">
        <v-col cols="12" md="8">
          <p class="section-kicker mb-2">Need assistance?</p>
          <h2 class="section-title mb-2">Talk to our engineering team</h2>
          <p class="card-copy mt-0">
            Share your project requirements and we will guide you with the right service pathway.
          </p>
        </v-col>
        <v-col cols="12" md="4" class="d-flex justify-md-end">
          <v-btn color="primary" size="large" to="/contact">Contact MOUW Engineering</v-btn>
        </v-col>
      </v-row>
    </v-card>
  </v-container>
</template>

<style scoped>
.page-shell {
  position: relative;
  z-index: 1;
  padding-top: 44px;
  padding-bottom: 44px;
}

.hero {
  max-width: 860px;
}

.section-kicker,
.mini-kicker {
  margin: 0;
  text-transform: uppercase;
  letter-spacing: 0.12em;
  font-size: 0.72rem;
  font-weight: 700;
}

.section-kicker {
  color: var(--text-kicker);
}

.mini-kicker {
  color: var(--text-copy);
}

.page-title,
.section-title,
.project-title {
  margin: 10px 0 0;
  color: var(--text-title);
  line-height: 1.2;
}

.page-title {
  font-size: clamp(2rem, 4vw, 3.1rem);
  max-width: 22ch;
}

.section-title {
  font-size: clamp(1.5rem, 3.1vw, 2.2rem);
}

.page-copy,
.card-copy {
  margin: 16px 0 0;
  color: var(--text-copy);
  line-height: 1.75;
}

.category-nav {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.category-link {
  padding: 10px 16px;
  border: 1px solid var(--surface-card-border);
  border-radius: 999px;
  background: var(--surface-card-bg);
  color: var(--text-title);
  font-weight: 700;
  cursor: pointer;
}

.category-section {
  margin-top: 56px;
  scroll-margin-top: 120px;
}

.glass-card {
  background: var(--surface-card-bg);
  border: 1px solid var(--surface-card-border);
}
</style>
