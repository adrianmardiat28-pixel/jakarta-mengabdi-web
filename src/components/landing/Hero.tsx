import { useEffect, useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Heart, ChevronDown } from 'lucide-react';

export function Hero() {
  const [isVisible, setIsVisible] = useState(false);
  const [scrollY, setScrollY] = useState(0);
  const heroRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setIsVisible(true);

    const handleScroll = () => {
      setScrollY(window.scrollY);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToForm = () => {
    document.getElementById('donasi')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section 
      ref={heroRef}
      className="relative min-h-screen flex items-center justify-center overflow-hidden"
    >
      {/* Background Image with Parallax */}
      <div 
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{
          backgroundImage: 'url(https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?q=80&w=2070)',
          transform: `translateY(${scrollY * 0.3}px)`,
        }}
      />
      
      {/* Dark Overlay Gradient */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/60 to-black/80" />

      {/* Content */}
      <div className="relative z-10 container mx-auto px-4 text-center">
        <div className={`transition-all duration-1000 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
          {/* Badge */}
          <div className="inline-flex items-center gap-2 bg-secondary/20 backdrop-blur-sm border border-secondary/30 rounded-full px-4 py-2 mb-8 animate-fade-in">
            <Heart className="w-4 h-4 text-secondary" />
            <span className="text-secondary-foreground text-sm font-medium">Gerakan Kemanusiaan Jakarta</span>
          </div>

          {/* Main Title */}
          <h1 className="font-display text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold text-secondary-foreground mb-6 leading-tight opacity-0 animate-fade-up delay-100">
            Membangun Jakarta,
            <br />
            <span className="text-secondary">Memanusiakan Manusia</span>
          </h1>

          {/* Subtitle */}
          <p className="text-lg sm:text-xl text-secondary-foreground/80 max-w-2xl mx-auto mb-10 opacity-0 animate-fade-up delay-200">
            Bersama kita wujudkan Jakarta yang lebih cerdas, sehat, peduli, dan lestari untuk semua warganya.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 opacity-0 animate-fade-up delay-300">
            <Button 
              size="lg" 
              onClick={scrollToForm}
              className="bg-secondary hover:bg-orange-dark text-secondary-foreground font-semibold px-8 py-6 text-lg rounded-full btn-glow animate-pulse-glow"
            >
              <Heart className="w-5 h-5 mr-2" />
              Donasi Sekarang
            </Button>
            <Button 
              variant="outline" 
              size="lg"
              onClick={() => document.getElementById('pilar')?.scrollIntoView({ behavior: 'smooth' })}
              className="border-secondary-foreground/30 text-secondary-foreground hover:bg-secondary-foreground/10 px-8 py-6 text-lg rounded-full"
            >
              Pelajari Lebih Lanjut
            </Button>
          </div>
        </div>

        {/* Scroll Indicator */}
        <div className="absolute bottom-10 left-1/2 -translate-x-1/2 animate-bounce">
          <ChevronDown className="w-8 h-8 text-secondary-foreground/60" />
        </div>
      </div>

      {/* Decorative Elements */}
      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-background to-transparent" />
    </section>
  );
}