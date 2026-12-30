import React from 'react';
import Link from 'next/link';
import { Clock, MapPin, Phone, Mail } from 'lucide-react';
import { BrandMark } from './BrandMark';

export function Footer() {
  return (
    <footer className="relative overflow-hidden bg-[#354A35] text-[#E5E8CE]">
      <div className="mx-auto max-w-7xl px-6 py-16 sm:px-8 lg:py-20">
        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <BrandMark className="h-10 w-10" color="#E5E8CE" />
              <div>
                <p className="font-display text-3xl tracking-[0.18em] text-[#FFFFFF]">RUCHULU</p>
                <p className="text-[10px] uppercase tracking-[0.28em] text-[#E5E8CE]/80">
                  A Taste of Andhra
                </p>
              </div>
            </div>
            <p className="max-w-xs text-sm leading-relaxed text-[#E5E8CE]/82">
              From the Godavari to Rayalaseema, every dish tells a story of hearth, spice, and timeless Telugu hospitality.
            </p>
            <p className="text-[11px] uppercase tracking-[0.18em] text-[#E5E8CE]/65">
              Sample preview &bull; Editable prices
            </p>
          </div>

          <div>
            <h3 className="font-display mb-4 text-xl text-[#FFFFFF]">Explore</h3>
            <ul className="space-y-2.5 text-sm text-[#E5E8CE]/85">
              {[
                { href: '/menu', label: 'Our Menu' },
                { href: '/regions', label: 'Regional Kitchens' },
                { href: '/story', label: 'Our Story' },
                { href: '/gallery', label: 'Gallery' },
                { href: '/order', label: 'Online Ordering' },
                { href: '/reservations', label: 'Reservations' },
                { href: '/admin', label: 'Admin Dashboard' },
              ].map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="transition-colors hover:text-[#FFFFFF]">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-display mb-4 text-xl text-[#FFFFFF]">Five Kitchens</h3>
            <ul className="space-y-2.5 text-sm text-[#E5E8CE]/85">
              {['Coastal Andhra', 'Godavari', 'Krishna-Guntur', 'Rayalaseema', 'North Andhra'].map(
                (region) => (
                  <li key={region}>
                    <Link
                      href={`/menu?region=${encodeURIComponent(region)}`}
                      className="transition-colors hover:text-[#FFFFFF]"
                    >
                      {region}
                    </Link>
                  </li>
                )
              )}
            </ul>
          </div>

          <div className="space-y-4">
            <h3 className="font-display mb-4 text-xl text-[#FFFFFF]">Visit Us</h3>
            <div className="space-y-3 text-sm text-[#E5E8CE]/85">
              <p className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#E5E8CE]" />
                <span>Road No. 36, Jubilee Hills, Hyderabad (Sample Location)</span>
              </p>
              <p className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-[#E5E8CE]" />
                <span>+91 40 2355 0108 (Sample)</span>
              </p>
              <p className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-[#E5E8CE]" />
                <span>namaskaram@ruchulu.example</span>
              </p>
              <p className="flex items-start gap-2.5">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#E5E8CE]" />
                <span>Daily: 7:30 AM – 10:30 AM &bull; 12:00 PM – 10:30 PM</span>
              </p>
            </div>
          </div>
        </div>

        <div className="sage-divider-light mt-14 mb-6" />
        <div className="flex flex-col items-center justify-between gap-3 text-xs text-[#E5E8CE]/70 sm:flex-row">
          <p>&copy; {new Date().getFullYear()} RUCHULU — A Taste of Andhra. All rights reserved.</p>
          <p>Built with Three.js, Next.js &amp; MongoDB Atlas readiness</p>
        </div>
      </div>
    </footer>
  );
}
