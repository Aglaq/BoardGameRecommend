import { useState, useEffect } from "react";
import axios from "axios";
import { useParams } from "react-router";
import { URL } from "../config";
import { Link } from "react-router";

const Game = () => {
  const [game, setGame] = useState([]);
  const { id } = useParams();
  console.log(game);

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
          setError("Couldn't load games.");
        }
      }
    }
    findGame();
    return () => controller.abort();
  }, []);

  return (
    <main>
      <section className="single-game-container">
        <Link to="/">← Back</Link>
        <img src={game.image} alt={game.title} />
        <div>
          <div>
            <p>{game.title}</p>
            <p>{game.year}</p>
          </div>
          <p>{game.description}</p>
          <div>
            <p>
              Number of Players {game.minplayers} - {game.maxplayers}
            </p>
            <p>Average gametime {game.time}</p>
            <p>Minimal recommended age {game.minage}</p>
            <p>Complexity {game.complexity}</p>
          </div>
        </div>
      </section>
      <ul>
        <li>Link to BGG</li>
        <li>Link to Amazon</li>
        <li>Check availability on GBA</li>
      </ul>
    </main>
  );
};

export default Game;
