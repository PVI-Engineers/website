import mediaManifest from './projectMediaManifest.json'
import mediaDimensions from './projectMediaDimensions.json'
import { projectMediaUrl } from './projectMedia'

function projectImages(slug, projectName) {
  return (mediaManifest[slug] || []).map((relativePath, index) => {
    const size = mediaDimensions[relativePath] || {}
    return {
      src: projectMediaUrl(relativePath),
      alt: `${projectName} project photo ${index + 1}`,
      relativePath,
      width: size.width || 0,
      height: size.height || 0,
    }
  })
}

export function isLandscapeImage(image) {
  return Number(image?.width) > Number(image?.height)
}

export const portfolioCategories = [
  {
    id: 'civil',
    label: 'Civil Engineering Projects',
    kicker: 'Civil Engineering',
    summary:
      'Municipal street, utility, and downtown reconstruction work for communities.',
  },
  {
    id: 'drainage',
    label: 'Drainage Engineering Projects',
    kicker: 'Drainage Engineering',
    summary:
      'Drainage district repairs, cleanouts, levee restoration, and emergency response across districts.',
  },
]

export const portfolioProjects = [
  {
    id: 'onawa',
    categoryId: 'civil',
    category: 'Civil Engineering',
    name: 'Onawa',
    title: 'Onawa Downtown Reconstruction',
    location: 'City of Onawa, Iowa',
    overview:
      'In spring 2023, the City of Onawa reconstructed its downtown and added lanes of traffic from near Interstate 29 east through town. The project improved parking, sidewalks, turning movements, and drainage in the downtown area.',
    scope: [
      'Downtown reconstruction from near Interstate 29 east through town',
      'Parking, sidewalk, and turning-movement improvements',
      'Downtown drainage improvements',
      'Brick sidewalk, decorative plantings in raised planters, and widened sidewalks for commerce',
      'Street parking maintained at a similar amount',
    ],
    details: [
      'Engineer Patrick Mouw designed the project with the Iowa Department of Transportation district office in Sioux City and the Traffic and Safety office in Ames.',
      'The project started in 2019 with a 28E agreement between the City of Onawa and the Iowa DOT.',
      'Preliminary input meetings were held with business owners, and chamber members were later consulted on desired downtown improvements.',
      'The City of Onawa received approximately $2,700,000 in Iowa DOT funding, with a total contract cost near $4,000,000.',
    ],
    images: projectImages('onawa', 'Onawa'),
  },
  {
    id: 'george-and-palmer',
    categoryId: 'civil',
    category: 'Civil Engineering',
    name: 'George and Palmer',
    title: 'West Palmer Avenue and George Street',
    location: 'Sioux City, Iowa',
    overview:
      'In 2022, the City of Sioux City improved drainage through the intersection of West Palmer Avenue and George Street. The work also replaced sanitary sewer and water mains, upgraded sidewalks, and addressed related streetscape items around the intersection.',
    scope: [
      'Drainage improvements through the West Palmer Avenue and George Street intersection',
      'Sanitary sewer and water main replacement roughly half a block in each direction',
      'Sidewalk replacement to meet ADA compliance',
      'Driveway replacement',
      'Retaining wall removal where possible',
    ],
    details: [
      'The project was difficult because West Palmer Avenue has a limited 50-foot right of way and the grade changes throughout the corridor.',
      'Construction was completed successfully with only minor changes during the work.',
    ],
    images: projectImages('george-and-palmer', 'George and Palmer'),
  },
  {
    id: 'garretson-flood-repairs',
    categoryId: 'drainage',
    category: 'Drainage Engineering',
    name: 'Garretson Flood Repairs',
    title: 'Garretson Drainage District Flood Repairs',
    location: 'Garretson Drainage District, Missouri River valley',
    overview:
      'In spring 2019, Missouri River valley flooding caused significant erosion to the Garretson Drainage District levees along the main ditch. Engineer Patrick Mouw was retained to begin the repairs.',
    scope: [
      'Repair of eroded levees bordering the main ditch',
      'Damage assessment and categorization with the Federal Emergency Management Agency',
      'Levee reconstruction for flood repair and mitigation',
    ],
    details: [
      'The district received a grant that paid for 85 percent of the repair cost.',
      'The district also filed for and was awarded a 406 mitigation grant to strengthen the levees by reconstructing them to 3 horizontal to 1 vertical slopes.',
      'In total, the district received approximately $750,000 for the repairs and mitigation.',
    ],
    images: projectImages('garretson-flood-repairs', 'Garretson Flood Repairs'),
  },
  {
    id: 'lateral-h',
    categoryId: 'drainage',
    category: 'Drainage Engineering',
    name: 'Lateral H',
    title: 'Farmers Drainage District Lateral H',
    location: 'Farmers Drainage District, Woodbury County, Iowa',
    overview:
      'Farmers Drainage District Lateral H had been repaired many times by the district and by Woodbury County Secondary Roads. Saturated fat clay on the ditch banks became unstable, collapsed into the lateral, and on several occasions caused portions of the road to fail into the ditch.',
    scope: [
      'Coordination between the drainage district and Woodbury County',
      'Purchase of additional right of way by the district',
      'Relocation of the lateral away from the road',
      'Flattened slopes to improve stability when the clay is saturated',
    ],
    details: [
      'Engineer Patrick Mouw facilitated a meeting between the county and the district to determine a better path than repeating earlier repair methods.',
      'Because the project involved both entities, a 28E agreement split the repair cost equally.',
      'The completed project has provided adequate drainage for the district.',
    ],
    images: projectImages('lateral-h', 'Lateral H'),
  },
  {
    id: 'lateral-s',
    categoryId: 'drainage',
    category: 'Drainage Engineering',
    name: 'Lateral S',
    title: 'Farmers Drainage District Lateral S',
    location: 'Farmers Drainage District',
    overview:
      'In May 2024, significant rain on Farmers Drainage District Lateral S completely submerged the outlet culvert. The culvert buckled under pressure, and the outlet could no longer drain.',
    scope: [
      'Emergency pumping with a tractor power takeoff driven pump from the lateral into the main',
      'Temporary repairs to restore flow from Lateral S into the Main Ditch',
      'Survey, plans, and letting after the emergency was remediated',
      'Final repairs during the summer of 2024',
    ],
    details: [
      'Engineer Patrick Mouw contacted area contractors and negotiated a price for the temporary repairs.',
      'A contractor was on site in less than 48 hours performing the temporary work needed to restore flow.',
    ],
    images: projectImages('lateral-s', 'Lateral S'),
  },
  {
    id: 'mccandless-main-ditch',
    categoryId: 'drainage',
    category: 'Drainage Engineering',
    name: 'McCandless Main Ditch Cleanout',
    title: 'McCandless Drainage District Main Ditch Cleanout',
    location: 'McCandless Drainage District, near Buckeye Avenue',
    overview:
      'A petition was filed on the Main Ditch of the McCandless Drainage District to remove standing water near Buckeye Avenue and the Main Ditch. Survey of the main ditch showed that removing the standing water would require cleaning approximately 9 miles of ditch to obtain enough fall.',
    scope: [
      'Main ditch cleanout to restore drainage near Buckeye Avenue',
      'Annual cleanout program rather than letting the full 9-mile project at one time',
      'Coordination with adjoining landowners',
    ],
    details: [
      'After visiting with the district, the work proceeded as an annual cleanout program.',
      'This project is one of several that restored drainage to Buckeye Avenue while addressing adjoining landowner concerns.',
    ],
    images: projectImages('mccandless-main-ditch', 'McCandless Main Ditch Cleanout'),
  },
  {
    id: 'farmers-north-240th',
    categoryId: 'drainage',
    category: 'Drainage Engineering',
    name: 'North of 240th Street',
    title: 'Farmers Drainage District Levee Repair North of 240th Street',
    location: 'Farmers Drainage District, north of 240th Street',
    overview:
      'During a routine inspection, a trustee noticed a significant slough on the bank of the Farmers Drainage District levee. Engineer Patrick Mouw’s inspection found a dense, low-permeability blue clay layer with extremely low cohesion when water is present, which caused the bank failure.',
    scope: [
      'Excavation of the unstable clay layer',
      'Placement of the excavated clay in a nonstructural location',
      'Exploratory digging during construction to determine the limits of the clay',
      'Restoration of the bank to structural condition',
    ],
    details: [
      'Because the exact location of the clay was not known, the contract included a clause for exploratory digging while the engineer was present.',
      'The limits of the clay were determined as part of the repairs, and the bank was restored.',
    ],
    images: projectImages('farmers-north-240th', 'North of 240th Street'),
  },
]

export function projectsByCategory(categoryId) {
  return portfolioProjects.filter((project) => project.categoryId === categoryId)
}

const homeOpeningImage = {
  src: '/home-slideshow/opening.jpg',
  alt: 'MOUW Engineering project photo',
  width: 1024,
  height: 768,
  projectName: '',
  projectTitle: '',
}

export function landscapePortfolioImages() {
  return [
    homeOpeningImage,
    ...portfolioProjects.flatMap((project) =>
      project.images
        .filter((image) => isLandscapeImage(image))
        .map((image) => ({
          ...image,
          projectName: project.name,
          projectTitle: project.title,
        })),
    ),
  ]
}
