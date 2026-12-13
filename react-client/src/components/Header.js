import React, { useEffect, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import Navbar from "react-bootstrap/Navbar";
import Nav from "react-bootstrap/Nav";
import Container from "react-bootstrap/Container";

function Header() {
    const navigate = useNavigate();
    const [user, setUser] = useState();

    // send visitors who aren't logged in back to the login page
    useEffect(() => {
        const userData = JSON.parse(window.localStorage.getItem("user") || "null");
        setUser(userData);
        if (!userData) {
            navigate("/");
        }
    }, [navigate]);

    function logout() {
        window.localStorage.clear();
        navigate("/");
    }

    const link = (to, label, end) => (
        <Nav.Link as={NavLink} to={to} end={end}>{label}</Nav.Link>
    );

    return (
        <Navbar expand="lg" className="app-nav" sticky="top">
            <Container fluid className="px-4">
                <Navbar.Brand as={NavLink} to={user && user.isNurse ? "/nurse-dashboard" : "/dashboard"}>
                    <span className="brand-mark"><i className="bi bi-heart-pulse"></i></span>
                    Nurse Patient Portal
                </Navbar.Brand>
                <Navbar.Toggle aria-controls="main-nav" />
                <Navbar.Collapse id="main-nav">
                    <Nav className="ms-auto align-items-lg-center gap-1">
                        {user && user.isNurse === true && <>
                            {link("/nurse-dashboard", "Dashboard")}
                            {link("/vital-information", "Record vitals")}
                            {link("/covid19", "COVID check")}
                            {link("/tips", "Health tips")}
                            {link("/add-user", "Add user")}
                        </>}
                        {user && user.isNurse === false && <>
                            {link("/dashboard", "Dashboard")}
                            {link("/vital-information", "My vitals")}
                            {link("/daily-tip", "Daily tip")}
                            {link("/covid19", "COVID check")}
                            {link("/game-zone", "Game zone")}
                        </>}
                        {user && (
                            <span className="role-badge ms-lg-3 my-2 my-lg-0">
                                {user.firstName} · {user.isNurse ? "Nurse" : "Patient"}
                            </span>
                        )}
                        <button className="btn btn-outline-secondary btn-sm ms-lg-2" onClick={logout}>
                            <i className="bi bi-box-arrow-right"></i> Log out
                        </button>
                    </Nav>
                </Navbar.Collapse>
            </Container>
        </Navbar>
    );
}

export default Header;
