import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import {
  registerUser,
  loginUser,
  logoutUser,
  refreshTokens,
  changePassword
} from "./auth.services.js";

const register = asyncHandler(async (req, res) => {
  const {
    firstName,
    lastName,
    email,
    password,
    phoneNo,
    latitude,
    longitude,
    age,
  } = req.body;

  if (
    !firstName ||
    !email ||
    !password ||
    !phoneNo ||
    !latitude ||
    !longitude ||
    !age
  ) {
    throw new ApiError(400, "Required fields.");
  }

  const emailPattern = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  //   console.log(email)
  if (!emailPattern.test(email.trim()) || phoneNo.trim().length !== 10) {
    throw new ApiError(400, "Invalid Email or Phone Number.");
  }

  const avatarLocalPath = req.files["avatar"][0]?.path;
  const drivingLicenseLocalPath = req.files["drivingLicense"][0]?.path;

  if (!avatarLocalPath || !drivingLicenseLocalPath) {
    throw new ApiError(400, "Avatar or Driving License is missing.");
  }

  const address = { lat: Number(latitude), lng: Number(longitude) };

  const { statusCode, data, message } = await registerUser(
    firstName,
    lastName,
    email,
    password,
    phoneNo,
    address,
    age,
    avatarLocalPath,
    drivingLicenseLocalPath
  );

  if (statusCode >= 400) {
    throw new ApiError(statusCode, message);
  }

  return res
    .status(statusCode)
    .json(new ApiResponse(statusCode, data, message));
});

const login = asyncHandler(async (req, res) => {
  const { email, phoneNo, password } = req.body;

  if ((!email && !phoneNo) || !password) {
    throw new ApiError(400, "Missing required fields.");
  }

  const { statusCode, data, message, accessToken, refreshToken } =
    await loginUser(email, phoneNo, password);

  if (statusCode >= 400) {
    throw new ApiError(statusCode, message);
  }

  const options = {
    httpOnly: true,
    secure: true,
    sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
    path: "/",
  };

  return res
    .status(statusCode)
    .cookie("accessToken", accessToken, options)
    .cookie("refreshToken", refreshToken, options)
    .json(new ApiResponse(statusCode, data, message));
});

const logout = asyncHandler(async (req, res) => {
  const { statusCode, message } = await logoutUser(req.user._id);

  const options = {
    httpOnly: true,
    secure: true,
  };

  return res
    .status(statusCode)
    .clearCookie("accessToken", options)
    .clearCookie("refreshToken", options)
    .json(new ApiResponse(statusCode, message));
});

const refreshAccessToken = asyncHandler(async (req, res) => {
  const incomingRefreshToken =
    req.cookies.refreshToken || req.body.refreshToken;

  if (!incomingRefreshToken) {
    throw new ApiError(401, "Unauthorized Request.");
  }

  const { statusCode, data, message, accessToken, refreshToken } =
    await refreshTokens(incomingRefreshToken);

  if (statusCode >= 400) {
    throw new ApiError(statusCode, message);
  }

  const options = {
    httpOnly: true,
    secure: true,
  };

  return res
    .status(statusCode)
    .cookie("accessToken", accessToken, options)
    .cookie("refreshToken", refreshToken, options)
    .json(new ApiResponse(statusCode, data, message));
});

const changeCurrentPassword = asyncHandler(async (req, res) => {
  const { oldPassword, newPassword } = req.body;

  if (!oldPassword || !newPassword) {
    throw new ApiError(400, "Missing required fields.")
  }

  if (oldPassword === newPassword) {
    throw new ApiError(400, "Old and New Passwords can not be exactly same.")
  }

  const {statusCode, data, message} = await changePassword(oldPassword, newPassword, req.user?._id)

  if(statusCode>=400) {
    throw new ApiError(statusCode, message)
  }

  return res.status(statusCode).json(new ApiResponse(statusCode, data, message))
});

const getCurrentUser = asyncHandler(async (req, res) => {
  res
    .status(200)
    .json(new ApiResponse(200, req.user, "User retrieved successfully."));
});

export { register, login, logout, refreshAccessToken, changeCurrentPassword, getCurrentUser };
