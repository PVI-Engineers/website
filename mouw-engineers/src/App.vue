<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useTheme } from 'vuetify'
import { companyButtons, navHref, serviceButtons } from './data/siteNavigation'
import companyLogo from './assets/mouw-logo.png'

const drawer = ref(false)
const openedGroups = ref([])
const route = useRoute()
const theme = useTheme()

const activePath = computed(() => route.path)
const isAuthenticatedPortal = computed(() => route.meta?.requiresAuth === true)
const desktopRows = [serviceButtons, companyButtons]
const year = new Date().getFullYear()
const isDarkTheme = computed(() => theme.global.name.value === 'mouwDark')
const themeToggleIcon = computed(() =>
  isDarkTheme.value ? 'mdi-white-balance-sunny' : 'mdi-weather-night',
)
const themeToggleLabel = computed(() =>
  isDarkTheme.value ? 'Switch to light theme' : 'Switch to dark theme',
)

function isGroupActive(item) {
  return activePath.value === item.path || activePath.value.startsWith(`${item.path}/`)
}

function closeDrawer() {
  drawer.value = false
}

function applyTheme(themeName) {
  const selected = themeName === 'mouwDark' ? 'mouwDark' : 'mouwLight'
  const mode = selected === 'mouwDark' ? 'dark' : 'light'

  theme.global.name.value = selected
  document.body.setAttribute('data-site-theme', mode)
  document.documentElement.style.colorScheme = mode
  window.localStorage.setItem('mouw-theme', selected)
}

function toggleTheme() {
  applyTheme(isDarkTheme.value ? 'mouwLight' : 'mouwDark')
}

watch(
  () => route.path,
  () => {
    drawer.value = false
  },
)

onMounted(() => {
  const saved = window.localStorage.getItem('mouw-theme')
  applyTheme(saved === 'mouwDark' || saved === 'mouwLight' ? saved : 'mouwLight')
})
</script>

<template>
  <v-app class="mouw-app">
    <div v-if="!isAuthenticatedPortal" class="ambient-lights" aria-hidden="true">
      <span class="light-orb orb-one"></span>
      <span class="light-orb orb-two"></span>
      <span class="light-orb orb-three"></span>
    </div>

    <v-navigation-drawer
      v-if="!isAuthenticatedPortal"
      v-model="drawer"
      class="mobile-drawer d-lg-none"
      location="right"
      temporary
    >
      <v-list v-model:opened="openedGroups" density="comfortable" nav>
        <v-list-item
          prepend-icon="mdi-home-city-outline"
          title="Home"
          to="/"
          @click="closeDrawer"
        />
        <v-list-item
          prepend-icon="mdi-account-key-outline"
          title="Employee Login"
          to="/portal/login"
          @click="closeDrawer"
        />
        <v-list-item
          :prepend-icon="themeToggleIcon"
          :title="themeToggleLabel"
          @click="toggleTheme"
        />

        <v-divider class="my-2" />
        <v-list-subheader>Service Domains</v-list-subheader>

        <template v-for="item in serviceButtons" :key="item.path">
          <v-list-item
            v-if="!item.children.length"
            :active="isGroupActive(item)"
            :prepend-icon="item.icon"
            :title="item.label"
            :to="item.path"
            @click="closeDrawer"
          />
          <v-list-group v-else :value="item.path">
            <template #activator="{ props }">
              <v-list-item
                v-bind="props"
                :active="isGroupActive(item)"
                :prepend-icon="item.icon"
                :title="item.label"
              />
            </template>

            <v-list-item
              v-for="child in item.children"
              :key="child.path"
              :prepend-icon="child.icon"
              :title="child.label"
              :to="child.path"
              @click="closeDrawer"
            />
          </v-list-group>
        </template>

        <v-divider class="my-2" />
        <v-list-subheader>Company</v-list-subheader>

        <template v-for="item in companyButtons" :key="item.path">
        <v-list-item
          v-if="!item.children.length"
          :active="isGroupActive(item)"
          :prepend-icon="item.icon"
          :title="item.label"
          :to="item.path"
          @click="closeDrawer"
        />
        <v-list-group
          v-else
          :value="item.path"
        >
          <template #activator="{ props }">
            <v-list-item
              v-bind="props"
              :active="isGroupActive(item)"
              :prepend-icon="item.icon"
              :title="item.label"
            />
          </template>

          <v-list-item
            v-for="child in item.children"
            :key="child.path"
            :prepend-icon="child.icon"
            :title="child.label"
            :to="child.path"
            @click="closeDrawer"
          />
        </v-list-group>
        </template>
      </v-list>
    </v-navigation-drawer>

    <v-app-bar v-if="!isAuthenticatedPortal" class="top-bar" flat height="110">
      <v-container class="top-inner">
        <router-link class="brand-link" to="/" aria-label="MOUW Engineering home">
          <img class="brand-logo" :src="companyLogo" alt="MOUW Engineering" />
          <span class="brand-copy">
            <small>Drainage, Survey,<br>& Civil System.</small>
          </span>
        </router-link>

        <div class="desktop-nav d-none d-lg-flex">
          <div v-for="(row, rowIndex) in desktopRows" :key="rowIndex" class="nav-row">
            <div
              v-for="item in row"
              :key="item.path"
              class="menu-trigger"
              :class="{ 'menu-trigger-active': isGroupActive(item) }"
            >
              <v-btn
                v-if="item.children.length"
                class="menu-btn"
                :color="isGroupActive(item) ? 'primary' : undefined"
                :variant="isGroupActive(item) ? 'flat' : 'text'"
              >
                {{ item.label }}
                <v-icon icon="mdi-chevron-down" size="16" class="ml-1" />
              </v-btn>
              <v-btn
                v-else
                class="menu-btn"
                :color="isGroupActive(item) ? 'primary' : undefined"
                :to="item.path"
                :variant="isGroupActive(item) ? 'flat' : 'text'"
              >
                {{ item.label }}
              </v-btn>

              <v-menu
                v-if="item.children.length"
                activator="parent"
                :close-delay="170"
                location="bottom start"
                :open-delay="90"
                :offset="rowIndex === 0 ? 50 : 8"
                open-on-hover
              >
                <v-card class="nav-dropdown" rounded="xl">
                  <router-link
                    v-for="child in item.children"
                    :key="child.path"
                    class="nav-dropdown-item"
                    :class="{ 'nav-dropdown-item-active': activePath === child.path }"
                    :to="child.path"
                  >
                    <span class="nav-dropdown-icon">
                      <v-icon :icon="child.icon" size="18" />
                    </span>
                    <span class="nav-dropdown-label">{{ child.label }}</span>
                  </router-link>
                </v-card>
              </v-menu>
            </div>
          </div>
        </div>

        <div class="top-actions">
          <v-btn
            class="portal-entry-btn d-none d-md-inline-flex"
            prepend-icon="mdi-account-key-outline"
            to="/portal/login"
            variant="tonal"
          >
            Employee Login
          </v-btn>
          <v-btn
            :icon="themeToggleIcon"
            :title="themeToggleLabel"
            aria-label="Toggle light and dark theme"
            class="theme-toggle-btn"
            variant="tonal"
            @click="toggleTheme"
          />
          <v-btn class="d-lg-none" icon="mdi-menu" variant="text" @click="drawer = true" />
        </div>
      </v-container>
    </v-app-bar>

    <v-main :class="{ 'portal-main': isAuthenticatedPortal }">
      <router-view />
    </v-main>

    <v-footer v-if="!isAuthenticatedPortal" class="site-footer">
      <v-container class="py-8">
        <v-row>
          <v-col cols="12" md="4">
            <img class="footer-logo" :src="companyLogo" alt="MOUW Engineering" />
            <p class="footer-copy">
              Civil engineering for roads, drainage, and the infrastructure communities rely on.
            </p>
            <p class="footer-copy mt-3">Email: contact@mouweng.net</p>
          </v-col>

          <v-col cols="12" md="4">
            <h4 class="footer-subtitle">Service Buttons</h4>
            <div class="footer-links">
              <router-link
                v-for="link in serviceButtons"
                :key="`footer-service-${link.path}`"
                :to="navHref(link)"
                class="footer-link"
              >
                {{ link.label }}
              </router-link>
            </div>
          </v-col>

          <v-col cols="12" md="4">
            <h4 class="footer-subtitle">Company Buttons</h4>
            <div class="footer-links">
              <router-link
                v-for="link in companyButtons"
                :key="`footer-company-${link.path}`"
                :to="navHref(link)"
                class="footer-link"
              >
                {{ link.label }}
              </router-link>
            </div>
          </v-col>
        </v-row>

        <v-divider class="my-6" />
        <div class="footer-bottom">
          <p class="footer-meta">
            © {{ year }} MOUW Engineering. All rights reserved.
          </p>
          <div class="footer-policies">
            <router-link class="footer-link" to="/privacy">Privacy Policy</router-link>
            <router-link class="footer-link" to="/terms">Terms and Conditions</router-link>
          </div>
        </div>
      </v-container>
    </v-footer>
  </v-app>
</template>

<style scoped>
.mouw-app {
  background: transparent;
}

.portal-main {
  padding: 0 !important;
  --v-layout-top: 0px;
  --v-layout-bottom: 0px;
  --v-layout-left: 0px;
  --v-layout-right: 0px;
}

.ambient-lights {
  pointer-events: none;
  position: fixed;
  inset: 0;
  overflow: hidden;
  z-index: 0;
}

.light-orb {
  position: absolute;
  width: 40vw;
  height: 40vw;
  border-radius: 50%;
  filter: blur(80px);
  opacity: var(--ambient-orb-opacity);
  animation: float 12s ease-in-out infinite;
}

.orb-one {
  background: var(--ambient-orb-one);
  top: -12%;
  left: -10%;
}

.orb-two {
  background: var(--ambient-orb-two);
  right: -10%;
  top: 30%;
  animation-delay: -4s;
}

.orb-three {
  background: var(--ambient-orb-three);
  bottom: -20%;
  left: 28%;
  animation-delay: -8s;
}

.top-bar {
  backdrop-filter: blur(12px);
  background: var(--top-bar-bg) !important;
  border-bottom: 1px solid var(--top-bar-border);
}

.top-inner {
  display: flex;
  align-items: center;
  gap: 20px;
}

.brand-link {
  display: inline-flex;
  align-items: center;
  gap: 12px;
  text-decoration: none;
  min-width: fit-content;
}

.brand-logo {
  display: block;
  height: 86px;
  width: auto;
}

.footer-logo {
  display: block;
  height: 128px;
  width: auto;
  margin-bottom: 12px;
}

:global(body[data-site-theme='dark'] .brand-logo),
:global(body[data-site-theme='dark'] .footer-logo) {
  background: rgba(255, 255, 255, 0.94);
  border-radius: 14px;
  padding: 4px 6px;
}

.brand-copy {
  display: flex;
  flex-direction: column;
  line-height: 1.25;
  max-width: 150px;
}

.brand-copy small {
  color: var(--brand-subtitle);
  font-size: 0.72rem;
}

.desktop-nav {
  flex: 1;
  min-width: 0;
  flex-direction: column;
  gap: 6px;
}

.top-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.theme-toggle-btn {
  border: 1px solid var(--top-bar-border);
}

.portal-entry-btn {
  border: 1px solid var(--top-bar-border);
}

.nav-row {
  display: flex;
  gap: 4px;
  overflow-x: auto;
  padding-bottom: 2px;
  scrollbar-width: none;
}

.nav-row::-webkit-scrollbar {
  display: none;
}

.menu-trigger {
  position: relative;
}

.menu-btn {
  min-width: max-content;
  font-size: 0.78rem;
  letter-spacing: 0.02em;
}

.menu-trigger-active .menu-btn {
  font-weight: 600;
}

.nav-dropdown {
  min-width: 292px;
  max-width: 340px;
  padding: 8px;
  background: var(--mega-bg) !important;
  backdrop-filter: none;
  border: 1px solid var(--mega-border);
  box-shadow: 0 16px 36px rgba(15, 55, 98, 0.14);
  overflow: hidden;
}

.nav-dropdown-item {
  display: grid;
  grid-template-columns: 32px 1fr;
  gap: 10px;
  align-items: center;
  padding: 9px 10px;
  border-radius: 12px;
  text-decoration: none;
  color: var(--mega-link-title);
  transition: background-color 0.18s ease, transform 0.18s ease;
}

.nav-dropdown-item:hover,
.nav-dropdown-item-active {
  background: var(--mega-link-icon-bg);
}

.nav-dropdown-item:hover {
  transform: translateX(1px);
}

.nav-dropdown-icon {
  width: 32px;
  height: 32px;
  display: grid;
  place-items: center;
  border-radius: 10px;
  background: var(--mega-link-icon-bg);
  color: var(--text-kicker);
}

.nav-dropdown-item-active .nav-dropdown-icon {
  background: var(--mega-overview-bg);
}

.nav-dropdown-label {
  font-size: 0.9rem;
  line-height: 1.35;
  font-weight: 600;
  white-space: normal;
}

:global(body[data-site-theme='dark']) .nav-dropdown {
  box-shadow: 0 18px 40px rgba(0, 0, 0, 0.42);
}

.mobile-drawer {
  background: var(--drawer-bg);
}

.mobile-drawer :deep(.v-list-item-title) {
  white-space: normal;
  line-height: 1.35;
}

@media (max-width: 1279px) {
  .top-bar :deep(.v-toolbar__content) {
    min-height: 72px;
    padding-top: 8px;
    padding-bottom: 8px;
  }

  .brand-logo {
    height: 58px;
  }
}

@media (max-width: 600px) {
  .top-inner {
    gap: 8px;
  }

  .brand-link {
    gap: 8px;
  }

  .brand-copy {
    display: none;
  }

  .brand-copy small {
    font-size: 0.64rem;
  }
}

.site-footer {
  position: relative;
  z-index: 1;
  background: var(--footer-bg);
  border-top: 1px solid var(--footer-border);
}

.footer-title {
  margin: 0 0 12px;
  color: var(--footer-title);
  font-size: 1.2rem;
  letter-spacing: 0.06em;
}

.footer-subtitle {
  margin: 0 0 10px;
  color: var(--footer-subtitle);
  font-size: 1rem;
}

.footer-copy {
  margin: 0;
  color: var(--footer-copy);
  line-height: 1.6;
}

.footer-links {
  display: flex;
  flex-direction: column;
  gap: 7px;
}

.footer-link {
  color: var(--footer-link);
  text-decoration: none;
  font-size: 0.95rem;
}

.footer-link:hover {
  color: var(--footer-link-hover);
}

.footer-bottom {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
}

.footer-meta {
  margin: 0;
  color: var(--footer-meta);
  font-size: 0.88rem;
}

.footer-policies {
  display: flex;
  flex-wrap: wrap;
  gap: 14px;
}

@keyframes float {
  0%,
  100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-18px);
  }
}
</style>
