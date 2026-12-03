import { Router } from "express";
import * as authController from "#features/auth/auth.controller.js";
import {
  loginValidations,
  userValidation,
} from "#shared/middleware/validations.js";

const authRouter = Router();

authRouter.post("/signup", userValidation, authController.signup);
authRouter.post("/login", loginValidations, authController.login);
authRouter.post("/guest-login", authController.loginGuest);
authRouter.post("/logout", authController.logout);

export { authRouter };
