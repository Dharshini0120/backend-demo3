import { HttpStatus } from '@nestjs/common';
import { ResponseCode, ErrorType } from '../error.module';
import { CustomException } from './auth.exception';

// Validation Exceptions
export class ValidationFailedException extends CustomException {
  constructor(field?: string, details?: any) {
    const message = field 
      ? `Validation failed for field: ${field}`
      : 'Validation failed';
    
    super(
      ResponseCode.VALIDATION_FAILED,
      ErrorType.VALIDATION,
      message,
      HttpStatus.BAD_REQUEST,
      details
    );
  }
}

export class RequiredFieldMissingException extends CustomException {
  constructor(field: string, details?: any) {
    super(
      ResponseCode.REQUIRED_FIELD_MISSING,
      ErrorType.VALIDATION,
      `Required field '${field}' is missing`,
      HttpStatus.BAD_REQUEST,
      details
    );
  }
}

export class InvalidEmailFormatException extends CustomException {
  constructor(email?: string, details?: any) {
    const message = email 
      ? `Invalid email format: ${email}`
      : 'Invalid email format';
    
    super(
      ResponseCode.INVALID_EMAIL_FORMAT,
      ErrorType.VALIDATION,
      message,
      HttpStatus.BAD_REQUEST,
      details
    );
  }
}

export class InvalidPhoneFormatException extends CustomException {
  constructor(phone?: string, details?: any) {
    const message = phone 
      ? `Invalid phone format: ${phone}`
      : 'Invalid phone format';
    
    super(
      ResponseCode.INVALID_PHONE_FORMAT,
      ErrorType.VALIDATION,
      message,
      HttpStatus.BAD_REQUEST,
      details
    );
  }
}

export class InvalidDateFormatException extends CustomException {
  constructor(date?: string, details?: any) {
    const message = date 
      ? `Invalid date format: ${date}`
      : 'Invalid date format';
    
    super(
      ResponseCode.INVALID_DATE_FORMAT,
      ErrorType.VALIDATION,
      message,
      HttpStatus.BAD_REQUEST,
      details
    );
  }
}

// Business Logic Exceptions
export class FacilityTypeInvalidException extends CustomException {
  constructor(facilityType?: string, details?: any) {
    const message = facilityType 
      ? `Invalid facility type: ${facilityType}`
      : 'Invalid facility type';
    
    super(
      ResponseCode.FACILITY_TYPE_INVALID,
      ErrorType.BUSINESS_LOGIC,
      message,
      HttpStatus.BAD_REQUEST,
      details
    );
  }
}

export class ServiceLineInvalidException extends CustomException {
  constructor(serviceLine?: string, details?: any) {
    const message = serviceLine 
      ? `Invalid service line: ${serviceLine}`
      : 'Invalid service line';
    
    super(
      ResponseCode.SERVICE_LINE_INVALID,
      ErrorType.BUSINESS_LOGIC,
      message,
      HttpStatus.BAD_REQUEST,
      details
    );
  }
}

export class HospitalDetailsIncompleteException extends CustomException {
  constructor(missingFields?: string[], details?: any) {
    const message = missingFields 
      ? `Hospital details incomplete. Missing: ${missingFields.join(', ')}`
      : 'Hospital details are incomplete';
    
    super(
      ResponseCode.HOSPITAL_DETAILS_INCOMPLETE,
      ErrorType.BUSINESS_LOGIC,
      message,
      HttpStatus.BAD_REQUEST,
      details
    );
  }
}

// System Exceptions
export class DatabaseErrorException extends CustomException {
  constructor(operation?: string, details?: any) {
    const message = operation 
      ? `Database error during ${operation}`
      : 'Database operation failed';
    
    super(
      ResponseCode.DATABASE_ERROR,
      ErrorType.DATABASE,
      message,
      HttpStatus.INTERNAL_SERVER_ERROR,
      details
    );
  }
}

export class EmailServiceErrorException extends CustomException {
  constructor(details?: any) {
    super(
      ResponseCode.EMAIL_SERVICE_ERROR,
      ErrorType.EXTERNAL_SERVICE,
      'Email service is currently unavailable',
      HttpStatus.SERVICE_UNAVAILABLE,
      details
    );
  }
}

export class ExternalServiceErrorException extends CustomException {
  constructor(service?: string, details?: any) {
    const message = service 
      ? `External service '${service}' is unavailable`
      : 'External service is unavailable';
    
    super(
      ResponseCode.EXTERNAL_SERVICE_ERROR,
      ErrorType.EXTERNAL_SERVICE,
      message,
      HttpStatus.SERVICE_UNAVAILABLE,
      details
    );
  }
}

export class RateLimitExceededException extends CustomException {
  constructor(limit?: number, window?: string, details?: any) {
    const message = limit && window 
      ? `Rate limit exceeded: ${limit} requests per ${window}`
      : 'Rate limit exceeded. Please try again later.';
    
    super(
      ResponseCode.RATE_LIMIT_EXCEEDED,
      ErrorType.RATE_LIMIT,
      message,
      HttpStatus.TOO_MANY_REQUESTS,
      details
    );
  }
}
