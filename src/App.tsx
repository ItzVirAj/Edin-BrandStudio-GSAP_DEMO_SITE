import { Loader } from './components/Loader';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { StatementMarquee } from './components/StatementMarquee';
import { ServicesSection } from './components/ServicesSection';
import { WorkSection } from './components/WorkSection';
import { ProcessSection } from './components/ProcessSection';
import { PricingSection } from './components/PricingSection';
import { ProofSection } from './components/ProofSection';
import { FaqSection } from './components/FaqSection';
import { FooterSection } from './components/FooterSection';
import { useGildboughMotion } from './hooks/useGildboughMotion';

export default function App() {
  useGildboughMotion();

  return (
    <>
      <Loader />
      <Navbar />
      <main id="top">
        <HeroSection />
        <StatementMarquee />
        <ServicesSection />
        <WorkSection />
        <ProcessSection />
        <PricingSection />
        <ProofSection />
        <FaqSection />
      </main>
      <FooterSection />
      <div id="grain" aria-hidden="true" />
    </>
  );
}
