import { HomePage } from "./components/HomePage";
import { M400L3HomeHero } from "./components/m400-l3/M400L3HomeHero";

export default function Home() {
  return <HomePage hero={<M400L3HomeHero />} />;
}
