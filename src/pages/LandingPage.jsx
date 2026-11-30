import Hero from '../components/landing/Hero'
import OurPromise from '../components/landing/OurPromise'
import BestSeller from '../components/landing/BestSeller'
import HowToOrder from '../components/landing/HowToOrder'
import OurCatalog from '../components/landing/OurCatalog'
import AboutSection from '../components/landing/AboutSection'
import FAQ from '../components/landing/FAQ'
import Testimonials from '../components/landing/Testimonials'
import LocationContact from '../components/landing/LocationContact'

export default function LandingPage() {
  return (
    <main>
      <Hero />
      <OurPromise />
      <BestSeller />
      <HowToOrder />
      <OurCatalog />
      <AboutSection />
      <FAQ />
      <Testimonials />
      <LocationContact />
    </main>
  )
}