import Item from "./Item.jsx";

const GamesGrid = ({ list = [] }) => {
  if (list.length === 0) return <p>No games found.</p>;

  return (
    <div className="miniatures-container">
      {list.map((item) => (
        <Item key={item.id} item={item} />
      ))}
    </div>
  );
};

export default GamesGrid;
