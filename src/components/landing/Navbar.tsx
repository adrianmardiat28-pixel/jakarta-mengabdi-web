import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { Heart, Menu, User, LogOut, LayoutDashboard } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

export function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const { user, isAdmin, signOut } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  const navLinks = [
    { label: 'Beranda', href: '/' },
    { label: 'Program', href: '#pilar' },
    { label: 'Donasi', href: '#donasi' },
    { label: 'Kontak', href: '#kontak' },
  ];

  return (
    <header 
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 bg-[#8B4513] text-white ${
        isScrolled 
          ? 'backdrop-blur-md shadow-soft py-3' 
          : 'py-5'
      }`}
    >
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2">
            <img src="/logo.png" alt="Jakarta Mengabdi" className="w-8 h-8 object-contain" />
            <span className="font-display text-xl font-bold transition-colors text-white">
              Jakarta Mengabdi
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                className={`text-sm font-medium transition-colors text-white hover:text-yellow-200`}
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* Auth Buttons / User Menu */}
          <div className="hidden md:flex items-center gap-4">
            {user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button 
                    variant="outline" 
                    className={`gap-2 ${
                      isScrolled 
                        ? 'border-border' 
                        : 'border-secondary-foreground/30 text-secondary-foreground hover:bg-secondary-foreground/10'
                    }`}
                  >
                    <User className="w-4 h-4" />
                    {user.email?.split('@')[0]}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                  <DropdownMenuItem onClick={() => navigate('/dashboard')}>
                    <LayoutDashboard className="w-4 h-4 mr-2" />
                    Dashboard
                  </DropdownMenuItem>
                  {isAdmin && (
                    <DropdownMenuItem onClick={() => navigate('/admin')}>
                      <LayoutDashboard className="w-4 h-4 mr-2" />
                      Admin Panel
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleSignOut} className="text-destructive">
                    <LogOut className="w-4 h-4 mr-2" />
                    Keluar
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <>
                <Button 
                  variant="ghost" 
                  onClick={() => navigate('/auth')}
                  className={isScrolled ? '' : 'text-secondary-foreground hover:bg-secondary-foreground/10'}
                >
                  Masuk
                </Button>
                <Button 
                  onClick={() => navigate('/auth?mode=signup')}
                  className="bg-secondary hover:bg-orange-dark text-secondary-foreground"
                >
                  Daftar
                </Button>
              </>
            )}
          </div>

          {/* Mobile Menu */}
          <Sheet open={isOpen} onOpenChange={setIsOpen}>
            <SheetTrigger asChild className="md:hidden">
                <Button variant="ghost" size="icon" className="text-white">
                <Menu className="w-6 h-6" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-80">
              <div className="flex flex-col gap-6 mt-8">
                {navLinks.map((link) => (
                  <a
                    key={link.label}
                    href={link.href}
                    onClick={() => setIsOpen(false)}
                    className="text-lg font-medium text-white hover:text-yellow-200 transition-colors"
                  >
                    {link.label}
                  </a>
                ))}
                
                <div className="border-t pt-6 space-y-4">
                  {user ? (
                    <>
                      <Button 
                        variant="outline" 
                        className="w-full justify-start"
                        onClick={() => { navigate('/dashboard'); setIsOpen(false); }}
                      >
                        <LayoutDashboard className="w-4 h-4 mr-2" />
                        Dashboard
                      </Button>
                      {isAdmin && (
                        <Button 
                          variant="outline" 
                          className="w-full justify-start"
                          onClick={() => { navigate('/admin'); setIsOpen(false); }}
                        >
                          <LayoutDashboard className="w-4 h-4 mr-2" />
                          Admin Panel
                        </Button>
                      )}
                      <Button 
                        variant="outline" 
                        className="w-full justify-start text-destructive"
                        onClick={() => { handleSignOut(); setIsOpen(false); }}
                      >
                        <LogOut className="w-4 h-4 mr-2" />
                        Keluar
                      </Button>
                    </>
                  ) : (
                    <>
                      <Button 
                        variant="outline" 
                        className="w-full"
                        onClick={() => { navigate('/auth'); setIsOpen(false); }}
                      >
                        Masuk
                      </Button>
                      <Button 
                        className="w-full bg-secondary hover:bg-orange-dark text-secondary-foreground"
                        onClick={() => { navigate('/auth?mode=signup'); setIsOpen(false); }}
                      >
                        Daftar
                      </Button>
                    </>
                  )}
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}