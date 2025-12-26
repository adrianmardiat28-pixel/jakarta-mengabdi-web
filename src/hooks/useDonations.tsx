import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';

interface Donation {
  id: string;
  donor_name: string;
  donor_email: string;
  amount: number;
  message: string | null;
  payment_method: string;
  status: string;
  created_at: string;
  user_id: string | null;
}

export function useDonations() {
  const { user } = useAuth();
  const [donations, setDonations] = useState<Donation[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setDonations([]);
      setLoading(false);
      return;
    }

    fetchDonations();

    // Subscribe to realtime changes
    const channel = supabase
      .channel('donations-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'donations',
        },
        () => {
          fetchDonations();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user]);

  const fetchDonations = async () => {
    if (!user) return;
    
    const { data, error } = await supabase
      .from('donations')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

    if (!error && data) {
      setDonations(data);
    }
    setLoading(false);
  };

  const createDonation = async (donationData: {
    donor_name: string;
    donor_email: string;
    amount: number;
    message?: string;
    payment_method: string;
  }) => {
    if (!user) return { error: new Error('Not authenticated') };

    const { data, error } = await supabase
      .from('donations')
      .insert({
        ...donationData,
        user_id: user.id,
        status: 'pending',
      })
      .select()
      .single();

    return { data, error };
  };

  const confirmDonation = async (donationId: string) => {
    const { error } = await supabase
      .from('donations')
      .update({ status: 'confirmed' })
      .eq('id', donationId);

    return { error };
  };

  return { donations, loading, createDonation, confirmDonation, refetch: fetchDonations };
}

export function useTotalDonations() {
  const [total, setTotal] = useState(0);
  const [count, setCount] = useState(0);
  const [goal, setGoal] = useState(100000000);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTotals();

    // Subscribe to realtime changes
    const channel = supabase
      .channel('donations-total')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'donations',
        },
        () => {
          fetchTotals();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const fetchTotals = async () => {
    // Get total from function
    const { data: totalData } = await supabase.rpc('get_total_donations');
    const { data: countData } = await supabase.rpc('get_donation_count');
    const { data: goalData } = await supabase.from('donation_goal').select('target_amount').single();

    if (totalData !== null) setTotal(Number(totalData));
    if (countData !== null) setCount(Number(countData));
    if (goalData) setGoal(goalData.target_amount);
    setLoading(false);
  };

  const percentage = goal > 0 ? Math.min((total / goal) * 100, 100) : 0;

  return { total, count, goal, percentage, loading };
}