import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { gql, useMutation } from "@apollo/client";
import { Page, PageHead, useUser } from "../ui";
import TipForm from "./TipForm";

const ADD_TIP = gql`
    mutation AddTip($message: String!, $createdBy: String!) {
        addTip(message: $message, createdBy: $createdBy) { _id }
    }
`;

function AddTip() {
    const navigate = useNavigate();
    const user = useUser("nurse");
    const [tip, setTip] = useState({ message: "", createdBy: user ? `${user.firstName} ${user.lastName}` : "" });
    const [error, setError] = useState("");
    const [addTip, { loading }] = useMutation(ADD_TIP);

    if (!user) return null;

    const save = async (e) => {
        e.preventDefault();
        try {
            await addTip({ variables: tip });
            navigate("/tips");
        } catch (err) {
            setError("Couldn't save the tip. Please try again.");
        }
    };

    return (
        <Page narrow>
            <PageHead back={{ to: "/tips", label: "Back to tips" }} title="New health tip" subtitle="Keep it short and practical. Patients see it as their tip of the day." />
            <TipForm tip={tip} onChange={setTip} onSubmit={save} onCancel={() => navigate("/tips")} saving={loading} submitLabel="Publish tip" error={error} />
        </Page>
    );
}

export default AddTip;
