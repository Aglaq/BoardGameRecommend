import BGG_logo from "../assets/BGG.svg";
import { useNavigate } from "react-router";
import axios from "axios";
import { URL } from "../config";

const Sidebar = ({ isLoggedIn }) => {
  const navigate = useNavigate();

  async function handleRandom() {
    try {
      const response = await axios.get(`${URL}/games/random`);
      navigate(`/games/${response.data.data.id}`);
    } catch (err) {
      console.error(err);
    }
  }

  return (
    <section className="sidebar">
      <h3>Tools:</h3>
      <ul>
        <li>
          <button type="button" className="link-button" onClick={handleRandom}>
            Feeling lucky? - Random Game
          </button>
        </li>
        <li>Map of nearby board game places</li>
        <li>{isLoggedIn === true && <>Map of nearby board game places</>}</li>
      </ul>
      <div>
        <p>Powered by:</p>
        <img src={BGG_logo} alt="BGG Logo" width={200} height={200} />
      </div>
    </section>
  );
};

export default Sidebar;
