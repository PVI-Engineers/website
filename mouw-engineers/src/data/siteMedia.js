import cityNetwork from '../assets/media-city-network.svg'
import civilCorridor from '../assets/media-civil-corridor.svg'
import contactOffice from '../assets/media-contact-office.svg'
import documentsDesk from '../assets/media-documents-desk.svg'
import infrastructureHero from '../assets/media-infrastructure-hero.svg'
import surveyGrid from '../assets/media-survey-grid.svg'
import teamOffice from '../assets/media-team-office.svg'
import waterPlant from '../assets/media-water-plant.svg'
import workShowcase from '../assets/media-work-showcase.svg'

const defaultMedia = {
  hero: infrastructureHero,
  gallery: [infrastructureHero, workShowcase, cityNetwork],
}

const sectionMedia = {
  '/drainage': {
    hero: waterPlant,
    gallery: [waterPlant, infrastructureHero, cityNetwork],
  },
  '/civil': {
    hero: civilCorridor,
    gallery: [civilCorridor, infrastructureHero, cityNetwork],
  },
  '/survey': {
    hero: surveyGrid,
    gallery: [surveyGrid, cityNetwork, infrastructureHero],
  },
  '/bidding-documents': {
    hero: documentsDesk,
    gallery: [documentsDesk, workShowcase, civilCorridor],
  },
  '/about-us': {
    hero: teamOffice,
    gallery: [teamOffice, cityNetwork, workShowcase],
  },
  '/locations': {
    hero: cityNetwork,
    gallery: [cityNetwork, infrastructureHero, teamOffice],
  },
  '/careers': {
    hero: teamOffice,
    gallery: [teamOffice, workShowcase, civilCorridor],
  },
  '/contact': {
    hero: contactOffice,
    gallery: [contactOffice, teamOffice, cityNetwork],
  },
  '/our-work': {
    hero: workShowcase,
    gallery: [workShowcase, civilCorridor, waterPlant],
  },
}

function getSectionMedia(sectionPath) {
  return sectionMedia[sectionPath] ?? defaultMedia
}

const homeHeroImage = infrastructureHero

const homeWorkGallery = [
  {
    title: 'Road and Corridor Programs',
    location: 'Urban mobility and regional highway upgrades',
    image: civilCorridor,
  },
  {
    title: 'Drainage Systems',
    location: 'Stormwater networks, flood resilience, and drainage',
    image: waterPlant,
  },
  {
    title: 'Survey, Mapping and Documentation',
    location: 'Data-led planning and bid-ready packages',
    image: surveyGrid,
  },
]

export { getSectionMedia, homeHeroImage, homeWorkGallery }
