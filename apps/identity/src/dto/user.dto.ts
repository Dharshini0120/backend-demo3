import { InputType, Field, ObjectType, Int } from '@nestjs/graphql';
import { IsEmail, IsOptional, IsEnum } from 'class-validator';
import GraphQLJSON from 'graphql-type-json';
import { UserRole } from '../entities/user.entity';

@InputType()
export class CreateUserInput {
  @Field()
  fullName: string;

  @Field()
  @IsEmail()
  email: string;

  @Field()
  phoneNumber: string;

}

@InputType()
export class UpdateUserInput {
  @Field({ nullable: true })
  @IsOptional()
  fullName?: string;

  @Field({ nullable: true })
  @IsOptional()
  phoneNumber?: string;
  @Field({ nullable: true })
  @IsOptional()
  password?: string;

  @Field(() => UserRole, { nullable: true })
  @IsOptional()
  @IsEnum(UserRole)
  role?: UserRole;
}

@ObjectType()
export class PaginationInfo {
  @Field(() => Int)
  currentPage: number;

  @Field(() => Int)
  totalPages: number;

  @Field(() => Int)
  totalUsers: number;

  @Field()
  hasNext: boolean;

  @Field()
  hasPrev: boolean;
}

@ObjectType()
export class UserListResponse {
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
@InputType()
export class UserStatusInput {
  @Field()
  userId: string;

  @Field()
  isActive: boolean;
}