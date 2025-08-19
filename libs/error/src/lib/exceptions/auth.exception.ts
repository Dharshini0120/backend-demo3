import { HttpException, HttpStatus } from '@nestjs/common';
import { ResponseCode, ErrorType } from '../error.module';

export interface CustomExceptionResponse {
  code: ResponseCode;
  type: ErrorType;
  message: string;
  details?: any;
}

export class CustomException extends HttpException {
  constructor(
    code: ResponseCode,
    type: ErrorType,
    message: string,
    statusCode: HttpStatus,
    details?: any
  ) {
    const response: CustomExceptionResponse = {
      code,
      type,
      message,
      details,
    };
    super(response, statusCode);
  }
}

// Authentication Exceptions
export class InvalidCredentialsException extends CustomException {
  constructor(details?: any) {
    super(
      ResponseCode.INVALID_CREDENTIALS,
      ErrorType.AUTHENTICATION,
      'Invalid credentials provided',
      HttpStatus.UNAUTHORIZED,
      details
    );
  }
}

export class AccountNotActivatedException extends CustomException {
  constructor(details?: any) {
    super(
      ResponseCode.ACCOUNT_NOT_ACTIVATED,
      ErrorType.AUTHENTICATION,
      'Account not activated. Please complete registration.',
      HttpStatus.FORBIDDEN,
      details
    );
  }
}

export class TokenExpiredException extends CustomException {
  constructor(details?: any) {
    super(
      ResponseCode.TOKEN_EXPIRED,
      ErrorType.AUTHENTICATION,
      'Token has expired',
      HttpStatus.UNAUTHORIZED,
      details
    );
  }
}

export class TokenInvalidException extends CustomException {
  constructor(details?: any) {
    super(
      ResponseCode.TOKEN_INVALID,
      ErrorType.AUTHENTICATION,
      'Invalid token provided',
      HttpStatus.UNAUTHORIZED,
      details
    );
  }
}

export class AccountSuspendedException extends CustomException {
  constructor(details?: any) {
    super(
      ResponseCode.ACCOUNT_SUSPENDED,
      ErrorType.AUTHORIZATION,
      'Account has been suspended',
      HttpStatus.FORBIDDEN,
      details
    );
  }
}

export class InsufficientPermissionsException extends CustomException {
  constructor(details?: any) {
    super(
      ResponseCode.INSUFFICIENT_PERMISSIONS,
      ErrorType.AUTHORIZATION,
      'Insufficient permissions to perform this action',
      HttpStatus.FORBIDDEN,
      details
    );
  }
}