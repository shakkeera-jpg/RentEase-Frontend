import React, { useEffect } from "react";
import useAdminStore from "../store/AdminStore";

const verification = () => { 
    const { pendingList, fetchPending, processVerification, loading } = useAdminStore();

    useEffect(() => { 
        fetchPending(); 
    }, [fetchPending]);

    if (loading) return <p>Loading verifications...</p>;

    const handleViewDocument = (docUrl) => {
    const baseUrl = "http://127.0.0.1:8000";
    
    
    const finalUrl = docUrl.startsWith("http") 
        ? docUrl 
        : `${baseUrl}${docUrl.startsWith('/') ? '' : '/'}${docUrl}`;
    
    console.log("Corrected URL:", finalUrl);
    window.open(finalUrl, "_blank");
};

    return (
        <div style={{ padding: "30px" }}>
            <h2>Verification Requests</h2>
            {pendingList.length === 0 ? <p>No pending requests.</p> : (
                <table border="1" width="100%" style={{ borderCollapse: 'collapse' }}>
                    <thead>
                        <tr>
                            <th>Email</th>
                            <th>Document</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {pendingList.map(user => (
                            <tr key={user.id}>
                                <td>{user.email}</td>
                                <td>
                                    <button
                                        type="button"
                                        onClick={() => handleViewDocument(user.id_document)}
                                        style={{ color: 'blue', textDecoration: 'underline', cursor: 'pointer', border: 'none', background: 'none' }}
                                    >
                                        View ID Document
                                    </button>
                                </td>
                                <td>
                                    <button onClick={() => processVerification(user.id, "APPROVED")}>Approve</button>
                                    <button style={{ marginLeft: "10px" }} onClick={() => {
                                        const r = prompt("Reason for rejection:");
                                        if (r) processVerification(user.id, "REJECTED", r);
                                    }}>Reject</button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}
        </div>
    );
};

export default verification;