import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus as NestHttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { GqlArgumentsHost, GqlExceptionFilter } from '@nestjs/graphql';
import { HttpStatus, ResponseCode, ErrorType } from '../error.module';

export interface ErrorResponse {
  status: "error";
  message: string;
  error: {
    code: ResponseCode;
    type: ErrorType;
    details?: any;
    timestamp: string;
    path: string;
    method?: string;
    statusCode: number;
  };
}

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter, GqlExceptionFilter {
  private readonly logger = new Logger(GlobalExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost): any {
    const contextType = host.getType<'http' | 'graphql'>();

    if (contextType === 'graphql') {
      return this.handleGraphQLException(exception, host);
    } else {
      return this.handleHttpException(exception, host);
    }
  }

  private handleHttpException(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    const errorResponse = this.buildErrorResponse(exception, request.url, request.method);
    
    this.logError(exception, request);
    
    response.status(errorResponse.error.statusCode).json(errorResponse);
  }

  private handleGraphQLException(exception: unknown, host: ArgumentsHost): any {
    const gqlHost = GqlArgumentsHost.create(host);
    const info = gqlHost.getInfo();
    const path = info?.fieldName || 'unknown';

    const errorResponse = this.buildErrorResponse(exception, path, 'GraphQL');
    
    this.logError(exception, { url: path, method: 'GraphQL' });

    // For GraphQL, we throw the formatted error
    throw new HttpException(errorResponse.error, errorResponse.error.statusCode);
  }

  private buildErrorResponse(exception: unknown, path: string, method?: string): ErrorResponse {
    let statusCode: number;
    let code: ResponseCode;
    let type: ErrorType;
    let message: string;
    let details: any = undefined;

    if (exception instanceof HttpException) {
      statusCode = exception.getStatus();
      const response = exception.getResponse();
      
      if (typeof response === 'object' && response !== null) {
        const responseObj = response as any;
        message = responseObj.message || exception.message;
        details = responseObj.details;
        
        // Map specific NestJS exceptions to our error codes
        code = this.mapHttpStatusToResponseCode(statusCode, message);
        type = this.mapHttpStatusToErrorType(statusCode);
      } else {
        message = response as string || exception.message;
        code = this.mapHttpStatusToResponseCode(statusCode, message);
        type = this.mapHttpStatusToErrorType(statusCode);
      }
    } else if (exception instanceof Error) {
      // Handle generic errors
      statusCode = HttpStatus.INTERNAL_SERVER_ERROR;
      code = ResponseCode.INTERNAL_SERVER_ERROR;
      type = ErrorType.SYSTEM;
      message = process.env.NODE_ENV === 'production' 
        ? 'An unexpected error occurred' 
        : exception.message;
      
      if (process.env.NODE_ENV !== 'production') {
        details = { stack: exception.stack };
      }
    } else {
      // Handle unknown exceptions
      statusCode = HttpStatus.INTERNAL_SERVER_ERROR;
      code = ResponseCode.INTERNAL_SERVER_ERROR;
      type = ErrorType.SYSTEM;
      message = 'An unexpected error occurred';
    }

    return {
      status: "error",
      message,
      error: {
        code,
        type,
        details,
        timestamp: new Date().toISOString(),
        path,
        method,
        statusCode,
      },
    };
  }

  private mapHttpStatusToResponseCode(statusCode: number, message: string): ResponseCode {
    // First check message content for specific cases
    const lowerMessage = (message || '').toString().toLowerCase();
    
    if (lowerMessage.includes('invalid credentials')) {
      return ResponseCode.INVALID_CREDENTIALS;
    }
    if (lowerMessage.includes('user') && lowerMessage.includes('already exists')) {
      return ResponseCode.USER_ALREADY_EXISTS;
    }
    if (lowerMessage.includes('email') && lowerMessage.includes('already exists')) {
      return ResponseCode.EMAIL_ALREADY_EXISTS;
    }
    if (lowerMessage.includes('user') && lowerMessage.includes('not found')) {
      return ResponseCode.USER_NOT_FOUND;
    }
    if (lowerMessage.includes('invalid') && lowerMessage.includes('otp')) {
      return ResponseCode.OTP_INVALID;
    }
    if (lowerMessage.includes('expired') && lowerMessage.includes('otp')) {
      return ResponseCode.OTP_EXPIRED;
    }
    if (lowerMessage.includes('account not activated')) {
      return ResponseCode.ACCOUNT_NOT_ACTIVATED;
    }
    if (lowerMessage.includes('facility type')) {
      return ResponseCode.FACILITY_TYPE_INVALID;
    }
    if (lowerMessage.includes('service line')) {
      return ResponseCode.SERVICE_LINE_INVALID;
    }

    // Fallback to status code mapping
    switch (statusCode) {
      case NestHttpStatus.BAD_REQUEST:
        return ResponseCode.VALIDATION_FAILED;
      case NestHttpStatus.UNAUTHORIZED:
        return ResponseCode.UNAUTHORIZED_ACCESS;
      case NestHttpStatus.FORBIDDEN:
        return ResponseCode.INSUFFICIENT_PERMISSIONS;
      case NestHttpStatus.NOT_FOUND:
        return ResponseCode.USER_NOT_FOUND;
      case NestHttpStatus.CONFLICT:
        return ResponseCode.USER_ALREADY_EXISTS;
      case NestHttpStatus.UNPROCESSABLE_ENTITY:
        return ResponseCode.VALIDATION_FAILED;
      case NestHttpStatus.TOO_MANY_REQUESTS:
        return ResponseCode.RATE_LIMIT_EXCEEDED;
      case NestHttpStatus.INTERNAL_SERVER_ERROR:
        return ResponseCode.INTERNAL_SERVER_ERROR;
      case NestHttpStatus.SERVICE_UNAVAILABLE:
        return ResponseCode.SERVICE_UNAVAILABLE;
      default:
        return ResponseCode.INTERNAL_SERVER_ERROR;
    }
  }

  private mapHttpStatusToErrorType(statusCode: number): ErrorType {
    switch (statusCode) {
      case NestHttpStatus.UNAUTHORIZED:
        return ErrorType.AUTHENTICATION;
      case NestHttpStatus.FORBIDDEN:
        return ErrorType.AUTHORIZATION;
      case NestHttpStatus.BAD_REQUEST:
      case NestHttpStatus.UNPROCESSABLE_ENTITY:
        return ErrorType.VALIDATION;
      case NestHttpStatus.CONFLICT:
        return ErrorType.BUSINESS_LOGIC;
      case NestHttpStatus.TOO_MANY_REQUESTS:
        return ErrorType.RATE_LIMIT;
      case NestHttpStatus.INTERNAL_SERVER_ERROR:
      case NestHttpStatus.SERVICE_UNAVAILABLE:
        return ErrorType.SYSTEM;
      default:
        return ErrorType.SYSTEM;
    }
  }

  private logError(exception: unknown, request: any): void {
    const message = exception instanceof Error ? exception.message : 'Unknown error';
    const stack = exception instanceof Error ? exception.stack : undefined;
    
    this.logger.error(
      `${request.method} ${request.url} - ${message}`,
      stack,
    );
  }
}
