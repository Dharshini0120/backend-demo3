import { ObjectType, Field, ID, registerEnumType } from '@nestjs/graphql';
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { GraphQLJSON } from 'graphql-type-json';
import { Scenario } from './scenario.entity';

// Define Status Enum
export enum ScenarioStatus {
    ACTIVE = 'ACTIVE',
    INACTIVE = 'INACTIVE',
}

registerEnumType(ScenarioStatus, {
    name: 'ScenarioStatus',
});

@ObjectType()
@Schema({
    timestamps: true,
    collection: 'scenario_versions',
})
export class ScenarioVersion extends Document {
    @Field(() => ID)
    declare _id: Types.ObjectId;

    @Field(() => Scenario)
    @Prop({ type: Types.ObjectId, ref: 'Scenario', required: true })
    scenario: Scenario | Types.ObjectId;

    @Field(() => GraphQLJSON)
    @Prop({ type: Object, required: true })
    questionnaire: Record<string, any>;

    @Field(() => [String], { nullable: true })
    @Prop({ type: [String], default: [] })
    facilities?: string[];

    @Field(() => [String], { nullable: true })
    @Prop({ type: [String], default: [] })
    services?: string[];

    @Field(() => ScenarioStatus)
    @Prop({ type: String, enum: ScenarioStatus, required: true })
    status: ScenarioStatus;

    @Field()
    @Prop({ required: true })
    version: string; // V1, V2, ...

    @Field({ defaultValue: false })
    @Prop({ default: false })
    isLatest: boolean;

    @Field({ nullable: true })
    @Prop({ type: Date, default: null })
    deletedAt?: Date;

    @Field()
    createdAt: Date;

    @Field()
    updatedAt: Date;

    @Field(() => [String], { nullable: true })
    versions?: string[];
}

export const ScenarioVersionSchema = SchemaFactory.createForClass(ScenarioVersion);