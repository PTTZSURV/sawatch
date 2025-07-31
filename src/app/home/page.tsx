
import { Button } from "@/components/ui/button";
import { Faq } from "@/components/Faq";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { ReviewCard } from "@/components/ReviewCard";
import Link from "next/link";
import { Tv, Edit, DollarSign } from 'lucide-react';

export default function HomePage() {
  return (
    <div className="bg-background text-foreground">
      <Header />
      <main>
        {/* Hero Section */}
        <section className="text-center py-20 px-4 bg-primary/5">
          <h1 className="text-4xl md:text-5xl font-headline font-bold text-primary mb-4">
            Watch Videos, Take Surveys, Earn Money.
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground max-w-3xl mx-auto mb-8">
            Join thousands of Kenyans earning real cash from the comfort of their homes. It's simple, fun, and rewarding.
          </p>
          <Link href="/login">
            <Button size="lg" className="bg-accent text-accent-foreground hover:bg-accent/90">
              Start Earning Now
            </Button>
          </Link>
        </section>

        {/* How It Works Section */}
        <section className="py-20 px-4">
          <h2 className="text-3xl md:text-4xl font-headline font-bold text-center mb-12">How It Works</h2>
          <div className="container mx-auto grid md:grid-cols-3 gap-8 text-center">
            <div className="flex flex-col items-center">
              <div className="bg-primary text-primary-foreground rounded-full p-4 mb-4">
                <Tv className="h-8 w-8" />
              </div>
              <h3 className="text-xl font-headline font-semibold mb-2">Watch Videos</h3>
              <p className="text-muted-foreground">Get paid for watching short, engaging video clips from our partners.</p>
            </div>
            <div className="flex flex-col items-center">
              <div className="bg-primary text-primary-foreground rounded-full p-4 mb-4">
                <Edit className="h-8 w-8" />
              </div>
              <h3 className="text-xl font-headline font-semibold mb-2">Complete Surveys</h3>
              <p className="text-muted-foreground">Share your opinion on various topics and earn up to Kshs 50 per survey.</p>
            </div>
            <div className="flex flex-col items-center">
              <div className="bg-primary text-primary-foreground rounded-full p-4 mb-4">
                <DollarSign className="h-8 w-8" />
              </div>
              <h3 className="text-xl font-headline font-semibold mb-2">Get Paid</h3>
              <p className="text-muted-foreground">Withdraw your earnings easily and securely via M-PESA.</p>
            </div>
          </div>
        </section>

        {/* Testimonials Section */}
        <section className="py-20 px-4 bg-primary/5">
          <h2 className="text-3xl md:text-4xl font-headline font-bold text-center mb-12">What Our Users Say</h2>
          <div className="container mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <ReviewCard 
              name="Jane Doe"
              review="I couldn't believe it at first, but PesaWatch is legit! I've made enough to cover my monthly subscriptions."
              avatarUrl="https://placehold.co/100x100.png"
              data-ai-hint="woman portrait"
            />
            <ReviewCard 
              name="John Kamau"
              review="Super easy way to make some extra cash during my commute. The videos are actually interesting too."
              avatarUrl="https://placehold.co/100x100.png"
              data-ai-hint="man portrait"
            />
            <ReviewCard 
              name="Aisha Omar"
              review="The withdrawal process is fast and straightforward. I received my money in M-PESA within minutes. Highly recommend!"
              avatarUrl="https://placehold.co/100x100.png"
              data-ai-hint="woman smiling"
            />
          </div>
        </section>
        
        {/* FAQ Section */}
        <section className="py-20 px-4">
          <h2 className="text-3xl md:text-4xl font-headline font-bold text-center mb-12">Frequently Asked Questions</h2>
          <div className="container mx-auto max-w-3xl">
            <Faq />
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
