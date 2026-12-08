import React, { useEffect, useState } from "react";
import { continueRender, delayRender, staticFile } from "remotion";

const WEIGHTS: [string, number][] = [
  ["Poppins-Regular.ttf", 400],
  ["Poppins-Medium.ttf", 500],
  ["Poppins-SemiBold.ttf", 600],
  ["Poppins-Bold.ttf", 700],
  ["Poppins-ExtraBold.ttf", 800],
  ["Poppins-Black.ttf", 900],
];

const FONT_CSS = WEIGHTS.map(
  ([file, weight]) => `@font-face {
  font-family: 'Poppins';
  src: url('${staticFile(`fonts/${file}`)}') format('truetype');
  font-weight: ${weight};
  font-style: normal;
  font-display: block;
}`,
).join("\n");

/**
 * Blocks rendering until Poppins is available across all weights (400 - 900).
 * The project's Remotion `public/fonts/` folder should contain the Poppins family.
 */
export const FontGate: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [ready, setReady] = useState(false);
  const [handle] = useState(() => delayRender("Loading Poppins weights"));

  useEffect(() => {
    const style = document.createElement("style");
    style.textContent = FONT_CSS;
    document.head.appendChild(style);
    const loads = WEIGHTS.map(([, weight]) => document.fonts.load(`${weight} 40px Poppins`));
    Promise.all([...loads, document.fonts.ready])
      .then(() => {
        setReady(true);
        continueRender(handle);
      })
      .catch(() => {
        setReady(true);
        continueRender(handle);
      });
    return () => style.remove();
  }, [handle]);

  return ready ? <>{children}</> : null;
};
