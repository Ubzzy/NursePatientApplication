import React, { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { gql, useMutation, useQuery } from "@apollo/client";
import { Page, PageHead, useUser } from "../ui";

const GET_TIP = gql`
    query getTip($_id: String!) {
        tip(id: $_id) { _id message createdBy }
    }
`;

const DELETE_TIP = gql`
    mutation DeleteTip($_id: String!) {
        deleteTip(id: $_id) { _id }
    }
`;

function TipDetails() {
    const { id } = useParams();
    const navigate = useNavigate();
    const user = useUser("nurse");
    const [confirming, setConfirming] = useState(false);
    const { data, loading, error } = useQuery(GET_TIP, { variables: { _id: id }, fetchPolicy: "network-only" });
    const [deleteTip, { loading: deleting }] = useMutation(DELETE_TIP);

    if (!user) return null;
    const tip = data && data.tip;

    const remove = async () => {
        await deleteTip({ variables: { _id: id } });
        navigate("/tips");
    };

    return (
        <Page narrow>
            <PageHead back={{ to: "/tips", label: "Back to tips" }} title="Tip details" />
            {loading ? <div className="panel empty">Loading…</div> : error || !tip ? (
                <div className="panel empty">This tip couldn't be found. It may have been deleted.</div>
            ) : (
                <div className="panel">
                    <p className="fs-5 fw-semibold mb-2">“{tip.message}”</p>
                    <p className="text-secondary mb-4">Written by {tip.createdBy}</p>
                    {confirming ? (
                        <div className="alert alert-danger d-flex flex-wrap justify-content-between align-items-center gap-2 mb-0">
                            <span>Delete this tip for good?</span>
                            <span>
                                <button className="btn btn-danger btn-sm me-2" disabled={deleting} onClick={remove}>Delete</button>
                                <button className="btn btn-outline-secondary btn-sm" onClick={() => setConfirming(false)}>Keep it</button>
                            </span>
                        </div>
                    ) : (
                        <div className="d-flex gap-2">
                            <button className="btn btn-brand" onClick={() => navigate("/tips/edit/" + id)}><i className="bi bi-pencil"></i> Edit</button>
                            <button className="btn btn-outline-danger" onClick={() => setConfirming(true)}><i className="bi bi-trash"></i> Delete</button>
                        </div>
                    )}
                </div>
            )}
        </Page>
    );
}

export default TipDetails;
