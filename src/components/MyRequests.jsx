import React, { useEffect, useState } from "react";
import useProductStore from "../store/ProductStore";

const MyRequests = () => {
  const { ownerRequests, fetchOwnerRequests, manageRequest, finalizeBooking } = useProductStore();
  const [penalties, setPenalties] = useState({});

  useEffect(() => {
    fetchOwnerRequests();
  }, [fetchOwnerRequests]);

  const handlePenaltyChange = (id, value) => {
    setPenalties({ ...penalties, [id]: value });
  };

  return (
    <div className="p-6 bg-slate-50 min-h-screen font-sans">
      <div className="max-w-6xl mx-auto">
        <h3 className="text-2xl font-bold text-slate-800 mb-6">Lending Dashboard</h3>

        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          <table className="w-full text-left">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="p-4 text-xs font-semibold text-slate-500 uppercase">Asset & Renter</th>
                <th className="p-4 text-xs font-semibold text-slate-500 uppercase">Dates</th>
                <th className="p-4 text-xs font-semibold text-slate-500 uppercase">Total (Held)</th>
                <th className="p-4 text-xs font-semibold text-slate-500 uppercase">Status</th>
                <th className="p-4 text-xs font-semibold text-slate-500 uppercase text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {ownerRequests.map((req) => (
                <tr key={req.id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="p-4">
                    <div className="font-bold text-slate-900">{req.asset_title}</div>
                    <div className="text-sm text-slate-500">Renter: {req.renter_name || req.renter}</div>
                  </td>
                  <td className="p-4 text-sm text-slate-600">
                    {req.start_date} <span className="text-slate-400 mx-1">→</span> {req.end_date}
                  </td>
                  <td className="p-4 text-sm font-semibold text-slate-900">
                    ₹{req.total_paid}
                  </td>
                  <td className="p-4">
                    <span className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase ${req.status === 'OWNER_PENDING' ? 'bg-amber-100 text-amber-700' :
                        req.status === 'APPROVED' ? 'bg-blue-100 text-blue-700' :
                          req.status === 'ACTIVE' ? 'bg-emerald-100 text-emerald-700' :
                            req.status === 'RETURN_REQUESTED' ? 'bg-purple-100 text-purple-700' :
                              req.status === 'COMPLETED' ? 'bg-slate-100 text-slate-500' : 'bg-gray-100 text-gray-600'
                      }`}>
                      {req.status.replace("_", " ")}
                    </span>
                  </td>
                  <td className="p-4">
                    <div className="flex justify-center gap-2">

                      {/* STEP 1: INITIAL APPROVAL */}
                      {req.status === "OWNER_PENDING" && (
                        <>
                          <button onClick={() => manageRequest(req.id, "approve")} className="bg-emerald-600 text-white px-4 py-1.5 rounded-md text-sm hover:bg-emerald-700">Approve</button>
                          <button onClick={() => manageRequest(req.id, "reject")} className="border border-rose-200 text-rose-600 px-4 py-1.5 rounded-md text-sm hover:bg-rose-50">Reject</button>
                        </>
                      )}

                      {/* STEP 2: WAITING FOR RENTER PICKUP */}
                      {req.status === "APPROVED" && (
                        <span className="text-blue-500 text-xs italic">Waiting for Renter to pick up...</span>
                      )}

                      {/* STEP 3: ITEM IS OUT (ACTIVE) */}
                      {req.status === "ACTIVE" && (
                        <span className="text-emerald-600 text-xs font-bold">Item with Renter</span>
                      )}

                     
                      {req.status === "RETURN_REQUESTED" && (
                        <div className="flex items-center gap-2 bg-purple-50 p-2 rounded-lg border border-purple-100">
                          <input
                            type="number"
                            placeholder="Penalty ₹"
                            className="w-24 px-2 py-1 text-sm rounded border border-purple-200"
                            value={penalties[req.id] || ""}
                            onChange={(e) => handlePenaltyChange(req.id, e.target.value)}
                          />
                          <button
                            onClick={() => finalizeBooking(req.id, penalties[req.id])}
                            className="bg-purple-600 text-white px-3 py-1 rounded text-sm font-bold hover:bg-purple-700"
                          >
                            Finalize & Payout
                          </button>
                        </div>
                      )}

                      {req.status === "COMPLETED" && (
                        <span className="text-slate-400 text-sm flex items-center gap-1">
                          Done ✅
                        </span>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default MyRequests;