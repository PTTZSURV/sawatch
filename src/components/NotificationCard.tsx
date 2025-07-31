
'use client';

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent } from "@/components/ui/card";

interface NotificationCardProps {
    imageUrl: string;
    phone: string;
    amount: number;
    name: string;
    'data-ai-hint'?: string;
}

export function NotificationCard({ imageUrl, phone, amount, name, 'data-ai-hint': aiHint }: NotificationCardProps) {
    return (
        <Card className="w-full max-w-sm">
            <CardContent className="p-3 flex items-center gap-4">
                <Avatar>
                    <AvatarImage src={imageUrl} alt="User" data-ai-hint={aiHint} />
                    <AvatarFallback>{name.charAt(0)}</AvatarFallback>
                </Avatar>
                <div className="text-sm">
                    <p>
                        <span className="font-semibold">{phone}</span> has withdrawn{' '}
                        <span className="font-bold text-primary">Kshs {amount.toLocaleString()}</span>
                    </p>
                </div>
            </CardContent>
        </Card>
    )
}
