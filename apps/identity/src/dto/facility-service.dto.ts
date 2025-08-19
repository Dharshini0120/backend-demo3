import { InputType, Field, ObjectType, ID } from '@nestjs/graphql';
import { IsString, IsOptional, IsBoolean } from 'class-validator';
import { FacilityTypeResponse } from './facility-type.dto';
import { ServiceLineResponse } from './service-line.dto';

@InputType()
export class CreateFacilityServiceInput {
  @Field(() => ID)
  @IsString()
  facility_id: string;

  @Field(() => ID)
  @IsString()
  service_id: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

@InputType()
export class UpdateFacilityServiceInput {
  @Field(() => ID)
  id: string;

  @Field(() => ID, { nullable: true })
  @IsOptional()
  @IsString()
  facility_id?: string;

  @Field(() => ID, { nullable: true })
  @IsOptional()
  @IsString()
  service_id?: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

@InputType()
export class CreateBulkFacilityServiceInput {
  @Field(() => ID)
  @IsString()
  facility_id: string;

  @Field(() => [ID])
  service_ids: string[];
}

@ObjectType()
export class FacilityServiceResponse {
  @Field(() => ID)
  _id: string;

  @Field(() => ID)
  facility_id: string;

  @Field(() => ID)
  service_id: string;

  @Field(() => FacilityTypeResponse, { nullable: true })
  facilityType?: FacilityTypeResponse;

  @Field(() => ServiceLineResponse, { nullable: true })
  serviceLine?: ServiceLineResponse;

  @Field()
  isActive: boolean;

  @Field()
  createdAt: Date;

  @Field()
  updatedAt: Date;
}
