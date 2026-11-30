import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import Guangdang from "./app/Guangdang";
import "./app/guangdang.css";
import "./app/cyber.css";
import "./app/mobile-first.css";
import "./app/product-pages.css";
import "./app/editorial-pages.css";
import "./app/lightfield.css";
import "./app/cinema-theme.css";
import "./app/cinema-home.css";
import "./app/cinema-typography.css";
import "./app/mobile-editorial.css";
import "./app/ui-polish.css";
import "./app/color-themes.css";
import "./app/product-experience.css";
import "./app/experience-center.css";
import "./app/consultation-pages.css";
import "./app/b2b-refinement.css";
import "./app/apple-editorial.css";
import "./app/scenario-plans.css";
import "./app/brand-mobile-story.css";
import "./app/soft-ui.css";
import "./app/soft-scenarios.css";
import "./app/product-journey.css";
import "./app/case-story.css";
import "./app/case-experience.css";
import "./app/my-space.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Guangdang />
  </StrictMode>,
);
