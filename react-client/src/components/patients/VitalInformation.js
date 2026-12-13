import React, { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { gql, useMutation, useQuery } from "@apollo/client";
import { homeFor, Page, PageHead, useUser } from "../ui";

const ADD_VITALS = gql`
    mutation AddVitalInformation(
        $userId: String!, $cp: String!, $trestbps: String!, $chol: String!, $fps: String!,
        $restecg: String!, $thalch: String!, $exang: String!, $oldpeak: String!,
        $slope: String!, $thal: String!, $target: String!
    ) {
        addVitalInformation(
            userId: $userId, cp: $cp, trestbps: $trestbps, chol: $chol, fps: $fps,
            restecg: $restecg, thalch: $thalch, exang: $exang, oldpeak: $oldpeak,
            slope: $slope, thal: $thal, target: $target
        ) { _id }
    }
`;

const GET_PATIENTS = gql`
    query patients {
        patients { _id firstName lastName }
    }
`;

// Field meanings follow the UCI heart disease dataset
const SELECTS = {
    cp: { label: "Chest pain type", options: ["Typical angina", "Atypical angina", "Non-anginal pain", "No symptoms"] },
    fps: { label: "Fasting blood sugar above 120 mg/dl", options: ["No", "Yes"] },
    restecg: { label: "Resting ECG result", options: ["Normal", "ST-T wave abnormality", "Left ventricular hypertrophy"] },
    exang: { label: "Chest pain during exercise", options: ["No", "Yes"] },
    slope: { label: "Slope of peak exercise ST segment", options: ["Upsloping", "Flat", "Downsloping"] },
    thal: { label: "Thalassemia test", options: ["Not tested", "Fixed defect", "Normal", "Reversible defect"] },
    target: { label: "Heart disease diagnosis", options: ["Not diagnosed", "Diagnosed"] },
};

const NUMBERS = {
    trestbps: { label: "Resting blood pressure", unit: "mm Hg", placeholder: "120", min: 60, max: 250 },
    chol: { label: "Cholesterol", unit: "mg/dl", placeholder: "200", min: 80, max: 600 },
    thalch: { label: "Max heart rate reached", unit: "bpm", placeholder: "150", min: 50, max: 230 },
    oldpeak: { label: "ST depression after exercise", unit: "mm", placeholder: "1.0", min: 0, max: 10, step: "0.1" },
};

const EMPTY = { userId: "", cp: "", trestbps: "", chol: "", fps: "0", restecg: "0", thalch: "", exang: "0", oldpeak: "0", slope: "1", thal: "2", target: "" };

function VitalInformation() {
    const navigate = useNavigate();
    const location = useLocation();
    const user = useUser();
    const presetPatient = new URLSearchParams(location.search).get("patient") || "";
    const [form, setForm] = useState({ ...EMPTY, userId: presetPatient });
    const [error, setError] = useState("");
    const [addVitals, { loading }] = useMutation(ADD_VITALS);
    const { data: patientsData } = useQuery(GET_PATIENTS, { skip: !user || !user.isNurse });

    if (!user) return null;

    const set = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    const save = async (e) => {
        e.preventDefault();
        setError("");
        const variables = { ...form, userId: user.isNurse ? form.userId : user._id };
        if (!variables.userId) return setError("Pick a patient first.");
        if (!variables.trestbps || !variables.chol || !variables.thalch || variables.cp === "") {
            return setError("Fill in blood pressure, cholesterol, heart rate and chest pain type.");
        }
        try {
            await addVitals({ variables });
            navigate(homeFor(user));
        } catch (err) {
            setError("Couldn't save the reading. Please try again.");
        }
    };

    const select = (name) => (
        <div className="col-md-6 mb-3" key={name}>
            <label className="form-label" htmlFor={name}>{SELECTS[name].label}</label>
            <select id={name} name={name} className="form-select" value={form[name]} onChange={set}>
                {(name === "cp" || name === "target") && <option value="">Select</option>}
                {SELECTS[name].options.map((o, i) => <option key={o} value={String(i)}>{o}</option>)}
            </select>
        </div>
    );

    const number = (name) => {
        const f = NUMBERS[name];
        return (
            <div className="col-md-6 mb-3" key={name}>
                <label className="form-label" htmlFor={name}>{f.label}</label>
                <div className="input-group">
                    <input id={name} name={name} type="number" className="form-control" placeholder={f.placeholder}
                        min={f.min} max={f.max} step={f.step || "1"} value={form[name]} onChange={set} />
                    <span className="input-group-text">{f.unit}</span>
                </div>
            </div>
        );
    };

    return (
        <Page narrow>
            <PageHead
                back={{ to: homeFor(user), label: "Back to dashboard" }}
                title={user.isNurse ? "Record a patient's vitals" : "Log my vitals"}
                subtitle="Heart health readings, based on the measures used in the UCI heart disease study."
            />
            <form className="panel" onSubmit={save}>
                {user.isNurse && (
                    <div className="mb-4">
                        <label className="form-label" htmlFor="userId">Patient</label>
                        <select id="userId" name="userId" className="form-select" value={form.userId} onChange={set}>
                            <option value="">Select a patient</option>
                            {patientsData && patientsData.patients.map((p) => (
                                <option key={p._id} value={p._id}>{p.firstName} {p.lastName}</option>
                            ))}
                        </select>
                    </div>
                )}
                <h3 className="h6 text-secondary text-uppercase mb-3">Measurements</h3>
                <div className="row">{["trestbps", "chol", "thalch", "oldpeak"].map(number)}</div>
                <h3 className="h6 text-secondary text-uppercase mb-3 mt-2">Symptoms and tests</h3>
                <div className="row">
                    {["cp", "fps", "restecg", "exang", "slope", "thal"].map(select)}
                    {user.isNurse && select("target")}
                </div>
                {error && <div className="alert alert-danger py-2">{error}</div>}
                <div className="d-flex gap-2 mt-2">
                    <button type="submit" className="btn btn-brand px-4" disabled={loading}>{loading ? "Saving…" : "Save reading"}</button>
                    <button type="button" className="btn btn-outline-secondary" onClick={() => navigate(homeFor(user))}>Cancel</button>
                </div>
            </form>
        </Page>
    );
}

export default VitalInformation;
