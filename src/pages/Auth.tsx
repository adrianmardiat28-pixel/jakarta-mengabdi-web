import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Heart, Loader2 } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';
import { z } from 'zod';

const authSchema = z.object({
  email: z.string().email('Email tidak valid'),
  password: z.string().min(6, 'Password minimal 6 karakter'),
  fullName: z.string().min(2, 'Nama minimal 2 karakter').optional(),
});

export default function Auth() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user, signIn, signUp } = useAuth();
  const [activeTab, setActiveTab] = useState(searchParams.get('mode') === 'signup' ? 'signup' : 'login');
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({ email: '', password: '', fullName: '' });
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (user) navigate('/dashboard');
  }, [user, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});
    
    const result = authSchema.safeParse({
      ...formData,
      fullName: activeTab === 'signup' ? formData.fullName : undefined,
    });
    
    if (!result.success) {
      const fieldErrors: Record<string, string> = {};
      result.error.errors.forEach((err) => {
        if (err.path[0]) fieldErrors[err.path[0].toString()] = err.message;
      });
      setErrors(fieldErrors);
      return;
    }

    setIsLoading(true);
    
    if (activeTab === 'login') {
      const { error } = await signIn(formData.email, formData.password);
      if (error) {
        toast.error(error.message === 'Invalid login credentials' ? 'Email atau password salah' : error.message);
      } else {
        toast.success('Selamat datang kembali!');
        navigate('/dashboard');
      }
    } else {
      const { error } = await signUp(formData.email, formData.password, formData.fullName);
      if (error) {
        toast.error(error.message.includes('already registered') ? 'Email sudah terdaftar' : error.message);
      } else {
        toast.success('Akun berhasil dibuat!');
        navigate('/dashboard');
      }
    }
    
    setIsLoading(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-card to-background flex items-center justify-center p-4">
      <Card className="w-full max-w-md border-0 shadow-elevated">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <Heart className="w-12 h-12 text-secondary" />
          </div>
          <CardTitle className="font-display text-2xl">Jakarta Mengabdi</CardTitle>
          <CardDescription>Bergabung untuk berbagi kebaikan</CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-2 mb-6">
              <TabsTrigger value="login">Masuk</TabsTrigger>
              <TabsTrigger value="signup">Daftar</TabsTrigger>
            </TabsList>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <TabsContent value="signup" className="mt-0 space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="fullName">Nama Lengkap</Label>
                  <Input id="fullName" placeholder="Nama Anda" value={formData.fullName} onChange={(e) => setFormData({ ...formData, fullName: e.target.value })} className={errors.fullName ? 'border-destructive' : ''} />
                  {errors.fullName && <p className="text-destructive text-sm">{errors.fullName}</p>}
                </div>
              </TabsContent>
              
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" placeholder="email@contoh.com" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} className={errors.email ? 'border-destructive' : ''} />
                {errors.email && <p className="text-destructive text-sm">{errors.email}</p>}
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input id="password" type="password" placeholder="••••••••" value={formData.password} onChange={(e) => setFormData({ ...formData, password: e.target.value })} className={errors.password ? 'border-destructive' : ''} />
                {errors.password && <p className="text-destructive text-sm">{errors.password}</p>}
              </div>

              <Button type="submit" disabled={isLoading} className="w-full bg-secondary hover:bg-orange-dark text-secondary-foreground">
                {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : activeTab === 'login' ? 'Masuk' : 'Daftar'}
              </Button>
            </form>
          </Tabs>
          
          <p className="text-center text-muted-foreground text-sm mt-6">
            <a href="/" className="text-secondary hover:underline">← Kembali ke Beranda</a>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}