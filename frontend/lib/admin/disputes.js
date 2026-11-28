// Logic for admin order disputes (no styling here, so it can be reused anywhere)

export const STATUS_META = {
    open: { label: "Open", dot: "#FF6B35", text: "text-[#FF6B35]", pulse: true },
    in_review: { label: "In Review", dot: "#5D5C74", text: "text-secondary", pulse: false },
    resolved: { label: "Resolved", dot: "#2ECC71", text: "text-[#2ECC71]", pulse: false },
    rejected: { label: "Rejected", dot: "#BA1A1A", text: "text-error", pulse: false }
};

export const ISSUE_BADGE = {
    "Product Damaged": "bg-error-container text-on-error-container",
    "Late Delivery": "bg-surface-container-highest text-on-surface-variant",
    "Refund Request": "bg-primary-fixed text-on-primary-fixed-variant",
    "Not as Described": "bg-secondary-container text-on-secondary-container"
};

export const DISPUTE_TABS = [
    { key: "all", label: "All Disputes" },
    { key: "open", label: "Open" },
    { key: "resolved", label: "Resolved" },
    { key: "in_review", label: "In Review" }
];

export function filterDisputes(disputes, { search = "", tab = "all" }) {
    const q = search.trim().toLowerCase();
    return disputes.filter((d) => {
        if (
            q &&
            !d.orderId.toLowerCase().includes(q) &&
            !d.customerName.toLowerCase().includes(q) &&
            !d.sellerName.toLowerCase().includes(q) &&
            !d.id.toLowerCase().includes(q)
        )
            return false;
        if (tab === "all") return true;
        if (tab === "resolved") return d.status === "resolved" || d.status === "rejected";
        return d.status === tab;
    });
}