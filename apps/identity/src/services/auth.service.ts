
// Authentication service for user management
import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model,Types  } from 'mongoose';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';

import { User, UserStatus, UserRole } from '../entities/user.entity';
import { AdminUser } from '../entities/adminuser.entity';
import { FacilityType } from '../entities/facility-type.entity';
import { ServiceLine } from '../entities/service-line.entity';
import { EmailService } from '@app/email';
import { generateOTP } from '../utils/otp.util';

import {
  FacilityTypeInvalidException,
  ServiceLineInvalidException,
  UserNotFoundException,
  AccountNotActivatedException,
  HttpStatus,
} from '@app/error';
import {
  SignUpInput,
  VerifyOtpInput,
  SetPasswordInput,
  HospitalDetailsInput,
  SignInInput,
  ForgotPasswordInput,
  ResetPasswordInput,
  UpdateProfileInput,
  AuthApiResponse,
  SignUpApiResponse,

  // ResendOtpInput
} from '../dto/auth.dto';

@Injectable()
export class AuthService {
  constructor(
    @InjectModel(User.name) private userModel: Model<User>,
    @InjectModel(AdminUser.name) private adminUser: Model<AdminUser>,
    @InjectModel(FacilityType.name) private facilityTypeModel: Model<FacilityType>,
    @InjectModel(ServiceLine.name) private serviceLineModel: Model<ServiceLine>,
    private jwtService: JwtService,
    private emailService: EmailService,
  ) { }

async signUp(signUpInput: SignUpInput): Promise<SignUpApiResponse> {
  try {
    const { email, facilityType, serviceLines, ...userData } = signUpInput;

    // Check if user already exists
    const existingUser = await this.userModel.findOne({ email });
    if (existingUser) {
      return {
        status: "error",
        message: "An account with this email address already exists",
        statusCode: HttpStatus.CONFLICT,
        error: {
          code: "EMAIL_ALREADY_EXISTS",
          email,
          timestamp: new Date().toISOString(),
        },
      };
    }

    // Validate facility type
    if (!Types.ObjectId.isValid(facilityType)) {
      return {
        status: "error",
        message: "Invalid facility type ID format",
        statusCode: HttpStatus.BAD_REQUEST,
        error: {
          code: "FACILITY_TYPE_INVALID",
          facilityType,
          timestamp: new Date().toISOString(),
        },
      };
    }

    const facilityTypeDoc = await this.facilityTypeModel.findOne({
      _id: new Types.ObjectId(facilityType),
      isActive: true,
    });

    if (!facilityTypeDoc) {
      return {
        status: "error",
        message: "Invalid facility type ID provided",
        statusCode: HttpStatus.BAD_REQUEST,
        error: {
          code: "FACILITY_TYPE_INVALID",
          facilityType,
          timestamp: new Date().toISOString(),
        },
      };
    }

    // Validate service line IDs
let serviceLineIds: string[] = [];
if (serviceLines && serviceLines.length > 0) {
  const serviceLineDocs = await Promise.all(
    serviceLines.map(async (id) => {
      if (!Types.ObjectId.isValid(id)) return null;
      return this.serviceLineModel.findOne({
        _id: new Types.ObjectId(id),
        isActive: true,
      });
    }),
  );

  for (let i = 0; i < serviceLineDocs.length; i++) {
    if (!serviceLineDocs[i]) {
      return {
        status: "error",
        message: "Invalid service line ID provided",
        statusCode: HttpStatus.BAD_REQUEST,
        error: {
          code: "SERVICE_LINE_INVALID",
          serviceLineId: serviceLines[i],
          timestamp: new Date().toISOString(),
        },
      };
    }
    serviceLineIds.push(serviceLines[i]); // Store as string ID, not ObjectId
  }
}

// Facilities array (replaces facilityType + serviceLines flat fields)
const facilitiesArray = [
  {
    facility_id: facilityType, // Store as string ID, not ObjectId
    services: serviceLineIds,  // Array of string IDs
  },
];


    // Generate OTP
    const otpCode = generateOTP();
    const otpExpires = new Date(Date.now() + 10 * 60 * 1000);

    // Create user document
    const user = new this.userModel({
      ...userData,
      email,
      facilityType: facilityType,  // Store as string ID
      serviceLines: serviceLines,  // Store as array of string IDs
      facilities: facilitiesArray, // Store facilities array with ObjectIds
      role: UserRole.USER,
      status: UserStatus.PENDING_VERIFICATION,
      otpCode,
      otpExpires,
    });

    await user.save();

    // Send OTP email asynchronously (fire and forget)
    this.emailService.sendOtpEmail(email, otpCode).catch((error) => {
      console.error("Failed to send OTP email:", error);
    });

    return {
      status: "success",
      message: "Registration initiated. Please check your email for OTP verification.",
      statusCode: HttpStatus.CREATED,
      data: { nextStep: "verify_otp" },
    };
  } catch (error) {
    return {
      status: "error",
      message: "An unexpected error occurred during registration",
      statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
      error: {
        code: "INTERNAL_ERROR",
        originalError: error.message,
        timestamp: new Date().toISOString(),
      },
    };
  }
}




  generateOtp(length = 6): string {
    return generateOtp(length);
  }


  async verifyOtp(verifyOtpInput: VerifyOtpInput): Promise<SignUpApiResponse> {
    try {
      const { email, otpCode } = verifyOtpInput;

      const user = await this.userModel.findOne({ email });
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



async setPassword(setPasswordInput: SetPasswordInput): Promise<SignUpApiResponse> {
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

    // Fetch user and hash password concurrently
    const [user, hashedPassword] = await Promise.all([
      this.userModel.findOne({ email }),
      bcrypt.hash(password, 12),
    ]);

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

    const isPasswordReset = user.password !== undefined;

    // Update password and status atomically
    const updatedUser = await this.userModel.findOneAndUpdate(
      { email },
      {
        password: hashedPassword,
        status: UserStatus.ACTIVE,
      },
      { new: true }
    );

    if (!isPasswordReset) {
      this.emailService.sendWelcomeEmail(updatedUser.email, updatedUser.fullName)
        .catch(error => console.error('Failed to send welcome email:', error));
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

  async setHospitalDetails(hospitalDetailsInput: HospitalDetailsInput): Promise<SignUpApiResponse> {
    try {
      const { email, facilityName, facilityType, state, county, numberOfLicensedBeds, serviceLines } = hospitalDetailsInput;

      // Find the user
      const user = await this.userModel.findOne({ email });
      if (!user) {
        throw new UserNotFoundException(email);
      }

      // Validate facility type
      const facilityTypeDoc = await this.facilityTypeModel.findOne({ name: facilityType, isActive: true });
      if (!facilityTypeDoc) {
        throw new FacilityTypeInvalidException(facilityType);
      }

      // Validate service lines
      const serviceLineIds = [];
      if (serviceLines && serviceLines.length > 0) {
        for (const serviceLineName of serviceLines) {
          const serviceLineDoc = await this.serviceLineModel.findOne({ name: serviceLineName, isActive: true });
          if (!serviceLineDoc) {
            throw new ServiceLineInvalidException(serviceLineName);
          }
          serviceLineIds.push(serviceLineDoc._id);
        }
      }

      // Update user with hospital details
      user.facilityName = facilityName;
      user.facilityType = facilityTypeDoc._id;
      user.state = state;
      user.county = county;
      user.numberOfLicensedBeds = numberOfLicensedBeds;
      user.serviceLines = serviceLineIds;
      user.status = UserStatus.PENDING_DETAILS;

      await user.save();

      return {
        status: "success",
        message: 'Hospital details updated successfully.',
        statusCode: HttpStatus.OK,
        data: { nextStep: 'complete' }
      };
    } catch (error) {
      return {
        status: "error",
        message: "An unexpected error occurred while updating hospital details",
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        error: {
          code: "INTERNAL_ERROR",
          originalError: error.message,
          timestamp: new Date().toISOString()
        }
      };
    }
  }

async signIn(signInInput: SignInInput): Promise<AuthApiResponse> {
  try {
    const { emailOrPhone, password } = signInInput;

    // Find user
    const user = await this.userModel.findOne({
      $or: [{ email: emailOrPhone }, { phoneNumber: emailOrPhone }],
    });

    if (!user) {
      return {
        status: "error",
        message: "Invalid email/phone or password",
        statusCode: HttpStatus.UNAUTHORIZED,
        error: { code: "INVALID_CREDENTIALS", timestamp: new Date().toISOString() },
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
          timestamp: new Date().toISOString(),
        },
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
          timestamp: new Date().toISOString(),
        },
      };
    }

    // Validate password
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return {
        status: "error",
        message: "Invalid email/phone or password",
        statusCode: HttpStatus.UNAUTHORIZED,
        error: { code: "INVALID_CREDENTIALS", timestamp: new Date().toISOString() },
      };
    }

    // Generate OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const otpExpires = new Date(Date.now() + 10 * 60 * 1000);

    // Atomic update OTP fields
    await this.userModel.findOneAndUpdate(
      { _id: user._id },
      { otpCode: otp, otpExpires: otpExpires }
    );

    // Send email async (fire and forget)
    this.emailService.sendOtpEmail(user.email, otp).catch(err => {
      console.error('Failed to send OTP email:', err);
    });

    return {
      status: "success",
      message: "OTP sent to your email. Please verify to complete sign-in.",
      statusCode: HttpStatus.OK,
      data: { nextStep: "verify-otp", email: user.email, otpSent: true },
    };
  } catch (error) {
    return {
      status: "error",
      message: "Unexpected error during sign-in",
      statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
      error: {
        code: "INTERNAL_ERROR",
        originalError: error.message,
        timestamp: new Date().toISOString(),
      },
    };
  }
}

async resendOtp(input: { email: string }): Promise<AuthApiResponse> {
  try {
    const { email } = input;

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const otpExpires = new Date(Date.now() + 10 * 60 * 1000);

    // Atomic update: find user and set otp in one step
    const user = await this.userModel.findOneAndUpdate(
      { email },
      { otpCode: otp, otpExpires },
      { new: true }
    );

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

    // Log OTP for dev/testing
    console.log(`OTP for ${email}: ${otp}`);

    // Send email asynchronously, no await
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


async forgotPassword(forgotPasswordInput: ForgotPasswordInput): Promise<AuthApiResponse> {
  try {
    const { email } = forgotPasswordInput;

    const otp = generateOTP();
    const otpExpires = new Date(Date.now() + 10 * 60 * 1000);

    const updatedUser = await this.userModel.findOneAndUpdate(
      { email },
      { otpCode: otp, otpExpires: otpExpires },
      { new: true }
    );

    if (!updatedUser) {
      return {
        status: "error",
        message: "This email is not registered.",
        statusCode: HttpStatus.NOT_FOUND,
        error: {
          code: "EMAIL_NOT_REGISTERED",
          email,
          timestamp: new Date().toISOString(),
        },
      };
    }

    // Send OTP email async, do not await to speed up response
    this.emailService.sendOtpEmail(email, otp).catch(error => {
      console.error('Failed to send OTP email:', error);
    });

    return {
      status: "success",
      message: 'OTP has been sent to your email for password reset.',
      statusCode: HttpStatus.OK,
      data: {
        otpSent: true,
        email,
        nextStep: 'verify-otp',
      },
    };
  } catch (error) {
    return {
      status: "error",
      message: "An unexpected error occurred during password reset request",
      statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
      error: {
        code: "INTERNAL_ERROR",
        originalError: error.message,
        timestamp: new Date().toISOString(),
      },
    };
  }
}


 async resetPassword(resetPasswordInput: ResetPasswordInput): Promise<AuthApiResponse> {
  try {
    const { token, password, confirmPassword } = resetPasswordInput;

    if (confirmPassword && password !== confirmPassword) {
      return {
        status: "error",
        message: "Password and confirm password do not match",
        statusCode: HttpStatus.BAD_REQUEST,
        error: { code: "PASSWORD_MISMATCH", timestamp: new Date().toISOString() },
      };
    }

    // Hash password first (still needed)
    const hashedPassword = await bcrypt.hash(password, 12);

    // Atomic update with findOneAndUpdate
    const updatedUser = await this.userModel.findOneAndUpdate(
      {
        resetToken: token,
        resetTokenExpires: { $gt: new Date() },
      },
      {
        password: hashedPassword,
        resetToken: undefined,
        resetTokenExpires: undefined,
      },
      { new: true }
    );

    if (!updatedUser) {
      return {
        status: "error",
        message: "Invalid or expired reset token",
        statusCode: HttpStatus.BAD_REQUEST,
        error: {
          code: "RESET_TOKEN_INVALID",
          token,
          timestamp: new Date().toISOString(),
        },
      };
    }

    return {
      status: "success",
      message: "Password reset successfully",
      statusCode: HttpStatus.OK,
      data: { passwordReset: true },
    };
  } catch (error) {
    return {
      status: "error",
      message: "An unexpected error occurred during password reset",
      statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
      error: {
        code: "INTERNAL_ERROR",
        originalError: error.message,
        timestamp: new Date().toISOString(),
      },
    };
  }
}


  async verifyOtpForSignIn(input: VerifyOtpInput): Promise<AuthApiResponse> {
    try {
      const { email, otpCode } = input;
console.log("&&&&&&&&&&&&&&&&&&&",email)
      const user = await this.userModel.findOne({ email });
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

      // OTP matched
      user.otpCode = undefined;
      user.otpExpires = undefined;
      await user.save();
      const payload = {
        userId: user._id,
        email: user.email,
        role: user.role,
        facilityName: user.facilityName
      };

      // Generate token (JWT or session)
      const token = this.jwtService.sign(payload); // ⬅️ you must have this

      return {
        status: "success",
        message: "OTP verified successfully. Signed in.",
        statusCode: HttpStatus.OK,
        data: {
          token,
          user
        }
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


  async updateProfile(userId: string, updateProfileInput: UpdateProfileInput): Promise<AuthApiResponse> {
    try {
      const user = await this.userModel.findByIdAndUpdate(
        userId,
        updateProfileInput,
        { new: true }
      ).populate('facilityType');

      if (!user) {
        return {
          status: "error",
          message: "User not found",
          statusCode: HttpStatus.NOT_FOUND,
          error: {
            code: "USER_NOT_FOUND",
            userId: userId,
            timestamp: new Date().toISOString()
          }
        };
      }

      // Remove sensitive information from user object
      const userResponse = {
        _id: user._id.toString(),
        email: user.email,
        fullName: user.fullName,
        phoneNumber: user.phoneNumber,
        role: user.role.toString(),
        status: user.status.toString(),
        facilityName: user.facilityName,
        facilityType: user.facilityType ? {
          _id: (user.facilityType as any)._id.toString(),
          name: (user.facilityType as any).name,
          description: (user.facilityType as any).description,
          isActive: (user.facilityType as any).isActive,
          createdAt: (user.facilityType as any).createdAt.toISOString(),
          updatedAt: (user.facilityType as any).updatedAt.toISOString()
        } : null,
        serviceLines: user.serviceLines ? user.serviceLines.map((sl: any) => sl.toString()) : [],
        state: user.state,
        county: user.county,
        numberOfLicensedBeds: user.numberOfLicensedBeds,
        createdAt: user.createdAt.toISOString(),
        updatedAt: user.updatedAt.toISOString(),
      };

      return {
        status: "success",
        message: 'Profile updated successfully',
        statusCode: HttpStatus.OK,
        data: { user: userResponse }
      };
    } catch (error) {
      return {
        status: "error",
        message: "An unexpected error occurred while updating profile",
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        error: {
          code: "INTERNAL_ERROR",
          originalError: error.message,
          timestamp: new Date().toISOString()
        }
      };
    }
  }

  async getProfile(userId: string): Promise<AuthApiResponse> {
    try {
      const user = await this.userModel.findById(userId).populate('facilityType');
      if (!user) {
        return {
          status: "error",
          message: "User not found",
          statusCode: HttpStatus.NOT_FOUND,
          error: {
            code: "USER_NOT_FOUND",
            userId: userId,
            timestamp: new Date().toISOString()
          }
        };
      }

      // Remove sensitive information from user object
      const userResponse = {
        _id: user._id.toString(),
        email: user.email,
        fullName: user.fullName,
        phoneNumber: user.phoneNumber,
        role: user.role.toString(),
        status: user.status.toString(),
        facilityName: user.facilityName,
        facilityType: user.facilityType ? {
          _id: (user.facilityType as any)._id.toString(),
          name: (user.facilityType as any).name,
          description: (user.facilityType as any).description,
          isActive: (user.facilityType as any).isActive,
          createdAt: (user.facilityType as any).createdAt.toISOString(),
          updatedAt: (user.facilityType as any).updatedAt.toISOString()
        } : null,
        serviceLines: user.serviceLines ? user.serviceLines.map((sl: any) => sl.toString()) : [],
        state: user.state,
        county: user.county,
        numberOfLicensedBeds: user.numberOfLicensedBeds,
        createdAt: user.createdAt.toISOString(),
        updatedAt: user.updatedAt.toISOString(),
      };

      return {
        status: "success",
        message: 'Profile retrieved successfully',
        statusCode: HttpStatus.OK,
        data: { user: userResponse }
      };
    } catch (error) {
      return {
        status: "error",
        message: "An unexpected error occurred while retrieving profile",
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        error: {
          code: "INTERNAL_ERROR",
          originalError: error.message,
          timestamp: new Date().toISOString()
        }
      };
    }
  }
}


export function generateOtp(length = 6): string {
  return Math.floor(100000 + Math.random() * 900000).toString().substring(0, length);
}

