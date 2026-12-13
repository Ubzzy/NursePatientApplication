import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Header from "./Header";

export const APP_NAME = "Nurse Patient Portal";

// Reads the logged-in user and sends visitors back to login.
// Pass "nurse" or "patient" to keep a page to one role.
export function useUser(role) {
    const navigate = useNavigate();
    const [user] = useState(() => JSON.parse(window.localStorage.getItem("user") || "null"));
    useEffect(() => {
        if (!user) {
            navigate("/");
        } else if (role === "nurse" && !user.isNurse) {
            navigate("/dashboard");
        } else if (role === "patient" && user.isNurse) {
            navigate("/nurse-dashboard");
        }
    }, [user, role, navigate]);
    return user;
}

export function homeFor(user) {
    return user && user.isNurse ? "/nurse-dashboard" : "/dashboard";
}

export function Page({ children, narrow }) {
    return (
        <>
            <Header />
            <main className={"page" + (narrow ? " page-narrow" : "")}>{children}</main>
        </>
    );
}

export function PageHead({ title, subtitle, back }) {
    const navigate = useNavigate();
    return (
        <div className="page-head">
            {back && (
                <span className="back-link" onClick={() => navigate(back.to)}>
                    <i className="bi bi-arrow-left"></i> {back.label}
                </span>
            )}
            <h1>{title}</h1>
            {subtitle && <p>{subtitle}</p>}
        </div>
    );
}

export function Tile({ icon, title, text, onClick, danger }) {
    return (
        <button type="button" className={"tile" + (danger ? " tile-danger" : "")} onClick={onClick}>
            <span className="tile-icon"><i className={"bi bi-" + icon}></i></span>
            <h3>{title}</h3>
            <p>{text}</p>
        </button>
    );
}

export function Stat({ label, value, danger }) {
    return (
        <div className={"stat" + (danger ? " stat-danger" : "")}>
            <div className="stat-label">{label}</div>
            <div className="stat-value">{value}</div>
        </div>
    );
}

const CHEST_PAIN = ["Typical angina", "Atypical angina", "Non-anginal pain", "No symptoms"];

// Table of a patient's vital records, newest first.
export function VitalsTable({ records }) {
    if (!records || records.length === 0) {
        return <div className="empty">No vital records yet.</div>;
    }
    const rows = [...records].reverse();
    return (
        <div className="table-responsive">
            <table className="table table-clean">
                <thead>
                    <tr>
                        <th>Date</th>
                        <th>Resting BP</th>
                        <th>Cholesterol</th>
                        <th>Max heart rate</th>
                        <th>Chest pain</th>
                        <th>Fasting sugar &gt; 120</th>
                        <th>Heart disease</th>
                    </tr>
                </thead>
                <tbody>
                    {rows.map((r) => (
                        <tr key={r._id}>
                            <td>{r.recordDate}</td>
                            <td>{r.trestbps ? r.trestbps + " mm Hg" : "-"}</td>
                            <td>{r.chol ? r.chol + " mg/dl" : "-"}</td>
                            <td>{r.thalch ? r.thalch + " bpm" : "-"}</td>
                            <td>{CHEST_PAIN[Number(r.cp)] || "-"}</td>
                            <td>{r.fps === "1" ? "Yes" : r.fps === "0" ? "No" : "-"}</td>
                            <td>
                                {r.target === "1" ? <span className="chip chip-danger">Diagnosed</span>
                                    : r.target === "0" ? <span className="chip chip-ok">None</span> : "-"}
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}
