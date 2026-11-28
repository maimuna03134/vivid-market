"use client";

import Icon from "@/components/ui/Icon";
import { formatPrice } from "@/lib/format";
import { STATUS_META } from "@/lib/admin/disputes";
import { toast } from "@/lib/toast";

function formatTime(iso) {
    return new Date(iso).toLocaleString("en-US", {
        month: "short",
        day: "numeric",
        hour: "numeric",
        minute: "2-digit"
    });
}

export default function DisputeDetailModal({ dispute, onClose, onReject, onRefund }) {
    const status = STATUS_META[dispute.status];
    const active = dispute.status === "open" || dispute.status === "in_review";

    return (
        <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="dispute-modal-title"
            className="fixed inset-0 z-[60] flex items-center justify-center p-margin-mobile bg-black/50"
            onClick={onClose}
        >
            <div
                onClick={(e) => e.stopPropagation()}
                className="bg-white rounded-xl shadow-2xl w-full max-w-lg max-h-[90vh] flex flex-col overflow-hidden"
            >
                {/* Dark header */}
                <div className="p-6 bg-[#0F0F1A] text-white flex-shrink-0">
                    <div className="flex justify-between items-start mb-4">
                        <div>
                            <h2 id="dispute-modal-title" className="text-headline-sm font-bold">
                                Dispute Details
                            </h2>
                            <span className="text-body-sm text-secondary-fixed-dim">Case ID: #{dispute.id}</span>
                        </div>
                        <button type="button" onClick={onClose} aria-label="Close" className="text-white/60 hover:text-white">
                            <Icon name="close" />
                        </button>
                    </div>
                    <div className="flex gap-4">
                        <div className="flex-1 bg-white/5 p-3 rounded-lg border border-white/10">
                            <p className="text-[10px] uppercase font-bold text-white/40 mb-1">Order Amount</p>
                            <p className="text-lg font-bold text-primary-fixed-dim">{formatPrice(dispute.orderAmount)}</p>
                        </div>
                        <div className="flex-1 bg-white/5 p-3 rounded-lg border border-white/10 text-center">
                            <p className="text-[10px] uppercase font-bold text-white/40 mb-1">Status</p>
                            <span
                                className="inline-block px-2 py-0.5 rounded text-[10px] font-bold"
                                style={{ backgroundColor: `${status.dot}33`, color: status.dot }}
                            >
                                {status.label.toUpperCase()}
                            </span>
                        </div>
                    </div>
                </div>

                {/* Thread */}
                <div className="flex-grow overflow-y-auto p-6 flex flex-col gap-6 bg-surface-bright">
                    {dispute.messages.map((m, i) =>
                        m.from === "admin_note" ? (
                            <div key={i} className="bg-tertiary-container/10 p-3 rounded-lg border border-dashed border-tertiary-container/30">
                                <p className="text-[10px] font-bold text-tertiary uppercase flex items-center gap-1 mb-1">
                                    <Icon name="lock" className="text-sm" />
                                    Internal Admin Note
                                </p>
                                <p className="text-[11px] text-on-tertiary-container italic">{m.text}</p>
                            </div>
                        ) : (
                            <div key={i} className={`flex flex-col gap-2 ${m.from === "seller" ? "self-end items-end" : "self-start"}`}>
                                <div className="flex items-center gap-2 text-[11px] text-on-surface-variant font-medium">
                                    {m.from === "customer" ? (
                                        <>
                                            <Icon name="info" className="text-sm" />
                                            Opened by {dispute.customerName} • {formatTime(m.at)}
                                        </>
                                    ) : (
                                        <>
                                            Seller responded • {formatTime(m.at)}
                                            <Icon name="storefront" className="text-sm" />
                                        </>
                                    )}
                                </div>
                                <div
                                    className={`p-4 rounded-xl shadow-sm border border-outline-variant max-w-[85%] text-body-sm ${m.from === "seller" ? "bg-secondary-container text-on-secondary-container" : "bg-white text-on-surface"
                                        }`}
                                >
                                    {m.text}
                                </div>
                            </div>
                        )
                    )}
                </div>

                {/* Resolution actions */}
                <div className="p-6 border-t border-outline-variant bg-white flex-shrink-0 space-y-3">
                    <div className="grid grid-cols-2 gap-3">
                        <button
                            type="button"
                            onClick={() => toast.info("Direct messaging is coming soon")}
                            className="bg-[#1A1A2E] text-white py-2.5 rounded-lg text-xs font-bold hover:bg-black transition-all flex items-center justify-center gap-2"
                        >
                            <Icon name="chat" className="text-sm" />
                            Contact Seller
                        </button>
                        <button
                            type="button"
                            onClick={() => onReject(dispute)}
                            disabled={!active}
                            className="border border-outline text-on-surface py-2.5 rounded-lg text-xs font-bold hover:bg-surface-container-low transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                        >
                            Reject Dispute
                        </button>
                    </div>
                    <button
                        type="button"
                        onClick={() => onRefund(dispute)}
                        disabled={!active}
                        className="w-full bg-[#FF6B35] text-white py-3 rounded-lg text-sm font-extrabold hover:brightness-110 transition-all shadow-md active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                        Issue Full Refund ({formatPrice(dispute.orderAmount)})
                    </button>
                </div>
            </div>
        </div>
    );
}