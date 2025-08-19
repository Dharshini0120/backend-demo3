import { HttpStatus, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { FacilityType } from '../entities/facility-type.entity';
import { Mapping } from '../entities/mapping.entity';
import { ServiceLine } from '../entities/service-line.entity';
import { CreateFacilityTypeInput, UpdateFacilityTypeInput, GetServiceLinesByFacilityTypeInput, GetServiceLinesByFacilityTypeResponse } from '../dto/facility-type.dto';
import { AuthApiResponse } from '../dto/auth.dto';

@Injectable()
export class FacilityTypeService {
  constructor(
    @InjectModel(FacilityType.name) private facilityTypeModel: Model<FacilityType>,
    @InjectModel(Mapping.name) private mappingModel: Model<Mapping>,
    @InjectModel(ServiceLine.name) private serviceLineModel: Model<ServiceLine>,
  ) {}

  async createFacilityType(input: CreateFacilityTypeInput): Promise<AuthApiResponse> {
    try {
      // Check if facility type already exists
      const existing = await this.facilityTypeModel.findOne({ 
        name: { $regex: new RegExp(`^${input.name}$`, 'i') } 
      });
      
      if (existing) {
        return {
          status: 'error',
          message: `Facility type "${input.name}" already exists`,
          statusCode: HttpStatus.CONFLICT,
          error: {
            code: 'FACILITY_TYPE_ALREADY_EXISTS',
            name: input.name,
            timestamp: new Date().toISOString(),
          },
        };
      }

      const facilityType = new this.facilityTypeModel({
        name: input.name.trim(),
        description: input.description?.trim() || null,
        isActive: input.isActive !== undefined ? input.isActive : true,
      });

      const saved = await facilityType.save();

      return {
        status: 'success',
        message: 'Facility type created successfully',
        statusCode: HttpStatus.CREATED,
        data: saved,
      };
    } catch (error) {
      return {
        status: 'error',
        message: 'Failed to create facility type',
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        error: {
          code: 'CREATE_FACILITY_TYPE_ERROR',
          details: error.message,
          timestamp: new Date().toISOString(),
        },
      };
    }
  }

  async getAllFacilityTypes(): Promise<AuthApiResponse> {
    try {
      const facilityTypes = await this.facilityTypeModel.find().sort({ name: 1 });

      // Transform the data to include both _id and id fields
      const transformedFacilityTypes = facilityTypes.map(facilityType => ({
        _id: facilityType._id.toString(),
        id: facilityType._id.toString(),
        name: facilityType.name,
        description: facilityType.description,
        isActive: facilityType.isActive,
        createdAt: facilityType.createdAt,
        updatedAt: facilityType.updatedAt,
      }));

      return {
        status: 'success',
        message: 'Facility types retrieved successfully',
        statusCode: HttpStatus.OK,
        data: transformedFacilityTypes,
      };
    } catch (error) {
      return {
        status: 'error',
        message: 'Failed to retrieve facility types',
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        error: {
          code: 'GET_FACILITY_TYPES_ERROR',
          details: error.message,
          timestamp: new Date().toISOString(),
        },
      };
    }
  }

  async getFacilityTypeById(id: string): Promise<AuthApiResponse> {
    try {
      if (!Types.ObjectId.isValid(id)) {
        return {
          status: 'error',
          message: 'Invalid facility type ID',
          statusCode: HttpStatus.BAD_REQUEST,
          error: {
            code: 'INVALID_ID',
            id,
            timestamp: new Date().toISOString(),
          },
        };
      }

      const facilityType = await this.facilityTypeModel.findById(id);

      if (!facilityType) {
        return {
          status: 'error',
          message: 'Facility type not found',
          statusCode: HttpStatus.NOT_FOUND,
          error: {
            code: 'FACILITY_TYPE_NOT_FOUND',
            id,
            timestamp: new Date().toISOString(),
          },
        };
      }

      return {
        status: 'success',
        message: 'Facility type retrieved successfully',
        statusCode: HttpStatus.OK,
        data: facilityType,
      };
    } catch (error) {
      return {
        status: 'error',
        message: 'Failed to retrieve facility type',
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        error: {
          code: 'GET_FACILITY_TYPE_ERROR',
          details: error.message,
          timestamp: new Date().toISOString(),
        },
      };
    }
  }

  async updateFacilityType(input: UpdateFacilityTypeInput): Promise<AuthApiResponse> {
    try {
      if (!Types.ObjectId.isValid(input.id)) {
        return {
          status: 'error',
          message: 'Invalid facility type ID',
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
        const existing = await this.facilityTypeModel.findOne({
          name: { $regex: new RegExp(`^${input.name}$`, 'i') },
          _id: { $ne: input.id }
        });

        if (existing) {
          return {
            status: 'error',
            message: `Facility type "${input.name}" already exists`,
            statusCode: HttpStatus.CONFLICT,
            error: {
              code: 'FACILITY_TYPE_ALREADY_EXISTS',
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

      const updated = await this.facilityTypeModel.findByIdAndUpdate(
        input.id,
        updateData,
        { new: true, runValidators: true }
      );

      if (!updated) {
        return {
          status: 'error',
          message: 'Facility type not found',
          statusCode: HttpStatus.NOT_FOUND,
          error: {
            code: 'FACILITY_TYPE_NOT_FOUND',
            id: input.id,
            timestamp: new Date().toISOString(),
          },
        };
      }

      return {
        status: 'success',
        message: 'Facility type updated successfully',
        statusCode: HttpStatus.OK,
        data: updated,
      };
    } catch (error) {
      return {
        status: 'error',
        message: 'Failed to update facility type',
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        error: {
          code: 'UPDATE_FACILITY_TYPE_ERROR',
          details: error.message,
          timestamp: new Date().toISOString(),
        },
      };
    }
  }

  async deleteFacilityType(id: string): Promise<AuthApiResponse> {
    try {
      if (!Types.ObjectId.isValid(id)) {
        return {
          status: 'error',
          message: 'Invalid facility type ID',
          statusCode: HttpStatus.BAD_REQUEST,
          error: {
            code: 'INVALID_ID',
            id,
            timestamp: new Date().toISOString(),
          },
        };
      }

      const deleted = await this.facilityTypeModel.findByIdAndDelete(id);

      if (!deleted) {
        return {
          status: 'error',
          message: 'Facility type not found',
          statusCode: HttpStatus.NOT_FOUND,
          error: {
            code: 'FACILITY_TYPE_NOT_FOUND',
            id,
            timestamp: new Date().toISOString(),
          },
        };
      }

      return {
        status: 'success',
        message: 'Facility type deleted successfully',
        statusCode: HttpStatus.OK,
        data: deleted,
      };
    } catch (error) {
      return {
        status: 'error',
        message: 'Failed to delete facility type',
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        error: {
          code: 'DELETE_FACILITY_TYPE_ERROR',
          details: error.message,
          timestamp: new Date().toISOString(),
        },
      };
    }
  }

  async getServiceLinesByFacilityType(input: GetServiceLinesByFacilityTypeInput): Promise<GetServiceLinesByFacilityTypeResponse> {
    try {
      // Validate facility type ID
      if (!Types.ObjectId.isValid(input.facilityTypeId)) {
        return {
          status: 'error',
          message: 'Invalid facility type ID',
          statusCode: HttpStatus.BAD_REQUEST,
          error: 'INVALID_FACILITY_TYPE_ID',
        };
      }

      // Check if facility type exists
      const facilityType = await this.facilityTypeModel.findById(input.facilityTypeId);
      if (!facilityType) {
        return {
          status: 'error',
          message: 'Facility type not found',
          statusCode: HttpStatus.NOT_FOUND,
          error: 'FACILITY_TYPE_NOT_FOUND',
        };
      }
const facilityTypeObjectId = new Types.ObjectId(input.facilityTypeId);
      // Find all mappings for this facility type
      const mappings = await this.mappingModel.find({
        facilityTypeId: facilityTypeObjectId,
        isActive: true
      });

      if (mappings.length === 0) {
        return {
          status: 'success',
          message: 'No service lines found for this facility type',
          statusCode: HttpStatus.OK,
          data: [],
        };
      }

      // Extract service line IDs from mappings
      const serviceLineIds = mappings.map(mapping => mapping.serviceLineId);

      // Find all service lines that match the extracted IDs
      const serviceLines = await this.serviceLineModel.find({
        _id: { $in: serviceLineIds },
        isActive: true
      }).sort({ name: 1 });

      // Transform the data to include both _id and id fields
      const transformedServiceLines = serviceLines.map(serviceLine => ({
        _id: serviceLine._id.toString(),
        id: serviceLine._id.toString(),
        name: serviceLine.name,
        description: serviceLine.description,
        isActive: serviceLine.isActive,
        createdAt: serviceLine.createdAt,
        updatedAt: serviceLine.updatedAt,
      }));

      return {
        status: 'success',
        message: `Found ${serviceLines.length} service lines for facility type`,
        statusCode: HttpStatus.OK,
        data: transformedServiceLines,
      };

    } catch (error) {
      return {
        status: 'error',
        message: 'Failed to retrieve service lines for facility type',
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        error: error.message,
      };
    }
  }
}
