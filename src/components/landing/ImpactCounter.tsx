import { useEffect, useState, useRef } from 'react';
import { Users, Home, Heart, Coins } from 'lucide-react';
import { useTotalDonations } from '@/hooks/useDonations';

interface CounterItemProps {
  icon: React.ReactNode;
  value: number;
  suffix?: string;
  label: string;
  delay: number;
  format?: 'number' | 'currency';
}

function CounterItem({ icon, value, suffix = '', label, delay, format = 'number' }: CounterItemProps) {
  const [count, setCount] = useState(0);
  const [isVisible, setIsVisible] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
        }
      },
      { threshold: 0.3 }
    );

    if (ref.current) {
      observer.observe(ref.current);
    }

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!isVisible) return;

    const duration = 2000;
    const steps = 60;
    const stepValue = value / steps;
    let current = 0;

    const timer = setInterval(() => {
      current += stepValue;
      if (current >= value) {
        setCount(value);
        clearInterval(timer);
      } else {
        setCount(Math.floor(current));
      }
    }, duration / steps);

    return () => clearInterval(timer);
  }, [isVisible, value]);

  const formatValue = (val: number) => {
    if (format === 'currency') {
      if (val >= 1000000000) {
        return `Rp ${(val / 1000000000).toFixed(1)}M`;
      }
      if (val >= 1000000) {
        return `Rp ${(val / 1000000).toFixed(0)}Jt`;
      }
      return `Rp ${val.toLocaleString('id-ID')}`;
    }
    return val.toLocaleString('id-ID') + suffix;
  };

  return (
    <div 
      ref={ref}
      className={`text-center p-6 transition-all duration-700 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-secondary/10 text-secondary mb-4">
        {icon}
      </div>
      <div className="text-4xl md:text-5xl font-bold text-foreground mb-2 font-display">
        {formatValue(count)}
      </div>
      <div className="text-muted-foreground text-lg">{label}</div>
    </div>
  );
}

export function ImpactCounter() {
  const { total, count } = useTotalDonations();
  const [isVisible, setIsVisible] = useState(false);
  const sectionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
        }
      },
      { threshold: 0.1 }
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => observer.disconnect();
  }, []);

  const stats = [
    { icon: <Users className="w-8 h-8" />, value: 150, suffix: '+', label: 'Relawan Aktif' },
    { icon: <Home className="w-8 h-8" />, value: 12, suffix: '', label: 'Kampung Binaan' },
    { icon: <Heart className="w-8 h-8" />, value: count, suffix: '', label: 'Donatur' },
    { icon: <Coins className="w-8 h-8" />, value: total, suffix: '', label: 'Total Donasi', format: 'currency' as const },
  ];

  return (
    <section 
      ref={sectionRef}
      className="py-20 bg-card relative overflow-hidden"
    >
      {/* Decorative background */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-secondary rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-primary rounded-full blur-3xl" />
      </div>

      <div className="container mx-auto px-4 relative z-10">
        <div className={`text-center mb-12 transition-all duration-700 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
          <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-4">
            Dampak Nyata Gerakan Kita
          </h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Setiap kontribusi membawa perubahan. Lihat bagaimana kebaikan Anda telah membantu warga Jakarta.
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-8">
          {stats.map((stat, index) => (
            <CounterItem
              key={stat.label}
              icon={stat.icon}
              value={stat.value}
              suffix={stat.suffix}
              label={stat.label}
              delay={index * 100}
              format={stat.format}
            />
          ))}
        </div>
      </div>
    </section>
  );
}