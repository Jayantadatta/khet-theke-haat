import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Routes, Route } from "react-router";
import "./index.css";
import { LangProvider } from "./i18n";
import { AppProvider } from "./state";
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
import Bot from "./pages/Bot";
import Calculator from "./pages/Calculator";
import Heatmap from "./pages/Heatmap";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Reports from "./pages/Reports";
import Premium from "./pages/Premium";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <LangProvider>
      <AppProvider>
        <BrowserRouter>
          <Routes>
            <Route element={<Layout />}>
              <Route index element={<Home />} />
              <Route path="bot" element={<Bot />} />
              <Route path="journey" element={<Journey />} />
              <Route path="compare" element={<Compare />} />
              <Route path="calculator" element={<Calculator />} />
              <Route path="enter" element={<EnterPrice />} />
              <Route path="forecast" element={<Forecast />} />
              <Route path="heatmap" element={<Heatmap />} />
              <Route path="fair" element={<FairBoard />} />
              <Route path="traders" element={<Traders />} />
              <Route path="reports" element={<Reports />} />
              <Route path="premium" element={<Premium />} />
              <Route path="dashboard" element={<Dashboard />} />
              <Route path="login" element={<Login />} />
              <Route path="about" element={<About />} />
              <Route path="more" element={<More />} />
              <Route path="*" element={<Home />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </AppProvider>
    </LangProvider>
  </StrictMode>
);
