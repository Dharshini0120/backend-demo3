import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { ObjectType, Field, ID } from '@nestjs/graphql';
import { FacilityType } from './facility-type.entity';
import { ServiceLine } from './service-line.entity';

@ObjectType()
@Schema({ timestamps: true })
export class FacilityService extends Document {
  @Field(() => ID)
 declare _id: Types.ObjectId;

  @Field(() => ID)
  @Prop({ type: Types.ObjectId, ref: 'FacilityType', required: true })
  facility_id: Types.ObjectId;

  @Field(() => ID)
  @Prop({ type: Types.ObjectId, ref: 'ServiceLine', required: true })
  service_id: Types.ObjectId;

  @Field(() => FacilityType, { nullable: true })
  facilityType?: FacilityType;

  @Field(() => ServiceLine, { nullable: true })
  serviceLine?: ServiceLine;

  @Field()
  @Prop({ default: true })
  isActive: boolean;

  @Field()
  createdAt: Date;

  @Field()
  updatedAt: Date;
}

export const FacilityServiceSchema = SchemaFactory.createForClass(FacilityService);

// Create compound index to ensure unique facility-service combinations
FacilityServiceSchema.index({ facility_id: 1, service_id: 1 }, { unique: true });
