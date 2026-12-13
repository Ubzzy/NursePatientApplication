import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { gql, useMutation, useQuery } from "@apollo/client";
import { homeFor, Page, PageHead, useUser } from "../ui";

const ADD_COVID19 = gql`
    mutation AddCovid19($firstName: String!, $lastName: String!, $symptoms: [String], $submittedOn: String) {
        addCovid19(firstName: $firstName, lastName: $lastName, symptoms: $symptoms, submittedOn: $submittedOn) { _id }
    }
`;

const GET_PATIENTS = gql`
    query patients { patients { _id firstName lastName } }
`;

const SYMPTOMS = [
    ["fever", "Fever", "thermometer-high"],
    ["cough", "Cough", "wind"],
    ["shortness_of_breath", "Shortness of breath", "lungs"],
    ["fatigue", "Fatigue", "battery-half"],
    ["body_aches", "Body aches", "bandaid"],
    ["loss_of_taste_or_smell", "Loss of taste or smell", "cup-hot"],
    ["sore_throat", "Sore throat", "chat-left-dots"],
    ["diarrhea", "Diarrhea", "droplet"],
    ["headache", "Headache", "emoji-dizzy"],
];

function Covid19() {
    const navigate = useNavigate();
    const user = useUser();
    const [symptoms, setSymptoms] = useState([]);
    const [patientId, setPatientId] = useState("");
    const [done, setDone] = useState("");
    const [error, setError] = useState("");
    const [addCovid19, { loading }] = useMutation(ADD_COVID19);
    const { data: patientsData } = useQuery(GET_PATIENTS, { skip: !user || !user.isNurse });

    if (!user) return null;

    const toggle = (value) => {
        setSymptoms(symptoms.includes(value) ? symptoms.filter((s) => s !== value) : [...symptoms, value]);
    };

    const submit = async (e) => {
        e.preventDefault();
        setError("");
        let person = user;
        if (user.isNurse) {
            person = patientsData && patientsData.patients.find((p) => p._id === patientId);
            if (!person) return setError("Pick a patient first.");
        }
        try {
            await addCovid19({ variables: { firstName: person.firstName, lastName: person.lastName, symptoms, submittedOn: "" } });
            setDone(symptoms.length
                ? `Check-in saved with ${symptoms.length} symptom${symptoms.length > 1 ? "s" : ""}. A nurse will review it.`
                : "Check-in saved with no symptoms. Glad you're feeling well!");
            setSymptoms([]);
        } catch (err) {
            setError("Couldn't save the check-in. Please try again.");
        }
    };

    return (
        <Page narrow>
            <PageHead
                back={{ to: homeFor(user), label: "Back to dashboard" }}
                title="COVID-19 check-in"
                subtitle={user.isNurse ? "Log the symptoms a patient reports." : "Tick any symptoms you have right now. Leave them all blank if you feel fine."}
            />
            {done && (
                <div className="alert alert-success d-flex justify-content-between align-items-center">
                    <span><i className="bi bi-check-circle me-2"></i>{done}</span>
                    <button className="btn btn-sm btn-outline-success" onClick={() => navigate(homeFor(user))}>Done</button>
                </div>
            )}
            <form className="panel" onSubmit={submit}>
                {user.isNurse && (
                    <div className="mb-4">
                        <label className="form-label" htmlFor="patient">Patient</label>
                        <select id="patient" className="form-select" value={patientId} onChange={(e) => setPatientId(e.target.value)}>
                            <option value="">Select a patient</option>
                            {patientsData && patientsData.patients.map((p) => (
                                <option key={p._id} value={p._id}>{p.firstName} {p.lastName}</option>
                            ))}
                        </select>
                    </div>
                )}
                <div className="symptom-grid mb-4">
                    {SYMPTOMS.map(([value, label, icon]) => (
                        <div key={value} role="checkbox" aria-checked={symptoms.includes(value)} tabIndex={0}
                            className={"symptom" + (symptoms.includes(value) ? " on" : "")}
                            onClick={() => toggle(value)}
                            onKeyDown={(e) => (e.key === " " || e.key === "Enter") && (e.preventDefault(), toggle(value))}>
                            <i className={"bi bi-" + (symptoms.includes(value) ? "check-circle-fill text-success" : icon)}></i>
                            {label}
                        </div>
                    ))}
                </div>
                {error && <div className="alert alert-danger py-2">{error}</div>}
                <button type="submit" className="btn btn-brand px-4" disabled={loading}>
                    {loading ? "Saving…" : `Submit check-in${symptoms.length ? ` (${symptoms.length})` : ""}`}
                </button>
            </form>
        </Page>
    );
}

export default Covid19;
