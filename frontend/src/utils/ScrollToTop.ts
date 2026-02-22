// src/utils/ScrollToTop.tsx
import { useEffect } from "react";
import { useLocation } from "react-router-dom";

const ScrollToTop = () => {
  const { pathname } = useLocation();

  console.log("ScrollToTop loaded"); // ⬅️ should run on every route change

  useEffect(() => {
    console.log("Route changed to:", pathname);

    setTimeout(() => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }, 50);
  }, [pathname]);

  return null;
};

export default ScrollToTop;
