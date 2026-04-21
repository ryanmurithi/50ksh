import type { Metadata } from "next";
import "./globals.css";
import { ThemeProvider } from "./lib/theme";
import { AuthProvider } from "./lib/auth";
import { Navbar } from "./components/ui/Navbar";

export const metadata: Metadata = {
  title: "ForecastKE – Kenya's Prediction Hub",
  description: "Predict outcomes of future events using virtual points. No real money.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen bg-background text-foreground antialiased pb-16 md:pb-0">
        <ThemeProvider>
          <AuthProvider>
            <Navbar />
            <main className="container mx-auto px-4 py-6">{children}</main>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
