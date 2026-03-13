import { useEffect, useState } from 'react';
import { DumbbellIcon, Menu, X, User as UserIcon } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const { user, profile } = useAuth();
  const location = useLocation();
  const isHome = location.pathname === '/';

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 50) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  const scrollToSection = (id: string) => {
    if (!isHome) return;
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({
        behavior: 'smooth'
      });
      setIsMenuOpen(false);
    }
  };

  return (
    <header
      className={`fixed top-0 left-0 w-full z-50 transition-all duration-300 ${isScrolled || !isHome ? 'bg-black/90 shadow-lg backdrop-blur-sm px-2' : 'bg-transparent px-2'}`}>

      <div className="container mx-auto py-4 flex justify-between items-center">
        <Link to="/" className="flex items-center">
          <DumbbellIcon className="h-8 w-8 text-amber-500" />
          <span className="ml-2 text-xl font-bold bg-gradient-to-r from-amber-500 to-orange-600 bg-clip-text text-transparent">
            MBX FITNESS
          </span>
        </Link>
        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center space-x-6">
          {isHome && [
            'home',
            'facility',
            'services',
            'pricing',
            'contact'].
            map((item) =>
              <button
                key={item}
                onClick={() => scrollToSection(item)}
                className="text-gray-300 hover:text-amber-500 transition-colors uppercase text-sm font-medium tracking-wider">
                {item}
              </button>
            )}

          {user ? (
            <Link
              to="/dashboard"
              className="flex items-center gap-2 bg-gray-800 text-white px-4 py-2 rounded-lg border border-gray-700 hover:bg-gray-700 transition-all font-bold text-sm uppercase tracking-wider"
            >
              <UserIcon size={16} className="text-amber-500" />
              {profile?.full_name?.split(' ')[0] || 'Dashboard'}
            </Link>
          ) : (
            <div className="flex items-center space-x-4">
              <Link to="/login" className="text-gray-300 hover:text-amber-500 transition-colors uppercase text-sm font-bold tracking-wider">
                Login
              </Link>
              <button
                onClick={() => scrollToSection('pricing')}
                className="bg-gradient-to-r from-amber-500 to-orange-600 text-white px-5 py-2 rounded uppercase text-sm font-bold tracking-wider hover:from-amber-600 hover:to-orange-700 transition-all"
              >
                Join Now
              </button>
            </div>
          )}
        </nav>
        {/* Mobile menu button */}
        <button
          className="md:hidden text-gray-300 hover:text-amber-500 p-2"
          onClick={() => setIsMenuOpen(!isMenuOpen)}>
          {isMenuOpen ? <X size={28} /> : <Menu size={28} />}
        </button>
      </div>

      {/* Mobile Navigation - Animated Overlay */}
      <div className={`fixed inset-0 bg-black/95 backdrop-blur-lg z-40 transition-transform duration-300 md:hidden ${isMenuOpen ? 'translate-x-0' : 'translate-x-full'}`}>
        <div className="flex flex-col h-full items-center justify-center space-y-8 p-6">
          <button className="absolute top-6 right-6 text-gray-400" onClick={() => setIsMenuOpen(false)}>
            <X size={32} />
          </button>

          {isHome && [
            'home',
            'facility',
            'services',
            'pricing',
            'contact'].
            map((item) =>
              <button
                key={item}
                onClick={() => scrollToSection(item)}
                className="text-2xl text-white font-bold uppercase tracking-widest hover:text-amber-500">
                {item}
              </button>
            )}

          <div className="pt-8 w-full flex flex-col items-center space-y-4">
            {user ? (
              <Link
                to="/dashboard"
                onClick={() => setIsMenuOpen(false)}
                className="w-full max-w-xs text-center bg-gray-800 text-white py-4 rounded-xl font-bold uppercase tracking-wider border border-gray-700"
              >
                Go to Dashboard
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  onClick={() => setIsMenuOpen(false)}
                  className="w-full max-w-xs text-center text-white py-4 font-bold uppercase tracking-wider border-b border-gray-800"
                >
                  Member Login
                </Link>
                <button
                  onClick={() => scrollToSection('pricing')}
                  className="w-full max-w-xs bg-gradient-to-r from-amber-500 to-orange-600 text-white py-4 rounded-xl font-bold uppercase tracking-wider"
                >
                  Join the Elite
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </header>);
};