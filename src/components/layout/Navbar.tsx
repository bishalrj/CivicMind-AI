'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const NAV_ITEMS = [
  { name: 'Home', href: '/' },
  { name: 'Dashboard', href: '/dashboard' },
  { name: 'Map', href: '/map' },
  { name: 'Impact', href: '/impact' },
  { name: 'Leaderboard', href: '/leaderboard' },
] as const;

export function Navbar() {
  const pathname = usePathname();

  return (
    <nav className="w-full border-b border-[#222222] bg-[#000000]/80 backdrop-blur-md sticky top-0 z-50">
      <div className="max-w-[1200px] mx-auto px-6 h-20 flex items-center justify-between">
        <Link href="/" prefetch={true} className="text-xl font-bold tracking-tighter text-white uppercase flex items-center gap-2">
          <span className="w-2 h-2 bg-white inline-block"></span>
          CIVICMIND AI
        </Link>
        <div className="hidden md:flex items-center gap-8 text-sm">
          {NAV_ITEMS.map((item) => {
            const isActive = item.href === '/' 
              ? pathname === '/' 
              : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                prefetch={true}
                className={`relative py-1 transition-all duration-200 ${
                  isActive
                    ? 'text-white opacity-100 font-medium after:absolute after:bottom-0 after:left-0 after:w-full after:h-[2px] after:bg-white after:transition-all after:duration-200'
                    : 'text-[#888888] opacity-80 hover:text-white hover:opacity-100 after:absolute after:bottom-0 after:left-0 after:w-0 after:h-[2px] after:bg-white hover:after:w-full after:transition-all after:duration-200'
                }`}
              >
                {item.name}
              </Link>
            );
          })}
        </div>
        <Link 
          href="/report" 
          prefetch={true}
          className={`border px-5 py-2.5 text-xs tracking-widest uppercase transition-all duration-200 font-bold ${
            pathname === '/report'
              ? 'border-white text-white bg-white/10 shadow-[0_0_15px_rgba(255,255,255,0.15)]'
              : 'border-[#222222] hover:border-white text-white bg-transparent'
          }`}
        >
          Report Issue
        </Link>
      </div>
    </nav>
  );
}

