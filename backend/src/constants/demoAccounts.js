// Demo accounts: visitors can log in and look around, but cannot change any data.
// Create these 3 users in Firebase Authentication (and give them roles in MongoDB).
const DEMO_EMAILS = [
    "demo.customer@vividmarket.com",
    "demo.seller@vividmarket.com",
    "demo.admin@vividmarket.com",
];

module.exports = { DEMO_EMAILS };