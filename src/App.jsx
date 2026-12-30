import { Route, Routes } from "react-router-dom";
import Layout from "./components/Layout";
import Home from "./pages/Home";
import Services from "./pages/Services";
import ProductPage from "./pages/ProductPage";
import Industries from "./pages/Industries";
import Process from "./pages/Process";
import Guides from "./pages/Guides";
import GuidePage from "./pages/GuidePage";
import CbmCalculator from "./pages/CbmCalculator";
import CartonBuilderPage from "./pages/CartonBuilderPage";
import About from "./pages/About";
import Contact from "./pages/Contact";
import NotFound from "./pages/NotFound";

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="services" element={<Services />} />
        <Route path="services/:slug" element={<ProductPage />} />
        <Route path="industries" element={<Industries />} />
        <Route path="process" element={<Process />} />
        <Route path="guides" element={<Guides />} />
        <Route path="guides/:slug" element={<GuidePage />} />
        <Route path="tools/carton-cbm" element={<CbmCalculator />} />
        <Route path="tools/carton-builder" element={<CartonBuilderPage />} />
        <Route path="about" element={<About />} />
        <Route path="contact" element={<Contact />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
