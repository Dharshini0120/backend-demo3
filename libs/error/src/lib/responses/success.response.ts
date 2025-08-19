// Response interfaces and builders for consistent API responses

export interface SuccessResponse<T = any> {
  status: "success";
  message: string;
  data: T;
}

export interface PaginatedSuccessResponse<T = any> {
  status: "success";
  message: string;
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

export class SuccessResponseBuilder {
  static create<T>(
    data: T,
    message: string = "Request processed successfully"
  ): SuccessResponse<T> {
    return {
      status: "success",
      message,
      data,
    };
  }

  static created<T>(
    data: T,
    message?: string
  ): SuccessResponse<T> {
    return this.create(
      data,
      message || 'Resource created successfully'
    );
  }

  static ok<T>(
    data: T,
    message?: string
  ): SuccessResponse<T> {
    return this.create(
      data,
      message || 'Operation completed successfully'
    );
  }

  static paginated<T>(
    data: T[],
    pagination: {
      page: number;
      limit: number;
      total: number;
    },
    message?: string
  ): PaginatedSuccessResponse<T> {
    const totalPages = Math.ceil(pagination.total / pagination.limit);

    return {
      status: "success",
      message: message || 'Data retrieved successfully',
      data,
      pagination: {
        page: pagination.page,
        limit: pagination.limit,
        total: pagination.total,
        totalPages,
        hasNext: pagination.page < totalPages,
        hasPrev: pagination.page > 1,
      },
    };
  }
}

// Common success responses for authentication flows
export class AuthSuccessResponses {
  static signUpInitiated(nextStep: string) {
    return SuccessResponseBuilder.created(
      { nextStep },
      'Registration initiated. Please check your email for OTP verification.'
    );
  }

  static otpVerified(nextStep: string) {
    return SuccessResponseBuilder.ok(
      { nextStep },
      'OTP verified successfully.'
    );
  }

  static passwordSet(nextStep: string) {
    return SuccessResponseBuilder.ok(
      { nextStep },
      'Password set successfully.'
    );
  }

  static hospitalDetailsSet(nextStep: string) {
    return SuccessResponseBuilder.ok(
      { nextStep },
      'Hospital details saved successfully.'
    );
  }

  static signInSuccess(token: string, user: any) {
    return SuccessResponseBuilder.ok(
      { token, user },
      'Sign in successful.'
    );
  }

  static passwordResetEmailSent() {
    return SuccessResponseBuilder.ok(
      {},
      'If an account with this email exists, a password reset link has been sent.'
    );
  }

  static passwordResetSuccess() {
    return SuccessResponseBuilder.ok(
      {},
      'Password reset successfully.'
    );
  }

  static profileUpdated(user: any) {
    return SuccessResponseBuilder.ok(
      { user },
      'Profile updated successfully.'
    );
  }
}
