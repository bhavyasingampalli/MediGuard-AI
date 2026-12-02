import React from 'react';
import HeroSection from '../components/landing/HeroSection';
import FeatureGrid from '../components/landing/FeatureGrid';
import HowItWorks from '../components/landing/HowItWorks';
import MedicineVerification from '../components/landing/MedicineVerification';
import FamilySafety from '../components/landing/FamilySafety';
import Testimonials from '../components/landing/Testimonials';
import FAQ from '../components/landing/FAQ';
import Footer from '../components/landing/Footer';

const LandingPage = () => (
  <div className="antialiased">
    <HeroSection />
    <FeatureGrid />
    <HowItWorks />
    <MedicineVerification />
    <FamilySafety />
    <Testimonials />
    <FAQ />
    <Footer />
  </div>
);

export default LandingPage;
