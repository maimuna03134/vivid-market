// Temporary mock data for admin order disputes (replace with API calls once the backend is ready)

const sellerBadges = [
    { label: "Top Seller", badge: "bg-secondary-container text-on-secondary-container" },
    { label: "Verified", badge: "bg-surface-container text-on-surface-variant" },
    { label: "Eco-Brand", badge: "bg-tertiary-container/20 text-tertiary" },
    { label: "New Seller", badge: "bg-surface-container text-on-surface-variant" }
];

const issues = ["Product Damaged", "Late Delivery", "Refund Request", "Not as Described"];
const statuses = ["open", "resolved", "in_review", "open", "resolved", "open"];

const people = [
    ["Sarah Jenkins", "Luxe Home Decor"],
    ["Marcus Chen", "TechNova Electronics"],
    ["Elena Rodriguez", "Purely Organic Co."],
    ["David Miller", "Swift Gear"],
    ["Priya Nair", "Urban Thread Co."],
    ["Noah Ahmed", "GreenLeaf Botanicals"],
    ["Olivia Martinez", "Craftsman Supply"],
    ["James Carter", "BrightWave Audio"],
    ["Sophia Nguyen", "Terra Kitchenware"],
    ["Liam O'Brien", "Forge & Co."],
    ["Grace Kim", "Nimbus Apparel"],
    ["Tomas Alvarez", "Pinecrest Outdoors"],
    ["Aisha Khan", "Velvet & Vine"],
    ["Ryan Walsh", "Ironclad Tools"]
];

const pick = (arr, i) => arr[i % arr.length];

function buildThread(i, issue, customer, seller, amount) {
    const base = [
        {
            from: "customer",
            text:
                issue === "Product Damaged"
                    ? "The item arrived in several pieces. The box was barely padded. I'd like a full refund as this was a gift."
                    : issue === "Late Delivery"
                        ? "This order was supposed to arrive 5 days ago. I still have no tracking update."
                        : issue === "Refund Request"
                            ? "I returned this item two weeks ago and still haven't received my refund."
                            : "The product I received doesn't match the listing photos or description at all.",
            at: "2026-10-24T10:45:00"
        },
        {
            from: "seller",
            text:
                issue === "Product Damaged"
                    ? "We apologize for the inconvenience. We use protective packaging for all shipments. We can offer a 50% refund or a replacement."
                    : "We're looking into this with our logistics partner and will update you within 24 hours.",
            at: "2026-10-24T14:15:00"
        }
    ];
    if (i % 3 === 0) {
        base.push({
            from: "admin_note",
            text: `${seller} has had a few similar reports this month. Keeping an eye on their shipping partner.`,
            at: "2026-10-24T15:00:00"
        });
    }
    return base;
}

export const mockDisputes = Array.from({ length: 14 }, (_, i) => {
    const [customerName, sellerName] = pick(people, i);
    const issue = pick(issues, i);
    const status = pick(statuses, i);
    const amount = Math.round((89 + i * 37.4) * 100) / 100;
    return {
        id: `DIS-${44901 - i * 7}`,
        orderId: `ORD-${8821 - i * 113}`,
        orderAmount: amount,
        customerName,
        sellerName,
        sellerBadge: pick(sellerBadges, i),
        issueType: issue,
        status,
        date: new Date(2026, 9, Math.max(1, 24 - i)).toISOString(),
        messages: buildThread(i, issue, customerName, sellerName, amount)
    };
});