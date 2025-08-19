import { Field, InputType, ObjectType, ID, Int, ArgsType } from '@nestjs/graphql';
import { Scenario } from '../entities/scenario.entity';
import { GraphQLJSON } from 'graphql-type-json';
import { IsOptional, IsInt, IsString, Min, Max } from 'class-validator';

@InputType()
export class CreateScenarioInput {
  @Field()
  name: string;

  @Field(() => GraphQLJSON, { nullable: true })
  questionnaire?: Record<string, any>;

  @Field(() => [String], { nullable: true })
  facilities?: string[];

  @Field(() => [String], { nullable: true })
  services?: string[];
}

@InputType()
export class UpdateScenarioInput {
  @Field(() => ID)
  id: string;
  @Field({ nullable: true })
  name?: string;
  @Field(() => GraphQLJSON, { nullable: true })
  questionnaire?: Record<string, any>;
  @Field(() => [String], { nullable: true })
  facilities?: string[];
  @Field(() => [String], { nullable: true })
  services?: string[];
  @Field({ nullable: true })
  isDeleted?: boolean;
  @Field({ nullable: true })
  deletedAt?: Date;
}

@ObjectType()
export class ScenarioResponse {
  @Field(() => Scenario)
  scenario: Scenario;
  @Field({ nullable: true })
  message?: string;
}

@ObjectType()
export class UpdateTemplateResponse {
  @Field(() => Scenario)
  scenario: Scenario;
  @Field()
  newVersionCreated: boolean;
  @Field()
  message: string;
}

@ArgsType()
export class FindAllScenariosArgs {
  @Field(() => Int, { nullable: true, defaultValue: 1 })
  @IsOptional()
  @IsInt()
  @Min(1)
  page?: number = 1;

  @Field(() => Int, { nullable: true, defaultValue: 10 })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number = 10;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  search?: string;

  @Field(() => GraphQLJSON, { nullable: true })
  @IsOptional()
  filters?: Record<string, any>;

  @Field(() => GraphQLJSON, { nullable: true })
  @IsOptional()
  sort?: {
    field: string;
    ascending: boolean;
  };

  @Field(() => [String], { nullable: true })
  @IsOptional()
  selectedFields?: string[];

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  sortBy?: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  sortOrder?: string;
}

@ObjectType()
export class ScenarioPaginationMeta {
  @Field(() => Int)
  page: number;

  @Field(() => Int)
  limit: number;

  @Field(() => Int)
  total: number;

  @Field(() => Int)
  totalPages: number;

  @Field()
  hasNext: boolean;

  @Field()
  hasPrev: boolean;
}

@ObjectType()
export class FindAllScenariosResponse {
  @Field(() => [Scenario])
  scenarios: Scenario[];

  @Field(() => ScenarioPaginationMeta)
  pagination: ScenarioPaginationMeta;
}