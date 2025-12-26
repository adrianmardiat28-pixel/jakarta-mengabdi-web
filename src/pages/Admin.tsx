import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Heart, ArrowLeft, Users, Coins, Check } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useTotalDonations } from '@/hooks/useDonations';
import { toast } from 'sonner';

interface Donation { id: string; donor_name: string; donor_email: string; amount: number; status: string; payment_method: string; created_at: string; message: string | null; }

export default function Admin() {
  const navigate = useNavigate();
  const { user, isAdmin, loading } = useAuth();
  const { total, count, goal, percentage } = useTotalDonations();
  const [donations, setDonations] = useState<Donation[]>([]);
  const [loadingDonations, setLoadingDonations] = useState(true);

  useEffect(() => {
    if (!loading && (!user || !isAdmin)) navigate('/');
  }, [user, isAdmin, loading, navigate]);

  useEffect(() => {
    if (isAdmin) fetchAllDonations();
  }, [isAdmin]);

  const fetchAllDonations = async () => {
    const { data } = await supabase.from('donations').select('*').order('created_at', { ascending: false });
    if (data) setDonations(data);
    setLoadingDonations(false);
  };

  const confirmDonation = async (id: string) => {
    const { error } = await supabase.from('donations').update({ status: 'confirmed' }).eq('id', id);
    if (error) { toast.error('Gagal mengkonfirmasi'); return; }
    toast.success('Donasi dikonfirmasi');
    fetchAllDonations();
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center">Memuat...</div>;

  const formatCurrency = (val: number) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(val);

  return (
    <div className="min-h-screen bg-background">
      <header className="bg-card border-b py-4">
        <div className="container mx-auto px-4 flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => navigate('/')}><ArrowLeft className="w-5 h-5" /></Button>
          <Heart className="w-6 h-6 text-secondary" />
          <span className="font-display text-xl font-bold">Admin Panel</span>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <Card><CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground">Total Terkumpul</CardTitle></CardHeader><CardContent><p className="text-2xl font-bold">{formatCurrency(total)}</p><p className="text-sm text-muted-foreground">{percentage.toFixed(1)}% dari target</p></CardContent></Card>
          <Card><CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground">Jumlah Donatur</CardTitle></CardHeader><CardContent><p className="text-2xl font-bold">{count}</p></CardContent></Card>
          <Card><CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground">Target</CardTitle></CardHeader><CardContent><p className="text-2xl font-bold">{formatCurrency(goal)}</p></CardContent></Card>
        </div>

        <Card>
          <CardHeader><CardTitle>Semua Donasi</CardTitle></CardHeader>
          <CardContent>
            {loadingDonations ? <p>Memuat...</p> : (
              <Table>
                <TableHeader><TableRow><TableHead>Tanggal</TableHead><TableHead>Donatur</TableHead><TableHead>Email</TableHead><TableHead>Nominal</TableHead><TableHead>Status</TableHead><TableHead>Aksi</TableHead></TableRow></TableHeader>
                <TableBody>
                  {donations.map((d) => (
                    <TableRow key={d.id}>
                      <TableCell>{new Date(d.created_at).toLocaleDateString('id-ID')}</TableCell>
                      <TableCell className="font-medium">{d.donor_name}</TableCell>
                      <TableCell>{d.donor_email}</TableCell>
                      <TableCell className="font-semibold">{formatCurrency(d.amount)}</TableCell>
                      <TableCell><Badge variant={d.status === 'confirmed' ? 'default' : 'secondary'}>{d.status === 'confirmed' ? 'Terkonfirmasi' : 'Menunggu'}</Badge></TableCell>
                      <TableCell>{d.status === 'pending' && <Button size="sm" onClick={() => confirmDonation(d.id)}><Check className="w-4 h-4 mr-1" />Konfirmasi</Button>}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}