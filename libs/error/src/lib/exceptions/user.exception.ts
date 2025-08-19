import { HttpStatus } from '@nestjs/common';
import { ResponseCode, ErrorType } from '../error.module';
import { CustomException } from './auth.exception';

// User Management Exceptions
export class UserNotFoundException extends CustomException {
  constructor(identifier?: string, details?: any) {
    super(
      ResponseCode.USER_NOT_FOUND,
      ErrorType.BUSINESS_LOGIC,
      identifier ? `User with identifier '${identifier}' not found` : 'User not found',
      HttpStatus.NOT_FOUND,
      details
    );
  }
}

export class UserAlreadyExistsException extends CustomException {
  constructor(identifier?: string, details?: any) {
    super(
      ResponseCode.USER_ALREADY_EXISTS,
      ErrorType.BUSINESS_LOGIC,
      identifier ? `User with identifier '${identifier}' already exists` : 'User already exists',
      HttpStatus.CONFLICT,
      details
    );
  }
}

export class EmailAlreadyExistsException extends CustomException {
  constructor(email?: string, details?: any) {
    super(
      ResponseCode.EMAIL_ALREADY_EXISTS,
      ErrorType.BUSINESS_LOGIC,
      email ? `Email '${email}' is already registered` : 'Email already exists',
      HttpStatus.CONFLICT,
      details
    );
  }
}

export class PhoneAlreadyExistsException extends CustomException {
  constructor(phone?: string, details?: any) {
    super(
      ResponseCode.PHONE_ALREADY_EXISTS,
      ErrorType.BUSINESS_LOGIC,
      phone ? `Phone number '${phone}' is already registered` : 'Phone number already exists',
      HttpStatus.CONFLICT,
      details
    );
  }
}

// OTP & Verification Exceptions
export class OtpInvalidException extends CustomException {
  constructor(details?: any) {
    super(
      ResponseCode.OTP_INVALID,
      ErrorType.VALIDATION,
      'Invalid OTP code provided',
      HttpStatus.BAD_REQUEST,
      details
    );
  }
}

export class OtpExpiredException extends CustomException {
  constructor(details?: any) {
    super(
      ResponseCode.OTP_EXPIRED,
      ErrorType.VALIDATION,
      'OTP code has expired',
      HttpStatus.BAD_REQUEST,
      details
    );
  }
}

export class OtpLimitReachedException extends CustomException {
  constructor(details?: any) {
    super(
      ResponseCode.OTP_LIMIT_REACHED,
      ErrorType.RATE_LIMIT,
      'OTP request limit reached. Please try again later.',
      HttpStatus.TOO_MANY_REQUESTS,
      details
    );
  }
}

export class OtpAlreadyVerifiedException extends CustomException {
  constructor(details?: any) {
    super(
      ResponseCode.OTP_ALREADY_VERIFIED,
      ErrorType.BUSINESS_LOGIC,
      'OTP has already been verified',
      HttpStatus.BAD_REQUEST,
      details
    );
  }
}

// Password Management Exceptions
export class PasswordTooWeakException extends CustomException {
  constructor(requirements?: string[], details?: any) {
    const message = requirements 
      ? `Password does not meet requirements: ${requirements.join(', ')}`
      : 'Password is too weak';
    
    super(
      ResponseCode.PASSWORD_TOO_WEAK,
      ErrorType.VALIDATION,
      message,
      HttpStatus.BAD_REQUEST,
      details
    );
  }
}

export class PasswordMismatchException extends CustomException {
  constructor(details?: any) {
    super(
      ResponseCode.PASSWORD_MISMATCH,
      ErrorType.VALIDATION,
      'Passwords do not match',
      HttpStatus.BAD_REQUEST,
      details
    );
  }
}

export class ResetTokenInvalidException extends CustomException {
  constructor(details?: any) {
    super(
      ResponseCode.RESET_TOKEN_INVALID,
      ErrorType.VALIDATION,
      'Invalid password reset token',
      HttpStatus.BAD_REQUEST,
      details
    );
  }
}

export class ResetTokenExpiredException extends CustomException {
  constructor(details?: any) {
    super(
      ResponseCode.RESET_TOKEN_EXPIRED,
      ErrorType.VALIDATION,
      'Password reset token has expired',
      HttpStatus.BAD_REQUEST,
      details
    );
  }
}
