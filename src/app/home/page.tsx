
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Faq } from "@/components/Faq";
import { ReviewCard } from "@/components/ReviewCard";
import Image from "next/image";

const reviews = [
    {
        name: "Jane M.",
        review: "I was skeptical at first, but PesaWatch is the real deal. I've been earning consistently just by watching videos in my spare time. The M-PESA payouts are fast!",
        avatarUrl: "https://picsum.photos/seed/rev1/100/100",
        aiHint: "woman smiling"
    },
    {
        name: "Peter K.",
        review: "Finally, a legitimate way to make some extra cash online in Kenya. The interface is simple, and the surveys are actually interesting. Highly recommend it.",
        avatarUrl: "https://picsum.photos/seed/rev2/100/100",
        aiHint: "man portrait"
    },
    {
        name: "Aisha O.",
        review: "Love this app! It's become part of my daily routine. The referral program is a great bonus too. I've already cashed out twice.",
        avatarUrl: "https://picsum.photos/seed/rev3/100/100",
        aiHint: "woman portrait"
    }
];

export default function HomePage() {
  return (
    <div className="flex flex-col">
        {/* Hero Section */}
        <section className="bg-primary/5 py-20">
            <div className="container mx-auto px-4 text-center">
                <h1 className="text-4xl md:text-6xl font-bold font-headline mb-4">Earn Real Cash Watching Videos</h1>
                <p className="text-lg md:text-xl text-muted-foreground max-w-3xl mx-auto mb-8">Join thousands of Kenyans earning money by watching short videos and completing simple surveys. Get paid directly to your M-PESA.</p>
                <Link href="/login">
                    <Button size="lg" className="bg-primary text-primary-foreground hover:bg-primary/90 text-lg">Get Started Now</Button>
                </Link>
            </div>
        </section>

        {/* Features Section */}
        <section className="py-20">
            <div className="container mx-auto px-4">
                <h2 className="text-3xl font-headline font-bold text-center mb-12">How It Works</h2>
                <div className="grid md:grid-cols-3 gap-8 text-center">
                    <div className="flex flex-col items-center">
                        <div className="bg-primary/10 rounded-full p-4 mb-4">
                            <Image src="https://play-lh.googleusercontent.com/6_ui_hXv1Sg-4TCs3_en02tTM2ypr1_0N43Jb0j2T0vj_url2t4-4s9cUHMe932f_2A=w240-h480-rw" alt="Watch" width={48} height={48} />
                        </div>
                        <h3 className="text-xl font-headline font-semibold mb-2">1. Watch & Earn</h3>
                        <p className="text-muted-foreground">Watch engaging videos and sponsored content from our partners.</p>
                    </div>
                    <div className="flex flex-col items-center">
                         <div className="bg-primary/10 rounded-full p-4 mb-4">
                            <Image src="https://play-lh.googleusercontent.com/6_ui_hXv1Sg-4TCs3_en02tTM2ypr1_0N43Jb0j2T0vj_url2t4-4s9cUHMe932f_2A=w240-h480-rw" alt="Surveys" width={48} height={48} />
                        </div>
                        <h3 className="text-xl font-headline font-semibold mb-2">2. Take Surveys</h3>
                        <p className="text-muted-foreground">Complete short, simple surveys to boost your earnings further.</p>
                    </div>
                    <div className="flex flex-col items-center">
                         <div className="bg-primary/10 rounded-full p-4 mb-4">
                            <Image src="https://play-lh.googleusercontent.com/mGZJjFFq2j2LOGI3sN62_yC5LdMh52a1aKx3Z1p5s3f2vXp2ZRJ5T6r2T5S-2g=w240-h480-rw" alt="Withdraw" width={48} height={48} />
                        </div>
                        <h3 className="text-xl font-headline font-semibold mb-2">3. Get Paid</h3>
                        <p className="text-muted-foreground">Withdraw your earnings directly to your M-PESA account quickly and securely.</p>
                    </div>
                </div>
            </div>
        </section>

        {/* Testimonials */}
        <section className="bg-primary/5 py-20">
            <div className="container mx-auto px-4">
                <h2 className="text-3xl font-headline font-bold text-center mb-12">What Our Users Say</h2>
                <div className="grid md:grid-cols-3 gap-8">
                    {reviews.map(review => (
                        <ReviewCard key={review.name} {...review} />
                    ))}
                </div>
            </div>
        </section>

        {/* FAQ Section */}
        <section className="py-20">
            <div className="container mx-auto px-4 max-w-3xl">
                 <h2 className="text-3xl font-headline font-bold text-center mb-12">Frequently Asked Questions</h2>
                 <Faq />
            </div>
        </section>

        {/* Call to Action */}
        <section className="py-20">
            <div className="container mx-auto px-4 text-center">
                 <h2 className="text-3xl font-headline font-bold">Ready to Start Earning?</h2>
                 <p className="text-muted-foreground mt-4 mb-8">Sign up today and get your welcome bonus!</p>
                 <Link href="/login">
                    <Button size="lg" className="bg-primary text-primary-foreground hover:bg-primary/90 text-lg">Join PesaWatch Now</Button>
                </Link>
            </div>
        </section>
    </div>
  );
}
