import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import * as bcrypt from 'bcryptjs';
import { UserStatus, UserRole } from '../entities/user.entity';
import { FacilityType } from '../entities/facility-type.entity';
import { ServiceLine } from '../entities/service-line.entity';
import { EmailService } from '@app/email';
import { generateOTP } from '../utils/otp.util';
import { AdminUser } from '../entities/adminuser.entity';
import { JwtService } from '@nestjs/jwt';
import {
  UserNotFoundException,
  HttpStatus,
} from '@app/error';
import {
  VerifyOtpInput,
  SetPasswordInput,
  SignInInput,
  ForgotPasswordInput,
  ResetPasswordInput,
  AuthApiResponse,
  SignUpApiResponse,
} from '../dto/auth.dto';
import {
 CreateUserInput,
 UpdateUserInput,
 UserListResponse,
} from '../dto/user.dto';

@Injectable()
export class AdminService {
  constructor( 
    @InjectModel(AdminUser.name) private adminModel: Model<AdminUser>,
    @InjectModel(FacilityType.name) private facilityTypeModel: Model<FacilityType>,
    @InjectModel(ServiceLine.name) private serviceLineModel: Model<ServiceLine>,
    private jwtService: JwtService,
    private emailService: EmailService,
  ) { }

async adminsignIn(signInInput: SignInInput): Promise<AuthApiResponse> {
  try {
    const { emailOrPhone, password } = signInInput;

    const user = await this.adminModel.findOne({
      $or: [{ email: emailOrPhone }, { phoneNumber: emailOrPhone }]
    }).select('+password');

    if (!user) {
      return {
        status: "error",
        message: "Invalid email/phone or password",
        statusCode: HttpStatus.UNAUTHORIZED,
        error: {
          code: "INVALID_CREDENTIALS",
          timestamp: new Date().toISOString()
        }
      };
    }

    if (user.deletedAt !== null) {
      return {
        status: "error",
        message: "Your account has expired or been deleted",
        statusCode: HttpStatus.FORBIDDEN,
        error: {
          code: "ACCOUNT_EXPIRED",
          deletedAt: user.deletedAt,
          timestamp: new Date().toISOString()
        }
      };
    }

    if (user.status !== UserStatus.ACTIVE) {
      return {
        status: "error",
        message: "Account is not activated.",
        statusCode: HttpStatus.FORBIDDEN,
        error: {
          code: "ACCOUNT_NOT_ACTIVATED",
          currentStatus: user.status,
          timestamp: new Date().toISOString()
        }
      };
    }

    if (!user.password) {
      return {
        status: "error",
        message: "Invalid email/phone or password",
        statusCode: HttpStatus.UNAUTHORIZED,
        error: {
          code: "INVALID_CREDENTIALS",
          timestamp: new Date().toISOString()
        }
      };
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return {
        status: "error",
        message: "Invalid email/phone or password",
        statusCode: HttpStatus.UNAUTHORIZED,
        error: {
          code: "INVALID_CREDENTIALS",
          timestamp: new Date().toISOString()
        }
      };
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    user.otpCode = otp;
    user.otpExpires = new Date(Date.now() + 10 * 60 * 1000);
    await user.save();

    // Fire and forget email sending — don’t await
    this.emailService.sendOtpEmail(user.email, otp).catch(err => {
      console.error('Failed to send OTP email:', err);
    });

    return {
      status: "success",
      message: "OTP sent to your email. Please verify to complete sign-in.",
      statusCode: HttpStatus.OK,
      data: {
        nextStep: "verify-otp",
        email: user.email,
        otpSent: true
      }
    };
  } catch (error) {
    return {
      status: "error",
      message: "Unexpected error during sign-in",
      statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
      error: {
        code: "INTERNAL_ERROR",
        originalError: error.message,
        timestamp: new Date().toISOString()
      }
    };
  }
}


  async adminverifyOtp(verifyOtpInput: VerifyOtpInput): Promise<SignUpApiResponse> {
    try {
      const { email, otpCode } = verifyOtpInput;

      const user = await this.adminModel.findOne({ email });
      if (!user) {
        return {
          status: "error",
          message: "User not found with the provided email address",
          statusCode: HttpStatus.NOT_FOUND,
          error: JSON.stringify({
            code: "USER_NOT_FOUND",
            email,
            timestamp: new Date().toISOString()
          })
        };
      }

      if (!user.otpCode || !user.otpExpires) {
        return {
          status: "error",
          message: "No OTP found for this user. Please request a new OTP.",
          statusCode: HttpStatus.BAD_REQUEST,
          error: JSON.stringify({
            code: "OTP_NOT_FOUND",
            timestamp: new Date().toISOString()
          })
        };
      }

      if (user.otpExpires < new Date()) {
        return {
          status: "error",
          message: "OTP has expired. Please request a new OTP.",
          statusCode: HttpStatus.BAD_REQUEST,
          error: JSON.stringify({
            code: "OTP_EXPIRED",
            expiredAt: user.otpExpires.toISOString(),
            timestamp: new Date().toISOString()
          })
        };
      }

      if (user.otpCode !== otpCode) {
        return {
          status: "error",
          message: "Invalid OTP code. Please check and try again.",
          statusCode: HttpStatus.BAD_REQUEST,
          error: JSON.stringify({
            code: "OTP_INVALID",
            timestamp: new Date().toISOString()
          })
        };
      }

      // OTP matched — clear fields and update status
      user.otpCode = undefined;
      user.otpExpires = undefined;

      await user.save();

      return {
        status: "success",
        message: "OTP verified successfully.",
        statusCode: HttpStatus.OK,
        data: JSON.stringify({ nextStep: "set_password" }) // or login token if signin flow
      };
    } catch (error) {
      return {
        status: "error",
        message: "An unexpected error occurred during OTP verification",
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        error: JSON.stringify({
          code: "INTERNAL_ERROR",
          originalError: error.message,
          timestamp: new Date().toISOString()
        })
      };
    }
  }

 async adminsetPassword(setPasswordInput: SetPasswordInput): Promise<SignUpApiResponse> {
  try {
    const { email, password, confirmPassword } = setPasswordInput;

    if (password !== confirmPassword) {
      return {
        status: "error",
        message: "Password and confirm password do not match",
        statusCode: HttpStatus.BAD_REQUEST,
        error: JSON.stringify({
          code: "PASSWORD_MISMATCH",
          timestamp: new Date().toISOString()
        })
      };
    }

    const user = await this.adminModel.findOne({ email });
    if (!user) {
      return {
        status: "error",
        message: "User not found with the provided email address",
        statusCode: HttpStatus.NOT_FOUND,
        error: JSON.stringify({
          code: "USER_NOT_FOUND",
          email: email,
          timestamp: new Date().toISOString()
        })
      };
    }

    // You can reduce saltRounds to 10 for faster hashing (optional)
    const saltRounds = 12;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    const isPasswordReset = user.password !== undefined;

    user.password = hashedPassword;
    user.status = UserStatus.ACTIVE;
    await user.save();

    if (!isPasswordReset) {
      // Fire and forget welcome email (don’t await)
      this.emailService.sendWelcomeEmail(user.email, user.fullName).catch(err => {
        console.error('Failed to send welcome email:', err);
      });
    }

    const message = isPasswordReset
      ? 'Password reset successfully. Hereafter, you can use this password to sign in.'
      : 'Registration completed successfully';

    return {
      status: "success",
      message,
      statusCode: HttpStatus.OK,
      data: { nextStep: 'complete' }
    };
  } catch (error) {
    return {
      status: "error",
      message: "An unexpected error occurred while setting password",
      statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
      error: JSON.stringify({
        code: "INTERNAL_ERROR",
        originalError: error.message,
        timestamp: new Date().toISOString()
      })
    };
  }
}

async adminresendOtp(input: { email: string }): Promise<AuthApiResponse> {
  try {
    const { email } = input;

    const user = await this.adminModel.findOne({ email });
    if (!user) {
      return {
        status: 'error',
        message: 'User not found with the provided email address.',
        statusCode: HttpStatus.NOT_FOUND,
        error: {
          code: 'USER_NOT_FOUND',
          email,
          timestamp: new Date().toISOString(),
        },
      };
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const otpExpires = new Date(Date.now() + 10 * 60 * 1000);

    user.otpCode = otp;
    user.otpExpires = otpExpires;
    await user.save();

    console.log(`OTP for ${email}: ${otp}`);

    // Fire-and-forget email sending
    this.emailService.sendOtpEmail(email, otp).catch(err => {
      console.error('Failed to send OTP email:', err);
    });

    return {
      status: 'success',
      message: 'OTP resent successfully. Please check your email.',
      statusCode: HttpStatus.OK,
      data: {
        otpResent: true,
        email,
        nextStep: 'verify-otp',
      },
    };
  } catch (error) {
    console.error('Unexpected error in resendOtp:', error);
    return {
      status: 'error',
      message: 'An unexpected error occurred during OTP resend.',
      statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
      error: {
        code: 'INTERNAL_ERROR',
        originalError: error.message,
        timestamp: new Date().toISOString(),
      },
    };
  }
}


  async adminforgotPassword(forgotPasswordInput: ForgotPasswordInput): Promise<AuthApiResponse> {
  try {
    const { email } = forgotPasswordInput;

    const user = await this.adminModel.findOne({ email });
    if (!user) {
      return {
        status: "error",
        message: "This email is not registered.",
        statusCode: HttpStatus.NOT_FOUND,
        error: {
          code: "EMAIL_NOT_REGISTERED",
          email,
          timestamp: new Date().toISOString()
        }
      };
    }

    const otp = generateOTP();
    const otpExpires = new Date(Date.now() + 10 * 60 * 1000);

    user.otpCode = otp;
    user.otpExpires = otpExpires;
    await user.save();

    // Fire and forget sending email - don't await
    this.emailService.sendOtpEmail(email, otp).catch(error => {
      console.error('Failed to send password reset OTP email:', error);
    });

    return {
      status: "success",
      message: 'OTP has been sent to your email for password reset.',
      statusCode: HttpStatus.OK,
      data: {
        otpSent: true,
        email,
        nextStep: 'verify-otp'
      }
    };
  } catch (error) {
    return {
      status: "error",
      message: "An unexpected error occurred during password reset request",
      statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
      error: {
        code: "INTERNAL_ERROR",
        originalError: error.message,
        timestamp: new Date().toISOString()
      }
    };
  }
}


 async adminresetPassword(resetPasswordInput: ResetPasswordInput): Promise<AuthApiResponse> {
  try {
    const { token, password, confirmPassword } = resetPasswordInput;

    if (confirmPassword && password !== confirmPassword) {
      return {
        status: "error",
        message: "Password and confirm password do not match",
        statusCode: HttpStatus.BAD_REQUEST,
        error: {
          code: "PASSWORD_MISMATCH",
          timestamp: new Date().toISOString()
        }
      };
    }

    const user = await this.adminModel.findOne({
      resetToken: token,
      resetTokenExpires: { $gt: new Date() }
    });

    if (!user) {
      return {
        status: "error",
        message: "Invalid or expired reset token",
        statusCode: HttpStatus.BAD_REQUEST,
        error: {
          code: "RESET_TOKEN_INVALID",
          token,
          timestamp: new Date().toISOString()
        }
      };
    }

    // Reduce salt rounds for faster hash
    const hashedPassword = await bcrypt.hash(password, 10);

    user.password = hashedPassword;
    await user.save();

    return {
      status: "success",
      message: 'Password reset successfully',
      statusCode: HttpStatus.OK,
      data: { passwordReset: true }
    };
  } catch (error) {
    return {
      status: "error",
      message: "An unexpected error occurred during password reset",
      statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
      error: {
        code: "INTERNAL_ERROR",
        originalError: error.message,
        timestamp: new Date().toISOString()
      }
    };
  }
}


async adminverifyOtpForSignIn(input: VerifyOtpInput): Promise<AuthApiResponse> {
  try {
    const { email, otpCode } = input;

    // Find user with email and explicitly select needed fields
    const user = await this.adminModel.findOne({ email }).select('+otpCode +otpExpires +role +status +email');
    if (!user) {
      return {
        status: "error",
        message: "User not found with the provided email address",
        statusCode: HttpStatus.NOT_FOUND,
        error: {
          code: "USER_NOT_FOUND",
          email,
          timestamp: new Date().toISOString()
        }
      };
    }

    if (!user.otpCode || !user.otpExpires) {
      return {
        status: "error",
        message: "No OTP found. Please request a new one.",
        statusCode: HttpStatus.BAD_REQUEST,
        error: {
          code: "OTP_NOT_FOUND",
          timestamp: new Date().toISOString()
        }
      };
    }

    if (user.otpExpires < new Date()) {
      return {
        status: "error",
        message: "OTP has expired. Please request a new one.",
        statusCode: HttpStatus.BAD_REQUEST,
        error: {
          code: "OTP_EXPIRED",
          expiredAt: user.otpExpires.toISOString(),
          timestamp: new Date().toISOString()
        }
      };
    }

    if (user.otpCode !== otpCode) {
      return {
        status: "error",
        message: "Invalid OTP code. Please try again.",
        statusCode: HttpStatus.BAD_REQUEST,
        error: {
          code: "OTP_INVALID",
          timestamp: new Date().toISOString()
        }
      };
    }

    // OTP matched: clear otp and save (fire and forget, do not await)
    user.otpCode = undefined;
    user.otpExpires = undefined;
    user.save().catch(err => {
      console.error('Failed to clear OTP:', err);
    });

    const payload = {
      userId: user._id,
      email: user.email,
      role: user.role,
    };

    const token = this.jwtService.sign(payload);

    const userResponse = {
      _id: user._id,
      email: user.email,
      role: user.role,
      status: user.status,
    };

    return {
      status: "success",
      message: "OTP verified successfully. Signed in.",
      statusCode: HttpStatus.OK,
      data: {
        token,
        user: userResponse,
      },
    };
  } catch (error) {
    return {
      status: "error",
      message: "Unexpected error during OTP sign in",
      statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
      error: {
        code: "INTERNAL_ERROR",
        originalError: error.message,
        timestamp: new Date().toISOString()
      }
    };
  }
}


async adminCreateUser(createUserInput: CreateUserInput): Promise<AuthApiResponse> {
  try {
    const {
      email,
      ...userData
    } = createUserInput;

    const existingUser = await this.adminModel.findOne({ email });
    if (existingUser) {
      return {
        status: "error",
        message: "An account with this email already exists",
        statusCode: HttpStatus.CONFLICT,
        error: {
          code: "EMAIL_ALREADY_EXISTS",
          email,
          timestamp: new Date().toISOString()
        }
      };
    }

    const role = UserRole.ADMIN;
    const otpCode = generateOTP();
    const otpExpires = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    const user = new this.adminModel({
      ...userData,
      email,
      role,
      status: UserStatus.ACTIVE,
      isActive: true,
      otpCode,
      otpExpires,
    });

    await user.save();

    // Fire & forget the email sending, don't await it
    const setPasswordLink = `http://localhost:3001/auth/otp-verification?email=${encodeURIComponent(email)}&flow=signup`;
    this.emailService.sendPasswordResetEmail(email, setPasswordLink, otpCode)
      .catch(err => {
        console.error('Email sending failed:', err.message);
      });

    const userResponse = this.formatUserResponse(user);

    return {
      status: "success",
      message: "User created successfully. Set password link sent.",
      statusCode: HttpStatus.CREATED,
      data: { user: userResponse }
    };
  } catch (error) {
    return {
      status: "error",
      message: "Failed to create user",
      statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
      error: {
        code: "INTERNAL_ERROR",
        originalError: error.message,
        timestamp: new Date().toISOString()
      }
    };
  }
}

  generateOtp(length = 6): string {
    return generateOtp(length);
  }


  async adminupdateUser(userId: string, updateUserInput: UpdateUserInput): Promise<AuthApiResponse> {
    try {
      const user = await this.adminModel.findById(userId);
      if (!user) {
        throw new UserNotFoundException(userId);
      }

     
      // Hash password if provided
      if (updateUserInput.password) {
        updateUserInput.password = await bcrypt.hash(updateUserInput.password, 12);
      }

      const updatedUser = await this.adminModel.findByIdAndUpdate(
        userId,
        updateUserInput,
        { new: true }
      )

      const userResponse = this.formatUserResponse(updatedUser);

      return {
        status: "success",
        message: 'User updated successfully',
        statusCode: HttpStatus.OK,
        data: { user: userResponse }
      };
    } catch (error) {
      return {
        status: "error",
        message: "An unexpected error occurred while updating user",
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        error: {
          code: "INTERNAL_ERROR",
          originalError: error.message,
          timestamp: new Date().toISOString()
        }
      };
    }
  }

  async admindeleteUser(userId: string): Promise<AuthApiResponse> {
    try {
      const user = await this.adminModel.findById(userId);

      if (!user) {
        throw new UserNotFoundException(userId);
      }

      // Soft delete: set deletedAt to current timestamp
      user.deletedAt = new Date();
      await user.save();

      return {
        status: "success",
        message: "User deleted successfully",
        statusCode: HttpStatus.OK,
        data: { deletedUserId: userId },
      };
    } catch (error) {
      return {
        status: "error",
        message: "An unexpected error occurred while soft-deleting user",
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        error: {
          code: "INTERNAL_ERROR",
          originalError: error.message,
          timestamp: new Date().toISOString(),
        },
      };
    }
  }


async adminlistUsers(page = 1, limit = 10, userRole: string): Promise<UserListResponse> {
  try {
    const skip = (page - 1) * limit;

const [users, total] = await Promise.all([
  this.adminModel
    .find({})
    .select('email fullName role status createdAt') // removed facilityType
    .skip(skip)
    .limit(limit)
    .sort({ createdAt: -1 })
    .lean(),
  this.adminModel.countDocuments({})
])
    const userResponses = users.map(user => this.formatUserResponse(user));

    return {
      status: "success",
      message: 'Users retrieved successfully',
      statusCode: HttpStatus.OK,
      data: {
        users: userResponses,
        pagination: {
          currentPage: page,
          totalPages: Math.ceil(total / limit),
          totalUsers: total,
          hasNext: page * limit < total,
          hasPrev: page > 1
        }
      }
    };
  } catch (error) {
    return {
      status: "error",
      message: "An unexpected error occurred while retrieving users",
      statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
      error: {
        code: "INTERNAL_ERROR",
        originalError: error.message,
        timestamp: new Date().toISOString()
      }
    };
  }
}


  async adminUpdateUserStatus(userId: string, isActive: boolean): Promise<AuthApiResponse> {
    try {
      const user = await this.adminModel.findById(userId);

      if (!user) {
        throw new UserNotFoundException(userId);
      }

      user.isActive = isActive;
      user.status = isActive ? UserStatus.ACTIVE : UserStatus.INACTIVE;
      await user.save();

      return {
        status: 'success',
        message: `User ${isActive ? 'activated' : 'deactivated'} successfully`,
        statusCode: HttpStatus.OK,
        data: { userId, isActive },
      };
    } catch (error) {
      return {
        status: 'error',
        message: 'Failed to toggle user status',
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        error: {
          code: 'INTERNAL_ERROR',
          originalError: error.message,
          timestamp: new Date().toISOString(),
        },
      };
    }
  }

  async admingetUserById(userId: string): Promise<AuthApiResponse> {
    try {
      const user = await this.adminModel.findById(userId);
      if (!user) {
        throw new UserNotFoundException(userId);
      }

      const userResponse = this.formatUserResponse(user);

      return {
        status: "success",
        message: 'User retrieved successfully',
        statusCode: HttpStatus.OK,
        data: { user: userResponse }
      };
    } catch (error) {
      return {
        status: "error",
        message: "An unexpected error occurred while retrieving user",
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        error: {
          code: "INTERNAL_ERROR",
          originalError: error.message,
          timestamp: new Date().toISOString()
        }
      };
    }
  }


  private formatUserResponse(user: any) {
    return {
      _id: user._id.toString(),
      email: user.email,
      fullName: user.fullName,
      phoneNumber: user.phoneNumber,
      role: user.role.toString(),
      status: user.status.toString(),
      createdAt: user.createdAt?.toISOString(),
      updatedAt: user.updatedAt?.toISOString(),
    };
  }
}


export function generateOtp(length = 6): string {
  return Math.floor(100000 + Math.random() * 900000).toString().substring(0, length);
}

