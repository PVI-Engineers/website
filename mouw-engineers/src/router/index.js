import { createRouter, createWebHistory } from 'vue-router'
import { careersVisible, pageCatalog, pageMap, parentRedirects } from '../data/siteNavigation'
import { resolvePageMeta, siteOrigin, socialImage } from '../data/siteMeta'
import AdminDashboardView from '../views/AdminDashboardView.vue'
import BiddingDocumentsView from '../views/BiddingDocumentsView.vue'
import CareersApplicationFormView from '../views/CareersApplicationFormView.vue'
import CareersCultureView from '../views/CareersCultureView.vue'
import CareersHiringProcessView from '../views/CareersHiringProcessView.vue'
import CareersOpenPositionsView from '../views/CareersOpenPositionsView.vue'
import ContactView from '../views/ContactView.vue'
import EmployeeDashboardView from '../views/EmployeeDashboardView.vue'
import HomeView from '../views/HomeView.vue'
import HrDashboardView from '../views/HrDashboardView.vue'
import NotFoundView from '../views/NotFoundView.vue'
import OurWorkView from '../views/OurWorkView.vue'
import PatrickMouwView from '../views/PatrickMouwView.vue'
import PolicyView from '../views/PolicyView.vue'
import PortalLoginView from '../views/PortalLoginView.vue'
import SectionPageView from '../views/SectionPageView.vue'
import { getStoredToken, getStoredUser, hasAnyRole, resolvePortalRoute } from '../services/portalApi'

const customCareersPaths = new Set([
  '/careers',
  '/careers/open-positions',
  '/careers/hiring-process',
  '/careers/work-culture-and-benefits',
])
const customContactPaths = new Set(['/contact'])

const dedicatedPaths = new Set(['/about-us/patrick-mouw', '/our-work', '/contact', '/bidding-documents'])

const generatedRoutes = pageCatalog
  .filter(
    (page) =>
      !customCareersPaths.has(page.path) &&
      !customContactPaths.has(page.path) &&
      !dedicatedPaths.has(page.path),
  )
  .map((page) => ({
  path: page.path,
  name: `page-${page.path.replace(/\//g, '-').replace(/^-/, '')}`,
  component: SectionPageView,
  }))

const careersRoutes = [
  { path: '/careers/open-positions', name: 'CareersOpenings', component: CareersOpenPositionsView },
  { path: '/careers/apply/:jobId', name: 'CareersApplyForm', component: CareersApplicationFormView },
  { path: '/careers/apply', redirect: '/careers/open-positions' },
  { path: '/careers/hiring-process', name: 'CareersHiringProcess', component: CareersHiringProcessView },
  {
    path: '/careers/work-culture-and-benefits',
    name: 'CareersCulture',
    component: CareersCultureView,
  },
  { path: '/careers/graduate-program', redirect: '/careers/open-positions' },
]

const routes = [
  { path: '/', name: 'Home', component: HomeView },
  ...(careersVisible ? careersRoutes : []),
  { path: '/about-us/patrick-mouw', name: 'PatrickMouw', component: PatrickMouwView },
  { path: '/our-work', name: 'OurWork', component: OurWorkView },
  { path: '/contact', name: 'Contact', component: ContactView },
  { path: '/bidding-documents', name: 'BiddingDocuments', component: BiddingDocumentsView },
  { path: '/privacy', name: 'Privacy', component: PolicyView, meta: { policy: 'privacy' } },
  { path: '/terms', name: 'Terms', component: PolicyView, meta: { policy: 'terms' } },
  ...parentRedirects.map((item) => ({
    path: item.path,
    redirect: item.redirect,
  })),
  { path: '/contact/general-inquiries', redirect: '/contact' },
  { path: '/contact/business-proposals', redirect: '/contact' },
  { path: '/contact/vendor-registration', redirect: '/contact' },
  { path: '/bidding-documents/tender-drawings-and-boq', redirect: '/bidding-documents' },
  { path: '/bidding-documents/technical-specifications', redirect: '/bidding-documents' },
  { path: '/bidding-documents/bid-evaluation-support', redirect: '/bidding-documents' },
  { path: '/portal/login', name: 'PortalLogin', component: PortalLoginView },
  {
    path: '/portal/hr',
    name: 'PortalHrDashboard',
    component: HrDashboardView,
    meta: {
      requiresAuth: true,
      roles: ['HR', 'ADMIN'],
    },
  },
  {
    path: '/portal/employee',
    name: 'PortalEmployeeDashboard',
    component: EmployeeDashboardView,
    meta: {
      requiresAuth: true,
      roles: ['EMPLOYEE', 'ADMIN'],
    },
  },
  {
    path: '/portal/admin',
    name: 'PortalAdminDashboard',
    component: AdminDashboardView,
    meta: {
      requiresAuth: true,
      roles: ['ADMIN'],
    },
  },
  {
    path: '/portal',
    redirect: () => {
      const user = getStoredUser()
      return user ? resolvePortalRoute(user.roles || []) : '/portal/login'
    },
  },
  ...generatedRoutes,
  { path: '/services', redirect: '/drainage/engineering' },
  { path: '/projects', redirect: '/our-work' },
  { path: '/about', redirect: '/about-us/leadership-and-team' },
  { path: '/:pathMatch(.*)*', name: 'NotFound', component: NotFoundView },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior() {
    return { top: 0 }
  },
})

router.beforeEach((to) => {
  if (to.name === 'PortalLogin') {
    const token = getStoredToken()
    const user = getStoredUser()
    if (token && user) {
      return resolvePortalRoute(user.roles || [])
    }
    return true
  }

  const token = getStoredToken()
  const user = getStoredUser()

  if (token && user && !to.path.startsWith('/portal')) {
    return resolvePortalRoute(user.roles || [])
  }

  if (!to.meta?.requiresAuth) {
    return true
  }

  if (!token || !user) {
    return {
      name: 'PortalLogin',
      query: { redirect: to.fullPath },
    }
  }

  const requiredRoles = Array.isArray(to.meta.roles) ? to.meta.roles : []
  if (requiredRoles.length > 0 && !hasAnyRole(requiredRoles)) {
    return resolvePortalRoute(user.roles || [])
  }

  return true
})

function upsertMeta(selector, attr, key, content) {
  let element = document.head.querySelector(selector)
  if (!element) {
    element = document.createElement('meta')
    element.setAttribute(attr, key)
    document.head.appendChild(element)
  }
  element.setAttribute('content', content)
}

router.afterEach((to) => {
  const meta = resolvePageMeta(to.path, pageMap[to.path])
  const indexed = !to.path.startsWith('/portal') && to.name !== 'NotFound'
  document.title = meta.title
  upsertMeta('meta[name="description"]', 'name', 'description', meta.description)
  upsertMeta('meta[property="og:title"]', 'property', 'og:title', meta.title)
  upsertMeta('meta[property="og:description"]', 'property', 'og:description', meta.description)
  upsertMeta('meta[property="og:url"]', 'property', 'og:url', `${siteOrigin}${to.path}`)
  upsertMeta('meta[property="og:image"]', 'property', 'og:image', socialImage)
  upsertMeta('meta[name="twitter:title"]', 'name', 'twitter:title', meta.title)
  upsertMeta('meta[name="twitter:description"]', 'name', 'twitter:description', meta.description)
  upsertMeta('meta[name="robots"]', 'name', 'robots', indexed ? 'index, follow' : 'noindex, nofollow')
})

export default router
