import { Field, InputType, ObjectType, ID, Int, ArgsType } from '@nestjs/graphql';
import { ScenarioVersion, ScenarioStatus } from '../entities/scenario-versions.entity';
import { GraphQLJSON } from 'graphql-type-json';
import { IsOptional, IsInt, IsString, Min, Max } from 'class-validator';

@InputType()
export class CreateScenarioVerInput {
    @Field(() => ID)
    scenario: string;
    @Field(() => GraphQLJSON)
    questionnaire: Record<string, any>;
    @Field(() => ScenarioStatus)
    status: ScenarioStatus;
    @Field()
    version: string;
    @Field({ nullable: true })
    isLatest?: boolean;
}

@InputType()
export class CreateScenarioVersionInput {
    @Field(() => ID)
    name: string;
    @Field(() => GraphQLJSON)
    questionnaire: Record<string, any>;
    @Field(() => [String], { nullable: true })
    facilities?: string[];
    @Field(() => [String], { nullable: true })
    services?: string[];
}

@InputType()
export class UpdateScenarioVersionInput {
    @Field(() => ID)
    id: string;
    @Field(() => GraphQLJSON, { nullable: true })
    questionnaire?: Record<string, any>;
    @Field(() => [String], { nullable: true })
    facilities?: string[];
    @Field(() => [String], { nullable: true })
    services?: string[];
    @Field(() => ScenarioStatus, { nullable: true })
    status?: ScenarioStatus;
    @Field({ nullable: true })
    version?: string;
    @Field({ nullable: true })
    isLatest?: boolean;
    @Field({ nullable: true })
    deletedAt?: Date;
}

@InputType()
export class UpdateScenarioVersionWithVersioningInput {
    @Field(() => ID)
    scenarioId: string;
    @Field(() => GraphQLJSON)
    questionnaire: Record<string, any>;
    //  @Field()
    //  name: string;
}

@ObjectType()
export class ScenarioVersionResponse {
    @Field(() => ScenarioVersion)
    scenarioVersion: ScenarioVersion;
    @Field({ nullable: true })
    message?: string;
}

@ArgsType()
export class FindAllScenarioVersionsArgs {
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
export class ScenarioVersionPaginationMeta {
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
export class FindAllScenarioVersionsResponse {
    @Field(() => [ScenarioVersion])
    scenarioVersions: ScenarioVersion[];

    @Field(() => ScenarioVersionPaginationMeta)
    pagination: ScenarioVersionPaginationMeta;
}