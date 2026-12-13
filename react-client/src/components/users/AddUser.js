import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { gql, useMutation } from "@apollo/client";
import { Page, PageHead, useUser } from "../ui";

const ADD_USER = gql`
    mutation AddUser($firstName: String!, $lastName: String!, $email: String!, $password: String!, $isNurse: Boolean!) {
        addUser(firstName: $firstName, lastName: $lastName, email: $email, password: $password, isNurse: $isNurse) {
            _id
            firstName
        }
    }
`;

const EMPTY = { firstName: "", lastName: "", email: "", password: "" };

function AddUser() {
    const navigate = useNavigate();
    const user = useUser("nurse");
    const [form, setForm] = useState(EMPTY);
    const [isNurse, setIsNurse] = useState(false);
    const [done, setDone] = useState("");
    const [error, setError] = useState("");
    const [addUser, { loading }] = useMutation(ADD_USER);

    if (!user) return null;

    const set = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    const save = async (e) => {
        e.preventDefault();
        setError("");
        setDone("");
        if (form.password.length < 7) return setError("The password needs at least 7 characters.");
        try {
            await addUser({ variables: { ...form, isNurse } });
            setDone(`${form.firstName}'s ${isNurse ? "nurse" : "patient"} account is ready. They can log in now.`);
            setForm(EMPTY);
        } catch (err) {
            setError(err.message.includes("already exists") ? "An account with this email already exists." : "Couldn't create the account. Please try again.");
        }
    };

    return (
        <Page narrow>
            <PageHead back={{ to: "/nurse-dashboard", label: "Back to dashboard" }} title="Add a user" subtitle="Create an account for a new patient or another nurse." />
            {done && <div className="alert alert-success"><i className="bi bi-check-circle me-2"></i>{done}</div>}
            <form className="panel" onSubmit={save}>
                <div className="mb-4">
                    <label className="form-label d-block">Account type</label>
                    <div className="btn-group" role="group">
                        <button type="button" className={"btn " + (!isNurse ? "btn-brand" : "btn-outline-brand")} onClick={() => setIsNurse(false)}>
                            <i className="bi bi-person"></i> Patient
                        </button>
                        <button type="button" className={"btn " + (isNurse ? "btn-brand" : "btn-outline-brand")} onClick={() => setIsNurse(true)}>
                            <i className="bi bi-heart-pulse"></i> Nurse
                        </button>
                    </div>
                </div>
                <div className="row">
                    <div className="col-md-6 mb-3">
                        <label className="form-label" htmlFor="firstName">First name</label>
                        <input className="form-control" id="firstName" name="firstName" value={form.firstName} onChange={set} required />
                    </div>
                    <div className="col-md-6 mb-3">
                        <label className="form-label" htmlFor="lastName">Last name</label>
                        <input className="form-control" id="lastName" name="lastName" value={form.lastName} onChange={set} required />
                    </div>
                    <div className="col-md-6 mb-3">
                        <label className="form-label" htmlFor="email">Email</label>
                        <input className="form-control" type="email" id="email" name="email" value={form.email} onChange={set} required />
                    </div>
                    <div className="col-md-6 mb-3">
                        <label className="form-label" htmlFor="password">Password</label>
                        <input className="form-control" type="password" id="password" name="password" value={form.password} onChange={set} required />
                        <div className="form-text">At least 7 characters.</div>
                    </div>
                </div>
                {error && <div className="alert alert-danger py-2">{error}</div>}
                <div className="d-flex gap-2">
                    <button type="submit" className="btn btn-brand px-4" disabled={loading}>{loading ? "Creating…" : "Create account"}</button>
                    <button type="button" className="btn btn-outline-secondary" onClick={() => navigate("/nurse-dashboard")}>Cancel</button>
                </div>
            </form>
        </Page>
    );
}

export default AddUser;
