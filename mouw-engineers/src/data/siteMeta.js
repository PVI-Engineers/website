import { careersVisible } from './siteNavigation'

export const siteOrigin = (import.meta.env.VITE_PUBLIC_SITE_URL || 'https://d2agslf88r42iv.cloudfront.net').replace(/\/$/, '')

export const defaultDescription =
  'MOUW Engineering designs roads, drainage, and civil infrastructure for communities and public agencies.'

export const socialImage = `${siteOrigin}/og-image.png`

const routeCopy = {
  '/': {
    title: 'MOUW Engineering',
    description: defaultDescription,
  },
  '/about-us/patrick-mouw': {
    title: 'Patrick Mouw, President | MOUW Engineering',
    description:
      'Patrick Mouw is President of MOUW Engineering and a licensed engineer in Iowa, South Dakota, and Nebraska.',
  },
  '/our-work': {
    title: 'Our Work | MOUW Engineering',
    description:
      'Civil engineering and drainage district projects completed by MOUW Engineering for Iowa communities and public partners.',
  },
  '/careers': {
    title: 'Careers | MOUW Engineering',
    description: 'Explore engineering careers, open positions, and the hiring process at MOUW Engineering.',
  },
  '/careers/open-positions': {
    title: 'Open Positions | MOUW Engineering',
    description: 'See current engineering openings at MOUW Engineering and apply online.',
  },
  '/careers/hiring-process': {
    title: 'Hiring Process | MOUW Engineering',
    description: 'See how MOUW Engineering reviews applications and hires engineers.',
  },
  '/careers/work-culture-and-benefits': {
    title: 'Work Culture | MOUW Engineering',
    description: 'Learn how engineering teams work together at MOUW Engineering.',
  },
  '/contact': {
    title: 'Contact | MOUW Engineering',
    description: 'Contact MOUW Engineering about a road, drainage, or infrastructure project.',
  },
  '/contact/general-inquiries': {
    title: 'General Inquiries | MOUW Engineering',
    description: 'Send a general inquiry to MOUW Engineering.',
  },
  '/contact/business-proposals': {
    title: 'Business Proposals | MOUW Engineering',
    description: 'Send a project or business proposal to MOUW Engineering.',
  },
  '/contact/vendor-registration': {
    title: 'Vendor Registration | MOUW Engineering',
    description: 'Register as a vendor with MOUW Engineering.',
  },
  '/portal/login': {
    title: 'Employee Login | MOUW Engineering',
    description: 'Sign in to the MOUW Engineering employee, HR, or admin portal.',
  },
  '/privacy': {
    title: 'Privacy Policy | MOUW Engineering',
    description: 'How MOUW Engineering collects and uses information from this website, job applications, and the employee portal.',
  },
  '/terms': {
    title: 'Terms and Conditions | MOUW Engineering',
    description: 'Terms for using the MOUW Engineering website, contact forms, careers pages, and employee portal.',
  },
}

export function resolvePageMeta(path, page) {
  const careersPath = path.startsWith('/careers')
  if (routeCopy[path] && (careersVisible || !careersPath)) return routeCopy[path]
  if (careersVisible && path.startsWith('/careers/apply')) {
    return {
      title: 'Apply | MOUW Engineering',
      description: 'Submit an application for an open position at MOUW Engineering.',
    }
  }
  if (path.startsWith('/portal/employee')) {
    return {
      title: 'Employee portal | MOUW Engineering',
      description: 'Employee timesheets, projects, and profile for MOUW Engineering.',
    }
  }
  if (path.startsWith('/portal/hr')) {
    return {
      title: 'HR portal | MOUW Engineering',
      description: 'HR applications dashboard for MOUW Engineering.',
    }
  }
  if (path.startsWith('/portal/admin')) {
    return {
      title: 'Admin portal | MOUW Engineering',
      description: 'Administration dashboard for MOUW Engineering.',
    }
  }
  if (page?.title) {
    return {
      title: `${page.title} | MOUW Engineering`,
      description: page.intro || defaultDescription,
    }
  }
  return {
    title: 'Page not found | MOUW Engineering',
    description:
      'This address does not match a page on the MOUW Engineering site. The link may be out of date, or the page may have moved.',
  }
}
