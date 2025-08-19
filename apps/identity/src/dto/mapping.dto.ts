import { InputType, Field, ObjectType, ID } from '@nestjs/graphql';
import { IsString, IsArray, IsOptional } from 'class-validator';

@InputType()
export class CreateMappingInput {
  @Field()
  @IsString()
  facilityType: string; // facility type name like "hospital"

  @Field(() => [String])
  @IsArray()
  services: string[]; // array of service names like ["gyn", "obes", ...]
}

@ObjectType()
export class MappingResult {
  @Field(() => ID)
  facilityTypeId: string;

  @Field(() => ID)
  serviceLineId: string;

  @Field()
  facilityTypeName: string;

  @Field()
  serviceLineName: string;
}

@ObjectType()
export class CreateMappingResponse {
  @Field()
  status: string;

  @Field()
  message: string;

  @Field(() => Number, { nullable: true })
  statusCode?: number;

  @Field(() => [MappingResult], { nullable: true })
  data?: MappingResult[];

  @Field(() => String, { nullable: true })
  error?: string;
}
