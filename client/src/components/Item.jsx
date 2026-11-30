import { Link } from "react-router";

const Item = ({ item }) => {
  return (
    <Link to={`/games/${item.id}`} className="item">
      <img src={item.miniature} alt={item.title} />
      <h3>
        {item.title}
        {item.year ? `, ${item.year}` : ""}
      </h3>
    </Link>
  );
};

export default Item;
