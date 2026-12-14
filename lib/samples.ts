export type Sample = { name: string; note: string; text: string };

export const SAMPLES: Sample[] = [
  {
    name: "Vague request",
    note: "A short message with no page count, date or budget.",
    text: `Hey! We need a modern website for our startup, built quickly. Something clean and professional that looks good on mobile. We'll share the content later. Can you give us a price?

Also we may want some extra pages after launch, etc.`,
  },
  {
    name: "Detailed request",
    note: "Most decisions are stated, so the brief fills in.",
    text: `Hi, we need a 5-page website for our bakery: home, menu, about, gallery and contact. It must include a contact form and a newsletter sign-up. We will send all photos and the menu text by 15 January. Please launch before 20 February 2027. Our budget is ₹40,000. WordPress is preferred, and the contact form should send mail to orders@bakery.example. Our brand colours are cream and brown. We need 2 rounds of changes. Source files must be handed over at the end.`,
  },
  {
    name: "Half-detailed request",
    note: "A realistic chat message: some points clear, some open.",
    text: `We are a college fest team and we need a website for our tech fest. It should have a homepage, events page and a registration form. We want it to look modern and fun. Deadline is 10 March 2027. We will provide the event details and photos ourselves. Budget is around ₹15,000. We'll host it on our college server.`,
  },
];
