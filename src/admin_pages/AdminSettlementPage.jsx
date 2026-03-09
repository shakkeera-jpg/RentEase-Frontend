import React, { useEffect, useState } from "react";

const AdminSettlementPage = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState(null);

  const token = localStorage.getItem("access");

  useEffect(() => {
    fetchSettlements();
  }, []);

  const fetchSettlements = async () => {
    try {
      const res = await fetch("http://127.0.0.1:8000/api/settlements/", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await res.json();

      if (res.ok) {
        setBookings(data);
      } else {
        alert(data.error || "Failed to load settlements");
      }
    } catch (err) {
      alert("Server connection error");
    } finally {
      setLoading(false);
    }
  };

  const handleSettle = async (id) => {
    const confirmAction = window.confirm(
      "This will automatically refund the renter (if applicable). After that, you must manually transfer the owner payout. Continue?"
    );

    if (!confirmAction) return;

    setProcessingId(id);

    try {
      const res = await fetch(
        `http://127.0.0.1:8000/api/settlements/${id}/settle/`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      const data = await res.json();

      if (res.ok) {
        alert(
          `Refund Successful!
Refund ID: ${data.refund_id || "No refund needed"}

Now manually transfer ₹${data.owner_payout} to owner.`
        );

        setBookings(bookings.filter((b) => b.id !== id));
      } else {
        alert(data.error || "Settlement failed");
      }
    } catch (err) {
      alert("Server error");
    } finally {
      setProcessingId(null);
    }
  };

  if (loading) {
    return (
      <div style={{ padding: "30px" }}>
        <h3>Loading settlements...</h3>
      </div>
    );
  }

  return (
    <div style={{ padding: "30px" }}>
      <h2>Admin Settlement Dashboard</h2>

      {bookings.length === 0 ? (
        <p>No pending settlements found.</p>
      ) : (
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ background: "#f2f2f2" }}>
              <th>Asset</th>
              <th>Owner</th>
              <th>Owner Bank</th>
              <th>Renter</th>
              <th>Deposit</th>
              <th>Penalty</th>
              <th>Owner Payout</th>
              <th>Renter Refund</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {bookings.map((b) => (
              <tr key={b.id} style={{ borderBottom: "1px solid #ddd" }}>
                <td>{b.asset}</td>
                <td>{b.owner}</td>
                <td>
                  {b.owner_bank_name}
                  <br />
                  <small>{b.owner_account_number}</small>
                </td>
                <td>{b.renter}</td>
                <td>₹{b.deposit}</td>
                <td>₹{b.penalty}</td>
                <td style={{ color: "green", fontWeight: "bold" }}>
                  ₹{b.owner_payout}
                </td>
                <td style={{ color: "blue" }}>
                  ₹{b.renter_refund}
                </td>
                <td>
                  <button
                    onClick={() => handleSettle(b.id)}
                    disabled={processingId === b.id}
                    style={{
                      padding: "6px 10px",
                      background: "#4CAF50",
                      color: "white",
                      border: "none",
                      borderRadius: "4px",
                      cursor: "pointer",
                    }}
                  >
                    {processingId === b.id
                      ? "Processing..."
                      : "Settle & Refund"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default AdminSettlementPage;