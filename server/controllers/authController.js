const User = require('../models/User');
const Contact = require('../models/Contact');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const sendOtpEmail = require('../utils/sendOtpEmail');

const sendEmail = require('../utils/sendEmail');
const {
  welcomeEmailTemplate,
  planActivatedTemplate
} = require('../utils/emailTemplates');

// Helper: Generate JWT Token (Enforced Environment Variable)
const generateToken = (id, role = 'member') => {
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    throw new Error('FATAL SECURITY ERROR: JWT_SECRET environment variable is missing.');
  }

  return jwt.sign({ id, role }, secret, {
    expiresIn: '30d'
  });
};

// Helper: Send email without failing the main request
const sendEmailSafely = async (options) => {
  try {
    await sendEmail(options);
  } catch (error) {
    console.error('Email sending failed:', error.message);
  }
};

/**
 * @desc Register a new user
 * @route POST /api/auth/register
 */
exports.registerUser = async (req, res) => {
  try {
    const {
      name,
      email,
      password,
      phoneNumber,
      weight,
      height
    } = req.body;

    // 1. Validate required fields
    if (!name || !email || !password || !phoneNumber) {
      return res.status(400).json({
        success: false,
        message: 'Please fill in all required fields'
      });
    }

    // 2. Validate email format
    const formattedEmail = email.toLowerCase().trim();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(formattedEmail)) {
      return res.status(400).json({
        success: false,
        message: 'Please enter a valid email address'
      });
    }

    // 3. Validate 10-digit mobile number (Allows digits starting 1-9)
    const formattedPhone = String(phoneNumber).trim();
    const phoneRegex = /^[1-9]\d{9}$/;

    if (!phoneRegex.test(formattedPhone)) {
      return res.status(400).json({
        success: false,
        message: 'Please enter a valid 10-digit mobile number'
      });
    }

    // 4. Validate password length
    if (password.length < 6 || password.length > 16) {
      return res.status(400).json({
        success: false,
        message: 'Password must be between 6 and 16 characters long'
      });
    }

    // 5. Check duplicate email or phone
    const existingUser = await User.findOne({
      $or: [
        { email: formattedEmail },
        { phoneNumber: formattedPhone }
      ]
    });

    if (existingUser) {
      const field = existingUser.email === formattedEmail ? 'Email' : 'Phone number';
      return res.status(400).json({
        success: false,
        message: `${field} is already registered. Please login or use a different ${field.toLowerCase()}.`
      });
    }

    // 6. Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // 7. Create user with default isEmailVerified: false
    const user = await User.create({
      name: name.trim(),
      email: formattedEmail,
      phoneNumber: formattedPhone,
      password: hashedPassword,
      weight: weight || '',
      height: height || '',
      isEmailVerified: false
    });

    // 8. Send welcome email asynchronously
    void sendEmailSafely({
      to: user.email,
      subject: 'Welcome to TitanFit Gym! 🏋️‍♂️',
      html: welcomeEmailTemplate(user.name)
    });

    // 9. Return registration response
    return res.status(201).json({
      success: true,
      message: 'Registration successful! Please verify your email via OTP.',
      token: generateToken(user._id, user.role || 'member'),
      user: {
        id: user._id,
        _id: user._id,
        name: user.name,
        email: user.email,
        phoneNumber: user.phoneNumber,
        weight: user.weight,
        height: user.height,
        role: user.role || 'member',
        isEmailVerified: user.isEmailVerified,
        membershipPlan: user.membershipPlan || 'Free Trial',
        planExpiryDate: user.planExpiryDate || null,
        lastCheckIn: user.lastCheckIn || null
      }
    });
  } catch (error) {
    console.error('Registration Error:', error);
    return res.status(500).json({
      success: false,
      message: error.message || 'Internal server error during registration'
    });
  }
};

/**
 * @desc Authenticate user and login
 * @route POST /api/auth/login
 */
exports.loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    const formattedEmail = String(email || '').toLowerCase().trim();
    const user = await User.findOne({ email: formattedEmail });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    const isMatch = await bcrypt.compare(password || '', user.password);

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    const token = generateToken(user._id, user.role || 'member');

    return res.status(200).json({
      success: true,
      token,
      user: {
        id: user._id,
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role || 'member',
        phoneNumber: user.phoneNumber,
        weight: user.weight,
        height: user.height,
        profilePic: user.profilePic,
        isEmailVerified: user.isEmailVerified,
        membershipPlan: user.membershipPlan || 'Free Trial',
        planExpiryDate: user.planExpiryDate || null,
        lastCheckIn: user.lastCheckIn || null
      }
    });
  } catch (error) {
    console.error('Login Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error during login',
      error: error.message
    });
  }
};

// Helper: Generate diet plan based on fitness goal
const generateDietPlan = (goal) => {
  switch (goal) {
    case 'Weight Loss':
      return {
        calories: '1,800 - 2,000 kcal/day',
        macros: { protein: '35%', carbs: '35%', fats: '30%' },
        breakfast: 'Oatmeal with chia seeds, berries, and 1 scoop whey protein',
        lunch: 'Grilled chicken breast / Tofu with quinoa and green salad',
        snack: 'Handful of almonds and green tea',
        dinner: 'Baked fish / Paneer tikka with steamed broccoli & lentils'
      };

    case 'Muscle Gain':
      return {
        calories: '2,800 - 3,200 kcal/day',
        macros: { protein: '40%', carbs: '40%', fats: '20%' },
        breakfast: '4 whole eggs, 2 whole-wheat toasts, and a banana peanut butter smoothie',
        lunch: 'Brown rice, double chicken breast / Soya chunks curry, and veggies',
        snack: 'Greek yogurt with nuts, honey, and rice cakes',
        dinner: 'Lean steak / Cottage cheese with sweet potatoes and asparagus'
      };

    case 'Maintenance':
    default:
      return {
        calories: '2,200 - 2,400 kcal/day',
        macros: { protein: '30%', carbs: '45%', fats: '25%' },
        breakfast: 'Vegetable omelet / Besan chilla with fresh fruit juice',
        lunch: 'Balanced Thali: Whole wheat chapati, dal, mixed vegetable, and salad',
        snack: 'Roasted chickpeas / Protein bar',
        dinner: 'Grilled salmon / Tofu with brown rice and soup'
      };
  }
};

/**
 * @desc Get current user profile with diet plan
 * @route GET /api/auth/profile
 */
exports.getUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id)
      .select('-password')
      .populate('assignedTrainer');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    const dietPlan = generateDietPlan(user.goal || 'Maintenance');

    return res.status(200).json({
      success: true,
      user,
      dietPlan
    });
  } catch (error) {
    console.error('Get Profile Error:', error);
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

/**
 * @desc Update user profile, metrics, goal and membership plan
 * @route PUT /api/auth/profile
 */
exports.updateUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    user.name = req.body.name || user.name;
    user.weight = req.body.weight || user.weight;
    user.height = req.body.height || user.height;
    user.goal = req.body.goal || user.goal;

    if (req.body.profilePic !== undefined) {
      user.profilePic = req.body.profilePic;
    }

    if (req.body.phoneNumber) {
      user.phoneNumber = req.body.phoneNumber;
    }

    const requestedPlan = req.body.membershipPlan || req.body.activePlan;
    const previousPlan = user.membershipPlan;

    if (requestedPlan) {
      user.membershipPlan = requestedPlan;

      // Auto-set 30-day validity when a paid plan is activated or renewed
      if (requestedPlan !== 'Free Trial') {
        user.planExpiryDate = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
      } else {
        user.planExpiryDate = null;
      }
    }

    const updatedUser = await user.save();

    if (requestedPlan && requestedPlan !== previousPlan) {
      void sendEmailSafely({
        to: updatedUser.email,
        subject: 'Your TitanFit Membership is Active!',
        html: planActivatedTemplate(
          updatedUser.name,
          updatedUser.membershipPlan
        )
      });
    }

    const dietPlan = generateDietPlan(updatedUser.goal || 'Maintenance');

    const userPayload = {
      id: updatedUser._id,
      _id: updatedUser._id,
      name: updatedUser.name,
      email: updatedUser.email,
      phoneNumber: updatedUser.phoneNumber,
      weight: updatedUser.weight,
      height: updatedUser.height,
      goal: updatedUser.goal,
      profilePic: updatedUser.profilePic,
      role: updatedUser.role,
      membershipPlan: updatedUser.membershipPlan,
      planExpiryDate: updatedUser.planExpiryDate,
      lastCheckIn: updatedUser.lastCheckIn
    };

    return res.status(200).json({
      success: true,
      message: 'Profile updated successfully!',
      user: userPayload,
      data: userPayload,
      dietPlan
    });
  } catch (error) {
    console.error('Update Profile Error:', error);
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

/**
 * @desc Upload user profile picture
 * @route POST /api/auth/upload-avatar
 */
exports.uploadProfilePic = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Please upload an image file'
      });
    }

    const imagePath = `/uploads/${req.file.filename}`;
    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    user.profilePic = imagePath;
    await user.save();

    return res.status(200).json({
      success: true,
      message: 'Profile picture uploaded successfully',
      profilePic: imagePath
    });
  } catch (error) {
    console.error('Upload Profile Picture Error:', error);
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

/**
 * @desc Google OAuth callback
 * @route GET /api/auth/google/callback
 */
exports.googleAuthCallback = async (req, res) => {
  try {
    const token = generateToken(req.user._id, req.user.role || 'member');
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';

    return res.redirect(`${frontendUrl}?token=${encodeURIComponent(token)}`);
  } catch (error) {
    console.error('Google Auth Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Google Auth Failed'
    });
  }
};

/**
 * @desc Get all members
 * @route GET /api/auth/members
 */
exports.getAllMembers = async (req, res) => {
  try {
    const members = await User.find({})
      .select('-password')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      users: members,
      data: members,
      members: members
    });
  } catch (error) {
    console.error('Get Members Error:', error);
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

/**
 * @desc Update member by admin
 * @route PUT /api/auth/members/:id
 */
exports.updateMemberByAdmin = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Member not found'
      });
    }

    user.name = req.body.name || user.name;
    user.email = req.body.email || user.email;
    user.phoneNumber = req.body.phoneNumber || user.phoneNumber;
    user.weight = req.body.weight || user.weight;
    user.height = req.body.height || user.height;

    const updatedUser = await user.save();

    return res.status(200).json({
      success: true,
      user: updatedUser
    });
  } catch (error) {
    console.error('Admin Update Member Error:', error);
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

/* ==========================================================================
   ADMIN & CONTACT FORM CONTROLLERS
   ========================================================================== */

/**
 * @desc Get all registered members for Admin
 * @route GET /api/admin/users
 */
exports.getAllUsers = async (req, res) => {
  try {
    let usersQuery = User.find({}).select('-password').sort({ createdAt: -1 });

    try {
      usersQuery = usersQuery.populate('assignedTrainer');
    } catch (popErr) {
      console.warn('Skipping assignedTrainer populate:', popErr.message);
    }

    const users = await usersQuery;

    return res.status(200).json({
      success: true,
      users: users,
      data: users,
      members: users
    });
  } catch (error) {
    console.error('Admin Get Users Error:', error);
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

/**
 * @desc Assign or re-assign personal trainer to a member
 * @route PUT /api/admin/assign-trainer
 */
exports.assignTrainerToUser = async (req, res) => {
  try {
    const { userId, trainerId } = req.body;

    if (!userId) {
      return res.status(400).json({
        success: false,
        message: 'User ID is required'
      });
    }

    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { assignedTrainer: trainerId || null },
      { new: true }
    )
      .select('-password')
      .populate('assignedTrainer');

    if (!updatedUser) {
      return res.status(404).json({
        success: false,
        message: 'Member not found'
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Trainer assigned successfully!',
      user: updatedUser
    });
  } catch (error) {
    console.error('Assign Trainer Error:', error);
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

/**
 * @desc Add new trainer profile from Admin panel
 * @route POST /api/admin/trainers
 */
exports.addTrainer = async (req, res) => {
  try {
    const Trainer = require('../models/Trainer');
    const newTrainer = await Trainer.create(req.body);

    return res.status(201).json({
      success: true,
      message: 'Trainer profile created successfully',
      trainer: newTrainer
    });
  } catch (error) {
    console.error('Admin Add Trainer Error:', error);
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

/**
 * @desc Submit Contact / Consultation Form
 * @route POST /api/admin/contact or /api/contact
 */
exports.submitContactForm = async (req, res) => {
  try {
    const { name, email, phoneNumber, subject, message } = req.body;

    if (!name || !email || !message) {
      return res.status(400).json({
        success: false,
        message: 'Name, email, and message are required.'
      });
    }

    const newContact = await Contact.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      phoneNumber: phoneNumber || '',
      subject: subject || 'General Consultation',
      message: message.trim()
    });

    return res.status(201).json({
      success: true,
      message: 'Your message has been received! Our team will contact you soon.',
      contact: newContact
    });
  } catch (error) {
    console.error('Submit Contact Error:', error);
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

/**
 * @desc Get all consultation/contact inquiries for Admin
 * @route GET /api/admin/messages
 */
exports.getAllMessages = async (req, res) => {
  try {
    const messages = await Contact.find({}).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      messages: messages,
      data: messages
    });
  } catch (error) {
    console.error('Get Messages Error:', error);
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

/* ==========================================================================
   EMAIL OTP VERIFICATION CONTROLLERS
   ========================================================================== */

/**
 * @desc Generate & Send OTP to User Email via Nodemailer
 * @route POST /api/auth/send-otp
 */
exports.sendOtp = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ success: false, message: 'Email address is required' });
    }

    const formattedEmail = email.toLowerCase().trim();
    const user = await User.findOne({ email: formattedEmail });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'No registered user found with this email. Please sign up first.'
      });
    }

    // 1. Generate 6-digit random OTP
    const generatedOtp = Math.floor(100000 + Math.random() * 900000).toString();

    // 2. Set expiry (default 10 minutes)
    const expireMinutes = parseInt(process.env.OTP_EXPIRE_MINUTES, 10) || 10;
    const otpExpires = new Date(Date.now() + expireMinutes * 60 * 1000);

    // 3. Save OTP in DB
    user.otp = generatedOtp;
    user.otpExpires = otpExpires;
    await user.save();

    // 4. Send email via Nodemailer
    const result = await sendOtpEmail(user.email, user.name, generatedOtp);

    if (!result.success) {
      console.error('Email Delivery Error:', result.error);
      // Fallback response so backend does not return 500 error during testing
      return res.status(200).json({
        success: true,
        message: 'OTP generated. (Fallback Mode: Check server console logs if email is not received).',
        devOtp: process.env.NODE_ENV !== 'production' ? generatedOtp : undefined
      });
    }

    return res.status(200).json({
      success: true,
      message: 'OTP has been sent successfully to your email!'
    });
  } catch (error) {
    console.error('Send OTP Critical Failure:', error);
    return res.status(500).json({
      success: false,
      message: error.message || 'Internal Server Error while generating OTP'
    });
  }
};

/**
 * @desc Verify Email OTP
 * @route POST /api/auth/verify-otp
 */
exports.verifyOtp = async (req, res) => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      return res.status(400).json({ success: false, message: 'Email and OTP are required' });
    }

    const formattedEmail = email.toLowerCase().trim();
    const user = await User.findOne({ email: formattedEmail });

    if (!user || !user.otp) {
      return res.status(400).json({ success: false, message: 'Invalid request or OTP not requested' });
    }

    // 1. Check expiration
    if (new Date() > user.otpExpires) {
      return res.status(400).json({ success: false, message: 'OTP has expired. Please request a new one.' });
    }

    // 2. Match OTP
    if (user.otp !== String(otp).trim()) {
      return res.status(400).json({ success: false, message: 'Incorrect OTP. Please try again.' });
    }

    // 3. Mark user verified and clear OTP
    user.isEmailVerified = true;
    user.otp = null;
    user.otpExpires = null;
    await user.save();

    return res.status(200).json({
      success: true,
      message: 'Email verified successfully!'
    });
  } catch (error) {
    console.error('Verify OTP Error:', error);
    return res.status(500).json({
      success: false,
      message: error.message || 'Internal Server Error during OTP verification'
    });
  }
};
