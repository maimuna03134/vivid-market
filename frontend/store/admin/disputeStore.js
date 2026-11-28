import { create } from "zustand";
import { persist } from "zustand/middleware";
import { mockDisputes } from "@/constants/admin/disputes";

// Temporary: dispute status and resolution actions are kept in the browser.
// Once the backend is ready this becomes GET /api/admin/disputes + PUT /api/admin/disputes/:id.
export const useDisputeStore = create(
    persist(
        (set) => ({
            disputes: mockDisputes,

            rejectDispute: (id) =>
                set((state) => ({
                    disputes: state.disputes.map((d) =>
                        d.id === id
                            ? {
                                ...d,
                                status: "rejected",
                                messages: [...d.messages, { from: "admin_note", text: "Dispute rejected by admin.", at: new Date().toISOString() }]
                            }
                            : d
                    )
                })),

            issueRefund: (id) =>
                set((state) => ({
                    disputes: state.disputes.map((d) =>
                        d.id === id
                            ? {
                                ...d,
                                status: "resolved",
                                messages: [
                                    ...d.messages,
                                    { from: "admin_note", text: `Full refund of ${d.orderAmount.toFixed(2)} issued by admin.`, at: new Date().toISOString() }
                                ]
                            }
                            : d
                    )
                }))
        }),
        { name: "vivid-admin-disputes" }
    )
);