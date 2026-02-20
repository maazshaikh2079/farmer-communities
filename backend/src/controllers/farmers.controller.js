import { v4 as uuidv4 } from "uuid";
import validator, { validationResult } from "express-validator";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

import { ApiError } from "../utils/ApiError.js";
import { Farmer } from "../models/farmer.model.js";
import {
  uploadOnCloudinary,
  deleteFromCloudinary,
} from "../utils/cloudinary.js";
// } from "../utils/cloudinary-local.js";

const getAllFarmers = async (req, res, next) => {
  console.log("log> GET req in `/farmers`");

  let allFarmers;
  try {
    // allFarmers = await Farmer.find().exec(); // `exec()` returns actuall promise
    allFarmers = await Farmer.find({}, "-password");
    console.log("log> allFarmers :-");
    console.log(allFarmers);
  } catch (err) {
    const error = new ApiError(
      `Something went wrong! could not get allFarmers. Error: ${err}`,
      422
    );
    console.log(
      `log> Something went wrong! could not get allFarmers.\nlog> Error: ${err}`
    );
    return next(error);
  }

  if (!allFarmers) {
    const error = new ApiError("Could not get farmers", 404);
    console.log("log> Error: Could not get farmers");
    return next(error);
  }

  res.json({
    farmers: allFarmers.map((Farmer) => Farmer.toObject({ getters: true })),
  });
};

const getFarmerByFarmerId = async (req, res, next) => {
  console.log("log> GET req in `/farmers/:farmerId`");

  const { farmerId } = req.params;

  let farmer;
  try {
    farmer = await Farmer.findById(farmerId).select("-password");
    console.log("log> farmer :-");
    console.log(farmer);
  } catch (err) {
    const error = new ApiError(
      `Something went wrong! could not get Farmer by farmerId. Error: ${err}`,
      500
    );
    console.log(
      `log> Something went wrong! could not get Farmer by farmerId.\nlog> Error: ${err}`
    );
    return next(error);
  }

  if (!farmer) {
    const error = new ApiError("Farmer not found by provided farmerId", 404);
    console.log("log> Error: Farmer not found by provided farmerId");
    return next(error);
  }

  res.status(200).json({
    farmer: farmer.toObject({ getters: true }),
  });
};

{
  // {
  //     "farmername": "Maaz Shaikh",
  //     "pfp": "https://i.ibb.co/p6mmQg1M/Formal-infront-dias.jpg",
  //     "email": "maaz@gmail.com",
  //     "password": "maaz1234",
  // "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiI2OGJiMzEzMjJiM2VhYzI2MGZjMzRmMzciLCJlbWFpbCI6Im1hYXpAZ21haWwuY29tIiwiaWF0IjoxNzU3MDk4MjkwLCJleHAiOjE3NTcxMDE4OTB9.E_dGfIvfcpdmPJ5IuQ4xsBo4KMD47i1NvYlcgfg99jA"
  // }
  // {
  //     "farmername": "Max Schwaz",
  //     "pfp": "https://images.pexels.com/photos/839011/pexels-photo-839011.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=750&w=1260",
  //     "email": "max@gmail.com",
  //     "password": "maxx1234",
  // "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiI2OGJiMzM2ZGQxMTM1NGMyNjU4NmE1Y2YiLCJlbWFpbCI6Im1heEBnbWFpbC5jb20iLCJpYXQiOjE3NTcwOTg4NjEsImV4cCI6MTc1NzEwMjQ2MX0.qDDHZAIu_lr5I9dRoB7NEhkyNyUHXJwhqUEN5V2WAFE"
  // }
  // {
  //     "farmername": "Patrick",
  //     "pfp": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTY20tT_B44jyp2dDnHUEqWjYcWen11HDassA&s",
  //   "email": "patrick@gmail.com",
  //   "password": "patrick1234",
  // "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiI2OGJiMzNhNTJjYTQwNDExMDMzYzg0MGQiLCJlbWFpbCI6InBhdHJpY2tAZ21haWwuY29tIiwiaWF0IjoxNzU3MDk4OTE3LCJleHAiOjE3NTcxMDI1MTd9.hQKQ42OykMOV1qXjwjYEEWnWvX_4MHzJvOiIBjkLKlY"
  // }
  // {
  //     "farmername": "Steve",
  //     "pfp": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTvkbhbqRdDTakSl_fo8-RT5Vuqh0gzjXAXTc_riwP4gNTycEz56nUVc80Rnm1uDv_ihgE&usqp=CAU",
  //   "email": "steve@gmail.com",
  //   "password": "steve1234"
  // "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiI2OGJiMzQxNjBjMWEyNzAwNzMxMzdhN2MiLCJlbWFpbCI6InN0ZXZlQGdtYWlsLmNvbSIsImlhdCI6MTc1NzA5OTAzMCwiZXhwIjoxNzU3MTAyNjMwfQ.aTUlKKyKM4RP9ynwhQHC_DF5Nxx9DtdWMuqwfm3uxXU"
  // }
}

const signupFarmer = async (req, res, next) => {
  console.log("log> POST req in `/farmers`");

  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    console.log("log> Errors:-");
    console.log(errors);
    return next(
      new ApiError("Invalid inputs passed, please ckeck your data.", 422)
    );
  }

  // console.log("log> req.file (Local Storage):-");
  // console.log(req.file);
  console.log("log> req.file (Memory Storage):-\n", {
    fieldname: req.file?.fieldname,
    originalname: req.file?.originalname,
    mimetype: req.file?.mimetype,
    size: req.file?.size,
    bufferExists: !!req.file?.buffer, // Confirms buffer is present for Cloudinary
  });
  console.log("log> req.body:-");
  console.log(req.body);

  const { farmername, email, password } = req.body;
  // const { farmername, email, password, pfp } = req.body;

  let registeredFarmer;
  try {
    registeredFarmer = await Farmer.findOne({ email });
    console.log("log> registeredFarmer:-");
    console.log(registeredFarmer);
  } catch (err) {
    const error = new ApiError(
      `Something went wrong! could not check whether the Farmer is already registered or not.\nError: ${err}`,
      500
    );
    console.log(
      `log> Something went wrong! could not check whether the Farmer is already registered or not.\nError: ${err}`
    );
    return next(error);
  }

  if (registeredFarmer) {
    console.log(
      "log> Error: Farmer already registered. - farmers.controller.js - signupFarmer()"
    );
    const error = new ApiError("Farmer already registered.", 422);
    return next(error);
  }

  let hashedPassword;
  try {
    hashedPassword = await bcrypt.hash(password, 12);
  } catch (err) {
    const error = new ApiError(
      `Cloud not hash Farmer's password.\nError: ${err}`,
      500
    );
    console.log(
      `log> ${error.message} - farmers.controller.js - signupFarmer()`
    );
    return next(error);
  }

  // uploading image on cloudinary to get image url before saving it in db ->
  // let pfpLocalPath = req.file?.path; // for local storage i.e `uploads` directory
  let pfpBuffer = req.file?.buffer; // for memory storage, here vercel
  let pfpUrl;

  // if (pfpLocalPath) {
  if (pfpBuffer) {
    try {
      // const pfpRes = await uploadOnCloudinary(pfpLocalPath);
      const pfpRes = await uploadOnCloudinary(pfpBuffer);
      // console.log("log> pfpRes:-\n", pfpRes);
      if (pfpRes?.secure_url) pfpUrl = pfpRes.secure_url;
    } catch (err) {
      // return next(new ApiError("Could not upload profile picture", 400));
      const error = new ApiError(
        `Something went wrong! could not upload pfp to cloudinary\nError: ${err} - farmers.controller.js - signupFarmer()`,
        400
      );
      console.log(`log> Error: ${error.message}`);
      return next(error);
    }
  }

  const newFarmer = new Farmer({
    farmername,
    email,
    password: hashedPassword,
    pfp: pfpUrl || "https://i.ibb.co/VpwB5Hx3/default-avatar.webp",
    // pfp: pfp || "https://i.ibb.co/VpwB5Hx3/default-avatar.webp",
  });

  console.log("log> newFarmer:-");
  console.log(newFarmer);

  let result;
  try {
    result = await newFarmer.save();
    console.log("log> result:-");
    console.log(result);
  } catch (err) {
    const error = new ApiError(`Could not register Farmer!\nError: ${err}`, 500);
    console.log(`log> Could not register Farmer!\nlog> Error: ${err}`);
    if (pfpUrl) await deleteFromCloudinary(pfpUrl);
    return next(error);
  }

  let token;
  try {
    token = jwt.sign(
      { farmerId: newFarmer.id, email: newFarmer.email },
      process.env.MY_JWT_SECRET_KEY,
      { expiresIn: "1h" }
    );
    console.log("log> token:-");
    console.log(token);
  } catch (err) {
    const error = new ApiError(
      `Something went wrong while generating token\nError: ${err} - farmers.controller.js - signupFarmer()`,
      422
    );
    console.log(
      `log> Something went wrong while generating token\nError: ${err} - farmers.controller.js - signupFarmer()`
    );
    if (pfpUrl) await deleteFromCloudinary(pfpUrl);
    return next(error);
  }

  res.status(201).json({
    registeration: {
      message: "Farmer registered",
      farmerId: newFarmer.id,
      email: newFarmer.email,
      token,
    },
  });
};

const loginFarmer = async (req, res, next) => {
  console.log("log> POST req in `/farmers`");

  const { email, password } = req.body;

  let identifiedFarmer;
  try {
    identifiedFarmer = await Farmer.findOne({ email });
    console.log("log> identifiedFarmer:-");
    console.log(identifiedFarmer);
  } catch (err) {
    const error = new ApiError(
      `Something went wrong! could not check whether the Farmer exist or not in db. Error: ${err}`,
      500
    );
    console.log(
      `log> Something went wrong! could not check whether the Farmer exist or not in db.\nlog> Error: ${err}`
    );
    return next(error);
  }

  if (!identifiedFarmer) {
    const error = new ApiError("Farmer is not registered, sign-up first.", 401);
    console.log("log> Error: Farmer is not registered, sign-up first.");

    return next(error);
  }

  let isValidPassword = false;
  try {
    isValidPassword = await bcrypt.compare(password, identifiedFarmer.password);
  } catch (err) {
    const error = new ApiError(
      `Something went wrong while password commarison.\nError: ${err} - farmers.controller.js - loginFarmer()`,
      500
    );

    return next(error);
  }

  if (!isValidPassword) {
    const error = new ApiError(`Invalid password, could not log-in`, 401);
    console.log(`log> Error: Invalid password, could not log-in`);

    return next(error);
  }

  let token;
  try {
    token = jwt.sign(
      { farmerId: identifiedFarmer.id, email: identifiedFarmer.email },
      process.env.MY_JWT_SECRET_KEY,
      { expiresIn: "1h" }
    );
  } catch (err) {
    const error = new ApiError(
      `Something went wrong while generating token\nError: ${err} - farmers.controller.js - loginFarmer()`,
      422
    );

    return next(error);
  }

  res.json({
    login: {
      message: "Farmer logged-in",
      farmerId: identifiedFarmer.id,
      email: identifiedFarmer.email,
      token,
    },
  });
};

const editFarmername = async (req, res, next) => {
  console.log("log> PATCH req in `/farmers/edit/farmername`");

  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    console.log("log> Errors:-");
    console.log(errors);
    return next(
      new ApiError("Invalid inputs passed, please ckeck your data.", 422)
    );
  }

  // const { farmername, farmerId } = req.body;
  const { farmername } = req.body;
  const farmerId = req.farmerData.farmerId;

  let farmer;
  try {
    farmer = await Farmer.findById(farmerId);
    console.log("log> farmer:-");
    console.log(farmer);
  } catch (err) {
    const error = new ApiError(
      `Something went wrong! could not find Farmer for farmername updation. Error: ${err}`,
      422
    );
    console.log(
      `log> Something went wrong! could not find Farmer for farmername updation.\nlog> Error: ${err}`
    );
    return next(error);
  }

  if (!farmer) {
    const error = new ApiError(
      "Could not find a Farmer with the provided Farmer id for farmername updation process.",
      422
    );
    return next(error);
  }

  Farmer.farmername = farmername;

  console.log("log> updated `Farmer`:-");
  console.log(Farmer);

  let result;
  try {
    result = await Farmer.save();
    console.log("log> result:-");
    console.log(result);
  } catch (err) {
    const error = new ApiError(
      `Something went wrong! could not save updated Farmer. Error: ${err}`,
      422
    );
    console.log(
      `log> Something went wrong! could not save updated Farmer.\nlog> Error: ${err}`
    );
    return next(error);
  }

  res
    .status(201)
    .json({ updation: { farmer: farmer.toObject({ getters: true }), result } });
};

const editFarmersPfp = async (req, res, next) => {
  console.log("log> PATCH req in `/farmers/edit/pfp` ");

  // 1. Securely get farmerId from JWT middleware
  const farmerId = req.farmerData.farmerId;

  // console.log("log> req.file (Local Storage):-");
  // console.log(req.file);
  console.log("log> req.file (Memory Storage):-\n", {
    fieldname: req.file?.fieldname,
    originalname: req.file?.originalname,
    mimetype: req.file?.mimetype,
    size: req.file?.size,
    bufferExists: !!req.file?.buffer, // Confirms buffer is present for Cloudinary
  });
  console.log("log> req.body:-");
  console.log(req.body);

  // 2. Initial Farmer Search
  let farmer;
  try {
    farmer = await Farmer.findById(farmerId);
    console.log("log> farmer:-");
    console.log(farmer);
  } catch (err) {
    const error = new ApiError(
      `Something went wrong! could not find farmer for pfp updation. Error: ${err}`,
      422
    );
    console.log(
      `log> Something went wrong! could not find Farmer for pfp updation.\nlog> Error: ${err}`
    );
    return next(error);
  }

  if (!farmer) {
    const error = new ApiError(
      "Could not find a farmer with the provided farmer id for pfp updation process.",
      422
    );
    return next(error);
  }

  // 3. Securely check for local file path from Multer
  // let pfpLocalPath = req.file?.path; // for local storage i.e `uploads` directory
  let pfpBuffer = req.file?.buffer; // for memory storage, here vercel
  // if (!pfpLocalPath) {
  if (!pfpBuffer) {
    const error = new ApiError(
      // "PfP file is missing locally! - farmers.controller.js - editFarmersPfp()",
      "PfP file buffer is not present in memory! - farmers.controller.js - editFarmersPfp()",
      400
    );
    console.log(
      // "log> Error: PfP file is missing locally! - farmers.controller.js - editFarmersPfp()"
      "log> Error: PfP file buffer is not present in memory! - farmers.controller.js - editFarmersPfp()"
    );
    return next(error);
  }

  // Handle Cloudinary Upload, URL formatting, DB Saving, and Cloudinary Deletion in one block
  try {
    // 4. Uploading new pfp on cloudinary
    // const newPfpRes = await uploadOnCloudinary(pfpLocalPath);
    const newPfpRes = await uploadOnCloudinary(pfpBuffer);
    console.log("log> newPfpRes:-");
    console.log(newPfpRes);

    if (!newPfpRes || !newPfpRes.secure_url) {
      const error = new ApiError(
        "`newPfpRes` or `newPfpRes.secure_url` is not present on cloudinary - farmers.controller.js - editFarmersPfp()"
      );
      console.log("log> Error:", error.message);
      return next(error);
    }

    const prevPfpUrl = farmer.pfp;
    farmer.pfp = newPfpRes.secure_url;

    console.log("log> updated `Farmer`:-");
    console.log(farmer);

    // 5. Saving modifications in db
    const result = await farmer.save();
    console.log("log> result:-");
    console.log(result);

    // 6. deleting prev pfp from cloudinary (Background Task)
    // Only delete if it's not the default-avatar URL
    if (prevPfpUrl && !prevPfpUrl.includes("default-avatar")) {
      deleteFromCloudinary(prevPfpUrl)
        .then((deleteResult) => {
          console.log(
            "log> farmers.controller.js - editFarmersPfp() - deleteFromCloudinary() - deleteResult:-"
          );
          console.log(deleteResult);
        })
        .catch((err) => {
          const error = new ApiError(
            `Could not delete old PFP from Cloudinary. Error: ${err}`
          );
          console.log("log> Error:", error.message);
          return next(error);
        });
    }

    // 7. Successful Response
    return res.status(201).json({
      updation: {
        farmer: farmer.toObject({ getters: true }),
        result,
      },
    });
  } catch (err) {
    const error = new ApiError(
      `Something went wrong during the update process! Error: ${err.message} - farmers.controller.js - editFarmersPfp()`,
      400
    );
    console.log(`log> Error: ${error.message}`);
    return next(error);
  }
};

export {
  getAllFarmers,
  getFarmerByFarmerId,
  signupFarmer,
  loginFarmer,
  editFarmername,
  editFarmersPfp,
};
