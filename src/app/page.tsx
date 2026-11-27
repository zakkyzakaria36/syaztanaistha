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
import { getPortfolioImages } from "@/lib/portfolio";

export const revalidate = 60;

export default async function HomePage() {
  const images = await getPortfolioImages();

  return (
    <>
      <Preloader />
      <Navbar />
      <main>
        <Hero />
        <Marquee />
        <Gallery images={images} />
        <About />
        <Services />
        <WorkProcess />
        <FAQ />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
