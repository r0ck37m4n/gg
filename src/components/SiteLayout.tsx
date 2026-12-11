import React, { useState } from 'react';
import {
  Heart,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Moon,
  Search,
  ShieldCheck,
  ShoppingBag,
  Sun,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { Button, DropdownMenu, DropdownTriggerButton } from './ui/Primitives';
import { cn } from '../lib/utils';

export const SiteHeader: React.FC = () => {
  const {
    route,
    navigate,
    cartTotals,
    favorites,
    currentUser,
    switchDemoRole,
    logout,
    theme,
    toggleTheme,
    conversations,
  } = useStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const unreadCount = conversations.reduce(
    (sum, c) => sum + (currentUser?.role === 'admin' ? c.unreadForAdmin : c.unreadForBuyer),
    0
  );

  const navLinks = [
    { label: 'Explore', path: '/explore' },
    { label: 'Collections', path: '/collections' },
    { label: 'About', path: '/about' },
    { label: 'FAQ', path: '/faq' },
    { label: 'Contact', path: '/contact' },
  ];

  const handleNav = (path: string) => {
    setMobileMenuOpen(false);
    navigate(path);
  };

  return (
    <header className="sticky top-0 z-30 h-16 bg-[#FFFFFF]/95 dark:bg-[#0F0F0E]/95 backdrop-blur-sm border-b border-[#E5E5E5] dark:border-[#262624]">
      <div className="max-w-[1280px] mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            handleNav('/');
          }}
          className="font-display text-lg font-bold tracking-tight text-[#171717] dark:text-[#F5F5F4] whitespace-nowrap shrink-0"
        >
          LogoStore
        </a>

        {/* Zone 2: 5 concise single-line text nav links */}
        <nav className="hidden md:flex items-center gap-7" aria-label="Primary navigation">
          {navLinks.map((item) => {
            const active = route === item.path || (item.path !== '/' && route.startsWith(item.path));
            return (
              <a
                key={item.path}
                href={item.path}
                onClick={(e) => {
                  e.preventDefault();
                  handleNav(item.path);
                }}
                className={cn(
                  'text-sm font-medium whitespace-nowrap shrink-0 transition-colors hover:text-[#171717] dark:hover:text-[#F5F5F4]',
                  active
                    ? 'text-[#171717] dark:text-[#F5F5F4] underline underline-offset-8 decoration-[#FA6D45] decoration-2'
                    : 'text-[#737373] dark:text-[#A3A3A3]'
                )}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Primary Action & Utility Cluster */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => handleNav('/explore')}
            aria-label="Search logos"
            className="hidden sm:inline-flex items-center justify-center w-9 h-9 rounded-lg text-[#737373] hover:text-[#171717] hover:bg-[#F8F8F7] dark:text-[#A3A3A3] dark:hover:text-[#F5F5F4] dark:hover:bg-[#1F1F1D] cursor-pointer"
          >
            <Search className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            className="inline-flex items-center justify-center w-9 h-9 rounded-lg text-[#737373] hover:text-[#171717] hover:bg-[#F8F8F7] dark:text-[#A3A3A3] dark:hover:text-[#F5F5F4] dark:hover:bg-[#1F1F1D] cursor-pointer"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={() => handleNav('/cart')}
            aria-label={`Shopping cart (${cartTotals.lineCount} items)`}
            data-testid="header-cart-btn"
            className="relative inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-[#E5E5E5] dark:border-[#2E2E2B] text-xs font-medium text-[#171717] dark:text-[#F5F5F4] hover:bg-[#F8F8F7] dark:hover:bg-[#1F1F1D] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ShoppingBag className="w-4 h-4" />
            <span>Cart</span>
            <span
              className={cn(
                'tabular-nums font-semibold',
                cartTotals.lineCount > 0 ? 'text-[#FA6D45]' : 'text-[#737373]'
              )}
            >
              ({cartTotals.lineCount})
            </span>
          </button>

          <div className="hidden sm:block">
            {currentUser ? (
              <DropdownMenu
                trigger={
                  <DropdownTriggerButton
                    label={currentUser.role === 'admin' ? 'Admin Studio' : currentUser.name.split(' ')[0]}
                    initials={currentUser.avatarInitials}
                  />
                }
              >
                {(close) => (
                  <div className="px-1.5 space-y-0.5">
                    <div className="px-2.5 py-2 border-b border-[#E5E5E5] dark:border-[#262624]">
                      <p className="text-xs font-semibold text-[#171717] dark:text-[#F5F5F4] truncate">
                        {currentUser.name}
                      </p>
                      <p className="text-[11px] text-[#737373] truncate">{currentUser.email}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        close();
                        navigate('/dashboard');
                      }}
                      className="w-full flex items-center gap-2.5 px-2.5 py-2 text-xs text-[#171717] dark:text-[#F5F5F4] hover:bg-[#F8F8F7] dark:hover:bg-[#262624] rounded-lg cursor-pointer"
                    >
                      <LayoutDashboard className="w-3.5 h-3.5 text-[#737373]" />
                      Buyer Dashboard
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        close();
                        navigate('/dashboard/favorites');
                      }}
                      className="w-full flex items-center justify-between px-2.5 py-2 text-xs text-[#171717] dark:text-[#F5F5F4] hover:bg-[#F8F8F7] dark:hover:bg-[#262624] rounded-lg cursor-pointer"
                    >
                      <span className="flex items-center gap-2.5">
                        <Heart className="w-3.5 h-3.5 text-[#737373]" />
                        Favorites
                      </span>
                      <span className="text-[11px] text-[#737373] tabular-nums">{favorites.length}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        close();
                        navigate(currentUser.role === 'admin' ? '/admin/messages' : '/dashboard/messages');
                      }}
                      className="w-full flex items-center justify-between px-2.5 py-2 text-xs text-[#171717] dark:text-[#F5F5F4] hover:bg-[#F8F8F7] dark:hover:bg-[#262624] rounded-lg cursor-pointer"
                    >
                      <span className="flex items-center gap-2.5">
                        <MessageSquare className="w-3.5 h-3.5 text-[#737373]" />
                        Messages
                      </span>
                      {unreadCount > 0 && (
                        <span className="text-[11px] font-semibold text-[#FA6D45] tabular-nums">
                          {unreadCount} new
                        </span>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        close();
                        if (currentUser.role !== 'admin') switchDemoRole('admin');
                        navigate('/admin');
                      }}
                      className="w-full flex items-center gap-2.5 px-2.5 py-2 text-xs text-[#171717] dark:text-[#F5F5F4] hover:bg-[#F8F8F7] dark:hover:bg-[#262624] rounded-lg cursor-pointer"
                    >
                      <ShieldCheck className="w-3.5 h-3.5 text-[#FA6D45]" />
                      Owner Admin Console
                    </button>
                    <div className="pt-1 mt-1 border-t border-[#E5E5E5] dark:border-[#262624]">
                      <button
                        type="button"
                        onClick={() => {
                          close();
                          switchDemoRole(currentUser.role === 'admin' ? 'buyer' : 'admin');
                        }}
                        className="w-full text-left px-2.5 py-1.5 text-[11px] text-[#737373] hover:text-[#171717] dark:hover:text-[#F5F5F4] hover:bg-[#F8F8F7] dark:hover:bg-[#262624] rounded-lg cursor-pointer"
                      >
                        Switch to {currentUser.role === 'admin' ? 'Buyer Demo' : 'Owner Demo'}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          close();
                          logout();
                          navigate('/');
                        }}
                        className="w-full flex items-center gap-2.5 px-2.5 py-2 text-xs text-[#DC2626] hover:bg-[#DC2626]/5 rounded-lg cursor-pointer"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        Sign out
                      </button>
                    </div>
                  </div>
                )}
              </DropdownMenu>
            ) : (
              <Button size="sm" variant="primary" onClick={() => handleNav('/auth/login')}>
                Sign in
              </Button>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="md:hidden inline-flex items-center justify-center w-9 h-9 rounded-lg border border-[#E5E5E5] dark:border-[#2E2E2B] text-[#171717] dark:text-[#F5F5F4] cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-[#FFFFFF] dark:bg-[#0F0F0E] border-b border-[#E5E5E5] dark:border-[#262624] px-4 py-4 space-y-2 shadow-lg">
          {navLinks.map((item) => (
            <button
              key={item.path}
              type="button"
              onClick={() => handleNav(item.path)}
              className="block w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-[#171717] dark:text-[#F5F5F4] hover:bg-[#F8F8F7] dark:hover:bg-[#171716]"
            >
              {item.label}
            </button>
          ))}
          <div className="pt-2 border-t border-[#E5E5E5] dark:border-[#262624] grid grid-cols-2 gap-2">
            <Button variant="outline" size="sm" onClick={() => handleNav('/dashboard')}>
              Buyer Dashboard
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                if (currentUser?.role !== 'admin') switchDemoRole('admin');
                handleNav('/admin');
              }}
            >
              Admin Console
            </Button>
          </div>
          {!currentUser && (
            <Button variant="primary" size="sm" className="w-full" onClick={() => handleNav('/auth/login')}>
              Sign in
            </Button>
          )}
        </div>
      )}
    </header>
  );
};

export const SiteFooter: React.FC = () => {
  const { navigate, categories, switchDemoRole } = useStore();

  return (
    <footer className="border-t border-[#E5E5E5] dark:border-[#262624] bg-[#F8F8F7] dark:bg-[#141413]">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
          <div className="md:col-span-4">
            <span className="font-display text-lg font-bold text-[#171717] dark:text-[#F5F5F4]">
              LogoStore
            </span>
            <p className="mt-3 text-sm text-[#737373] dark:text-[#A3A3A3] max-w-xs leading-relaxed">
              Independent identity studio offering ready-to-launch vector logo marks with transparent exclusive and commercial licensing.
            </p>
          </div>

          <div className="md:col-span-2 space-y-2.5">
            <h3 className="text-xs font-semibold text-[#171717] dark:text-[#F5F5F4]">Marketplace</h3>
            <ul className="space-y-2 text-sm text-[#737373] dark:text-[#A3A3A3]">
              <li>
                <button type="button" onClick={() => navigate('/explore')} className="hover:text-[#171717] dark:hover:text-[#F5F5F4] cursor-pointer">
                  Explore Logos
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('/collections')} className="hover:text-[#171717] dark:hover:text-[#F5F5F4] cursor-pointer">
                  Collections
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('/about')} className="hover:text-[#171717] dark:hover:text-[#F5F5F4] cursor-pointer">
                  Studio Standards
                </button>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3 space-y-2.5">
            <h3 className="text-xs font-semibold text-[#171717] dark:text-[#F5F5F4]">Categories</h3>
            <ul className="space-y-2 text-sm text-[#737373] dark:text-[#A3A3A3]">
              {categories.slice(0, 4).map((cat) => (
                <li key={cat.id}>
                  <button
                    type="button"
                    onClick={() => navigate(`/categories/${cat.slug}`)}
                    className="hover:text-[#171717] dark:hover:text-[#F5F5F4] cursor-pointer"
                  >
                    {cat.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-3 space-y-2.5">
            <h3 className="text-xs font-semibold text-[#171717] dark:text-[#F5F5F4]">Account & Support</h3>
            <ul className="space-y-2 text-sm text-[#737373] dark:text-[#A3A3A3]">
              <li>
                <button type="button" onClick={() => navigate('/faq')} className="hover:text-[#171717] dark:hover:text-[#F5F5F4] cursor-pointer">
                  Licensing & FAQ
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('/contact')} className="hover:text-[#171717] dark:hover:text-[#F5F5F4] cursor-pointer">
                  Contact Studio
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('/dashboard')} className="hover:text-[#171717] dark:hover:text-[#F5F5F4] cursor-pointer">
                  Buyer Dashboard
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => {
                    switchDemoRole('admin');
                    navigate('/admin');
                  }}
                  className="hover:text-[#171717] dark:hover:text-[#F5F5F4] cursor-pointer"
                >
                  Store Owner Admin
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-[#E5E5E5] dark:border-[#262624] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#737373] dark:text-[#A3A3A3]">
          <span>© 2026 LogoStore Identity Studio. All rights reserved.</span>
          <span>Single-studio catalog · Prices in USD · Instant AI / EPS / SVG / PDF delivery</span>
        </div>
      </div>
    </footer>
  );
};
