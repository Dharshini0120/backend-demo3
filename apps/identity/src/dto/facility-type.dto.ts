import { InputType, Field, ObjectType, ID } from '@nestjs/graphql';
import { IsString, IsOptional, IsBoolean } from 'class-validator';

@InputType()
export class CreateFacilityTypeInput {
  @Field()
  @IsString()
  name: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  description?: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

@InputType()
export class UpdateFacilityTypeInput {
  @Field(() => ID)
  id: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  name?: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  description?: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

@ObjectType()
export class FacilityTypeResponse {
  @Field(() => ID)
  _id: string;

  @Field(() => ID)
  id: string;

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
export class GetServiceLinesByFacilityTypeInput {
  @Field(() => ID)
  facilityTypeId: string;
}

@ObjectType()
export class ServiceLineByFacilityResponse {
  @Field(() => ID)
  _id: string;

  @Field(() => ID)
  id: string;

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

@ObjectType()
export class GetServiceLinesByFacilityTypeResponse {
  @Field()
  status: string;

  @Field()
  message: string;

  @Field(() => Number, { nullable: true })
  statusCode?: number;

  @Field(() => [ServiceLineByFacilityResponse], { nullable: true })
  data?: ServiceLineByFacilityResponse[];

  @Field(() => String, { nullable: true })
  error?: string;
}
