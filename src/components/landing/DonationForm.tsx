import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Progress } from '@/components/ui/progress';
import { Heart, QrCode, Building2, Check, Loader2 } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useDonations, useTotalDonations } from '@/hooks/useDonations';
import { toast } from 'sonner';
import { z } from 'zod';

// Skema Validasi Form
const donationSchema = z.object({
  donor_name: z.string().min(2, 'Nama minimal 2 karakter').max(100, 'Nama maksimal 100 karakter'),
  donor_email: z.string().email('Email tidak valid').max(255, 'Email terlalu panjang'),
  amount: z.number().min(10000, 'Minimal donasi Rp 10.000'),
  message: z.string().max(500, 'Pesan maksimal 500 karakter').optional(),
});

const presetAmounts = [50000, 100000, 250000, 500000, 1000000, 2500000];

export function DonationForm() {
  const navigate = useNavigate();
  const { user } = useAuth();
  
  // Hooks untuk database
  const { createDonation } = useDonations(); 
  const { total, goal, percentage } = useTotalDonations();
  
  // State Form
  const [formData, setFormData] = useState({
    donor_name: '',
    donor_email: '',
    amount: 100000,
    message: '',
  });

  // State UI
  const [customAmount, setCustomAmount] = useState('');
  const [selectedPreset, setSelectedPreset] = useState<number | null>(100000);
  const [paymentMethod, setPaymentMethod] = useState<'qris' | 'bank'>('qris');
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isConfirming, setIsConfirming] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isVisible, setIsVisible] = useState(false);
  
  const sectionRef = useRef<HTMLDivElement>(null);

  // Efek Animasi Muncul saat Scroll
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

  // Helper Functions
  const handlePresetClick = (amount: number) => {
    setSelectedPreset(amount);
    setFormData({ ...formData, amount });
    setCustomAmount('');
  };

  const handleCustomAmountChange = (value: string) => {
    const numValue = parseInt(value.replace(/\D/g, ''), 10) || 0;
    setCustomAmount(value);
    setSelectedPreset(null);
    setFormData({ ...formData, amount: numValue });
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(value);
  };

  // Logic Submit Form
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!user) {
      toast.info('Silakan masuk terlebih dahulu untuk berdonasi');
      navigate('/auth');
      return;
    }

    // Validasi input
    const result = donationSchema.safeParse(formData);
    if (!result.success) {
      const fieldErrors: Record<string, string> = {};
      result.error.errors.forEach((err) => {
        if (err.path[0]) {
          fieldErrors[err.path[0].toString()] = err.message;
        }
      });
      setErrors(fieldErrors);
      return;
    }
    
    setErrors({});
    setIsSubmitting(true);

    // Kirim ke database (Status default: pending)
    const { data, error } = await createDonation({
      ...formData,
      payment_method: paymentMethod,
    });

    setIsSubmitting(false);

    if (error) {
      toast.error('Gagal membuat donasi. Silakan coba lagi.');
      return;
    }

    if (data) {
      setShowPaymentModal(true);
    }
  };

  // Logic Konfirmasi Pembayaran (FIXED SECURITY)
  const handleConfirmPayment = async () => {
    setIsConfirming(true);
    
    // Simulasi loading network agar terasa nyata (1.5 detik)
    // Kita TIDAK memanggil fungsi update database di sini untuk keamanan.
    // Data tetap berstatus 'pending' sampai admin memverifikasi.
    await new Promise(resolve => setTimeout(resolve, 1500));

    setIsConfirming(false);
    setShowPaymentModal(false);

    // Notifikasi Sukses
    toast.success('Konfirmasi Terkirim!', {
      description: 'Terima kasih! Kami akan memverifikasi pembayaran Anda secepatnya.',
    });
    
    // Reset form ke awal
    setFormData({ donor_name: '', donor_email: '', amount: 100000, message: '' });
    setSelectedPreset(100000);
    setCustomAmount('');
  };

  return (
    <section 
      id="donasi" 
      ref={sectionRef}
      className="py-24 bg-gradient-to-b from-background to-card relative overflow-hidden"
    >
      {/* Decorative background */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute top-1/4 left-0 w-96 h-96 bg-secondary rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-primary rounded-full blur-3xl" />
      </div>

      <div className="container mx-auto px-4 relative z-10">
        {/* Progress Section */}
        <div className={`max-w-3xl mx-auto mb-16 transition-all duration-700 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
          <div className="text-center mb-8">
            <span className="inline-block text-secondary font-medium mb-4 tracking-wider uppercase text-sm">
              Target Penggalangan Dana
            </span>
            <h2 className="font-display text-3xl md:text-5xl font-bold text-foreground mb-4">
              Mari Berbagi Kebaikan
            </h2>
          </div>

          <Card className="border-0 shadow-elevated bg-card/80 backdrop-blur-sm">
            <CardContent className="p-8">
              <div className="flex justify-between items-end mb-4">
                <div>
                  <p className="text-muted-foreground text-sm mb-1">Terkumpul</p>
                  <p className="text-3xl font-bold text-foreground">{formatCurrency(total)}</p>
                </div>
                <div className="text-right">
                  <p className="text-muted-foreground text-sm mb-1">Target</p>
                  <p className="text-xl font-semibold text-muted-foreground">{formatCurrency(goal)}</p>
                </div>
              </div>
              <Progress value={percentage} className="h-4 bg-muted" />
              <p className="text-center text-secondary font-semibold mt-4">
                {percentage.toFixed(1)}% dari target tercapai
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Donation Form */}
        <div className={`max-w-2xl mx-auto transition-all duration-700 delay-200 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
          <Card className="border-0 shadow-elevated">
            <CardHeader className="text-center pb-6">
              <CardTitle className="font-display text-2xl">Formulir Donasi</CardTitle>
              <CardDescription>Isi data Anda dan pilih nominal donasi</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Name & Email */}
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Nama Lengkap</Label>
                    <Input
                      id="name"
                      placeholder="Masukkan nama Anda"
                      value={formData.donor_name}
                      onChange={(e) => setFormData({ ...formData, donor_name: e.target.value })}
                      className={errors.donor_name ? 'border-destructive' : ''}
                    />
                    {errors.donor_name && (
                      <p className="text-destructive text-sm">{errors.donor_name}</p>
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="email@contoh.com"
                      value={formData.donor_email}
                      onChange={(e) => setFormData({ ...formData, donor_email: e.target.value })}
                      className={errors.donor_email ? 'border-destructive' : ''}
                    />
                    {errors.donor_email && (
                      <p className="text-destructive text-sm">{errors.donor_email}</p>
                    )}
                  </div>
                </div>

                {/* Amount Selection */}
                <div className="space-y-3">
                  <Label>Pilih Nominal Donasi</Label>
                  <div className="grid grid-cols-3 gap-3">
                    {presetAmounts.map((amount) => (
                      <Button
                        key={amount}
                        type="button"
                        variant={selectedPreset === amount ? 'default' : 'outline'}
                        className={`h-auto py-3 ${
                          selectedPreset === amount 
                            ? 'bg-secondary hover:bg-orange-dark text-secondary-foreground' 
                            : 'hover:border-secondary hover:text-secondary'
                        }`}
                        onClick={() => handlePresetClick(amount)}
                      >
                        {formatCurrency(amount)}
                      </Button>
                    ))}
                  </div>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">Rp</span>
                    <Input
                      placeholder="Nominal lainnya"
                      value={customAmount}
                      onChange={(e) => handleCustomAmountChange(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                  {errors.amount && (
                    <p className="text-destructive text-sm">{errors.amount}</p>
                  )}
                </div>

                {/* Payment Method */}
                <div className="space-y-3">
                  <Label>Metode Pembayaran</Label>
                  <div className="grid grid-cols-2 gap-4">
                    <Button
                      type="button"
                      variant={paymentMethod === 'qris' ? 'default' : 'outline'}
                      className={`h-auto py-4 flex-col gap-2 ${
                        paymentMethod === 'qris' 
                          ? 'bg-secondary hover:bg-orange-dark text-secondary-foreground' 
                          : 'hover:border-secondary'
                      }`}
                      onClick={() => setPaymentMethod('qris')}
                    >
                      <QrCode className="w-6 h-6" />
                      <span>QRIS</span>
                    </Button>
                    <Button
                      type="button"
                      variant={paymentMethod === 'bank' ? 'default' : 'outline'}
                      className={`h-auto py-4 flex-col gap-2 ${
                        paymentMethod === 'bank' 
                          ? 'bg-secondary hover:bg-orange-dark text-secondary-foreground' 
                          : 'hover:border-secondary'
                      }`}
                      onClick={() => setPaymentMethod('bank')}
                    >
                      <Building2 className="w-6 h-6" />
                      <span>Bank Transfer</span>
                    </Button>
                  </div>
                </div>

                {/* Message */}
                <div className="space-y-2">
                  <Label htmlFor="message">Pesan (Opsional)</Label>
                  <Textarea
                    id="message"
                    placeholder="Tulis pesan atau doa Anda..."
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    rows={3}
                  />
                </div>

                {/* Submit Button */}
                <Button 
                  type="submit" 
                  size="lg"
                  disabled={isSubmitting}
                  className="w-full bg-secondary hover:bg-orange-dark text-secondary-foreground font-semibold py-6 text-lg btn-glow"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                      Memproses...
                    </>
                  ) : (
                    <>
                      <Heart className="w-5 h-5 mr-2" />
                      Lanjutkan Pembayaran
                    </>
                  )}
                </Button>

                {!user && (
                  <p className="text-center text-muted-foreground text-sm">
                    Anda perlu{' '}
                    <button
                      type="button"
                      onClick={() => navigate('/auth')}
                      className="text-secondary hover:underline font-medium"
                    >
                      masuk atau daftar
                    </button>
                    {' '}untuk berdonasi
                  </p>
                )}
              </form>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Payment Modal */}
      <Dialog open={showPaymentModal} onOpenChange={setShowPaymentModal}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-display text-2xl text-center">
              {paymentMethod === 'qris' ? 'Scan QRIS' : 'Transfer Bank'}
            </DialogTitle>
            <DialogDescription className="text-center">
              Nominal: <span className="font-bold text-foreground">{formatCurrency(formData.amount)}</span>
            </DialogDescription>
          </DialogHeader>
          
          <div className="flex flex-col items-center py-6">
            {paymentMethod === 'qris' ? (
              <div className="bg-muted p-4 rounded-xl mb-4">
                {/* Dummy QR Code */}
                <div className="w-48 h-48 bg-foreground rounded-lg flex items-center justify-center">
                  <div className="grid grid-cols-8 gap-0.5 p-2">
                    {Array.from({ length: 64 }).map((_, i) => (
                      <div 
                        key={i} 
                        className={`w-4 h-4 ${Math.random() > 0.5 ? 'bg-background' : 'bg-foreground'}`} 
                      />
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center space-y-4 mb-4">
                <div className="bg-muted p-6 rounded-xl">
                  <p className="text-muted-foreground text-sm mb-2">Bank BCA</p>
                  <p className="text-2xl font-mono font-bold text-foreground">1234 5678 9012</p>
                  <p className="text-sm text-muted-foreground mt-2">a.n. Yayasan Jakarta Mengabdi</p>
                </div>
              </div>
            )}

            <p className="text-muted-foreground text-sm text-center mb-6">
              Setelah melakukan pembayaran, klik tombol konfirmasi di bawah
            </p>

            <Button 
              onClick={handleConfirmPayment}
              disabled={isConfirming}
              className="w-full bg-secondary hover:bg-orange-dark text-secondary-foreground font-semibold"
            >
              {isConfirming ? (
                <>
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  Mengkonfirmasi...
                </>
              ) : (
                <>
                  <Check className="w-5 h-5 mr-2" />
                  Konfirmasi Pembayaran
                </>
              )}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </section>
  );
}