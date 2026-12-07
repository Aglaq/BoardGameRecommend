import { Router } from "express";
const router = Router();
import controller from "../controllers/games_controllers.js";

router.get("/hot", controller.getHot);
router.get("/name", controller.searchByName);
router.post("/search", controller.searchGames);
router.get("/random", controller.getRandomGame);
router.get("/:id", controller.getGame);

export default router;
