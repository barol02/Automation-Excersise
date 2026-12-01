/**
 * Products and payment data used by the shop tests.
 * Values match what automationexercise.com shows on its product pages.
 */

export interface Product {
    id: number;
    name: string;
    price: number;      // in Rs.
    category: string;   // as shown on the product page, e.g. "Women > Tops"
    brand: string;
}

export const PRODUCTS = {
    blueTop: { id: 1, name: 'Blue Top', price: 500, category: 'Women > Tops', brand: 'Polo' },
    menTshirt: { id: 2, name: 'Men Tshirt', price: 400, category: 'Men > Tshirts', brand: 'H&M' },
} satisfies Record<string, Product>;

export interface PaymentCard {
    nameOnCard: string;
    number: string;
    cvc: string;
    expiryMonth: string;
    expiryYear: string;
}

/** The site doesn't validate cards, so any well-formed test card works. */
export const TEST_CARD: PaymentCard = {
    nameOnCard: 'Alex Tester',
    number: '4111111111111111',
    cvc: '123',
    expiryMonth: '12',
    expiryYear: '2030',
};

/** Formats a price the way the site shows it, e.g. 500 -> "Rs. 500". */
export const formatPrice = (amount: number) => `Rs. ${amount}`;
