/**
 * Test user data.
 *
 * Every call to createUser() returns a user with a unique email address,
 * so tests never collide on the same account and can run in parallel.
 */

export interface User {
    name: string;
    email: string;
    password: string;
    title: 'Mr' | 'Mrs';
    birthDay: string;
    birthMonth: string;   // month name, as shown in the sign-up form
    birthYear: string;
    firstName: string;
    lastName: string;
    company: string;
    address1: string;
    address2: string;
    country: string;
    state: string;
    city: string;
    zipcode: string;
    mobileNumber: string;
}

let counter = 0;

export function createUser(overrides: Partial<User> = {}): User {
    const id = `${Date.now()}_${process.pid}_${counter++}`;
    return {
        name: 'TestUser_Alex',
        email: `qa_automation_${id}@example.com`,
        password: 'SecurePassword123!',
        title: 'Mr',
        birthDay: '15',
        birthMonth: 'September',
        birthYear: '1995',
        firstName: 'Alex',
        lastName: 'Tester',
        company: 'Automation Inc.',
        address1: '123 Automation Street',
        address2: 'Suite 404',
        country: 'United States',
        state: 'California',
        city: 'San Jose',
        zipcode: '95101',
        mobileNumber: '123456789',
        ...overrides,
    };
}
