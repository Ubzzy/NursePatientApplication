import React from "react";
import { homeFor, Page, PageHead, useUser } from "../ui";

const GAMES = [
    {
        title: "Fight Virus",
        text: "Run a hospital and keep patients healthy while stopping COVID-19 from spreading.",
        link: "https://www.calculators.org/games/fight-virus/",
        image: "https://www.calculators.org/games/titles/fight-virus-game.png",
    },
    {
        title: "Can I Eat It?",
        text: "A quick quiz: decide whether each item is safe to eat.",
        link: "https://www.calculators.org/games/can-i-eat-it/",
        image: "https://www.calculators.org/games/titles/can-i-eat-it.png",
    },
];

function GameZone() {
    const user = useUser();
    if (!user) return null;
    return (
        <Page>
            <PageHead back={{ to: homeFor(user), label: "Back to dashboard" }} title="Game zone" subtitle="Short games that teach healthy habits. They open in a new tab." />
            <div className="tile-grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))" }}>
                {GAMES.map((g) => (
                    <a key={g.title} className="game-card text-reset text-decoration-none" href={g.link} target="_blank" rel="noreferrer">
                        <img src={g.image} alt={g.title} />
                        <div className="body">
                            <h3 className="h5">{g.title} <i className="bi bi-box-arrow-up-right small text-secondary"></i></h3>
                            <p>{g.text}</p>
                        </div>
                    </a>
                ))}
            </div>
        </Page>
    );
}

export default GameZone;
