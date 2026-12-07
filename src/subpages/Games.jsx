import { useState, useEffect } from "react";
import logo from "../assets/scorpion.svg";
import logoDark from "../assets/scorpion-dark.svg";
import FilterPanel from "../components/FilterPanel.jsx";
import GamesGrid from "../components/GamesGrid.jsx";
import axios from "axios";
import { URL } from "../config.js";

const Games = () => {
  const [list, setList] = useState([]);
  const [message, setMessage] = useState("Hot");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [name, setName] = useState("");
  const [filter, setFilter] = useState({
    time: [30, 60],
    complexity: [0, 2],
    players: 1,
  });
  const handleFilterChange = (key, value) => {
    setFilter((prev) => ({ ...prev, [key]: value }));
  };

  useEffect(() => {
    const controller = new AbortController();

    async function findHotList() {
      try {
        const response = await axios.get(`${URL}/games/hot`, {
          signal: controller.signal,
        });
        // console.log("first item:", response.data?.data?.[0]);
        setList(response.data?.data ?? []);
        setMessage("Hot Games");
      } catch (err) {
        if (!axios.isCancel(err)) {
          console.error(err);
          setError("Couldn't load games.");
        }
      } finally {
        setLoading(false);
      }
    }

    findHotList();
    return () => controller.abort();
  }, []);

  const handleSearch = (event) => {
    event.preventDefault();
    if (name.trim()) {
      searchByName();
    } else {
      searchGames();
    }
  };

  async function searchByName() {
    setLoading(true);
    setError(null);
    try {
      const response = await axios.get(`${URL}/games/name`, {
        params: { query: name.trim() },
      });
      setList(response.data?.data ?? []);
      setMessage(`Results for "${name.trim()}"`);
    } catch (err) {
      console.error(err);
      setError("Couldn't load games.");
    } finally {
      setLoading(false);
    }
  }

  async function searchGames() {
    setLoading(true);
    setError(null);
    try {
      const response = await axios.post(`${URL}/games/search`, {
        playTimeLow: filter.time[0],
        playTimeHigh: filter.time[1],
        complexityLow: filter.complexity[0],
        complexityHigh: filter.complexity[1],
        numberOfPlayers: filter.players,
      });
      setList(response.data?.data ?? []);
      setMessage("Result");
    } catch (err) {
      console.error(err);
      setError("Couldn't load games.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <div className="img-container">
        <img
          className="logo-for-dark"
          src={logo}
          alt="Scorpion Logo"
          width={200}
          height={200}
        />
        <img
          className="logo-for-light"
          src={logoDark}
          alt="Scorpion Logo"
          width={200}
          height={200}
        />
      </div>
      <form onSubmit={handleSearch}>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          type="text"
          placeholder="Provide name"
        ></input>
        <button type="submit">Search</button>
      </form>
      <FilterPanel handleFilterChange={handleFilterChange} filter={filter} />
      <section>
        <h2>{message}</h2>
        {loading && <p>Loading...</p>}
        {error && <p>{error}</p>}
        {!loading && !error && <GamesGrid list={list} />}
      </section>
    </>
  );
};
export default Games;
