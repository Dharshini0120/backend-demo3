import { Resolver, Query, Mutation, Args, Int, Context } from '@nestjs/graphql';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { AdminService } from '../services/user.service';
import { CreateUserInput, UpdateUserInput, UserListResponse, UserStatusInput } from '../dto/user.dto';
import { HttpStatus } from '@app/error';
import { JwtService } from '@nestjs/jwt';
import { AdminUser } from '../entities/adminuser.entity';
import { 
  AuthApiResponse,
   ForgotPasswordInput,
   ResetPasswordInput,
   ResendOtpInput,
   VerifyOtpInput,
   SignInInput,
   SignUpApiResponse,
   SetPasswordInput
} from '../dto/auth.dto';


@Resolver()
export class UserResolver {
  constructor(
  private readonly AdminService: AdminService,
  private readonly jwtService: JwtService,
  @InjectModel(AdminUser.name) private adminModel: Model<AdminUser>,
  ) {}

  private extractTokenFromHeader(request: any): string | undefined {
      const [type, token] = request.headers.authorization?.split(' ') ?? [];
      return type === 'Bearer' ? token : undefined;
    }
  
   private validateToken(context: any): { isValid: boolean; user?: any; error?: AuthApiResponse } {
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
    const payload = this.jwtService.verify(token); // payload contains userId, role, etc.
    return {
      isValid: true,
      user: payload, // contains userId, role, etc.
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

  @Mutation(() => AuthApiResponse)
  async adminSignIn(@Args('input') signInInput: SignInInput): Promise<AuthApiResponse> {
    return this.AdminService.adminsignIn(signInInput);
  }

  @Mutation(() => SignUpApiResponse)
  async adminverifyOtp(@Args('input') verifyOtpInput: VerifyOtpInput): Promise<SignUpApiResponse> {
    return this.AdminService.adminverifyOtp(verifyOtpInput);
  }

  // FIXME: CREATE A COPY FOR USER
  @Mutation(() => SignUpApiResponse)
  async adminsetPassword(@Args('input') setPasswordInput: SetPasswordInput): Promise<SignUpApiResponse> {
    return this.AdminService.adminsetPassword(setPasswordInput);
  }
  // FIXME: CREATE A COPY FOR USER
  @Mutation(() => AuthApiResponse)
  async adminforgotPassword(@Args('input') forgotPasswordInput: ForgotPasswordInput): Promise<AuthApiResponse> {
    return this.AdminService.adminforgotPassword(forgotPasswordInput);
  }

  // FIXME: CREATE A COPY FOR USER
  @Mutation(() => AuthApiResponse)
  async adminresetPassword(@Args('input') resetPasswordInput: ResetPasswordInput): Promise<AuthApiResponse> {
    return this.AdminService.adminresetPassword(resetPasswordInput);
  }

  // FIXME: CREATE A COPY FOR USER
  @Mutation(() => AuthApiResponse)
  async adminresendOtp(@Args('input') input: ResendOtpInput): Promise<AuthApiResponse> {
    return this.AdminService.adminresendOtp(input);
  }

  // FIXME: CREATE A COPY FOR USER
  @Mutation(() => AuthApiResponse)
  async adminverifyOtpForSignIn(@Args('input') input: VerifyOtpInput): Promise<AuthApiResponse> {
    return this.AdminService.adminverifyOtpForSignIn(input);
  }

  // FIXME: CREATE A COPY FOR USER
  // auth.resolver.ts
  @Mutation(() => AuthApiResponse)
  async adminlogout(@Context() context: any): Promise<AuthApiResponse> {
    const authResult = this.validateToken(context);

    if (!authResult.isValid) {
      return authResult.error!;
    }

    try {
      const user = await this.adminModel.findById(authResult.user.userId);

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

  @Mutation(() => AuthApiResponse)
  async admincreateUser(@Args('input') createUserInput: CreateUserInput): Promise<AuthApiResponse> {
    return this.AdminService.adminCreateUser(createUserInput);
  }

  @Query(() => AuthApiResponse)
  async admingetUserById(@Args('userId') userId: string): Promise<AuthApiResponse> {
    return this.AdminService.admingetUserById(userId);
  }

@Query(() => UserListResponse)
async adminlistUsers(
  @Args('page', { type: () => Int, defaultValue: 1 }) page: number,
  @Args('limit', { type: () => Int, defaultValue: 10 }) limit: number,
  @Context() context
): Promise<UserListResponse> {
  const validation = this.validateToken(context);

  if (!validation.isValid) {
    return {
      status: "error",
      message: validation.error.message,
      statusCode: validation.error.statusCode,
      data: [],
      error: validation.error.error,
    };
  }

  const userRole = validation.user.role;
console.log("&&&&&&&&&&&&&&&&&&&&&&&",validation.user.role)
  return this.AdminService.adminlistUsers(page, limit, userRole);
}

  @Mutation(() => AuthApiResponse)
  async adminupdateUser(
    @Args('userId') userId: string,
    @Args('input') updateUserInput: UpdateUserInput
  ): Promise<AuthApiResponse> {
    return this.AdminService.adminupdateUser(userId, updateUserInput);
  }

  @Mutation(() => AuthApiResponse)
  async admindeleteUser(@Args('userId') userId: string): Promise<AuthApiResponse> {
    return this.AdminService.admindeleteUser(userId);
  }
    @Mutation(() => AuthApiResponse)
  async UpdateUserStatus(
    @Args('input') input: UserStatusInput,
  ): Promise<AuthApiResponse> {
    const { userId, isActive } = input;
    return this.AdminService.adminUpdateUserStatus(userId, isActive);
  }
}
