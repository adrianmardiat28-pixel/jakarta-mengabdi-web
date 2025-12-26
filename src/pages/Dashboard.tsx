import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Heart, ArrowLeft, Coins } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useDonations } from '@/hooks/useDonations';

export default function Dashboard() {
  const navigate = useNavigate();
  const { user, loading } = useAuth();
  const { donations, loading: donationsLoading } = useDonations();

  useEffect(() => {
    if (!loading && !user) navigate('/auth');
  }, [user, loading, navigate]);

  if (loading) return <div className="min-h-screen flex items-center justify-center">Memuat...</div>;

  const totalDonated = donations.filter(d => d.status === 'confirmed').reduce((acc, d) => acc + d.amount, 0);
  const formatCurrency = (val: number) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(val);

  return (
    <div className="min-h-screen bg-background">
      <header className="bg-card border-b py-4">
        <div className="container mx-auto px-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={() => navigate('/')}><ArrowLeft className="w-5 h-5" /></Button>
            <div className="flex items-center gap-2">
              <Heart className="w-6 h-6 text-secondary" />
              <span className="font-display text-xl font-bold">Dashboard Donatur</span>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="grid md:grid-cols-2 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Donasi Anda</CardTitle>
              <Coins className="w-5 h-5 text-secondary" />
            </CardHeader>
            <CardContent><p className="text-3xl font-bold">{formatCurrency(totalDonated)}</p></CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Jumlah Donasi</CardTitle>
              <Heart className="w-5 h-5 text-secondary" />
            </CardHeader>
            <CardContent><p className="text-3xl font-bold">{donations.length}</p></CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader><CardTitle>Riwayat Donasi</CardTitle></CardHeader>
          <CardContent>
            {donationsLoading ? <p>Memuat...</p> : donations.length === 0 ? (
              <p className="text-muted-foreground text-center py-8">Belum ada donasi. <a href="/#donasi" className="text-secondary hover:underline">Donasi sekarang</a></p>
            ) : (
              <Table>
                <TableHeader><TableRow><TableHead>Tanggal</TableHead><TableHead>Nominal</TableHead><TableHead>Metode</TableHead><TableHead>Status</TableHead></TableRow></TableHeader>
                <TableBody>
                  {donations.map((d) => (
                    <TableRow key={d.id}>
                      <TableCell>{new Date(d.created_at).toLocaleDateString('id-ID')}</TableCell>
                      <TableCell className="font-semibold">{formatCurrency(d.amount)}</TableCell>
                      <TableCell className="uppercase">{d.payment_method}</TableCell>
                      <TableCell><Badge variant={d.status === 'confirmed' ? 'default' : 'secondary'}>{d.status === 'confirmed' ? 'Terkonfirmasi' : 'Menunggu'}</Badge></TableCell>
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