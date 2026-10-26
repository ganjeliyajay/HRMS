import React, { useEffect } from 'react';

// 14 Standard Sections in Exact Sequence
import Navbar from '../../components/landing/Navbar';
import Hero from '../../components/landing/Hero';
import KeyBenefits from '../../components/landing/KeyBenefits';
import CoreFeatures from '../../components/landing/CoreFeatures';
import PortalsSection from '../../components/landing/PortalsSection';
import HowItWorks from '../../components/landing/HowItWorks';
import WhyChooseSection from '../../components/landing/WhyChooseSection';
import ComparisonSection from '../../components/landing/ComparisonSection';
import PricingSection from '../../components/landing/PricingSection';
import SecuritySection from '../../components/landing/SecuritySection';
import FAQSection from '../../components/landing/FAQSection';
import FinalCTA from '../../components/landing/FinalCTA';
import ContactSection from '../../components/landing/ContactSection';
import Footer from '../../components/landing/Footer';

const LandingPage = () => {
  useEffect(() => {
    document.title = 'HEMS HRMS - Simplify HR. Empower Your People.';
  }, []);

  return (
    <div className="min-h-screen bg-slate-950 text-white selection:bg-blue-600 selection:text-white flex flex-col w-full overflow-x-hidden antialiased">
      {/* SECTION 1 — NAVBAR */}
      <Navbar />

      <main className="flex-1 w-full overflow-x-hidden">
        {/* SECTION 2 — HERO SECTION */}
        <Hero />

        {/* SECTION 3 — KEY BENEFITS / PROBLEMS WE SOLVE */}
        <KeyBenefits />

        {/* SECTION 4 — CORE FEATURES */}
        <CoreFeatures />

        {/* SECTION 5 — ADMIN & EMPLOYEE PORTALS */}
        <PortalsSection />

        {/* SECTION 6 — HOW IT WORKS */}
        <HowItWorks />

        {/* SECTION 7 — WHY CHOOSE HEMS HRMS? */}
        <WhyChooseSection />

        {/* SECTION 8 — HRMS COMPARISON */}
        <ComparisonSection />

        {/* SECTION 9 — PRICING PLANS */}
        <PricingSection />

        {/* SECTION 10 — SECURITY & DATA PRIVACY */}
        <SecuritySection />

        {/* SECTION 11 — FAQ */}
        <FAQSection />

        {/* SECTION 12 — FINAL CALL TO ACTION */}
        <FinalCTA />

        {/* SECTION 13 — CONTACT SECTION */}
        <ContactSection />
      </main>

      {/* SECTION 14 — FOOTER */}
      <Footer />
    </div>
  );
};

export default LandingPage;
