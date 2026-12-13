import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { gql, useMutation, useQuery } from "@apollo/client";
import { Page, PageHead, useUser } from "../ui";
import TipForm from "./TipForm";

const GET_TIP = gql`
    query getTip($_id: String!) {
        tip(id: $_id) { _id message createdBy }
    }
`;

const UPDATE_TIP = gql`
    mutation UpdateTip($_id: String!, $message: String!, $createdBy: String!) {
        updateTip(_id: $_id, message: $message, createdBy: $createdBy) { _id message createdBy }
    }
`;

function EditTip() {
    const { id } = useParams();
    const navigate = useNavigate();
    const user = useUser("nurse");
    const [tip, setTip] = useState({ message: "", createdBy: "" });
    const [error, setError] = useState("");
    const { data, loading } = useQuery(GET_TIP, { variables: { _id: id }, fetchPolicy: "network-only" });
    const [updateTip, { loading: saving }] = useMutation(UPDATE_TIP);

    useEffect(() => {
        if (data && data.tip) setTip(data.tip);
    }, [data]);

    if (!user) return null;

    const save = async (e) => {
        e.preventDefault();
        try {
            await updateTip({ variables: { _id: id, message: tip.message, createdBy: tip.createdBy } });
            navigate("/tips/details/" + id);
        } catch (err) {
            setError("Couldn't save your changes. Please try again.");
        }
    };

    return (
        <Page narrow>
            <PageHead back={{ to: "/tips/details/" + id, label: "Back to tip" }} title="Edit tip" />
            {loading ? <div className="panel empty">Loading…</div> : (
                <TipForm tip={tip} onChange={setTip} onSubmit={save} onCancel={() => navigate("/tips/details/" + id)} saving={saving} submitLabel="Save changes" error={error} />
            )}
        </Page>
    );
}

export default EditTip;
