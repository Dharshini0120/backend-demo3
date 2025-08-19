import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { ObjectType, Field, ID } from '@nestjs/graphql';
import { FacilityType } from './facility-type.entity';
import { ServiceLine } from './service-line.entity';

@ObjectType()
@Schema({ timestamps: true,collection: 'facility_services' })
export class Mapping extends Document {
  @Field(() => ID)
declare   _id: string;

  @Field(() => ID)
  @Prop({ type: Types.ObjectId, ref: FacilityType.name, required: true })
  facilityTypeId: Types.ObjectId;

  @Field(() => ID)
  @Prop({ type: Types.ObjectId, ref: ServiceLine.name, required: true })
  serviceLineId: Types.ObjectId;

  @Field()
  @Prop({ default: true })
  isActive: boolean;

  @Field()
  createdAt: Date;

  @Field()
  updatedAt: Date;
}

export const MappingSchema = SchemaFactory.createForClass(Mapping);
