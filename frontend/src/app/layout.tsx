import type { Metadata } from 'next';
import { Cormorant_Garamond, Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';
import { CartProvider } from '@/context/CartContext';
import { CustomerAuthProvider } from '@/context/CustomerAuthContext';
import { SmoothScroll } from '@/components/SmoothScroll';
import { Preloader } from '@/components/Preloader';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { CartDrawer } from '@/components/CartDrawer';

const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  style: ['normal', 'italic'],
  variable: '--font-cormorant',
  display: 'swap',
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-jakarta',
  display: 'swap',
});

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'RUCHULU — A Taste of Andhra',
    template: '%s | RUCHULU — A Taste of Andhra',
  },
  description:
    'From the Godavari to Rayalaseema, Every Dish Tells a Story. Immersive 3D Andhra restaurant experience celebrating regional kitchens, banana-leaf feasts, coastal seafood, and Telugu hospitality.',
  keywords: [
    'RUCHULU',
    'Andhra restaurant',
    'A Taste of Andhra',
    'Coastal Andhra food',
    'Godavari cuisine',
    'Gongura Mutton',
    'Nellore Chepala Pulusu',
    'Andhra Meals',
    'Rayalaseema cuisine',
    'Pootharekulu',
  ],
  openGraph: {
    title: 'RUCHULU — A Taste of Andhra',
    description:
      'From the Godavari to Rayalaseema, Every Dish Tells a Story. Experience interactive 3D Andhra dining, explore five regional kitchens, reserve a table, or order online.',
    type: 'website',
    locale: 'en_IN',
    url: SITE_URL,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${cormorant.variable} ${jakarta.variable}`}>
      <body className="bg-[#E5E8CE] text-[#292E27] antialiased selection:bg-[#789575]/30 selection:text-[#292E27]">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[120] focus:rounded-full focus:bg-[#354A35] focus:px-5 focus:py-2.5 focus:text-xs focus:font-semibold focus:uppercase focus:tracking-widest focus:text-[#E5E8CE]"
        >
          Skip to main content
        </a>
        <SmoothScroll>
          <CustomerAuthProvider>
            <CartProvider>
              <Preloader />
              <Navbar />
              <main id="main-content" className="min-h-screen">
                {children}
              </main>
              <Footer />
              <CartDrawer />
            </CartProvider>
          </CustomerAuthProvider>
        </SmoothScroll>
      </body>
    </html>
  );
}
