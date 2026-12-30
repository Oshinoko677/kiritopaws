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

export default function RootLayout({ children }) {
  return (
    <html lang="en">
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
