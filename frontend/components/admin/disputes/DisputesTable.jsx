"use client";

import Icon from "@/components/ui/Icon";
import { formatDate } from "@/lib/format";
import { STATUS_META, ISSUE_BADGE } from "@/lib/admin/disputes";

function getPages(current, total) {
    if (total <= 5) return Array.from({ length: total }, (_, i) => i + 1);
    const keep = [...new Set([1, total, current - 1, current, current + 1])]
        .filter((p) => p >= 1 && p <= total)
        .sort((a, b) => a - b);
    const out = [];
    keep.forEach((p, i) => {
        if (i > 0 && p - keep[i - 1] > 1) out.push("...");
        out.push(p);
    });
    return out;
}

export default function DisputesTable({ disputes, page, totalPages, from, to, total, onPage, onView }) {
    const pageBtn = "p-2 border border-outline-variant rounded-md hover:bg-surface-container-low transition-all disabled:opacity-40 disabled:cursor-not-allowed";

    return (
        <div className="flex-grow flex flex-col overflow-hidden bg-white rounded-xl shadow-sm border border-outline-variant">
            <div className="overflow-auto flex-grow">
                <table className="w-full text-left border-collapse">
                    <thead className="sticky top-0 bg-surface-container-low z-10">
                        <tr>
                            {["Order ID", "Customer", "Seller", "Issue Type", "Status", "Date", "Actions"].map((h, i) => (
                                <th
                                    key={h}
                                    className={`px-6 py-4 text-label-md text-on-surface-variant border-b border-outline-variant ${i === 6 ? "text-right" : ""
                                        }`}
                                >
                                    {h}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-outline-variant/50">
                        {disputes.map((d) => {
                            const status = STATUS_META[d.status];
                            return (
                                <tr
                                    key={d.id}
                                    onClick={() => onView(d)}
                                    className="hover:bg-surface-bright/50 transition-colors cursor-pointer"
                                >
                                    <td className="px-6 py-4">
                                        <span className="text-body-sm font-bold text-primary">#{d.orderId}</span>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className="text-body-sm font-medium">{d.customerName}</span>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex flex-col">
                                            <span className="text-body-sm font-medium">{d.sellerName}</span>
                                            <span className={`text-[10px] px-1.5 py-0.5 rounded w-fit font-bold uppercase mt-0.5 ${d.sellerBadge.badge}`}>
                                                {d.sellerBadge.label}
                                            </span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className={`px-2.5 py-1 rounded-md text-[11px] font-bold ${ISSUE_BADGE[d.issueType]}`}>
                                            {d.issueType}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className={`flex items-center gap-1.5 text-[11px] font-bold ${status.text}`}>
                                            <span
                                                className={`w-2 h-2 rounded-full ${status.pulse ? "animate-pulse" : ""}`}
                                                style={{ backgroundColor: status.dot }}
                                            />
                                            {status.label}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-body-sm text-on-surface-variant">{formatDate(d.date)}</td>
                                    <td className="px-6 py-4 text-right">
                                        <button
                                            type="button"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                onView(d);
                                            }}
                                            className="bg-surface-container-highest px-4 py-1.5 rounded-lg text-xs font-bold hover:bg-primary-container hover:text-white transition-all"
                                        >
                                            View
                                        </button>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>

            <div className="p-4 border-t border-outline-variant flex items-center justify-between text-body-sm">
                <span className="text-on-surface-variant">
                    Showing {from} to {to} of {total} disputes
                </span>
                {totalPages > 1 && (
                    <div className="flex gap-2">
                        <button type="button" onClick={() => onPage(page - 1)} disabled={page === 1} className={pageBtn} aria-label="Previous page">
                            <Icon name="chevron_left" className="text-sm" />
                        </button>
                        {getPages(page, totalPages).map((p, i) =>
                            p === "..." ? (
                                <span key={`dots-${i}`} className="px-1">...</span>
                            ) : (
                                <button
                                    key={p}
                                    type="button"
                                    onClick={() => onPage(p)}
                                    className={`px-3 border rounded-md text-xs font-bold transition-all ${p === page
                                            ? "border-primary-container bg-primary-container text-white"
                                            : "border-outline-variant font-medium hover:bg-surface-container-low"
                                        }`}
                                >
                                    {p}
                                </button>
                            )
                        )}
                        <button
                            type="button"
                            onClick={() => onPage(page + 1)}
                            disabled={page === totalPages}
                            className={pageBtn}
                            aria-label="Next page"
                        >
                            <Icon name="chevron_right" className="text-sm" />
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}