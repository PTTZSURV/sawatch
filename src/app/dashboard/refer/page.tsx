

'use client';
import React, { useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Copy, UserPlus, Wallet, Gift, CheckCircle, XCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useUser } from '@/contexts/UserContext';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { format } from 'date-fns';
import { useCollection, useMemoFirebase } from '@/firebase';
import { useFirestore } from '@/firebase';
import { collection } from 'firebase/firestore';
import { Referral } from '@/lib/types';
import Link from 'next/link';

export default function ReferPage() {
    const { user, referralCode, referralEarnings, withdrawReferrals, balance, whatsappInviteCount, incrementInviteCount } = useUser();
    const { toast } = useToast();
    const firestore = useFirestore();

    const referralsQuery = useMemoFirebase(() => {
        if (!firestore || !user) return null;
        return collection(firestore, 'users', user.id, 'referrals');
    }, [firestore, user]);

    const { data: referrals, isLoading: isLoadingReferrals } = useCollection<Referral>(referralsQuery);

    const referralLink = useMemo(() => `https://pesawatch.com/login?ref=${referralCode}`, [referralCode]);
    const whatsappLink = useMemo(() => `https://chat.whatsapp.com/YOUR_GROUP_INVITE_LINK`, []); // Replace with your actual group link

    const copyToClipboard = (text: string) => {
        navigator.clipboard.writeText(text);
        toast({ title: "Copied!", description: `Link copied to clipboard.` });
    };

    const handleWithdrawReferrals = () => {
        if (referralEarnings && referralEarnings > 0) {
            withdrawReferrals();
            toast({
                title: "Withdrawal Successful!",
                description: `Kshs ${referralEarnings.toFixed(2)} has been moved to your main balance.`,
            });
        }
    };

    const requiredInvites = 5;
    const invitesRemaining = Math.max(0, requiredInvites - (whatsappInviteCount || 0));

    if (!user) {
        return <div>Loading...</div>;
    }

    return (
        <div className="space-y-8 max-w-4xl mx-auto">
            <div className="text-center">
                <h1 className="text-3xl font-headline font-bold">Refer & Earn</h1>
                <p className="text-muted-foreground mt-2">Earn rewards for inviting friends and unlock withdrawals by growing our community.</p>
            </div>

             <Card className="bg-primary/5 border-primary/20">
                <CardHeader>
                    <CardTitle className="font-headline">Step 1: Invite Friends to WhatsApp</CardTitle>
                    <CardDescription>You must invite {requiredInvites} people to our WhatsApp group to unlock withdrawals.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                     <div className="flex items-center gap-2">
                        {invitesRemaining === 0 ? (
                            <CheckCircle className="h-5 w-5 text-green-500" />
                        ) : (
                            <XCircle className="h-5 w-5 text-destructive" />
                        )}
                        <span>{whatsappInviteCount || 0} / {requiredInvites} Invites Completed</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <Input readOnly value={whatsappLink} />
                        <Button size="icon" variant="outline" onClick={() => copyToClipboard(whatsappLink)}>
                            <Copy className="h-4 w-4" />
                        </Button>
                    </div>
                     <Link href={whatsappLink} target="_blank">
                        <Button className="w-full">Share WhatsApp Link</Button>
                    </Link>
                    <p className="text-xs text-muted-foreground text-center">Note: This is based on an honor system. Click below to confirm you've invited someone.</p>
                     <Button variant="outline" className="w-full" onClick={incrementInviteCount}>I Invited Someone</Button>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle className="font-headline">Step 2: Refer Friends to PesaWatch</CardTitle>
                    <CardDescription>Share your unique link. You'll earn Kshs 30 for every friend who signs up!</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="flex items-center gap-2">
                        <Input readOnly value={referralLink} />
                        <Button size="icon" variant="outline" onClick={() => copyToClipboard(referralLink)}>
                            <Copy className="h-4 w-4" />
                        </Button>
                    </div>
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                         <Card>
                            <CardHeader className="pb-2 flex flex-row items-center justify-between">
                                <CardTitle className="text-sm font-medium">Referral Earnings</CardTitle>
                                <Wallet className="text-muted-foreground h-4 w-4" />
                            </CardHeader>
                            <CardContent>
                                <p className="text-2xl font-bold">Kshs {referralEarnings?.toFixed(2) || '0.00'}</p>
                            </CardContent>
                        </Card>
                        <Card>
                            <CardHeader className="pb-2 flex flex-row items-center justify-between">
                                <CardTitle className="text-sm font-medium">Total Referrals</CardTitle>
                                <UserPlus className="text-muted-foreground h-4 w-4" />
                            </CardHeader>
                            <CardContent>
                                <p className="text-2xl font-bold">{referrals?.length || 0}</p>
                            </CardContent>
                        </Card>
                    </div>
                </CardContent>
                 <CardFooter>
                     <Button onClick={handleWithdrawReferrals} disabled={!referralEarnings || referralEarnings === 0} className="w-full">
                        <Gift className="mr-2" /> Withdraw Referral Earnings to Main Balance
                    </Button>
                </CardFooter>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Your Referral History</CardTitle>
                    <CardDescription>Here's a list of the people you've successfully referred.</CardDescription>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Name</TableHead>
                                <TableHead>Date Joined</TableHead>
                                <TableHead className="text-right">Earnings</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {isLoadingReferrals ? (
                                <TableRow>
                                    <TableCell colSpan={3} className="text-center">Loading...</TableCell>
                                </TableRow>
                            ) : referrals && referrals.length > 0 ? (
                                referrals.map(ref => (
                                    <TableRow key={ref.id}>
                                        <TableCell>{ref.referredUserName}</TableCell>
                                        <TableCell>{format(new Date(ref.date), 'PPP')}</TableCell>
                                        <TableCell className="text-right">Kshs {ref.amount.toFixed(2)}</TableCell>
                                    </TableRow>
                                ))
                            ) : (
                                <TableRow>
                                    <TableCell colSpan={3} className="text-center text-muted-foreground">You haven't referred anyone yet.</TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    );
}


    