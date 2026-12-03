const router = require("express").Router();
const controller = require("../controllers/favourites_controllers.js");

router.get("/", controller.listFavourites);
router.post("/:id", controller.addFavourite);
router.delete("/:id", controller.removeFavourite);

module.exports = router;
