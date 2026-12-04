import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Routes, Route } from "react-router";
import "./index.css";
import { LangProvider } from "./i18n";
import Layout from "./components/Layout";
import Home from "./pages/Home";
import Journey from "./pages/Journey";
import EnterPrice from "./pages/EnterPrice";
import Forecast from "./pages/Forecast";
import Traders from "./pages/Traders";
import About from "./pages/About";
import Compare from "./pages/Compare";
import FairBoard from "./pages/FairBoard";
import More from "./pages/More";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <LangProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="journey" element={<Journey />} />
            <Route path="enter" element={<EnterPrice />} />
            <Route path="forecast" element={<Forecast />} />
            <Route path="traders" element={<Traders />} />
            <Route path="about" element={<About />} />
            <Route path="compare" element={<Compare />} />
            <Route path="fair" element={<FairBoard />} />
            <Route path="more" element={<More />} />
            <Route path="*" element={<Home />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </LangProvider>
  </StrictMode>
);
