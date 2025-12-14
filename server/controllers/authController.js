import User from '../models/User.js';
import asyncHandler from '../utils/asyncHandler.js';
import ApiResponse from '../utils/apiResponse.js';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose'; 
// Generate JWT Token
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE
  });
};

// @desc    Register user
// @route   POST /api/auth/register
// @access  Public
export const register = asyncHandler(async (req, res) => {
  const { firstName, lastName, email, password, role, ...otherData } = req.body;

  // Check if user exists
  const userExists = await User.findOne({ email });
  if (userExists) {
    return res.status(400).json(ApiResponse.error(400, 'User already exists'));
  }

  let userData = {
    firstName,
    lastName,
    email,
    password,
    role: role || 'student',
    ...otherData
  };

  // Create user based on role
  let user;
  if (role === 'student') {
    userData.admissionNumber = `STU${Date.now()}`;
    user = await User.create({
      ...userData,
      userType: 'Student'
    });
  } else if (role === 'teacher') {
    userData.employeeId = `TCH${Date.now()}`;
    user = await User.create({
      ...userData,
      userType: 'Teacher'
    });
  } else if (role === 'admin') {
    userData.adminId = `ADM${Date.now()}`;
    user = await User.create({
      ...userData,
      userType: 'Admin'
    });
  } else {
    user = await User.create(userData);
  }

  const token = generateToken(user._id);

  res.status(201).json(
    ApiResponse.created('User registered successfully', {
      token,
      user: {
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        role: user.role,
        profileImage: user.profileImage
      }
    })
  );
});


export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email });
  
  if (!user) {
    return res.status(401).json({
      success: false,
      message: 'Invalid credentials'
    });
  }

  const isPasswordMatch = await user.matchPassword(password);
  
  if (!isPasswordMatch) {
    return res.status(401).json({
      success: false,
      message: 'Invalid credentials'
    });
  }

  if (!user.isActive) {
    return res.status(401).json({
      success: false,
      message: 'Account is deactivated'
    });
  }

  user.lastLogin = new Date();
  await user.save();

  const token = user.getSignedJwtToken();

  // Return EXACTLY this structure
  res.status(200).json({
    success: true,
    message: 'Login successful',
    data: {
      token,
      user: {
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        role: user.role, // MUST be lowercase: 'admin', 'teacher', 'student'
        profileImage: user.profileImage
      }
    }
  });
});



// @desc    Get current logged in user - SIMPLIFIED VERSION
// @route   GET /api/auth/me
// @access  Private
export const getMe = asyncHandler(async (req, res) => {
  try {
    // Get user without password
    const user = await User.findById(req.user.id).select('-password');
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }
    
    // Convert to plain object
    const userObject = user.toObject();
    
    // Add id field (for consistency with frontend)
    userObject.id = userObject._id;
    delete userObject._id;
    
    res.status(200).json({
      success: true,
      message: 'User profile retrieved',
      data: userObject
    });
  } catch (error) {
    console.error('GetMe error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error retrieving user profile'
    });
  }
});

// @desc    Update user profile
// @route   PUT /api/auth/update-profile
// @access  Private
export const updateProfile = asyncHandler(async (req, res) => {
  const { firstName, lastName, phone, address } = req.body;
  
  const user = await User.findByIdAndUpdate(
    req.user.id,
    { firstName, lastName, phone, address },
    { new: true, runValidators: true }
  ).select('-password');

  res.status(200).json(ApiResponse.success('Profile updated successfully', user));
});

// @desc    Change password
// @route   PUT /api/auth/change-password
// @access  Private
export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  const user = await User.findById(req.user.id).select('+password');

  // Check current password
  const isPasswordMatch = await user.matchPassword(currentPassword);
  if (!isPasswordMatch) {
    return res.status(400).json(ApiResponse.error(400, 'Current password is incorrect'));
  }

  user.password = newPassword;
  await user.save();

  res.status(200).json(ApiResponse.success('Password changed successfully'));
});

