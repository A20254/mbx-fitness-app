import { useState } from 'react';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { Facility } from './components/Facility';
import { Services } from './components/Services';
import { Pricing } from './components/Pricing';
import { Testimonials } from './components/Testimonials';
import { Contact } from './components/Contact';
import { Footer } from './components/Footer';
import { TourModal } from './components/TourModal';

export function App() {
  const [isTourOpen, setIsTourOpen] = useState(false);

  return (
    <div className="bg-black text-white min-h-screen font-sans">
      <Header />
      <main>
        <Hero onOpenTour={() => setIsTourOpen(true)} />
        <Facility />
        <Services />
        <Pricing />
        <Testimonials />
        <Contact onOpenTour={() => setIsTourOpen(true)} />
      </main>
      <Footer />
      <TourModal isOpen={isTourOpen} onClose={() => setIsTourOpen(false)} />
    </div>
  );
}