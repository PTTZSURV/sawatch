
'use client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Copy } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function ReferPage() {
    const referralCode = "YOURCODE123";
    const referralLink = `https://pesawatch.com/login?ref=${referralCode}`;
    const { toast } = useToast();

    const copyToClipboard = (text: string) => {
        navigator.clipboard.writeText(text);
        toast({ title: "Copied!", description: `${text} copied to clipboard.` });
    };

    return (
        <div className="space-y-8 max-w-2xl mx-auto">
            <div className="text-center">
                <h1 className="text-3xl font-headline font-bold">Refer & Earn</h1>
                <p className="text-muted-foreground mt-2">Share your referral code and earn 200 points (Ksh 30) for every friend who signs up!</p>
            </div>
            
            <Card>
                <CardHeader>
                    <CardTitle>Your Referral Code</CardTitle>
                </CardHeader>
                <CardContent className="flex items-center gap-2">
                    <Input readOnly value={referralCode} className="font-mono text-lg" />
                    <Button size="icon" variant="outline" onClick={() => copyToClipboard(referralCode)}>
                        <Copy className="h-4 w-4" />
                    </Button>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Your Referral Link</CardTitle>
                </CardHeader>
                <CardContent className="flex items-center gap-2">
                    <Input readOnly value={referralLink} />
                    <Button size="icon" variant="outline" onClick={() => copyToClipboard(referralLink)}>
                        <Copy className="h-4 w-4" />
                    </Button>
                </CardContent>
            </Card>
        </div>
    );
}
