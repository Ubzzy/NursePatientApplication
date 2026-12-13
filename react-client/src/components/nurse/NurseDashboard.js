import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { gql, useMutation, useQuery, useLazyQuery } from "@apollo/client";
import { Page, Stat, Tile, useUser, VitalsTable } from "../ui";

const DASHBOARD = gql`
    query nurseDashboard {
        alerts { _id userName alertedOn }
        patients { _id firstName lastName email }
        tips { _id }
        covid19Reports { _id firstName lastName symptoms submittedOn }
    }
`;

const RESOLVE_ALERT = gql`
    mutation UpdateAlert($_id: String!) {
        updateAlert(_id: $_id) { _id }
    }
`;

const PATIENT_RECORDS = gql`
    query patientRecords($userId: String) {
        records(userId: $userId) {
            _id recordDate cp trestbps chol fps thalch target
        }
    }
`;

const pretty = (s) => s.replace(/_/g, " ");

function NurseDashboard() {
    const navigate = useNavigate();
    const user = useUser("nurse");
    const { data, loading, error, refetch } = useQuery(DASHBOARD, { fetchPolicy: "network-only" });
    const [resolveAlert] = useMutation(RESOLVE_ALERT);
    const [loadRecords, { data: recordData, loading: recordsLoading }] = useLazyQuery(PATIENT_RECORDS, { fetchPolicy: "network-only" });
    const [selected, setSelected] = useState(null);
    const [message, setMessage] = useState("");

    if (!user) return null;

    const alerts = data ? data.alerts : [];
    const patients = data ? data.patients : [];

    const resolve = async (alert) => {
        await resolveAlert({ variables: { _id: alert._id } });
        setMessage(`Alert from ${alert.userName} marked as resolved.`);
        refetch();
    };

    const showPatient = (patient) => {
        setSelected(patient);
        loadRecords({ variables: { userId: patient._id } });
    };

    return (
        <Page>
            <div className="hero">
                <h1>Good to see you, {user.firstName}</h1>
                <p>Here's what's happening with your patients today.</p>
            </div>

            {error && <div className="alert alert-danger">Couldn't load the dashboard. The server may be waking up, so try refreshing in a moment.</div>}

            <div className="stat-grid">
                <Stat label="Open alerts" value={loading ? "…" : alerts.length} danger={alerts.length > 0} />
                <Stat label="Patients" value={loading ? "…" : patients.length} />
                <Stat label="Health tips published" value={loading ? "…" : data ? data.tips.length : 0} />
                <Stat label="COVID check-ins" value={loading ? "…" : data ? data.covid19Reports.length : 0} />
            </div>

            <div className="tile-grid">
                <Tile icon="activity" title="Record vitals" text="Add a new heart health reading for a patient." onClick={() => navigate("/vital-information")} />
                <Tile icon="clipboard2-pulse" title="COVID check" text="Log a patient's COVID-19 symptoms." onClick={() => navigate("/covid19")} />
                <Tile icon="lightbulb" title="Health tips" text="Write and manage tips patients see each day." onClick={() => navigate("/tips")} />
                <Tile icon="person-plus" title="Add a user" text="Create an account for a new patient or nurse." onClick={() => navigate("/add-user")} />
            </div>

            <div className="panel">
                <div className="panel-title">
                    <h2><i className="bi bi-bell text-danger me-2"></i>Patients who need help</h2>
                </div>
                {message && <div className="alert alert-success py-2">{message}</div>}
                {alerts.length === 0 ? (
                    <div className="empty">No open alerts. Everyone is doing fine.</div>
                ) : (
                    <table className="table table-clean">
                        <thead><tr><th>Patient</th><th>Alerted at</th><th></th></tr></thead>
                        <tbody>
                            {alerts.map((a) => (
                                <tr key={a._id}>
                                    <td><strong>{a.userName}</strong></td>
                                    <td>{a.alertedOn}</td>
                                    <td className="text-end">
                                        <button className="btn btn-sm btn-brand" onClick={() => resolve(a)}>
                                            <i className="bi bi-check2"></i> Mark resolved
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>

            <div className="panel">
                <div className="panel-title">
                    <h2><i className="bi bi-people me-2"></i>Patients</h2>
                    <small className="text-secondary">Pick a patient to see their vitals</small>
                </div>
                {patients.length === 0 ? <div className="empty">No patients yet.</div> : (
                    <table className="table table-clean table-hover">
                        <thead><tr><th>Name</th><th>Email</th><th></th></tr></thead>
                        <tbody>
                            {patients.map((p) => (
                                <tr key={p._id} className={"clickable-row" + (selected && selected._id === p._id ? " table-active" : "")} onClick={() => showPatient(p)}>
                                    <td><strong>{p.firstName} {p.lastName}</strong></td>
                                    <td>{p.email}</td>
                                    <td className="text-end text-secondary"><i className="bi bi-chevron-right"></i></td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>

            {selected && (
                <div className="panel">
                    <div className="panel-title">
                        <h2>Vitals for {selected.firstName} {selected.lastName}</h2>
                        <button className="btn btn-sm btn-outline-brand" onClick={() => navigate("/vital-information?patient=" + selected._id)}>
                            <i className="bi bi-plus"></i> Add reading
                        </button>
                    </div>
                    {recordsLoading ? <div className="empty">Loading…</div> : <VitalsTable records={recordData ? recordData.records : []} />}
                </div>
            )}

            <div className="panel">
                <div className="panel-title"><h2><i className="bi bi-clipboard2-pulse me-2"></i>Recent COVID check-ins</h2></div>
                {!data || data.covid19Reports.length === 0 ? <div className="empty">No check-ins yet.</div> : (
                    <table className="table table-clean">
                        <thead><tr><th>Patient</th><th>Symptoms</th><th>Date</th></tr></thead>
                        <tbody>
                            {data.covid19Reports.map((c) => (
                                <tr key={c._id}>
                                    <td><strong>{c.firstName} {c.lastName}</strong></td>
                                    <td>
                                        {c.symptoms && c.symptoms.length
                                            ? c.symptoms.map((s) => <span className="chip chip-warn" key={s}>{pretty(s)}</span>)
                                            : <span className="chip chip-ok">No symptoms</span>}
                                    </td>
                                    <td>{c.submittedOn}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>
        </Page>
    );
}

export default NurseDashboard;
