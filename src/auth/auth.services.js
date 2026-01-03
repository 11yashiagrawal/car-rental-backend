import { User } from "../models/user.models.js";
import {
  uploadOnCloudinary,
  deleteFromCloudinary,
} from "../utils/cloudinary.js";
import mongoose from "mongoose";
import jwt from "jsonwebtoken";

const generateAccessAndRefreshTokens = async (userId) => {
  try {
    const user = await User.findById(userId);
    const accessToken = await user.generateAccessToken();
    const refreshToken = await user.generateRefreshToken();

    user.refreshToken = refreshToken;
    await user.save({ validateBeforeSave: false });

    return { accessToken, refreshToken };
  } catch (error) {
    throw new ApiError(
      500,
      "Something went wrong while generating Access Token/ Refresh Token."
    );
  }
};

const registerUser = async (
  firstName,
  lastName,
  email,
  password,
  phoneNo,
  address,
  age,
  avatarLocalPath,
  drivingLicenseLocalPath
) => {
  const session = await mongoose.startSession();
  const uploadedFiles = [];

  try {
    const avatar = await uploadOnCloudinary(avatarLocalPath);
    uploadedFiles.push(avatar.url);
    const drivingLicense = await uploadOnCloudinary(drivingLicenseLocalPath);
    uploadedFiles.push(drivingLicense.url);

    session.startTransaction();

    const user = await User.create(
      [
        {
          firstName,
          lastName,
          email,
          password,
          phoneNo,
          address,
          age: Number(age),
          avatar: avatar.url,
          drivingLicense: drivingLicense.url,
        },
      ],
      { session }
    );

    await session.commitTransaction();

    return {
      statusCode: 201,
      data: user[0],
      message: "User registered successfully.",
    };
  } catch (error) {
    if (session.inTransaction()) {
      await session.abortTransaction();
    }
    for (let i = 0; i < uploadedFiles.length; i++) {
      await deleteFromCloudinary(uploadedFiles[i]);
    }
    if (error.code === 11000) {
      return {
        statusCode: 409,
        message: `User already exists with this ${Object.keys(error.keyValue)[0]}`,
      };
    }
    console.log(error);
    return { statusCode: 500, message: "Something went wrong." };
  } finally {
    session.endSession();
  }
};

const loginUser = async (email, phoneNo, password) => {
  const user = await User.findOne({
    $or: [{ email }, { phoneNo }],
  });

  if (!user) {
    return { statusCode: 404, message: "User does not exist." };
  }

  const isPasswordValid = await user.isPasswordCorrect(password);

  if (!isPasswordValid) {
    return { statusCode: 401, message: "Incorrect Password." };
  }

  const { accessToken, refreshToken } = await generateAccessAndRefreshTokens(
    user._id
  );

  const loggedInUser = await User.findById(user._id).select(
    "-password -refreshToken"
  );

  return {
    statusCode: 200,
    data: loggedInUser,
    message: "Logged in successfully.",
    refreshToken,
    accessToken,
  };
};

const logoutUser = async (id) => {
  await User.findByIdAndUpdate(
    id,
    {
      $unset: {
        refreshToken: 1,
      },
    },
    {
      new: true,
    }
  );

  return { statusCode: 200, message: "User logged out successfully." };
};

const refreshTokens = async (incomingRefreshToken) => {
  try {
    const decodedToken = jwt.verify(
      incomingRefreshToken,
      process.env.REFRESH_TOKEN_SECRET
    );

    const user = await User.findById(decodedToken?._id);

    if (!user) {
      return { statusCode: 401, message: "Invalid Refresh Token." };
    }

    if (incomingRefreshToken !== user?.refreshToken) {
      return { statusCode: 401, message: "Refresh Token is expired or used." };
    }

    const { accessToken, newRefreshToken } =
      await generateAccessAndRefreshTokens(user._id);

    return {
      statusCode: 200,
      data: { accessToken, refreshToken: newRefreshToken, user },
      message: "Access Token refreshed successfully.",
      accessToken,
      newRefreshToken,
    };
  } catch (error) {
    return {
      statusCode: 401,
      message:
        error?.message || "Something went wrong while refreshing access token.",
    };
  }
};

const changePassword = async (oldPassword, newPassword, id) => {
  const user = await User.findById(id);
  const isPasswordCorrect = await user.isPasswordCorrect(oldPassword);

  if (!isPasswordCorrect) {
    return { statusCode: 400, message: "Invalid password." };
  }

  user.password = newPassword;
  user.save({ validateBeforeSave: false });

  return {
    statusCode: 200,
    data: {},
    message: "Password updated successfully.",
  };
};

export { registerUser, loginUser, logoutUser, refreshTokens, changePassword };
