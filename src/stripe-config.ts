export interface Product {
  id: string;
  priceId: string;
  name: string;
  description: string;
  mode: 'payment' | 'subscription';
  price: string;
}

export const products: Product[] = [
  {
    id: 'prod_SKmVoe5kPCHqF5',
    priceId: 'price_1RQ6w1Q5mqf5daDJyKBclAuK',
    name: 'Basic Launch',
    description: 'Perfect for veterans just starting out who need a simple professional website. AI-Generated Website (5 pages) Up to 3 Revisions Domain Setup Assistance Basic SEO Optimization Hosting Setup Basic Training Session Veterans Discount',
    mode: 'payment',
    price: '$199',
  },
  {
    id: 'prod_SKmWTuAxXjvvNW',
    priceId: 'price_1RQ6xQQ5mqf5daDJfR87ONe5',
    name: 'Business Builder',
    description: 'AI-Generated Website (10 pages)Up to 6 Revisions Domain Setup Assistance Advanced SEO Optimization Hosting Setup & Management Personalized Training Session Veterans Discount Advanced Customizations E-commerce Features Business Email Setup',
    mode: 'payment',
    price: '$349',
  },
  {
    id: 'prod_SKmczxYUXAtbZw',
    priceId: 'price_1RQ73FQ5mqf5daDJx6Z3GCvz',
    name: 'Mission Critical',
    description: 'All-inclusive package for veteran entrepreneurs who need maximum impact and support.AI-Generated Website (Unlimited pages) Unlimited Revisions Domain Setup Assistance Premium SEO Optimization Hosting Setup & Priority Management Multiple Training Sessions Veterans Discount Advanced Customizations E-commerce Features Business Email Setup Premium Support',
    mode: 'payment',
    price: '$699',
  },
  {
    id: 'prod_SbrlNs5NFKUpb9',
    priceId: 'price_1Rge20Q5mqf5daDJr3EOkGWM',
    name: 'No Site Left Behind',
    description: 'Continuous monthly maintenance and technical support with up to 30 minutes of direct support per month',
    mode: 'subscription',
    price: '$49.99/month',
  },
];