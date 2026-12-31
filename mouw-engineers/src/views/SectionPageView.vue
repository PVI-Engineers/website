<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import ProjectCard from '../components/ProjectCard.vue'
import { projectsByCategory } from '../data/portfolioProjects'
import { pageMap } from '../data/siteNavigation'

const route = useRoute()

const page = computed(() => pageMap[route.path] ?? null)

const showLeaderProfile = computed(() => route.path === '/about-us/leadership-and-team')

const sectionProjects = computed(() => {
  if (route.path === '/civil/road-and-highway-engineering') return projectsByCategory('civil')
  if (route.path === '/drainage/engineering') return projectsByCategory('drainage')
  return []
})

const sectionProjectHeading = computed(() =>
  route.path === '/civil/road-and-highway-engineering'
    ? 'Civil Engineering Projects'
    : 'Drainage Engineering Projects',
)

const leaderLicenses = ['Iowa', 'South Dakota', 'Nebraska']
</script>

<template>
  <v-container class="page-shell">
    <v-card v-if="!page" class="glass-card pa-8">
      <p class="section-kicker">Page not found</p>
      <h1 class="page-title">This section is currently unavailable</h1>
      <p class="page-copy">
        The requested page may have moved. Please use the top navigation menu to continue
        exploring MOUW Engineering.
      </p>
      <v-btn class="mt-6" color="primary" to="/">Back to Home</v-btn>
    </v-card>

    <template v-else>
      <section>
        <p class="section-kicker">{{ page.category }}</p>
        <h1 class="page-title">{{ page.title }}</h1>
        <p class="page-copy">{{ page.intro }}</p>
        <div class="mt-5 d-flex ga-2 flex-wrap">
          <v-chip color="info" variant="outlined">MOUW Engineering</v-chip>
        </div>
      </section>

      <section v-if="showLeaderProfile" class="leader mt-8">
        <figure class="leader-portrait">
          <img
            class="portrait-photo"
            src="/team/patrick-mouw.jpg"
            alt="Patrick Mouw, Owner and President of MOUW Engineering"
            width="877"
            height="1024"
          />
        </figure>
        <div class="leader-copy">
          <p class="section-kicker">Owner and President</p>
          <h2 class="leader-name">Patrick Mouw</h2>
          <p class="card-copy">Licensed Engineer in Iowa, South Dakota, and Nebraska.</p>
          <div class="leader-licenses">
            <span v-for="state in leaderLicenses" :key="state">{{ state }}</span>
          </div>
          <p class="card-copy">
            Patrick Mouw started in the public sector as an Assistant County Engineer, then led a Secondary Road department after he earned his engineering license. Since 2016 he has worked in consulting engineering, including drainage districts across Iowa, community roads, storm sewer, and flood repairs along the Missouri River valley.
          </p>
          <v-btn class="mt-2" color="primary" variant="flat" to="/about-us/patrick-mouw">Read full profile</v-btn>
        </div>
      </section>

      <section v-if="sectionProjects.length" class="mt-12">
        <p class="section-kicker">Completed work</p>
        <h2 class="section-title">{{ sectionProjectHeading }}</h2>
        <ProjectCard v-for="project in sectionProjects" :key="project.id" :project="project" />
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
    </template>
  </v-container>
</template>

<style scoped>
.page-shell {
  position: relative;
  z-index: 1;
  padding-top: 44px;
  padding-bottom: 44px;
}

.leader {
  display: grid;
  grid-template-columns: minmax(200px, 260px) minmax(0, 1fr);
  gap: 32px;
  align-items: center;
  padding: 28px;
  border: 1px solid var(--surface-card-border);
  border-radius: 28px;
  background: var(--surface-card-bg);
}

.leader-portrait {
  margin: 0;
}

.portrait-photo {
  display: block;
  width: 100%;
  height: auto;
  aspect-ratio: 4 / 5;
  object-fit: cover;
  object-position: center 12%;
  border-radius: 22px;
  border: 1px solid var(--hero-visual-border);
  background: var(--surface-card-bg);
}

.leader-name {
  margin: 8px 0 6px;
  font-size: clamp(1.8rem, 3vw, 2.6rem);
  line-height: 1.05;
}

.leader-licenses {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin: 14px 0;
}

.leader-licenses span {
  padding: 6px 12px;
  border: 1px solid var(--surface-card-border);
  border-radius: 999px;
  color: var(--text-kicker);
  font-size: 0.78rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

@media (max-width: 800px) {
  .leader {
    grid-template-columns: 1fr;
  }

  .portrait-photo {
    max-width: 240px;
  }
}

.section-kicker {
  margin: 0;
  color: var(--text-kicker);
  text-transform: uppercase;
  letter-spacing: 0.13em;
  font-size: 0.72rem;
  font-weight: 700;
}

.page-title,
.section-title {
  margin: 10px 0 0;
  color: var(--text-title);
  line-height: 1.2;
}

.page-title {
  font-size: clamp(2rem, 4vw, 3rem);
  max-width: 21ch;
}

.section-title {
  font-size: clamp(1.45rem, 3vw, 2.1rem);
  max-width: 26ch;
}

.page-copy {
  margin: 18px 0 0;
  color: var(--text-copy);
  line-height: 1.75;
  max-width: 80ch;
}

.glass-card {
  background: var(--surface-card-bg);
  border: 1px solid var(--surface-card-border);
}

.card-title {
  margin: 0;
  color: var(--text-card-title);
  font-size: 1.12rem;
}

.card-copy {
  margin: 12px 0 0;
  color: var(--text-card-copy);
  line-height: 1.68;
}
</style>
