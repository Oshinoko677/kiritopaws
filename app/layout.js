import "./globals.css";
import Providers from "./providers";
import StoreFrame from "./components/StoreFrame";
import StoreNavigation from "./components/StoreNavigation";

export const metadata = {
  title: "KiritoPaws - Pet supplies and adoption",
  description: "Shop pet supplies and help pets find a loving home.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col">
        <Providers>
          <StoreNavigation>
            <StoreFrame>{children}</StoreFrame>
          </StoreNavigation>
        </Providers>
      </body>
    </html>
  );
}
