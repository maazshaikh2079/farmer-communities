import express, { Router } from "express";
import validator, { check } from "express-validator";

import {
  getAllFarmers,
  getFarmerByFarmerId,
  loginFarmer,
  signupFarmer,
  editFarmername,
  editFarmersPfp,
} from "../controllers/farmers.controller.js";
// import { fileUpload } from "../middlewares/file-upload-local.js";
import { fileUpload } from "../middlewares/file-upload.js";
import { verifyJwt } from "../middlewares/check-auth.js";

const router = Router();

router.get("/", getAllFarmers);

router.get("/:farmerId", getFarmerByFarmerId);

router.post(
  "/signup",
  fileUpload.single("pfp"),
  [
    check("farmername").not().isEmpty().withMessage("farmername is required"),
    check("email")
      .normalizeEmail()
      .isEmail()
      .withMessage("Please provide a valid email"),
    check("password")
      .isLength({ min: 8 })
      .withMessage("Password must be at least 8 characters long"),
  ],
  signupFarmer
);

router.post(
  "/login",
  [
    check("email").normalizeEmail().isEmail(),
    check("password").isLength({ min: 8 }),
  ],
  loginFarmer
);

router.use(verifyJwt);

router.patch(
  "/edit/farmername",
  [check("farmername").not().isEmpty().withMessage("farmername cannot be empty")],
  editFarmername
);

router.patch("/edit/pfp", fileUpload.single("pfp"), editFarmersPfp);
// router.patch("/edit/pfp", editFarmersPfp);

export default router;
