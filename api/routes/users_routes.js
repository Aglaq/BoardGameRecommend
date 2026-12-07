import { Router } from "express";
const router = Router();
import controller from "../controllers/users_controllers.js";

router.post("/register", controller.register);
router.post("/login", controller.login);
router.post("/verify_token", controller.verify_token);

export default router;
