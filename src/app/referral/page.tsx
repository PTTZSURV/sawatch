
'use client';

import { useRouter } from 'next/navigation';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useUser } from '@/contexts/UserContext';
import { useToast } from '@/hooks/use-toast';
import { Gift } from 'lucide-react';
import { useState } from 'react';

export default function ReferralPage() {
  const router = useRouter();
  const { addPoints } = useUser();
  const { toast } = useToast();
  const [referralCode, setReferralCode] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (referralCode.trim()) {
        // In a real app, you would validate the referral code.
        // Here we just simulate giving points.
        addPoints(200);
        toast({
            title: "Referral Success!",
            description: "Your referrer has been awarded 200 points. Thank you!",
        });
    }
    router.push('/spin');
  };

  const handleSkip = () => {
    router.push('/spin');
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100 dark:bg-gray-900 p-4">
      <Card className="w-full max-w-md">
        <form onSubmit={handleSubmit}>
            <CardHeader className="text-center">
                <div className="mx-auto bg-primary text-primary-foreground rounded-full p-3 w-fit mb-4">
                    <Gift className="h-8 w-8" />
                </div>
                <CardTitle className="font-headline">Have a Referral Code?</CardTitle>
                <CardDescription>Enter it below to award 200 points to the person who referred you.</CardDescription>
            </CardHeader>
            <CardContent>
                <div className="space-y-2">
                    <Label htmlFor="referral-code">Referral Code</Label>
                    <Input 
                        id="referral-code" 
                        placeholder="Enter code here" 
                        value={referralCode}
                        onChange={(e) => setReferralCode(e.target.value)}
                    />
                </div>
            </CardContent>
            <CardFooter className="flex flex-col gap-4">
                <Button type="submit" className="w-full bg-primary hover:bg-primary/90">Save and Continue</Button>
                <Button variant="ghost" onClick={handleSkip} className="w-full">I don't have a code</Button>
            </CardFooter>
        </form>
      </Card>
    </div>
  );
}
