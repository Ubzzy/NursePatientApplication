import React, { useEffect, useState } from "react";
import { useQuery } from "@apollo/client";
import { homeFor, Page, PageHead, useUser } from "../ui";
import { GET_TIPS } from "./ListTips";

function DailyTip() {
    const user = useUser();
    const { data, loading, error } = useQuery(GET_TIPS, { fetchPolicy: "network-only" });
    const [index, setIndex] = useState(0);
    const tips = data ? data.tips : [];

    // start on a random tip
    useEffect(() => {
        if (tips.length) setIndex(Math.floor(Math.random() * tips.length));
    }, [tips.length]);

    if (!user) return null;
    const tip = tips[index];

    const another = () => {
        if (tips.length < 2) return;
        let next = index;
        while (next === index) next = Math.floor(Math.random() * tips.length);
        setIndex(next);
    };

    return (
        <Page narrow>
            <PageHead back={{ to: homeFor(user), label: "Back to dashboard" }} title="Tip of the day" />
            <div className="tip-card">
                <span className="tile-icon"><i className="bi bi-lightbulb"></i></span>
                {loading ? <p className="quote">Loading…</p>
                    : error ? <p className="quote">Couldn't load tips right now.</p>
                        : !tip ? <p className="quote">No tips yet. Check back soon.</p>
                            : <>
                                <p className="quote">“{tip.message}”</p>
                                <p className="by">From {tip.createdBy}</p>
                            </>}
                {tips.length > 1 && <button className="btn btn-outline-brand mt-2" onClick={another}><i className="bi bi-shuffle"></i> Show another tip</button>}
            </div>
        </Page>
    );
}

export default DailyTip;
