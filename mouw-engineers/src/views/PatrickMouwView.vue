<script setup>
const licenses = ['Iowa', 'South Dakota', 'Nebraska']

const markers = [
  { label: 'Public sector', value: 'County Engineer' },
  { label: 'Consulting', value: 'Since 2016' },
  { label: 'Flood response', value: '2019 and 2024' },
]

const chapters = [
  {
    year: 'Start',
    title: 'Assistant County Engineer',
    detail:
      'Began in the public sector, learning accurate design of bridges, culverts, and roads, then inspecting and surveying the construction.',
  },
  {
    year: 'License',
    title: 'County Engineer',
    detail:
      'After earning his engineering license, he led the Secondary Road department and built the communication practice he still uses with clients.',
  },
  {
    year: '2016',
    title: 'Consulting engineering',
    detail:
      'Moved into consulting and took on drainage district work, representing many districts within Iowa.',
  },
  {
    year: '2019',
    title: 'Missouri River valley',
    detail:
      'Worked with governmental agencies on grants to restore and improve the earth berms and levees that protect the valley.',
  },
  {
    year: '2024',
    title: 'Repairs put to the test',
    detail:
      'The repairs he designed after those grants were tested in the flooding of 2024. The repaired areas experienced minimal damage.',
  },
]

const practices = [
  {
    icon: 'mdi-water-outline',
    title: 'Drainage districts',
    detail: 'Extensive drainage district work, including representation of many districts within Iowa.',
  },
  {
    icon: 'mdi-road-variant',
    title: 'Community infrastructure',
    detail: 'Road, storm sewer, and water main projects for communities improving their infrastructure.',
  },
  {
    icon: 'mdi-shield-home-outline',
    title: 'Flood protection',
    detail: 'Grant-funded earth berm and levee repairs, designed from strategies learned as a County Engineer.',
  },
]

const bio = [
  'Patrick Mouw is a Licensed Engineer in Iowa, South Dakota and Nebraska. He started his career in the public sector as an Assistant County Engineer. He learned the importance of accurate designs of bridges, culverts and roads. After the completion of the designs, he performed the inspection and survey of the construction of the projects. After obtaining his Engineering License, he became a County Engineer.',
  'As a County Engineer he led the Secondary Road department; this required an extensive amount of communication skills. Because of this experience, Patrick works diligently with his clients to understand their needs and works to develop plans to solve their concerns.',
  'Since 2016, Patrick has been in the field of consulting engineering. He has worked on many drainage district projects. During the spring and summer of 2019, the Missouri River valley experienced significant flooding. During that time, he worked with many governmental agencies to apply for grants to restore and improve the earth berms and levees that protect the valley from flooding, all of which were strategies he learned during his time as a County Engineer. After the grants were awarded, he designed many of the repairs. These repairs were tested in the flooding of 2024 with the repaired areas experiencing minimal damage. Patrick has extensive experience in drainage districts and represents many districts within Iowa.',
  'In addition to his drainage district experience, Patrick has worked with several communities to improve their infrastructure. He has designed several road projects, storm sewer projects and water main projects.',
  'He looks forward to working with you to solve your engineering challenges and needs. Please reach out for more information.',
]
</script>

<template>
  <v-container class="profile-page">
    <p class="crumb">
      <router-link to="/about-us">About Us</router-link>
      <span aria-hidden="true">/</span>
      <router-link to="/about-us/leadership-and-team">Leadership and Team</router-link>
      <span aria-hidden="true">/</span>
      President
    </p>

    <section class="stage">
      <div class="stage-grid" aria-hidden="true"></div>
      <div class="stage-glow" aria-hidden="true"></div>

      <div class="identity">
        <figure class="portrait">
          <div class="portrait-slot" role="img" aria-label="Portrait of Patrick Mouw, to be added">
            <span class="bracket bracket-tl"></span>
            <span class="bracket bracket-tr"></span>
            <span class="bracket bracket-bl"></span>
            <span class="bracket bracket-br"></span>
            <v-icon class="portrait-icon" icon="mdi-account-outline" size="54" />
            <p>Portrait</p>
          </div>
        </figure>

        <div class="identity-copy">
          <p class="kicker">Owner and President</p>
          <h1>Patrick Mouw</h1>
          <p class="lede">Licensed Engineer in Iowa, South Dakota, and Nebraska.</p>
          <div class="chips">
            <span v-for="state in licenses" :key="state" class="chip">{{ state }}</span>
          </div>
          <div class="markers">
            <div v-for="item in markers" :key="item.label">
              <p>{{ item.value }}</p>
              <span>{{ item.label }}</span>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="bio-layout">
      <aside class="bio-rail">
        <p class="kicker">Profile</p>
        <h2>A practice built in the field</h2>
        <p>
          From county roads to drainage districts and flood repairs, the work starts with listening and ends with a plan that can be built.
        </p>
      </aside>
      <div class="bio-copy">
        <p v-for="(paragraph, index) in bio" :key="index">{{ paragraph }}</p>
      </div>
    </section>

    <section class="timeline-section">
      <p class="kicker">Career path</p>
      <h2>From county roads to consulting</h2>
      <ol class="timeline">
        <li v-for="item in chapters" :key="item.title">
          <span>{{ item.year }}</span>
          <h3>{{ item.title }}</h3>
          <p>{{ item.detail }}</p>
        </li>
      </ol>
    </section>

    <section class="practice-section">
      <article v-for="item in practices" :key="item.title" class="practice-card">
        <v-icon :icon="item.icon" size="28" />
        <h3>{{ item.title }}</h3>
        <p>{{ item.detail }}</p>
      </article>
    </section>

    <section class="close">
      <div>
        <p class="kicker">Next step</p>
        <h2>Bring the challenge. We will work out the plan.</h2>
      </div>
      <v-btn color="primary" size="large" to="/contact">Reach out</v-btn>
    </section>
  </v-container>
</template>

<style scoped>
.profile-page {
  position: relative;
  z-index: 1;
  padding-top: 36px;
  padding-bottom: 56px;
}

.crumb {
  display: flex;
  gap: 8px;
  margin: 0 0 18px;
  color: var(--text-path);
  font-size: 0.82rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.crumb a {
  color: var(--text-kicker);
  text-decoration: none;
}

.kicker {
  margin: 0;
  color: var(--text-kicker);
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.16em;
  text-transform: uppercase;
}

.stage {
  position: relative;
  overflow: hidden;
  padding: 28px;
  border: 1px solid var(--surface-card-border);
  border-radius: 28px;
  background: var(--surface-card-bg);
}

.stage-grid,
.stage-glow {
  position: absolute;
  inset: 0;
  pointer-events: none;
}

.stage-grid {
  background-image:
    linear-gradient(var(--site-grid-line) 1px, transparent 1px),
    linear-gradient(90deg, var(--site-grid-line) 1px, transparent 1px);
  background-size: 48px 48px;
  mask-image: linear-gradient(180deg, rgba(0, 0, 0, 0.7), transparent 78%);
}

.stage-glow {
  background:
    radial-gradient(circle at 18% 20%, rgba(83, 216, 255, 0.22), transparent 28%),
    radial-gradient(circle at 88% 80%, rgba(143, 164, 255, 0.18), transparent 32%);
}

.identity {
  position: relative;
  display: grid;
  grid-template-columns: minmax(220px, 300px) minmax(0, 1fr);
  gap: 36px;
  align-items: center;
}

.portrait {
  margin: 0;
}

.portrait-slot {
  position: relative;
  display: grid;
  place-items: center;
  align-content: center;
  gap: 8px;
  aspect-ratio: 4 / 5;
  border-radius: 22px;
  border: 1px solid var(--hero-visual-border);
  background:
    linear-gradient(165deg, rgba(83, 216, 255, 0.08), rgba(143, 164, 255, 0.05) 55%, transparent);
  color: var(--text-kicker);
  text-align: center;
}

.portrait-slot p {
  margin: 0;
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.18em;
  text-transform: uppercase;
}

.portrait-icon {
  color: var(--text-kicker);
  opacity: 0.8;
}

.bracket {
  position: absolute;
  width: 22px;
  height: 22px;
  border-color: #3cb7e6;
  border-style: solid;
}

.bracket-tl {
  top: 14px;
  left: 14px;
  border-width: 2px 0 0 2px;
}

.bracket-tr {
  top: 14px;
  right: 14px;
  border-width: 2px 2px 0 0;
}

.bracket-bl {
  bottom: 14px;
  left: 14px;
  border-width: 0 0 2px 2px;
}

.bracket-br {
  right: 14px;
  bottom: 14px;
  border-width: 0 2px 2px 0;
}

.identity-copy h1,
.bio-rail h2,
.timeline-section h2,
.close h2 {
  margin: 8px 0 0;
  color: var(--text-title);
  line-height: 1.08;
}

.identity-copy h1 {
  font-size: clamp(3rem, 6vw, 5.4rem);
  letter-spacing: -0.045em;
}

.lede {
  max-width: 34ch;
  margin: 16px 0 0;
  color: var(--text-copy);
  font-size: 1.15rem;
  line-height: 1.6;
}

.chips,
.markers {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.chips {
  margin-top: 22px;
}

.chip {
  padding: 7px 12px;
  border: 1px solid var(--surface-card-border);
  border-radius: 999px;
  color: var(--text-card-title);
  background: color-mix(in srgb, var(--text-kicker) 10%, transparent);
  font-size: 0.82rem;
  letter-spacing: 0.04em;
}

.markers {
  margin-top: 28px;
}

.markers div {
  min-width: 140px;
  padding-top: 12px;
  border-top: 1px solid var(--surface-card-border);
}

.markers p {
  margin: 0;
  color: var(--text-title);
  font-size: 1.05rem;
  font-weight: 700;
}

.markers span {
  color: var(--text-path);
  font-size: 0.78rem;
  letter-spacing: 0.06em;
  text-transform: uppercase;
}

.bio-layout {
  display: grid;
  grid-template-columns: minmax(220px, 320px) minmax(0, 1fr);
  gap: 42px;
  margin-top: 64px;
}

.bio-rail h2 {
  font-size: clamp(1.7rem, 3vw, 2.4rem);
  max-width: 12ch;
}

.bio-rail p:last-child,
.bio-copy p,
.timeline p,
.practice-card p {
  color: var(--text-copy);
  line-height: 1.8;
}

.bio-rail p:last-child {
  margin: 16px 0 0;
}

.bio-copy p {
  margin: 0 0 18px;
}

.bio-copy p:last-child {
  margin-bottom: 0;
}

.timeline-section {
  margin-top: 72px;
}

.timeline-section h2 {
  font-size: clamp(1.8rem, 3vw, 2.6rem);
  max-width: 16ch;
}

.timeline {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 16px;
  margin: 28px 0 0;
  padding: 0;
  list-style: none;
}

.timeline li {
  padding: 18px 16px 8px;
  border-top: 1px solid var(--surface-card-border);
}

.timeline span {
  color: var(--text-kicker);
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.timeline h3,
.practice-card h3 {
  margin: 10px 0 0;
  color: var(--text-card-title);
  font-size: 1.05rem;
}

.practice-section {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px;
  margin-top: 28px;
}

.practice-card {
  padding: 22px;
  border: 1px solid var(--surface-card-border);
  border-radius: 20px;
  background: var(--surface-card-bg);
}

.practice-card .v-icon {
  color: var(--text-kicker);
}

.close {
  display: flex;
  align-items: end;
  justify-content: space-between;
  gap: 24px;
  margin-top: 56px;
  padding: 28px;
  border: 1px solid var(--surface-card-border);
  border-radius: 24px;
  background:
    radial-gradient(circle at 100% 0%, rgba(83, 216, 255, 0.16), transparent 36%),
    var(--surface-card-bg);
}

.close h2 {
  max-width: 16ch;
  font-size: clamp(1.7rem, 3vw, 2.5rem);
}

@media (max-width: 1100px) {
  .timeline {
    grid-template-columns: 1fr 1fr;
  }
}

@media (max-width: 860px) {
  .identity,
  .bio-layout,
  .practice-section,
  .close {
    grid-template-columns: 1fr;
    display: grid;
  }

  .close {
    align-items: start;
  }

  .identity-copy h1 {
    font-size: clamp(2.6rem, 12vw, 4rem);
  }
}

@media (max-width: 640px) {
  .stage {
    padding: 16px;
  }

  .timeline {
    grid-template-columns: 1fr;
  }
}
</style>
