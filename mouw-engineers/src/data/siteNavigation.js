import { getSectionMedia } from './siteMedia'

// Set this to true to show Careers in the menu, on the home page, and at /careers.
export const careersVisible = false

const serviceButtons = [
  {
    label: 'Drainage',
    path: '/drainage',
    icon: 'mdi-weather-pouring',
    intro:
      'Drainage district engineering for open ditches, tile systems, flood protection, and the reports trustees and landowners rely on.',
    focusAreas: [
      'Drainage district improvements, repairs, and new construction',
      'Benefit studies and reclassification of district lands',
      'Engineering reports prepared for trustees and landowners',
    ],
    deliverables: [
      'Design drawings for ditches, tile, culverts, and levees',
      'Reclassification schedules and benefit maps',
      'Engineer reports for repairs, improvements, and annexation',
      'Support through hearings, bidding, and construction review',
    ],
    children: [
      {
        label: 'Engineering',
        path: '/drainage/engineering',
        icon: 'mdi-drawing',
        intro:
          'Design of drainage district facilities, from open ditches and tile mains to culverts, levees, and repairs.',
        focusAreas: [
          'Open ditch and tile system design',
          'Culvert, bridge, and levee repair design',
          'Constructable plans prepared for bidding and construction',
        ],
        deliverables: [
          'Plan and profile drawings for district improvements',
          'Tile, ditch, and structure details',
          'Quantity and construction notes for contractors',
          'Construction observation support for trustees',
        ],
      },
      {
        label: 'Reclassification',
        path: '/drainage/reclassification',
        icon: 'mdi-map-check-outline',
        intro:
          'Reclassification of drainage district lands so assessments reflect the benefit each tract receives from the district facilities.',
        focusAreas: [
          'Benefit analysis across district lands',
          'Updated classification schedules for trustees',
          'Maps that show how assessments are apportioned',
        ],
        deliverables: [
          'Reclassification reports and assessment schedules',
          'Benefit maps for the district',
          'Hearing exhibits for landowners and trustees',
          'Revised assessment support documentation',
        ],
      },
      {
        label: 'Reports',
        path: '/drainage/reports',
        icon: 'mdi-file-document-outline',
        intro:
          'Engineer reports that document district conditions, recommended repairs, and the basis for trustee decisions.',
        focusAreas: [
          'Investigation of existing district facilities',
          'Repair, improvement, and annexation recommendations',
          'Clear findings prepared for public hearings',
        ],
        deliverables: [
          'Condition and investigation reports',
          'Repair and improvement recommendations',
          'Annexation and boundary study reports',
          'Exhibits prepared for trustee meetings and hearings',
        ],
      },
    ],
  },
  {
    label: 'Civil',
    path: '/civil',
    icon: 'mdi-bridge',
    intro:
      'Civil infrastructure design services for roads, urban corridors, utility integration, and long-term system reliability.',
    focusAreas: [
      'Road and corridor planning for urban and regional mobility',
      'Multi-utility integration with conflict-free alignment logic',
      'Constructable design outputs with clear phasing strategies',
    ],
    deliverables: [
      'Roadway geometry, grading, and utility coordination drawings',
      'Intersections and corridor optimization packages',
      'Concept-to-detailed civil engineering documentation',
      'Support for technical review and statutory submissions',
    ],
    children: [
      {
        label: 'Road and Highway Engineering',
        path: '/civil/road-and-highway-engineering',
        icon: 'mdi-road-variant',
        intro:
          'Engineering support for highways and arterial road systems with emphasis on safety, flow, and design consistency.',
        focusAreas: [
          'Horizontal and vertical alignment optimization',
          'Intersection and interchange performance enhancement',
          'Safety-oriented cross sections and access design',
        ],
        deliverables: [
          'Road plan, profile, and section drawings',
          'Intersection and junction redesign proposals',
          'Pavement and shoulder system recommendations',
          'Traffic movement improvement notes',
        ],
      },
    ],
  },
  {
    label: 'Survey',
    path: '/survey',
    icon: 'mdi-map-search-outline',
    intro:
      'Survey and geospatial services that provide precise base information for civil, road, and drainage design decisions.',
    focusAreas: [
      'High-accuracy terrain and feature capture',
      'Utility inventory and underground network referencing',
      'Geospatial analysis for planning and design optimization',
    ],
    deliverables: [
      'Topographic base sheets and contour models',
      'Utility mapping and control point reports',
      'GIS-backed spatial analysis outputs',
      'Survey data packages aligned with design teams',
    ],
    children: [
      {
        label: 'Boundary and Topographic Surveys',
        path: '/survey/boundary-and-topographic-surveys',
        icon: 'mdi-image-filter-hdr',
        intro:
          'Detailed terrain acquisition services to establish reliable design baselines for infrastructure projects.',
        focusAreas: [
          'Surface modeling and contour development',
          'Natural and built-feature capture',
          'Ground condition interpretation for planning',
        ],
        deliverables: [
          'Topographic survey plans and digital terrain models',
          'Control benchmark and contour documentation',
          'Site condition interpretation summaries',
          'Coordinate-ready data exports for design tools',
        ],
      },
    ],
  },
  {
    label: 'Bidding Documents',
    path: '/bidding-documents',
    icon: 'mdi-file-document-edit-outline',
    intro: 'TO BE DETERMINED',
    focusAreas: [],
    deliverables: [],
    children: [],
  },
]

const companyButtons = [
  {
    label: 'About Us',
    path: '/about-us',
    icon: 'mdi-domain',
    intro:
      'Learn about MOUW Engineering, our mission, values, leadership mindset, and commitment to modern infrastructure delivery.',
    focusAreas: [
      'Engineering excellence with delivery accountability',
      'Collaborative culture across disciplines',
      'Long-term resilience as a design principle',
    ],
    deliverables: [
      'Company profile and capability statements',
      'Leadership and organizational overview',
      'Mission and values framework',
    ],
    children: [
      {
        label: 'Leadership and Team',
        path: '/about-us/leadership-and-team',
        icon: 'mdi-account-supervisor-circle-outline',
        intro:
          'Patrick Mouw, Owner and President, leads MOUW Engineering. He is a licensed engineer in Iowa, South Dakota, and Nebraska.',
        focusAreas: [
          'County engineering, secondary roads, and drainage districts',
          'Client communication from the first question through construction',
          'A practice built on field experience and constructable design',
        ],
        deliverables: [
          'Leadership of MOUW Engineering by Patrick Mouw',
          'Drainage district representation across Iowa',
          'Road, storm sewer, and community infrastructure design',
          'Levee and earth berm repair design',
        ],
      },
      {
        label: 'Mission and Values',
        path: '/about-us/mission-and-values',
        icon: 'mdi-compass-outline',
        intro:
          'To provide practical, reliable civil engineering solutions that protect agricultural land, infrastructure, and communities. Through deep expertise in drainage district management, water resource modeling, and municipal infrastructure, we partner with landowners, trustees, and city councils to deliver sustainable, cost-effective results built for generations.',
        focusAreas: [
          'Purpose-led engineering decisions',
          'Transparency and technical integrity',
          'Community and climate-conscious planning',
        ],
        deliverables: [
          'Mission statement and strategic priorities',
          'Core values and behavior commitments',
          'Client collaboration principles',
          'Sustainability and resilience intent summary',
        ],
      },
    ],
  },
  {
    label: 'Careers',
    path: '/careers',
    icon: 'mdi-account-tie-outline',
    intro:
      'Explore current openings, hiring steps, and work culture at MOUW Engineering as we grow our infrastructure teams.',
    focusAreas: [
      'Role-specific opportunities in civil, drainage, and survey',
      'Transparent hiring process with clear communication',
      'Long-term growth through mentorship and project exposure',
    ],
    deliverables: [
      'Live openings and role expectations',
      'Hiring stages and timeline overview',
      'Work culture and benefits information',
      'Application guidance for each role',
    ],
    children: [
      {
        label: 'Open Positions',
        path: '/careers/open-positions',
        icon: 'mdi-briefcase-search-outline',
        intro:
          'Current roles across engineering, design, project coordination, and technical documentation functions.',
        focusAreas: [
          'Role requirements and expected competencies',
          'Domain-specific hiring priorities',
          'Clear responsibility and growth tracks',
        ],
        deliverables: [
          'Live role listings with role summaries',
          'Qualification and experience expectations',
          'Application instructions and timelines',
          'Selection-stage communication references',
        ],
      },
      {
        label: 'Hiring Process',
        path: '/careers/hiring-process',
        icon: 'mdi-timeline-check-outline',
        intro:
          'Understand each recruitment stage from application review through final offer and onboarding.',
        focusAreas: [
          'Clear stage-by-stage selection process',
          'Expected timelines and communication points',
          'Interview and practical assessment guidance',
        ],
        deliverables: [
          'Hiring stage overview and expectations',
          'Assessment and interview readiness guidance',
          'Offer and onboarding process notes',
          'Frequently asked candidate clarifications',
        ],
      },
      {
        label: 'Work Culture and Benefits',
        path: '/careers/work-culture-and-benefits',
        icon: 'mdi-heart-multiple-outline',
        intro:
          'A collaborative engineering culture focused on learning, quality delivery, and meaningful project impact.',
        focusAreas: [
          'Team culture and collaboration practices',
          'Learning, upskilling, and growth support',
          'Recognition and wellbeing-oriented policies',
        ],
        deliverables: [
          'Culture principles and work model summary',
          'Learning and development opportunities',
          'Benefit and support structure overview',
          'Employee experience highlights',
        ],
      },
    ],
  },
  {
    label: 'Contact',
    path: '/contact',
    icon: 'mdi-email-outline',
    intro:
      'Reach our team for project discussions, partnership opportunities, service questions, and technical consultations.',
    focusAreas: [
      'Fast response to project-related inquiries',
      'Clear communication for proposal and scope alignment',
      'Reliable support channels for stakeholders',
    ],
    deliverables: [
      'Contact channels and escalation points',
      'Inquiry response process and SLA expectations',
      'Proposal submission pathway',
      'Client and partner communication support',
    ],
    children: [],
  },
  {
    label: 'Our Work',
    path: '/our-work',
    icon: 'mdi-briefcase-outline',
    intro:
      'Civil engineering and drainage district projects completed for communities, landowners, and public partners.',
    focusAreas: [
      'Portfolio depth across multiple infrastructure sectors',
      'Performance-driven design outcomes',
      'Implementation-aligned project documentation quality',
    ],
    deliverables: [
      'Project case highlights and outcomes',
      'Sector-wise portfolio overviews',
      'Delivery methodology and innovation references',
      'Client impact snapshots',
    ],
    children: [],
  },
]

const attachMedia = (buttons) =>
  buttons.map((item) => {
    const media = getSectionMedia(item.path)

    return {
      ...item,
      heroImage: media.hero,
      galleryImages: media.gallery,
      children: item.children.map((child, index) => ({
        ...child,
        heroImage: media.gallery[index % media.gallery.length] ?? media.hero,
      })),
    }
  })

const serviceButtonsWithMedia = attachMedia(serviceButtons)
const companyButtonsWithMedia = attachMedia(companyButtons).filter(
  (item) => careersVisible || item.path !== '/careers',
)

export { serviceButtonsWithMedia as serviceButtons, companyButtonsWithMedia as companyButtons }

export const mainButtons = [...serviceButtonsWithMedia, ...companyButtonsWithMedia]

export function navHref(item) {
  return item.children.length ? item.children[0].path : item.path
}

export const parentRedirects = mainButtons
  .filter((item) => item.children.length)
  .map((item) => ({
    path: item.path,
    redirect: item.children[0].path,
  }))

const mainPages = mainButtons
  .filter((item) => !item.children.length)
  .map((item) => ({
    title: item.label,
    path: item.path,
    category: 'Main Section',
    parent: null,
    icon: item.icon,
    sectionPath: item.path,
    heroImage: item.heroImage,
    galleryImages: item.galleryImages,
    intro: item.intro,
    focusAreas: item.focusAreas,
    deliverables: item.deliverables,
  }))

const childPages = mainButtons.flatMap((item) =>
  item.children.map((child) => ({
    title: child.label,
    path: child.path,
    category: `Inside ${item.label}`,
    parent: {
      label: item.label,
      path: item.path,
    },
    icon: child.icon,
    sectionPath: item.path,
    heroImage: child.heroImage,
    galleryImages: item.galleryImages,
    intro: child.intro,
    focusAreas: child.focusAreas,
    deliverables: child.deliverables,
  })),
)

export const pageCatalog = [...mainPages, ...childPages]

export const pageMap = Object.fromEntries(pageCatalog.map((page) => [page.path, page]))
