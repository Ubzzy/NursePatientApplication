import React, { useEffect, useState } from "react";
import { gql, useMutation } from "@apollo/client";
import { useNavigate } from "react-router-dom";
import Form from "react-bootstrap/Form";

const LOGIN_USER = gql`
    mutation LoginUser($email: String!, $password: String!) {
        loginUser(email: $email, password: $password) {
            _id
            firstName
            lastName
            email
            isNurse
            token
        }
    }
`;

// Public demo accounts, created by the server on start (server/seed.js)
const DEMO_PASSWORD = "Demo1234!";
const DEMO_ACCOUNTS = [
    { role: "Nurse", email: "nurse@demo.com", note: "Alerts, patients, vitals, tips" },
    { role: "Patient", email: "patient@demo.com", note: "Vitals history, daily tip, alerts" },
];

function Login() {
    const navigate = useNavigate();
    const [loginUser, { loading }] = useMutation(LOGIN_USER);
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [slow, setSlow] = useState(false);

    // a fresh start: drop any old session
    useEffect(() => {
        window.localStorage.clear();
    }, []);

    const login = async (loginEmail, loginPassword) => {
        setError("");
        const timer = setTimeout(() => setSlow(true), 4000);
        try {
            const result = await loginUser({ variables: { email: loginEmail, password: loginPassword } });
            const user = result.data.loginUser;
            window.localStorage.setItem("user", JSON.stringify(user));
            window.localStorage.setItem("token", user.token);
            navigate(user.isNurse ? "/nurse-dashboard" : "/dashboard");
        } catch (e) {
            setError(e.message.includes("not found") || e.message.includes("Invalid")
                ? "That email and password don't match an account."
                : "Couldn't reach the server. Please try again in a moment.");
        } finally {
            clearTimeout(timer);
            setSlow(false);
        }
    };

    const submit = (e) => {
        e.preventDefault();
        login(email, password);
    };

    const loginAsDemo = (account) => {
        setEmail(account.email);
        setPassword(DEMO_PASSWORD);
        login(account.email, DEMO_PASSWORD);
    };

    return (
        <div className="login-wrap">
            <section className="login-side">
                <span className="brand-mark" style={{ width: 48, height: 48, fontSize: "1.5rem", background: "rgba(255,255,255,0.18)" }}>
                    <i className="bi bi-heart-pulse"></i>
                </span>
                <h1>Nurse Patient Portal</h1>
                <p className="lead">
                    A full-stack app that connects patients with their nurses between visits.
                    Patients log their vitals and symptoms, and nurses keep watch from one dashboard.
                </p>
                <ul className="feature-list">
                    <li><i className="bi bi-bell"></i><span>One-tap emergency alerts that show up on the nurse dashboard</span></li>
                    <li><i className="bi bi-activity"></i><span>Heart health records: blood pressure, cholesterol, heart rate and more</span></li>
                    <li><i className="bi bi-clipboard2-pulse"></i><span>COVID-19 symptom check-ins reviewed by nurses</span></li>
                    <li><i className="bi bi-lightbulb"></i><span>Daily health tips that nurses write and manage</span></li>
                    <li><i className="bi bi-shield-lock"></i><span>Role-based access with JWT login and hashed passwords</span></li>
                </ul>
                <div className="stack">
                    {["MongoDB", "Express", "React", "Node.js", "GraphQL", "Apollo Client", "Bootstrap"].map((t) => <span key={t}>{t}</span>)}
                </div>
            </section>

            <section className="login-main">
                <div className="login-card">
                    <h2 className="mb-1">Welcome back</h2>
                    <p className="text-secondary mb-4">Log in, or try a demo account below.</p>

                    <Form onSubmit={submit}>
                        <Form.Group className="mb-3" controlId="email">
                            <Form.Label>Email</Form.Label>
                            <Form.Control type="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} required />
                        </Form.Group>
                        <Form.Group className="mb-3" controlId="password">
                            <Form.Label>Password</Form.Label>
                            <Form.Control type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} required />
                        </Form.Group>
                        {error && <div className="alert alert-danger py-2">{error}</div>}
                        <button type="submit" className="btn btn-brand w-100 py-2" disabled={loading}>
                            {loading ? <><span className="spinner-border spinner-border-sm me-2"></span>Logging in</> : "Log in"}
                        </button>
                        {slow && <div className="form-text mt-2">The free server is waking up. This can take up to a minute the first time.</div>}
                    </Form>

                    <div className="demo-box">
                        <h3><i className="bi bi-stars"></i> Try it with a demo account</h3>
                        {DEMO_ACCOUNTS.map((a) => (
                            <div className="demo-row" key={a.email}>
                                <div>
                                    <strong>{a.role}</strong> <small>· {a.note}</small><br />
                                    <code>{a.email}</code> / <code>{DEMO_PASSWORD}</code>
                                </div>
                                <button type="button" className="btn btn-outline-brand btn-sm" disabled={loading} onClick={() => loginAsDemo(a)}>
                                    Log in
                                </button>
                            </div>
                        ))}
                    </div>
                    <p className="foot-note">The demo is shared with other visitors, so please don't enter real health information.</p>
                </div>
            </section>
        </div>
    );
}

export default Login;
