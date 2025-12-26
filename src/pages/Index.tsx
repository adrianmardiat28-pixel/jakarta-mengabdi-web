import { Navbar } from '@/components/landing/Navbar';
import { Hero } from '@/components/landing/Hero';
import { ImpactCounter } from '@/components/landing/ImpactCounter';
import { Pillars } from '@/components/landing/Pillars';
import { DonationForm } from '@/components/landing/DonationForm';
import { Footer } from '@/components/landing/Footer';

const Index = () => {
  return (
    <div className="min-h-screen">
      <Navbar />
      <Hero />
      <ImpactCounter />
      <Pillars />
      <DonationForm />
      <Footer />
    </div>
  );
};

export default Index;