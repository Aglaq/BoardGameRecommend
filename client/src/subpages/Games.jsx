import { useState, useEffect } from "react";
import logo from "../assets/react.svg";
import FilterPanel from "../components/FilterPanel.jsx";
import GamesGrid from "../components/GamesGrid.jsx";
import axios from "axios";
import { URL } from "../config";

const Games = () => {
  const [list, setList] = useState([]);
  const [message, setMessage] = useState("Hot");
  const [arrayID, setArrayID] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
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
        console.log("first item:", response.data?.data?.[0]);
        setList(response.data?.data ?? []);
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

  async function searchGames() {
    try {
      const response = await axios.get(`${URL}/games/${id}`);
      setList(response.data.data);
    } catch (error) {
      console.log(error);
    }
  }

  if (loading) return <p>Loading...</p>;
  if (error) return <p>{error}</p>;

  return (
    <>
      <div className="img-container">
        <img src={logo} alt="Scorpion Logo" width={200} height={200} />
      </div>
      <form>
        <input type="text" placeholder="Provide name or choose filters"></input>
        <button>Search</button>
      </form>
      <FilterPanel handleFilterChange={handleFilterChange} filter={filter} />
      <section>
        <h2>{message}</h2>
        <GamesGrid list={list} />
      </section>
    </>
  );
};

export default Games;
