import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { ObjectType, Field, ID, registerEnumType } from '@nestjs/graphql';
import { ServiceLineEmbedded,FacilityTypeEmbedded } from '../entities/user.entity';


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
export class AdminUser extends Document {
  @Field(() => ID)

  @Field()
  @Prop({ required: true })
  fullName: string;

  @Field()
  @Prop({ required: true, unique: true, index: true })
  email: string;

  @Field()
  @Prop({ required: true })
  phoneNumber: string;

  @Field(() => UserRole)
  @Prop({ enum: UserRole, default: UserRole.USER })
  role: UserRole;

  @Prop()
  password: string;

  @Field(() => UserStatus)
  @Prop({ enum: UserStatus, default: UserStatus.PENDING_VERIFICATION })
  status: UserStatus;

  @Field()
  @Prop({ default: true })
  isActive: boolean;

  @Prop()
  otpCode?: string;

  @Prop()
  otpExpires?: Date;

  @Field()
  createdAt: Date;

  @Field()
  updatedAt: Date;

  @Field({ nullable: true })
  @Prop({ default: null })
  deletedAt?: Date;

}

export const AdminUserSchema = SchemaFactory.createForClass(AdminUser);
