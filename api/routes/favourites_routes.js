const router = require("express").Router();
const controller = require("../../api/controllers/favourites_controllers.js");

router.get("/", controller.listFavourites);
router.get("/ids", controller.listFavouritesId);
router.post("/:id", controller.addFavourite);
router.delete("/:id", controller.removeFavourite);

module.exports = router;
