import {
  CRTOverlay,
  FooterBar,
  MobileNav,
  Rail,
  StatusTop,
} from "@/components/Chrome";
import {
  Certifications,
  Contact,
  Hero,
  Journey,
  Projects,
} from "@/components/Sections";

export default function RetroApp() {
  return (
    <div className="relative min-h-screen bg-screen text-mist">
      <CRTOverlay />
      <StatusTop />
      <MobileNav />
      <Rail />
      <div className="pt-[68px] lg:pl-56 lg:pt-9">
        <main>
          <Hero />
          <Journey />
          <Projects />
          <Certifications />
          <Contact />
        </main>
        <FooterBar />
      </div>
    </div>
  );
}
