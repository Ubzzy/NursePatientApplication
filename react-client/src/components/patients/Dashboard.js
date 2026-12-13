import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { gql, useLazyQuery, useQuery } from "@apollo/client";
import { Page, Tile, useUser, VitalsTable } from "../ui";

const GET_PATIENT_RECORDS = gql`
    query getPatientVitalRecords {
        records { _id recordDate cp trestbps chol fps thalch target }
    }
`;

const ADD_ALERT = gql`
    query addAlert {
        addAlert { _id alertedOn }
    }
`;

function Dashboard() {
    const navigate = useNavigate();
    const user = useUser("patient");
    const { data, loading, error } = useQuery(GET_PATIENT_RECORDS, { fetchPolicy: "network-only" });
    const [saveAlert, { loading: alerting }] = useLazyQuery(ADD_ALERT, { fetchPolicy: "network-only" });
    const [confirming, setConfirming] = useState(false);
    const [alertSent, setAlertSent] = useState("");

    if (!user) return null;

    const sendAlert = async () => {
        const result = await saveAlert();
        setConfirming(false);
        if (result.data) {
            setAlertSent(`Your nurse has been alerted at ${result.data.addAlert.alertedOn}. Someone will be with you shortly.`);
        } else {
            setAlertSent("");
            window.scrollTo(0, 0);
        }
    };

    const records = data ? data.records : [];
    const latest = records.length ? records[records.length - 1] : null;

    return (
        <Page>
            <div className="hero">
                <h1>Hi {user.firstName}, how are you feeling today?</h1>
                <p>{latest ? `Your last check-in was on ${latest.recordDate}.` : "Add your first vitals reading to start tracking your heart health."}</p>
            </div>

            {alertSent && <div className="alert alert-success"><i className="bi bi-check-circle me-2"></i>{alertSent}</div>}
            {confirming && (
                <div className="alert alert-danger d-flex flex-wrap align-items-center justify-content-between gap-2">
                    <span><strong>Alert your nurse now?</strong> They'll see it on their dashboard right away.</span>
                    <span>
                        <button className="btn btn-danger btn-sm me-2" disabled={alerting} onClick={sendAlert}>Yes, alert my nurse</button>
                        <button className="btn btn-outline-secondary btn-sm" onClick={() => setConfirming(false)}>Cancel</button>
                    </span>
                </div>
            )}

            <div className="tile-grid">
                <Tile danger icon="bell" title="I need help" text="Send an emergency alert to your nurse." onClick={() => { setAlertSent(""); setConfirming(true); }} />
                <Tile icon="activity" title="Log my vitals" text="Record blood pressure, cholesterol and heart rate." onClick={() => navigate("/vital-information")} />
                <Tile icon="clipboard2-pulse" title="COVID check" text="Tell your nurse about any symptoms." onClick={() => navigate("/covid19")} />
                <Tile icon="lightbulb" title="Daily tip" text="A quick health tip from your nurse." onClick={() => navigate("/daily-tip")} />
                <Tile icon="controller" title="Game zone" text="Learn about your health with short games." onClick={() => navigate("/game-zone")} />
            </div>

            <div className="panel">
                <div className="panel-title">
                    <h2><i className="bi bi-activity me-2"></i>My vital records</h2>
                    <button className="btn btn-sm btn-outline-brand" onClick={() => navigate("/vital-information")}><i className="bi bi-plus"></i> Add reading</button>
                </div>
                {error ? <div className="empty">Couldn't load your records. Try refreshing in a moment.</div>
                    : loading ? <div className="empty">Loading…</div>
                        : <VitalsTable records={records} />}
            </div>
        </Page>
    );
}

export default Dashboard;
