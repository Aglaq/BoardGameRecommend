import BGG_logo from "../assets/BGG.svg";

const Sidebar = ({ isLoggedIn }) => {
  return (
    <section className="sidebar">
      <h3>Tools:</h3>
      <ul>
        <li>Feeling lucky - random game</li>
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
