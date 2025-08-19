import { InputType, Field } from '@nestjs/graphql';
import { IsNotEmpty, IsString, IsArray, ValidateNested, IsBoolean } from 'class-validator';
import { Type } from 'class-transformer';

// DTO for creating a role
@InputType()
export class CreateRoleInput {

  @Field()
  @IsNotEmpty()
  @IsString()
  roleName: string; // e.g., "Super Admin"

  @Field({ nullable: true })
  description?: string;
}

//DTO for updating role permissions
@InputType()
export class PermissionsInput {
  @Field({ defaultValue: false })
  @IsBoolean()
  create: boolean;

  @Field({ defaultValue: false })
  @IsBoolean()
  view: boolean;

  @Field({ defaultValue: false })
  @IsBoolean()
  update: boolean;

  @Field({ defaultValue: false })
  @IsBoolean()
  delete: boolean;
}

@InputType()
export class ModuleInput {
  @Field()
  @IsNotEmpty()
  @IsString()
  name: string;

  @Field({ nullable: true })
  @IsString()
  slug?: string;

  @Field(() => PermissionsInput)
  @ValidateNested()
  @Type(() => PermissionsInput)
  permissions: PermissionsInput;
}

@InputType()
export class UpdateRolePermissionsInput {
  @Field()
  @IsNotEmpty()
  @IsString()
  roleId: string;

  @Field(() => [ModuleInput])
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ModuleInput)
  modules: ModuleInput[];
}