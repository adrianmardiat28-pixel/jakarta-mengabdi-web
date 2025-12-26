import { useEffect, useState, useRef } from 'react';
import { GraduationCap, HeartPulse, HandHeart, Leaf } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';

interface PillarCardProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  color: string;
  delay: number;
}

function PillarCard({ icon, title, description, color, delay }: PillarCardProps) {
  const [isVisible, setIsVisible] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
        }
      },
      { threshold: 0.2 }
    );

    if (ref.current) {
      observer.observe(ref.current);
    }

    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`transition-all duration-700 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      <Card 
        className={`group relative overflow-hidden border-0 cursor-pointer transition-all duration-500 h-full ${
          isHovered ? 'scale-105 shadow-elevated' : 'shadow-soft'
        }`}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        {/* Background gradient on hover */}
        <div 
          className={`absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 ${color}`}
        />
        
        <CardContent className="relative z-10 p-8 text-center">
          {/* Icon */}
          <div className={`inline-flex items-center justify-center w-20 h-20 rounded-2xl mb-6 transition-all duration-500 ${
            isHovered ? 'bg-secondary-foreground/20 scale-110' : 'bg-secondary/10'
          }`}>
            <div className={`transition-colors duration-500 ${isHovered ? 'text-secondary-foreground' : 'text-secondary'}`}>
              {icon}
            </div>
          </div>

          {/* Title */}
          <h3 className={`font-display text-2xl font-bold mb-4 transition-colors duration-500 ${
            isHovered ? 'text-secondary-foreground' : 'text-foreground'
          }`}>
            {title}
          </h3>

          {/* Description */}
          <p className={`transition-colors duration-500 leading-relaxed ${
            isHovered ? 'text-secondary-foreground/90' : 'text-muted-foreground'
          }`}>
            {description}
          </p>

          {/* Decorative line */}
          <div className={`mt-6 h-1 rounded-full transition-all duration-500 ${
            isHovered ? 'w-full bg-secondary-foreground/30' : 'w-16 bg-secondary/30'
          } mx-auto`} />
        </CardContent>
      </Card>
    </div>
  );
}

export function Pillars() {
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

  const pillars = [
    {
      icon: <GraduationCap className="w-10 h-10" />,
      title: 'Jakarta Cerdas',
      description: 'Membangun generasi Jakarta yang berpendidikan melalui beasiswa, perpustakaan komunitas, dan program bimbingan belajar gratis.',
      color: 'bg-gradient-to-br from-blue-500 to-blue-700',
    },
    {
      icon: <HeartPulse className="w-10 h-10" />,
      title: 'Jakarta Sehat',
      description: 'Meningkatkan kesehatan warga melalui posyandu, kampanye hidup sehat, dan akses layanan kesehatan yang terjangkau.',
      color: 'bg-gradient-to-br from-rose-500 to-rose-700',
    },
    {
      icon: <HandHeart className="w-10 h-10" />,
      title: 'Jakarta Peduli',
      description: 'Memberdayakan masyarakat kurang mampu melalui bantuan sosial, pelatihan keterampilan, dan program pemberdayaan ekonomi.',
      color: 'bg-gradient-to-br from-amber-500 to-amber-700',
    },
    {
      icon: <Leaf className="w-10 h-10" />,
      title: 'Jakarta Lestari',
      description: 'Menjaga lingkungan Jakarta melalui penghijauan, pengelolaan sampah, dan edukasi lingkungan untuk masyarakat.',
      color: 'bg-gradient-to-br from-emerald-500 to-emerald-700',
    },
  ];

  return (
    <section 
      id="pilar"
      ref={sectionRef}
      className="py-24 bg-background relative overflow-hidden"
    >
      {/* Decorative elements */}
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-secondary/30 to-transparent" />
      
      <div className="container mx-auto px-4">
        <div className={`text-center mb-16 transition-all duration-700 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
          <span className="inline-block text-secondary font-medium mb-4 tracking-wider uppercase text-sm">
            Empat Pilar Pergerakan
          </span>
          <h2 className="font-display text-3xl md:text-5xl font-bold text-foreground mb-6">
            Program Unggulan Kami
          </h2>
          <p className="text-muted-foreground text-lg max-w-3xl mx-auto">
            Melalui empat pilar utama, kami berkomitmen untuk menciptakan perubahan nyata 
            yang menyentuh berbagai aspek kehidupan warga Jakarta.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {pillars.map((pillar, index) => (
            <PillarCard
              key={pillar.title}
              icon={pillar.icon}
              title={pillar.title}
              description={pillar.description}
              color={pillar.color}
              delay={index * 100}
            />
          ))}
        </div>
      </div>
    </section>
  );
}