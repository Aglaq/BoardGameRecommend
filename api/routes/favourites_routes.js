import { Router } from "express";
const router = Router();
import controller from "../controllers/favourites_controllers.js";

router.get("/", controller.listFavourites);
router.get("/ids", controller.listFavouritesId);
router.post("/:id", controller.addFavourite);
router.delete("/:id", controller.removeFavourite);

export default router;
