import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type RoleDocument = Role & Document;

@Schema({ _id: false })
class Permissions {
  @Prop({ type: Boolean, default: false })
  create: boolean;

  @Prop({ type: Boolean, default: false })
  view: boolean;

  @Prop({ type: Boolean, default: false })
  update: boolean;

  @Prop({ type: Boolean, default: false })
  delete: boolean;
}

@Schema({ _id: false })
class Module {
  @Prop({ required: true })
  slug: string;

  @Prop({ required: true })
  name: string;

  @Prop({ type: Permissions, required: true })
  permissions: Permissions;
}

@Schema({ timestamps: true })
export class Role {
  @Prop({ required: true })
  roleName: string;

  @Prop({ required: true })
  roleslug: string;

  @Prop({ type: [Module], default: [] })
  modules: Module[];

  @Prop()
  description?: string;
  // Explicitly type createdAt and updatedAt
  @Prop()
  createdAt?: Date;

  @Prop()
  updatedAt?: Date;

}

export const RoleSchema = SchemaFactory.createForClass(Role);
