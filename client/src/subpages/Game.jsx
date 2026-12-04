import { useState, useEffect } from "react";
import axios from "axios";
import { useParams } from "react-router";
import { URL } from "../config";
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
        <img src={game.image} alt={game.title} />
        <FavouriteButton id={id} />
        <div>
          <div>
            <p>{game.title}</p>
            <p>{game.year}</p>
          </div>
          <p>{game.description}</p>
          <div>
            <p>
              Number of Players {game.minplayers}-{game.maxplayers}
            </p>
            <p>Average gametime {game.time}</p>
            <p>Minimal recommended age {game.minage}</p>
            <p>Difficulty {(1 * game.complexity).toFixed(2)}/5</p>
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
      <a>Check availability on GBA</a>
    </main>
  );
};

export default Game;
