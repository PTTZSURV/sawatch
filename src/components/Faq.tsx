
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const faqItems = [
    {
        question: "How much can I earn?",
        answer: "Your earnings depend on the number of surveys and videos you watch. With our premium plans, you can earn up to Kshs 30,000 per month."
    },
    {
        question: "How do I get paid?",
        answer: "All payments are processed through M-PESA. Once you reach the minimum withdrawal amount for your plan, you can request a payout, and it will be sent to your registered M-PESA number."
    },
    {
        question: "Is it free to join?",
        answer: "Yes, we have a Free Account that allows you to start earning immediately. You can upgrade to our Business plans to increase your daily surveys and earning potential."
    },
    {
        question: "Are the surveys difficult?",
        answer: "Not at all! The surveys are designed to be simple and are mostly based on your opinions and preferences. The videos are short and engaging."
    },
    {
        question: "How does the referral program work?",
        answer: "When you refer a friend and they sign up, you earn 200 points. These points are redeemable for cash (Kshs 30)."
    }
];

export function Faq() {
  return (
    <Accordion type="single" collapsible className="w-full">
      {faqItems.map((item, index) => (
        <AccordionItem value={`item-${index}`} key={index}>
          <AccordionTrigger className="font-headline text-left">{item.question}</AccordionTrigger>
          <AccordionContent className="text-muted-foreground">
            {item.answer}
          </AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}
