<script setup>
import HomeLandscapeSlideshow from '../components/HomeLandscapeSlideshow.vue'
import { landscapePortfolioImages } from '../data/portfolioProjects'
import { homeHeroImage } from '../data/siteMedia'

const landscapeImages = landscapePortfolioImages()
</script>

<template>
  <HomeLandscapeSlideshow :images="landscapeImages" />
  <v-container class="page-shell">
    <v-row class="hero align-center" dense>
      <v-col cols="12" md="7">
        <v-chip color="primary" variant="outlined" class="mb-5">Civil Engineering</v-chip>
        <h1 class="page-title">
          MOUW Engineering
          <span class="gradient-text">Drainage, Survey, and Civil System</span>
        </h1>
        <p class="page-copy">
          MOUW Engineering provides civil engineering for
          roads, drainage, and infrastructure projects.
        </p>
        <div class="mt-7 d-flex ga-3 flex-wrap">
          <v-btn color="primary" size="large" to="/contact">Start a Project Discussion</v-btn>
          <v-btn color="secondary" size="large" variant="tonal" to="/our-work">See Our Work</v-btn>
        </div>
      </v-col>

      <v-col cols="12" md="5">
        <v-card class="glass-card hero-media-card pa-3">
          <v-img :src="homeHeroImage" class="hero-media-image" cover height="290">
            <div class="hero-image-overlay">
              <p class="hero-image-kicker">Engineering Visual</p>
              <p class="hero-image-copy">Designing infrastructure that supports growth and resilience.</p>
            </div>
          </v-img>
        </v-card>
      </v-col>
    </v-row>

    <section class="leader mt-16">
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
        <p class="page-copy">Licensed Engineer in Iowa, South Dakota, and Nebraska.</p>
        <div class="leader-licenses">
          <span>Iowa</span>
          <span>South Dakota</span>
          <span>Nebraska</span>
        </div>
        <p class="page-copy">
          Patrick Mouw started in the public sector as an Assistant County Engineer, then led a Secondary Road department after he earned his engineering license. Since 2016 he has worked in consulting engineering, including drainage districts across Iowa, community roads, storm sewer, and flood repairs along the Missouri River valley.
        </p>
        <v-btn class="mt-4" color="primary" variant="flat" to="/about-us/patrick-mouw">Read full profile</v-btn>
      </div>
    </section>

    <section class="mission glass-card mt-10 mb-4">
      <p class="section-kicker">About Us</p>
      <h2 class="section-title">Mission and Values</h2>
      <p class="page-copy">
        To provide practical, reliable civil engineering solutions that protect agricultural land, infrastructure, and communities. Through deep expertise in drainage district management, water resource modeling, and municipal infrastructure, we partner with landowners, trustees, and city councils to deliver sustainable, cost-effective results built for generations.
      </p>
      <v-btn class="mt-5" color="primary" variant="tonal" to="/about-us/mission-and-values">Read Mission and Values</v-btn>
    </section>
  </v-container>
</template>

<style scoped>
.page-shell {
  position: relative;
  z-index: 1;
  padding-top: 42px;
  padding-bottom: 42px;
}

.hero {
  min-height: 320px;
}

.page-title {
  margin: 10px 0 0;
  color: var(--text-title);
  line-height: 1.16;
  font-size: clamp(2.1rem, 4.8vw, 3.5rem);
  max-width: 17ch;
}

.gradient-text {
  display: block;
  margin-top: 8px;
  background: var(--home-gradient-text);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}

.page-copy {
  margin: 18px 0 0;
  color: var(--text-copy);
  line-height: 1.75;
  max-width: 72ch;
}

.glass-card {
  background: var(--surface-card-bg);
  border: 1px solid var(--surface-card-border);
  overflow: hidden;
}

.hero-media-card {
  backdrop-filter: blur(7px);
}

.hero-media-image {
  border-radius: 14px;
  overflow: hidden;
}

.hero-image-overlay {
  height: 100%;
  width: 100%;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  padding: 16px;
  background: linear-gradient(180deg, transparent 45%, rgba(0, 0, 0, 0.45) 100%);
}

.hero-image-kicker {
  margin: 0;
  text-transform: uppercase;
  letter-spacing: 0.12em;
  font-size: 0.7rem;
  color: rgba(214, 237, 255, 0.92);
}

.hero-image-copy {
  margin: 6px 0 0;
  color: #eaf5ff;
  font-size: 0.95rem;
  line-height: 1.4;
}

.section-kicker {
  margin: 0;
  color: var(--text-kicker);
  text-transform: uppercase;
  letter-spacing: 0.13em;
  font-size: 0.72rem;
  font-weight: 700;
}

.section-title,
.leader-name {
  margin: 10px 0 0;
  color: var(--text-title);
  line-height: 1.16;
}

.section-title {
  font-size: clamp(1.5rem, 3.2vw, 2.2rem);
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
  font-size: clamp(1.8rem, 3vw, 2.6rem);
  line-height: 1.05;
}

.leader-licenses {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin: 14px 0 0;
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

.mission {
  padding: 28px;
  border-radius: 28px;
}

@media (max-width: 800px) {
  .leader {
    grid-template-columns: 1fr;
  }

  .portrait-photo {
    max-width: 240px;
  }
}
</style>
