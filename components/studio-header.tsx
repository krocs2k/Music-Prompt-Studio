'use client';

import { Music, History, Heart, BookTemplate, Users, LogOut, UserCircle, Shield, Menu, X, ChevronDown, BookOpen } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { signOut, useSession } from 'next-auth/react';
import { toast } from 'sonner';
import { useState, useRef, useEffect } from 'react';
import ThemeSelector from './theme-selector';
import CoinBalance from './coin-balance';

export default function StudioHeader() {
  const pathname = usePathname();
  const { data: session } = useSession() || {};
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);

  const handleSignOut = async () => {
    try {
      await signOut({ callbackUrl: '/login' });
      toast.success('Signed out successfully');
    } catch (error) {
      toast.error('Failed to sign out');
    }
    setMobileMenuOpen(false);
    setUserMenuOpen(false);
  };

  // Close user menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const navItems = [
    { href: '/studio', icon: Music, label: 'Studio' },
    { href: '/history', icon: History, label: 'History' },
    { href: '/favorites', icon: Heart, label: 'Favorites' },
    { href: '/presets', icon: BookTemplate, label: 'Presets' },
    { href: '/community', icon: Users, label: 'Community' },
  ];

  return (
    <header className="sticky top-0 z-50 backdrop-blur-xl bg-card/95 border-b border-border shadow-sm">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 py-2">
        <div className="flex items-center justify-between gap-4">
          {/* Compact Logo */}
          <Link href="/studio" className="flex items-center gap-2 group min-w-0 flex-shrink-0">
            <div className="relative w-10 h-10 flex-shrink-0">
              <Image 
                src="/logo.png" 
                alt="Music Prompt Studio Logo" 
                fill
                className="object-contain"
                priority
              />
            </div>
            <div className="hidden sm:block min-w-0">
              <h1 className="text-base font-bold text-foreground truncate">
                Music Prompt Studio
              </h1>
              <p className="text-[10px] text-muted-foreground/80 truncate -mt-0.5">
                Powered by AudioCopilot.app
              </p>
            </div>
          </Link>

          {/* Desktop Navigation - Compact */}
          <nav className="hidden lg:flex items-center gap-1 flex-1 justify-center">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md transition-all ${
                    isActive
                      ? 'bg-primary/20 text-primary border border-primary/40'
                      : 'text-muted-foreground hover:text-foreground hover:bg-secondary border border-transparent'
                  }`}
                  title={item.label}
                >
                  <Icon className="w-4 h-4" />
                  <span className="text-sm">{item.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Desktop Right Side - Compact */}
          <div className="hidden lg:flex items-center gap-1.5 flex-shrink-0">
            <CoinBalance />
            <ThemeSelector />
            
            {/* User Menu Dropdown */}
            <div className="relative" ref={userMenuRef}>
              <button
                onClick={() => setUserMenuOpen(!userMenuOpen)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md transition-all ${
                  userMenuOpen
                    ? 'bg-primary/20 text-primary border border-primary/40'
                    : 'text-muted-foreground hover:text-foreground hover:bg-secondary border border-transparent'
                }`}
              >
                <UserCircle className="w-4 h-4" />
                <span className="text-sm max-w-[100px] truncate">
                  {session?.user?.name || 'Account'}
                </span>
                <ChevronDown className={`w-3 h-3 transition-transform ${userMenuOpen ? 'rotate-180' : ''}`} />
              </button>

              {/* Dropdown Menu */}
              {userMenuOpen && (
                <div className="absolute right-0 mt-1 w-48 py-1 bg-card border border-border rounded-lg shadow-lg">
                  <Link
                    href="/account"
                    onClick={() => setUserMenuOpen(false)}
                    className={`flex items-center gap-2 px-4 py-2 text-sm transition-colors ${
                      pathname === '/account'
                        ? 'bg-primary/10 text-primary'
                        : 'text-foreground hover:bg-secondary'
                    }`}
                  >
                    <UserCircle className="w-4 h-4" />
                    Account
                  </Link>
                  
                  {(session?.user as any)?.isAdmin && (
                    <Link
                      href="/admin"
                      onClick={() => setUserMenuOpen(false)}
                      className={`flex items-center gap-2 px-4 py-2 text-sm transition-colors ${
                        pathname === '/admin'
                          ? 'bg-primary/10 text-primary'
                          : 'text-foreground hover:bg-secondary'
                      }`}
                    >
                      <Shield className="w-4 h-4" />
                      Admin Panel
                    </Link>
                  )}
                  
                  <a
                    href="/USER_GUIDE_PROFESSIONAL.pdf"
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setUserMenuOpen(false)}
                    className="flex items-center gap-2 px-4 py-2 text-sm text-foreground hover:bg-secondary transition-colors"
                  >
                    <BookOpen className="w-4 h-4" />
                    Documentation
                  </a>
                  
                  <div className="my-1 border-t border-border" />
                  
                  <button
                    onClick={handleSignOut}
                    className="w-full flex items-center gap-2 px-4 py-2 text-sm text-muted-foreground hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors"
                  >
                    <LogOut className="w-4 h-4" />
                    Sign Out
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Mobile/Tablet Navigation */}
          <div className="flex lg:hidden items-center gap-2">
            <CoinBalance />
            <ThemeSelector />
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary transition-all touch-manipulation"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu Dropdown */}
        {mobileMenuOpen && (
          <div className="lg:hidden mt-3 pb-3 border-t border-border pt-3 space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-all touch-manipulation ${
                    isActive
                      ? 'bg-primary/20 text-primary border border-primary/40'
                      : 'text-muted-foreground hover:text-foreground hover:bg-secondary border border-transparent'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span className="text-sm font-medium">{item.label}</span>
                </Link>
              );
            })}
            
            <div className="my-2 border-t border-border" />
            
            <Link
              href="/account"
              onClick={() => setMobileMenuOpen(false)}
              className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-all touch-manipulation ${
                pathname === '/account'
                  ? 'bg-primary/20 text-primary border border-primary/40'
                  : 'text-muted-foreground hover:text-foreground hover:bg-secondary border border-transparent'
              }`}
            >
              <UserCircle className="w-5 h-5" />
              <span className="text-sm font-medium">Account</span>
            </Link>
            
            {(session?.user as any)?.isAdmin && (
              <Link
                href="/admin"
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-all touch-manipulation ${
                  pathname === '/admin'
                    ? 'bg-primary/20 text-primary border border-primary/40'
                    : 'text-muted-foreground hover:text-foreground hover:bg-secondary border border-transparent'
                }`}
              >
                <Shield className="w-5 h-5" />
                <span className="text-sm font-medium">Admin Panel</span>
              </Link>
            )}
            
            <a
              href="/USER_GUIDE_PROFESSIONAL.pdf"
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-3 px-3 py-2 rounded-lg transition-all touch-manipulation text-muted-foreground hover:text-foreground hover:bg-secondary border border-transparent"
            >
              <BookOpen className="w-5 h-5" />
              <span className="text-sm font-medium">Documentation</span>
            </a>
            
            <button
              onClick={handleSignOut}
              className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-muted-foreground hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 border border-transparent transition-all touch-manipulation"
            >
              <LogOut className="w-5 h-5" />
              <span className="text-sm font-medium">Sign Out</span>
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
