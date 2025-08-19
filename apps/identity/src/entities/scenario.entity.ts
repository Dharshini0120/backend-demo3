import { ObjectType, Field, ID, registerEnumType } from '@nestjs/graphql';
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { GraphQLJSON } from 'graphql-type-json';

@ObjectType()
@Schema({
  timestamps: true,
  collection: 'scenarios',
})
export class Scenario extends Document {
  @Field(() => ID)
     declare _id: Types.ObjectId;

  @Field()
  @Prop({ required: true })
  name: string;

  @Field(() => GraphQLJSON, { nullable: true })
  @Prop({ type: Object, default: {} })
  questionnaire?: Record<string, any>;

  @Field(() => [String], { nullable: true })
  @Prop({ type: [String], default: [] })
  facilities?: string[];

  @Field(() => [String], { nullable: true })
  @Prop({ type: [String], default: [] })
  services?: string[];

  @Field({ defaultValue: false })
  @Prop({ default: false })
  isDeleted: boolean;

  @Field({ nullable: true })
  @Prop({ type: Date, default: null })
  deletedAt?: Date;

  @Field()
  createdAt: Date;

  @Field()
  updatedAt: Date;
}

export const ScenarioSchema = SchemaFactory.createForClass(Scenario);