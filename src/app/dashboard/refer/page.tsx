
'use client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Copy, UserPlus, DollarSign, Wallet } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useUser } from '@/contexts/UserContext';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { format } from 'date-fns';

export default function ReferPage() {
    const { user, referralCode, referralEarnings, referrals, withdrawReferrals, balance } = useUser();
    const { toast } = useToast();

    if (!user) {
        return <div>Loading...</div>;
    }
    
    const referralLink = `https://pesawatch.com/login?ref=${referralCode}`;


    const copyToClipboard = (text: string) => {
        navigator.clipboard.writeText(text);
        toast({ title: "Copied!", description: `${text} copied to clipboard.` });
    };

    const handleWithdrawReferrals = () => {
        if (referralEarnings && referralEarnings > 0) {
            withdrawReferrals();
            toast({
                title: "Withdrawal Successful!",
                description: `Kshs ${referralEarnings.toFixed(2)} has been moved to your main balance. Your new balance is Kshs ${((balance || 0) + referralEarnings).toFixed(2)}.`,
            });
        }
    };

    return (
        <div className="space-y-8 max-w-4xl mx-auto">
            <div className="text-center">
                <h1 className="text-3xl font-headline font-bold">Refer & Earn</h1>
                <p className="text-muted-foreground mt-2">Share your referral link and earn Kshs 30 for every friend who signs up!</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                 <Card>
                    <CardHeader className="pb-2">
                        <CardDescription>Referral Earnings</CardDescription>
                        <CardTitle className="text-4xl">Kshs {referralEarnings?.toFixed(2) || '0.00'}</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-xs text-muted-foreground">This balance can be withdrawn to your main account.</p>
                    </CardContent>
                    <CardFooter>
                         <Button onClick={handleWithdrawReferrals} disabled={!referralEarnings || referralEarnings === 0}>
                            <Wallet className="mr-2" /> Withdraw to Main Balance
                        </Button>
                    </CardFooter>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Referrals</CardTitle>
                        <UserPlus className="text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <p className="text-2xl font-bold">{referrals?.length || 0}</p>
                    </CardContent>
                </Card>
            </div>
            
            <Card>
                <CardHeader>
                    <CardTitle>Your Referral Link</CardTitle>
                    <CardDescription>Share this link with your friends.</CardDescription>
                </CardHeader>
                <CardContent className="flex items-center gap-2">
                    <Input readOnly value={referralLink} />
                    <Button size="icon" variant="outline" onClick={() => copyToClipboard(referralLink)}>
                        <Copy className="h-4 w-4" />
                    </Button>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Your Referrals</CardTitle>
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
                            {referrals && referrals.length > 0 ? (
                                referrals.map(ref => (
                                    <TableRow key={ref.referredUserId}>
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
