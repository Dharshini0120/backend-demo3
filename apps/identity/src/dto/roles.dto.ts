import { Field, ObjectType, InputType, ID } from '@nestjs/graphql';
import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

@ObjectType()
export class Roles {
  @Field(() => ID)
  _id: string;

  @Field()
  roleName: string;

  @Field({ nullable: true })
  description?: string;

  @Field()
  createdAt: Date;

  @Field()
  updatedAt: Date;
}

@InputType()
export class CreateRolesInput {
  @Field()
  @IsNotEmpty()
  @IsString()
  roleName: string;

  @Field({ nullable: true })      // <-- Add this line
  @IsOptional()
  @IsString()
  description?: string;    
}

@InputType()
export class UpdateRoleInput {
  @Field()
  @IsNotEmpty()
  @IsString()
  roleId: string; // <- added this


  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  roleName?: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  description?: string;
}


@InputType()
export class UpdateRoleAndPermissionsInput {
  @Field()
  roleName: string;  // just the name string here for lookup

  @Field({ nullable: true })
  description?: string;

  @Field(() => [String], { nullable: true })
  permissions?: string[]; // array of permission names (module names)
}
