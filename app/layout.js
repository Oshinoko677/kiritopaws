import "./globals.css";
import Providers from "./providers";
import HideLinkPreview from "./components/HideLinkPreview";
import Feedback from "./components/Feedback";
import StoreFrame from "./components/StoreFrame";
import StoreNavigation from "./components/StoreNavigation";
import { SITE_URL } from "./lib/site";

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "KiritoPaws - Pet supplies and adoption", template: "%s | KiritoPaws" },
  description: "Shop pet supplies and help pets find a loving home.",
};

// Sets the theme before the first paint: the saved choice, or else the device setting
const THEME_SCRIPT = `(function () {
  var saved;
  try { saved = localStorage.getItem("kiritopaws_theme"); } catch (e) {}
  var dark = saved ? saved === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
  document.documentElement.dataset.theme = dark ? "dark" : "light";
})()`;

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className="min-h-screen flex flex-col">
        <HideLinkPreview />
        <Providers>
          <StoreNavigation>
            <Feedback><StoreFrame>{children}</StoreFrame></Feedback>
          </StoreNavigation>
        </Providers>
      </body>
    </html>
  );
}
