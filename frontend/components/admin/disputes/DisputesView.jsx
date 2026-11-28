"use client";

import { useEffect, useMemo, useState } from "react";
import Icon from "@/components/ui/Icon";
import DisputesTable from "@/components/admin/disputes/DisputesTable";
import DisputeDetailModal from "@/components/admin/disputes/DisputeDetailModal";
import { useDisputeStore } from "@/store/admin/disputeStore";
import { DISPUTE_TABS, filterDisputes } from "@/lib/admin/disputes";
import { toast } from "@/lib/toast";

const PAGE_SIZE = 4;

export default function DisputesView() {
    const disputes = useDisputeStore((s) => s.disputes);
    const rejectDispute = useDisputeStore((s) => s.rejectDispute);
    const issueRefund = useDisputeStore((s) => s.issueRefund);

    const [mounted, setMounted] = useState(false);
    const [search, setSearch] = useState("");
    const [tab, setTab] = useState("all");
    const [page, setPage] = useState(1);
    const [viewing, setViewing] = useState(null);

    useEffect(() => setMounted(true), []);

    const filtered = useMemo(() => filterDisputes(disputes, { search, tab }), [disputes, search, tab]);
    const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
    const currentPage = Math.min(page, totalPages);
    const start = (currentPage - 1) * PAGE_SIZE;
    const visible = filtered.slice(start, start + PAGE_SIZE);

    function changeTab(key) {
        setTab(key);
        setPage(1);
    }

    function handleReject(dispute) {
        rejectDispute(dispute.id);
        toast.success(`Dispute #${dispute.id} rejected`);
        setViewing(null);
    }

    function handleRefund(dispute) {
        issueRefund(dispute.id);
        toast.success(`Refund issued for #${dispute.id}`);
        setViewing(null);
    }

    return (
        <>
            <div className="flex items-center justify-between mb-6 flex-wrap gap-4">
                <div>
                    <h1 className="text-headline-sm font-bold text-on-surface">Order Disputes</h1>
                    <p className="text-on-surface-variant text-body-sm">Resolve conflicts between buyers and sellers.</p>
                </div>
                <div className="relative w-full max-w-sm">
                    <Icon name="search" className="absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant text-sm" />
                    <input
                        type="text"
                        value={search}
                        onChange={(e) => {
                            setSearch(e.target.value);
                            setPage(1);
                        }}
                        placeholder="Search dispute ID, customer, or order..."
                        className="w-full pl-10 pr-4 py-2 bg-surface-container-low border border-outline-variant rounded-xl text-sm focus-within:ring-2 focus:ring-primary-container transition-all outline-none"
                    />
                </div>
            </div>

            <div className="flex gap-stack-md h-[calc(100vh-220px)] overflow-hidden">
                <div className="flex-grow flex flex-col gap-stack-md overflow-hidden">
                    <div className="p-4 border border-outline-variant rounded-xl bg-surface-bright flex items-center justify-between flex-wrap gap-3">
                        <div className="flex items-center gap-3 flex-wrap">
                            <span className="text-body-sm font-semibold text-on-surface-variant">Filter by:</span>
                            <div className="flex gap-2 flex-wrap">
                                {DISPUTE_TABS.map((t) => (
                                    <button
                                        key={t.key}
                                        type="button"
                                        onClick={() => changeTab(t.key)}
                                        className={`px-3 py-1.5 rounded-full border text-xs font-semibold transition-colors ${tab === t.key
                                                ? "border-primary-container bg-primary-container/10 text-primary-container"
                                                : "border-outline-variant text-on-surface-variant hover:bg-surface-container-low"
                                            }`}
                                    >
                                        {t.label}
                                    </button>
                                ))}
                            </div>
                        </div>
                        <button
                            type="button"
                            onClick={() => toast.success("Dispute report export will start shortly")}
                            className="flex items-center gap-2 text-xs font-semibold text-primary-container hover:underline"
                        >
                            <Icon name="download" className="text-sm" />
                            Export Report
                        </button>
                    </div>

                    {!mounted ? (
                        <div className="flex-grow bg-surface-container rounded-xl animate-pulse" />
                    ) : visible.length > 0 ? (
                        <DisputesTable
                            disputes={visible}
                            page={currentPage}
                            totalPages={totalPages}
                            from={start + 1}
                            to={start + visible.length}
                            total={filtered.length}
                            onPage={(p) => setPage(Math.min(totalPages, Math.max(1, p)))}
                            onView={setViewing}
                        />
                    ) : (
                        <div className="flex-grow flex flex-col items-center justify-center text-center bg-white border border-outline-variant rounded-xl">
                            <Icon name="task_alt" className="text-[64px] text-outline-variant" />
                            <h3 className="text-headline-sm text-on-secondary-fixed mt-4">No disputes found</h3>
                            <p className="text-on-surface-variant mt-1">Try a different search or filter.</p>
                        </div>
                    )}
                </div>
            </div>

            {viewing && (
                <DisputeDetailModal
                    dispute={viewing}
                    onClose={() => setViewing(null)}
                    onReject={handleReject}
                    onRefund={handleRefund}
                />
            )}
        </>
    );
}