import { HttpStatus, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { ServiceLine } from '../entities/service-line.entity';
import { CreateServiceLineInput, UpdateServiceLineInput } from '../dto/service-line.dto';
import { AuthApiResponse } from '../dto/auth.dto';

@Injectable()
export class ServiceLineService {
  constructor(
    @InjectModel(ServiceLine.name) private serviceLineModel: Model<ServiceLine>,
  ) {}

  async createServiceLine(input: CreateServiceLineInput): Promise<AuthApiResponse> {
    try {
      // Check if service line already exists
      const existing = await this.serviceLineModel.findOne({ 
        name: { $regex: new RegExp(`^${input.name}$`, 'i') } 
      });
      
      if (existing) {
        return {
          status: 'error',
          message: `Service line "${input.name}" already exists`,
          statusCode: HttpStatus.CONFLICT,
          error: {
            code: 'SERVICE_LINE_ALREADY_EXISTS',
            name: input.name,
            timestamp: new Date().toISOString(),
          },
        };
      }

      const serviceLine = new this.serviceLineModel({
        name: input.name.trim(),
        description: input.description?.trim() || null,
        isActive: input.isActive !== undefined ? input.isActive : true,
      });

      const saved = await serviceLine.save();

      return {
        status: 'success',
        message: 'Service line created successfully',
        statusCode: HttpStatus.CREATED,
        data: saved,
      };
    } catch (error) {
      return {
        status: 'error',
        message: 'Failed to create service line',
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        error: {
          code: 'CREATE_SERVICE_LINE_ERROR',
          details: error.message,
          timestamp: new Date().toISOString(),
        },
      };
    }
  }

  async getAllServiceLines(): Promise<AuthApiResponse> {
    try {
      const serviceLines = await this.serviceLineModel.find().sort({ name: 1 });

      return {
        status: 'success',
        message: 'Service lines retrieved successfully',
        statusCode: HttpStatus.OK,
        data: serviceLines,
      };
    } catch (error) {
      return {
        status: 'error',
        message: 'Failed to retrieve service lines',
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        error: {
          code: 'GET_SERVICE_LINES_ERROR',
          details: error.message,
          timestamp: new Date().toISOString(),
        },
      };
    }
  }

  async getServiceLineById(id: string): Promise<AuthApiResponse> {
    try {
      if (!Types.ObjectId.isValid(id)) {
        return {
          status: 'error',
          message: 'Invalid service line ID',
          statusCode: HttpStatus.BAD_REQUEST,
          error: {
            code: 'INVALID_ID',
            id,
            timestamp: new Date().toISOString(),
          },
        };
      }

      const serviceLine = await this.serviceLineModel.findById(id);

      if (!serviceLine) {
        return {
          status: 'error',
          message: 'Service line not found',
          statusCode: HttpStatus.NOT_FOUND,
          error: {
            code: 'SERVICE_LINE_NOT_FOUND',
            id,
            timestamp: new Date().toISOString(),
          },
        };
      }

      return {
        status: 'success',
        message: 'Service line retrieved successfully',
        statusCode: HttpStatus.OK,
        data: serviceLine,
      };
    } catch (error) {
      return {
        status: 'error',
        message: 'Failed to retrieve service line',
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        error: {
          code: 'GET_SERVICE_LINE_ERROR',
          details: error.message,
          timestamp: new Date().toISOString(),
        },
      };
    }
  }

  async updateServiceLine(input: UpdateServiceLineInput): Promise<AuthApiResponse> {
    try {
      if (!Types.ObjectId.isValid(input.id)) {
        return {
          status: 'error',
          message: 'Invalid service line ID',
          statusCode: HttpStatus.BAD_REQUEST,
          error: {
            code: 'INVALID_ID',
            id: input.id,
            timestamp: new Date().toISOString(),
          },
        };
      }

      // Check if name is being updated and if it already exists
      if (input.name) {
        const existing = await this.serviceLineModel.findOne({
          name: { $regex: new RegExp(`^${input.name}$`, 'i') },
          _id: { $ne: input.id }
        });

        if (existing) {
          return {
            status: 'error',
            message: `Service line "${input.name}" already exists`,
            statusCode: HttpStatus.CONFLICT,
            error: {
              code: 'SERVICE_LINE_ALREADY_EXISTS',
              name: input.name,
              timestamp: new Date().toISOString(),
            },
          };
        }
      }

      const updateData: any = {};
      if (input.name !== undefined) updateData.name = input.name.trim();
      if (input.description !== undefined) updateData.description = input.description?.trim() || null;
      if (input.isActive !== undefined) updateData.isActive = input.isActive;

      const updated = await this.serviceLineModel.findByIdAndUpdate(
        input.id,
        updateData,
        { new: true, runValidators: true }
      );

      if (!updated) {
        return {
          status: 'error',
          message: 'Service line not found',
          statusCode: HttpStatus.NOT_FOUND,
          error: {
            code: 'SERVICE_LINE_NOT_FOUND',
            id: input.id,
            timestamp: new Date().toISOString(),
          },
        };
      }

      return {
        status: 'success',
        message: 'Service line updated successfully',
        statusCode: HttpStatus.OK,
        data: updated,
      };
    } catch (error) {
      return {
        status: 'error',
        message: 'Failed to update service line',
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        error: {
          code: 'UPDATE_SERVICE_LINE_ERROR',
          details: error.message,
          timestamp: new Date().toISOString(),
        },
      };
    }
  }

  async deleteServiceLine(id: string): Promise<AuthApiResponse> {
    try {
      if (!Types.ObjectId.isValid(id)) {
        return {
          status: 'error',
          message: 'Invalid service line ID',
          statusCode: HttpStatus.BAD_REQUEST,
          error: {
            code: 'INVALID_ID',
            id,
            timestamp: new Date().toISOString(),
          },
        };
      }

      const deleted = await this.serviceLineModel.findByIdAndDelete(id);

      if (!deleted) {
        return {
          status: 'error',
          message: 'Service line not found',
          statusCode: HttpStatus.NOT_FOUND,
          error: {
            code: 'SERVICE_LINE_NOT_FOUND',
            id,
            timestamp: new Date().toISOString(),
          },
        };
      }

      return {
        status: 'success',
        message: 'Service line deleted successfully',
        statusCode: HttpStatus.OK,
        data: deleted,
      };
    } catch (error) {
      return {
        status: 'error',
        message: 'Failed to delete service line',
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        error: {
          code: 'DELETE_SERVICE_LINE_ERROR',
          details: error.message,
          timestamp: new Date().toISOString(),
        },
      };
    }
  }
}
