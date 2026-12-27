import { Booking } from './components/Booking';
import { Hero } from './components/Hero';
import { Preparation } from './components/Preparation';
import { Resilience } from './components/Resilience';
import { SiteFooter } from './components/SiteFooter';

export function App() {
  return (
    <>
      <Hero />
      <main>
        <Booking />
        <Preparation />
        <Resilience />
      </main>
      <SiteFooter />
    </>
  );
}
