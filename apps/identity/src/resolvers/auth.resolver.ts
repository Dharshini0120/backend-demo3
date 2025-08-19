import { Resolver, Mutation, Query, Args, Context } from '@nestjs/graphql';
import { Inject } from '@nestjs/common';
import { AuthService } from '../services/auth.service';
import { JwtService } from '@nestjs/jwt';
import { HttpStatus } from '@app/error';
import { FacilityType } from '../entities/facility-type.entity';
import { ServiceLine } from '../entities/service-line.entity';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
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
  ResendOtpInput,
  FacilityTypesResponse,
  CreateMappingInput
} from '../dto/auth.dto';
import { Mapping } from '../entities/mapping.entity';

@Resolver()
export class AuthResolver {
  mappingModel: any;
  constructor(
    private readonly authService: AuthService,
    private readonly jwtService: JwtService,
    @Inject('UserModel') private readonly userModel: any, // Replace 'UserModel' and 'any' with your actual model token and type
    @InjectModel(FacilityType.name) private facilityTypeModel: Model<FacilityType>,
    @InjectModel(ServiceLine.name) private serviceLineModel: Model<ServiceLine>,

  ) { }

  private extractTokenFromHeader(request: any): string | undefined {
    const [type, token] = request.headers.authorization?.split(' ') ?? [];
    return type === 'Bearer' ? token : undefined;
  }

  private validateToken(context: any): { isValid: boolean; userId?: string; error?: AuthApiResponse } {
    const request = context.req;
    const token = this.extractTokenFromHeader(request);

    if (!token) {
      return {
        isValid: false,
        error: {
          status: "error",
          message: "No authentication token provided",
          statusCode: HttpStatus.UNAUTHORIZED,
          error: {
            code: "NO_TOKEN_PROVIDED",
            timestamp: new Date().toISOString()
          }
        }
      };
    }

    try {
      const payload = this.jwtService.verify(token);
      return {
        isValid: true,
        userId: payload.userId
      };
    } catch (error) {
      return {
        isValid: false,
        error: {
          status: "error",
          message: "Invalid or expired authentication token",
          statusCode: HttpStatus.UNAUTHORIZED,
          error: {
            code: "INVALID_TOKEN",
            originalError: error.message,
            timestamp: new Date().toISOString()
          }
        }
      };
    }
  }

  @Query(() => FacilityTypesResponse)
  async getFacilityTypes(): Promise<FacilityTypesResponse> {
    try {
      const facilityTypes = await this.facilityTypeModel.find({ isActive: true });

      // Transform the data to match the expected format
      const transformedData = facilityTypes.map(ft => ({
        _id: ft._id.toString(),
        id: ft._id.toString(),
        name: ft.name,
        description: ft.description,
        isActive: ft.isActive,
        createdAt: ft.createdAt,
        updatedAt: ft.updatedAt
      }));

      return {
        status: "success",
        message: "Facility types retrieved successfully",
        statusCode: HttpStatus.OK,
        data: transformedData
      };
    } catch (error) {
      return {
        status: "error",
        message: "An unexpected error occurred while retrieving facility types",
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        error: {
          code: "INTERNAL_ERROR",
          originalError: error.message,
          timestamp: new Date().toISOString()
        }
      };
    }
  }

  @Query(() => AuthApiResponse)
  async getServiceLines(): Promise<AuthApiResponse> {
    try {
      const serviceLines = await this.serviceLineModel.find({ isActive: true });

      return {
        status: "success",
        message: "Service lines retrieved successfully",
        statusCode: HttpStatus.OK,
        data: serviceLines
      };
    } catch (error) {
      return {
        status: "error",
        message: "An unexpected error occurred while retrieving service lines",
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        error: {
          code: "INTERNAL_ERROR",
          originalError: error.message,
          timestamp: new Date().toISOString()
        }
      };
    }
  }


  // FIXME: MOVE TO USER
  @Mutation(() => SignUpApiResponse)
  async signUp(@Args('input') signUpInput: SignUpInput): Promise<SignUpApiResponse> {
    return this.authService.signUp(signUpInput);
  }

  // FIXME: CREATE A COPY FOR USER
  @Mutation(() => SignUpApiResponse)
  async verifyOtp(@Args('input') verifyOtpInput: VerifyOtpInput): Promise<SignUpApiResponse> {
    return this.authService.verifyOtp(verifyOtpInput);
  }

  // FIXME: CREATE A COPY FOR USER
  @Mutation(() => SignUpApiResponse)
  async setPassword(@Args('input') setPasswordInput: SetPasswordInput): Promise<SignUpApiResponse> {
    return this.authService.setPassword(setPasswordInput);
  }

  // FIXME: CREATE A COPY FOR USER
  @Mutation(() => AuthApiResponse)
  async signIn(@Args('input') signInInput: SignInInput): Promise<AuthApiResponse> {
    return this.authService.signIn(signInInput);
  }

  // FIXME: CREATE A COPY FOR USER
  @Mutation(() => AuthApiResponse)
  async forgotPassword(@Args('input') forgotPasswordInput: ForgotPasswordInput): Promise<AuthApiResponse> {
    return this.authService.forgotPassword(forgotPasswordInput);
  }

  // FIXME: CREATE A COPY FOR USER
  @Mutation(() => AuthApiResponse)
  async resetPassword(@Args('input') resetPasswordInput: ResetPasswordInput): Promise<AuthApiResponse> {
    return this.authService.resetPassword(resetPasswordInput);
  }

  // FIXME: CREATE A COPY FOR USER
  @Mutation(() => AuthApiResponse)
  async resendOtp(@Args('input') input: ResendOtpInput): Promise<AuthApiResponse> {
    return this.authService.resendOtp(input);
  }

  // FIXME: CREATE A COPY FOR USER
  @Mutation(() => AuthApiResponse)
  async verifyOtpForSignIn(@Args('input') input: VerifyOtpInput): Promise<AuthApiResponse> {
    return this.authService.verifyOtpForSignIn(input);
  }

  // FIXME: CREATE A COPY FOR USER
  // auth.resolver.ts
  @Mutation(() => AuthApiResponse)
  async logout(@Context() context: any): Promise<AuthApiResponse> {
    const authResult = this.validateToken(context);

    if (!authResult.isValid) {
      return authResult.error!;
    }

    try {
      const user = await this.userModel.findById(authResult.userId);

      if (!user) {
        return {
          status: 'error',
          message: 'User not found',
          statusCode: HttpStatus.NOT_FOUND,
          error: {
            code: 'USER_NOT_FOUND',
            timestamp: new Date().toISOString(),
          },
        };
      }

      // Clear OTP values (optional but usually useful)
      user.otpCode = null;
      user.otpExpires = null;
      await user.save();

      return {
        status: 'success',
        message: 'Logged out successfully',
        statusCode: HttpStatus.OK,
        data: {
          loggedOut: true,
        },
      };
    } catch (error) {
      return {
        status: 'error',
        message: 'An error occurred while logging out',
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        error: {
          code: 'LOGOUT_FAILED',
          originalError: error.message,
          timestamp: new Date().toISOString(),
        },
      };
    }
  }

// FIXME: Move to USER
  @Mutation(() => AuthApiResponse)
  async updateProfile(
    @Args('input') updateProfileInput: UpdateProfileInput,
    @Context() context: any
  ): Promise<AuthApiResponse> {
    const authResult = this.validateToken(context);

    if (!authResult.isValid) {
      return authResult.error!;
    }

    return this.authService.updateProfile(authResult.userId!, updateProfileInput);
  }

  // FIXME: Move to USER
  @Query(() => AuthApiResponse)
  async getProfile(@Context() context: any): Promise<AuthApiResponse> {
    const authResult = this.validateToken(context);

    if (!authResult.isValid) {
      return authResult.error!;
    }

    return this.authService.getProfile(authResult.userId!);
  }
}