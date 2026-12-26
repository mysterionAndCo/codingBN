import { useEffect } from "react";
import { Routes, Route, useLocation } from "react-router";
import Header from "./components/Header.jsx";
import Footer from "./components/Footer.jsx";
import FieldGuide from "./pages/FieldGuide.jsx";
import PokemonPage from "./pages/PokemonPage.jsx";
import TeamBuilder from "./pages/TeamBuilder.jsx";
import Compare from "./pages/Compare.jsx";
import Quiz from "./pages/Quiz.jsx";
import NotFound from "./pages/NotFound.jsx";
import useTheme from "./hooks/useTheme.js";
import { TeamProvider } from "./hooks/useTeam.jsx";

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export default function App() {
  const { theme, toggleTheme } = useTheme();

  return (
    <TeamProvider>
      <a className="skip-link" href="#main">
        Skip to main content
      </a>
      <Header theme={theme} onToggleTheme={toggleTheme} />
      <main id="main" tabIndex={-1}>
        <ScrollToTop />
        <Routes>
          <Route path="/" element={<FieldGuide />} />
          <Route path="/pokemon/:id" element={<PokemonPage />} />
          <Route path="/team" element={<TeamBuilder />} />
          <Route path="/compare" element={<Compare />} />
          <Route path="/quiz" element={<Quiz />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
    </TeamProvider>
  );
}
