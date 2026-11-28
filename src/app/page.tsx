import { Preloader } from "@/components/Preloader";
import { Navbar } from "@/components/Navbar";
import { Hero } from "@/components/Hero";
import { Marquee } from "@/components/Marquee";
import { Gallery } from "@/components/Gallery";
import { About } from "@/components/About";
import { Services } from "@/components/Services";
import { WorkProcess } from "@/components/WorkProcess";
import { FAQ } from "@/components/FAQ";
import { Contact } from "@/components/Contact";
import { Footer } from "@/components/Footer";
import { getPortfolioImages, getSiteSettings } from "@/lib/portfolio";

export const revalidate = 60;

export default async function HomePage() {
  const [images, settings] = await Promise.all([
    getPortfolioImages(),
    getSiteSettings(),
  ]);

  return (
    <>
      <Preloader />
      <Navbar content={settings} />
      <main>
        <Hero content={settings} />
        <Marquee />
        <Gallery images={images} />
        <About content={settings} />
        <Services content={settings} />
        <WorkProcess content={settings} />
        <FAQ content={settings} />
        <Contact content={settings} />
      </main>
      <Footer content={settings} />
    </>
  );
}
