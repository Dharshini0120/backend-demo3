
import { InputType, Field, ObjectType, Int,ID  } from '@nestjs/graphql';
import GraphQLJSON from 'graphql-type-json';

// Response types for the authentication API
// Updated response types with status field - v2

@InputType()
export class SignUpInput {
  @Field()
  fullName: string;

  @Field()
  email: string;

  @Field()
  phoneNumber: string;

  @Field()
  facilityName: string;

  @Field()
  facilityType: string;

  @Field()
  state: string;

  @Field()
  county: string;

  @Field()
  numberOfLicensedBeds: number;

  @Field(() => [String], { nullable: true })
  serviceLines?: string[];
}

@InputType()
export class VerifyOtpInput {
  @Field()
  email: string;

  @Field()
  otpCode: string;
}

@InputType()
export class SetPasswordInput {
  @Field()
  email: string;

  @Field()
  password: string;

  @Field()
  confirmPassword: string;
}

@InputType()
export class HospitalDetailsInput {
  @Field()
  email: string;

  @Field()
  numberOfLicensedBeds: number;

  @Field(() => [String])
  serviceLines: string[];

  @Field()
  facilityName: string;

  @Field()
  facilityType: string;

  @Field()
  state: string;

  @Field()
  county: string;
}

@InputType()
export class SignInInput {
  @Field()
  emailOrPhone: string;

  @Field()
  password: string;
}

@InputType()
export class ForgotPasswordInput {
  @Field()
  email: string;
}

@InputType()
export class ResetPasswordInput {
  @Field()
  token: string;

  @Field()
  password: string;

  @Field()
  confirmPassword: string;
}

@InputType()
export class UpdateProfileInput {
  @Field({ nullable: true })
  fullName?: string;

  @Field({ nullable: true })
  phoneNumber?: string;

  @Field({ nullable: true })
  facilityName?: string;

  @Field({ nullable: true })
  state?: string;

  @Field({ nullable: true })
  county?: string;

  @Field({ nullable: true })
  numberOfLicensedBeds?: number;

  @Field(() => [String], { nullable: true })
  serviceLines?: string[];
}

@ObjectType()
export class UserResponse {
  @Field()
  _id: string;

  @Field()
  email: string;

  @Field()
  fullName: string;

  @Field()
  phoneNumber: string;

  @Field()
  role: string;

  @Field()
  status: string;

  @Field()
  facilityName: string;

  @Field()
  facilityType: string;

  @Field()
  state: string;

  @Field()
  county: string;

  @Field()
  numberOfLicensedBeds: number;

  @Field()
  createdAt: string;

  @Field()
  updatedAt: string;
}

@ObjectType()
export class AuthApiResponse {
  @Field()
  status: string;

  @Field()
  message: string;

  @Field(() => Int, { nullable: true })
  statusCode?: number;

  @Field(() => GraphQLJSON, { nullable: true })
  data?: any;

  @Field(() => GraphQLJSON, { nullable: true })
  error?: any;
}

@ObjectType()
export class SignUpApiResponse {
  @Field()
  status: string;

  @Field()
  message: string;

  @Field(() => Int, { nullable: true })
  statusCode?: number;

  @Field(() => GraphQLJSON, { nullable: true })
  data?: any;

  @Field(() => GraphQLJSON, { nullable: true })
  error?: any;
}

@ObjectType()
export class FacilityTypesResponse {
  @Field()
  status: string;

  @Field()
  message: string;

  @Field(() => Int, { nullable: true })
  statusCode?: number;

  @Field(() => [FacilityTypeData], { nullable: true })
  data?: FacilityTypeData[];

  @Field(() => GraphQLJSON, { nullable: true })
  error?: any;
}

@ObjectType()
export class FacilityTypeData {
  @Field()
  name: string;

  @Field({ nullable: true })
  description?: string;

  @Field()
  isActive: boolean;

  @Field()
  createdAt: Date;

  @Field()
  updatedAt: Date;
}
@InputType()
export class ResendOtpInput {
  @Field()
  email: string;
}
@InputType()
export class CreateMappingInput {
  @Field(() => ID, { nullable: true })
  facilityTypeId?: string;
}