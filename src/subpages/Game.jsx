import { useState, useEffect } from "react";
import axios from "axios";
import { useParams } from "react-router";
import { URL } from "../config.js";
import FavouriteButton from "../components/FavouriteButton.jsx";

const Game = () => {
  const [game, setGame] = useState([]);
  const { id } = useParams();

  useEffect(() => {
    const controller = new AbortController();

    async function findGame() {
      try {
        const response = await axios.get(`${URL}/games/${id}`, {
          signal: controller.signal,
        });
        setGame(response.data?.data);
      } catch (err) {
        if (!axios.isCancel(err)) {
          console.error(err);
        }
      }
    }
    findGame();
    return () => controller.abort();
  }, [id]);

  return (
    <main>
      <section className="single-game-container">
        <div className="game-cover">
          <img src={game.image} alt={game.title} />
          <FavouriteButton id={id} />
        </div>
        <div className="game-info">
          <div className="game-box">
            <h1 className="game-title">{game.title}</h1>
            <p className="game-year">{game.year}</p>
          </div>
          <p className="game-box game-description">{game.description}</p>
          <div className="game-stats">
            <div className="game-box game-stat">
              <span className="stat-label">Players</span>
              <span className="stat-value">
                {game.minplayers}-{game.maxplayers}
              </span>
            </div>
            <div className="game-box game-stat">
              <span className="stat-label">Average gametime</span>
              <span className="stat-value">{game.time} min</span>
            </div>
            <div className="game-box game-stat">
              <span className="stat-label">Minimal age</span>
              <span className="stat-value">{game.minage}+</span>
            </div>
            <div className="game-box game-stat">
              <span className="stat-label">Difficulty</span>
              <span className="stat-value">
                {game.complexity ? (1 * game.complexity).toFixed(2) : "-"}/5
              </span>
            </div>
          </div>
        </div>
      </section>
      <a
        href={`https://boardgamegeek.com/boardgame/${id}/xxx/marketplace/geekmarket`}
        target="_blank"
        rel="noopener noreferrer"
      >
        Check BGG Market for this game
      </a>
      <a
        href={`https://www.amazon.es/s?k=${encodeURIComponent(`${game.title} board game`)}`}
        target="_blank"
        rel="noopener noreferrer"
      >
        Check on Amazon
      </a>
    </main>
  );
};

export default Game;
