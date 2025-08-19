import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { ObjectType, Field, ID, registerEnumType } from '@nestjs/graphql';

export enum UserRole {
  USER = 'user',           // Hospital Director - Register, Pay, Complete assessments, View results
  ADMIN = 'admin',         // Administrator - Manage users, Configure assessment questions, Update scoring logic, Download data
  SUPER_ADMIN = 'super_admin'  // Super Admin - Manage admins, Audit logs, System-wide settings
}

export enum UserStatus {
  PENDING_VERIFICATION = 'pending_verification',
  PENDING_PASSWORD = 'pending_password',
  PENDING_DETAILS = 'pending_details',
  ACTIVE = 'active',
  INACTIVE = 'inactive'
}

registerEnumType(UserRole, { name: 'UserRole' });
registerEnumType(UserStatus, { name: 'UserStatus' });

@ObjectType()
@Schema({ timestamps: true })
export class User extends Document {
  @Field(() => ID)
  // _id: Types.ObjectId;

  @Field()
  @Prop({ required: true })
  fullName: string;

  @Field()
  @Prop({ required: true, unique: true, index: true })
  email: string;

  @Field()
  @Prop({ required: true })
  phoneNumber: string;

  @Field()
  @Prop({ required: true })
  facilityName: string;

@Field(() => String)
@Prop({ type: String, required: true })
facilityType: string;

  @Field()
  @Prop({ required: true })
  state: string;

  @Field()
  @Prop({ required: true })
  county: string;

  @Field(() => UserRole)
  @Prop({ enum: UserRole, default: UserRole.USER })
  role: UserRole;

  @Prop()
  password: string;

  @Field(() => UserStatus)
  @Prop({ enum: UserStatus, default: UserStatus.PENDING_VERIFICATION })
  status: UserStatus;

  @Field({ nullable: true })
  @Prop()
  numberOfLicensedBeds?: number;

@Field(() => [String], { nullable: true })
@Prop({ type: [String], default: [] })
serviceLines?: string[];

  @Field(() => [FacilityEmbedded], { nullable: true })
  @Prop({
    type: [
      {
        facility_id: { type: String, required: true },
        services: [{ type: String, required: true }]
      }
    ]
  })
  facilities?: { facility_id: string; services: string[] }[];

  @Field()
  @Prop({ default: true })
  isActive: boolean;

  @Prop()
  emailVerificationToken?: string;

  @Prop()
  emailVerificationExpires?: Date;

  @Prop()
  passwordResetToken?: string;

  @Prop()
  passwordResetExpires?: Date;

  @Prop()
  otpCode?: string;

  @Prop()
  otpExpires?: Date;

  // Add the following properties for password reset functionality
  @Prop()
  resetToken?: string;  // Add resetToken

  @Prop()
  resetTokenExpires?: Date;  // Add resetTokenExpires

  @Field()
  createdAt: Date;

  @Field()
  updatedAt: Date;

@Field({ nullable: true })
@Prop({ default: null })
deletedAt?: Date;

  @Prop({ type: String, required: false })
  signInOtpCode?: string;

  @Prop({ type: Date, required: false })
  signInOtpExpires?: Date;

  @Prop({ type: String, required: false })
  signUpOtpCode?: string;

  @Prop({ type: Date, required: false })
  signUpOtpExpires?: Date;
}

@ObjectType()
export class ServiceLineEmbedded {
  @Field(() => ID)
  _id: Types.ObjectId;

  @Field()
  name: string;
}

@ObjectType()
export class FacilityTypeEmbedded {
  @Field(() => ID)
  _id: Types.ObjectId;

  @Field()
  name: string;
}

@ObjectType()
export class FacilityEmbedded {
  @Field(() => String)
  facility_id: string;

  @Field(() => [String])
  services: string[];
}

export const UserSchema = SchemaFactory.createForClass(User);

