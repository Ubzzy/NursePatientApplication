import React from "react";
import { useNavigate } from "react-router-dom";
import { gql, useQuery } from "@apollo/client";
import { Page, PageHead, useUser } from "../ui";

export const GET_TIPS = gql`
    query getAlltips {
        tips { _id message createdBy }
    }
`;

function ListTips() {
    const navigate = useNavigate();
    const user = useUser("nurse");
    const { data, loading, error } = useQuery(GET_TIPS, { fetchPolicy: "network-only" });

    if (!user) return null;
    const tips = data ? data.tips : [];

    return (
        <Page>
            <PageHead back={{ to: "/nurse-dashboard", label: "Back to dashboard" }} title="Health tips" subtitle="Patients see one of these at random as their tip of the day." />
            <div className="panel">
                <div className="panel-title">
                    <h2>{loading ? "Loading…" : `${tips.length} tip${tips.length === 1 ? "" : "s"}`}</h2>
                    <button className="btn btn-brand" onClick={() => navigate("/tips/add")}><i className="bi bi-plus-lg"></i> New tip</button>
                </div>
                {error && <div className="alert alert-danger">Couldn't load tips. Try refreshing in a moment.</div>}
                {!loading && tips.length === 0 ? <div className="empty">No tips yet. Add the first one.</div> : (
                    <table className="table table-clean table-hover">
                        <thead><tr><th>Tip</th><th>Written by</th><th></th></tr></thead>
                        <tbody>
                            {tips.map((tip) => (
                                <tr key={tip._id} className="clickable-row" onClick={() => navigate("/tips/details/" + tip._id)}>
                                    <td>{tip.message}</td>
                                    <td className="text-nowrap">{tip.createdBy}</td>
                                    <td className="text-end text-secondary"><i className="bi bi-chevron-right"></i></td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>
        </Page>
    );
}

export default ListTips;
