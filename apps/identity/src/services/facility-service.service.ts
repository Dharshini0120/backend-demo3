import { HttpStatus, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { FacilityService } from '../entities/facility-service.entity';
import { FacilityType } from '../entities/facility-type.entity';
import { ServiceLine } from '../entities/service-line.entity';
import { 
  CreateFacilityServiceInput, 
  UpdateFacilityServiceInput, 
  CreateBulkFacilityServiceInput 
} from '../dto/facility-service.dto';
import { AuthApiResponse } from '../dto/auth.dto';

@Injectable()
export class FacilityServiceService {
  constructor(
    @InjectModel(FacilityService.name) private facilityServiceModel: Model<FacilityService>,
    @InjectModel(FacilityType.name) private facilityTypeModel: Model<FacilityType>,
    @InjectModel(ServiceLine.name) private serviceLineModel: Model<ServiceLine>,
  ) {}

  async createFacilityService(input: CreateFacilityServiceInput): Promise<AuthApiResponse> {
    try {
      // Validate facility_id and service_id
      if (!Types.ObjectId.isValid(input.facility_id) || !Types.ObjectId.isValid(input.service_id)) {
        return {
          status: 'error',
          message: 'Invalid facility ID or service ID',
          statusCode: HttpStatus.BAD_REQUEST,
          error: {
            code: 'INVALID_IDS',
            facility_id: input.facility_id,
            service_id: input.service_id,
            timestamp: new Date().toISOString(),
          },
        };
      }

      // Check if facility and service exist
      const [facilityExists, serviceExists] = await Promise.all([
        this.facilityTypeModel.findById(input.facility_id),
        this.serviceLineModel.findById(input.service_id)
      ]);

      if (!facilityExists) {
        return {
          status: 'error',
          message: 'Facility type not found',
          statusCode: HttpStatus.NOT_FOUND,
          error: {
            code: 'FACILITY_TYPE_NOT_FOUND',
            facility_id: input.facility_id,
            timestamp: new Date().toISOString(),
          },
        };
      }

      if (!serviceExists) {
        return {
          status: 'error',
          message: 'Service line not found',
          statusCode: HttpStatus.NOT_FOUND,
          error: {
            code: 'SERVICE_LINE_NOT_FOUND',
            service_id: input.service_id,
            timestamp: new Date().toISOString(),
          },
        };
      }

      // Check if combination already exists
      const existing = await this.facilityServiceModel.findOne({
        facility_id: input.facility_id,
        service_id: input.service_id
      });

      if (existing) {
        return {
          status: 'error',
          message: 'Facility-Service combination already exists',
          statusCode: HttpStatus.CONFLICT,
          error: {
            code: 'FACILITY_SERVICE_ALREADY_EXISTS',
            facility_id: input.facility_id,
            service_id: input.service_id,
            timestamp: new Date().toISOString(),
          },
        };
      }

      const facilityService = new this.facilityServiceModel({
        facility_id: input.facility_id,
        service_id: input.service_id,
        isActive: input.isActive !== undefined ? input.isActive : true,
      });

      const saved = await facilityService.save();
      
      // Populate the response
      const populated = await this.facilityServiceModel
        .findById(saved._id)
        .populate('facility_id')
        .populate('service_id');

      return {
        status: 'success',
        message: 'Facility service created successfully',
        statusCode: HttpStatus.CREATED,
        data: populated,
      };
    } catch (error) {
      return {
        status: 'error',
        message: 'Failed to create facility service',
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        error: {
          code: 'CREATE_FACILITY_SERVICE_ERROR',
          details: error.message,
          timestamp: new Date().toISOString(),
        },
      };
    }
  }

  async createBulkFacilityServices(input: CreateBulkFacilityServiceInput): Promise<AuthApiResponse> {
    try {
      // Validate facility_id
      if (!Types.ObjectId.isValid(input.facility_id)) {
        return {
          status: 'error',
          message: 'Invalid facility ID',
          statusCode: HttpStatus.BAD_REQUEST,
          error: {
            code: 'INVALID_FACILITY_ID',
            facility_id: input.facility_id,
            timestamp: new Date().toISOString(),
          },
        };
      }

      // Validate all service_ids
      const invalidServiceIds = input.service_ids.filter(id => !Types.ObjectId.isValid(id));
      if (invalidServiceIds.length > 0) {
        return {
          status: 'error',
          message: 'Invalid service IDs found',
          statusCode: HttpStatus.BAD_REQUEST,
          error: {
            code: 'INVALID_SERVICE_IDS',
            invalid_ids: invalidServiceIds,
            timestamp: new Date().toISOString(),
          },
        };
      }

      // Check if facility exists
      const facilityExists = await this.facilityTypeModel.findById(input.facility_id);
      if (!facilityExists) {
        return {
          status: 'error',
          message: 'Facility type not found',
          statusCode: HttpStatus.NOT_FOUND,
          error: {
            code: 'FACILITY_TYPE_NOT_FOUND',
            facility_id: input.facility_id,
            timestamp: new Date().toISOString(),
          },
        };
      }

      // Check if all services exist
      const existingServices = await this.serviceLineModel.find({
        _id: { $in: input.service_ids }
      });

      if (existingServices.length !== input.service_ids.length) {
        const foundIds = existingServices.map(s => s._id.toString());
        const notFoundIds = input.service_ids.filter(id => !foundIds.includes(id));
        
        return {
          status: 'error',
          message: 'Some service lines not found',
          statusCode: HttpStatus.NOT_FOUND,
          error: {
            code: 'SERVICE_LINES_NOT_FOUND',
            not_found_ids: notFoundIds,
            timestamp: new Date().toISOString(),
          },
        };
      }

      // Get existing combinations to avoid duplicates
      const existingCombinations = await this.facilityServiceModel.find({
        facility_id: input.facility_id,
        service_id: { $in: input.service_ids }
      });

      const existingServiceIds = existingCombinations.map(fs => fs.service_id.toString());
      const newServiceIds = input.service_ids.filter(id => !existingServiceIds.includes(id));

      if (newServiceIds.length === 0) {
        return {
          status: 'error',
          message: 'All facility-service combinations already exist',
          statusCode: HttpStatus.CONFLICT,
          error: {
            code: 'ALL_COMBINATIONS_EXIST',
            existing_combinations: existingServiceIds,
            timestamp: new Date().toISOString(),
          },
        };
      }

      // Create new facility services
      const facilityServices = newServiceIds.map(serviceId => ({
        facility_id: input.facility_id,
        service_id: serviceId,
        isActive: true,
      }));

      const created = await this.facilityServiceModel.insertMany(facilityServices);

      return {
        status: 'success',
        message: `${created.length} facility services created successfully`,
        statusCode: HttpStatus.CREATED,
        data: {
          created: created.length,
          skipped: existingServiceIds.length,
          total: input.service_ids.length,
          created_records: created,
        },
      };
    } catch (error) {
      return {
        status: 'error',
        message: 'Failed to create bulk facility services',
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        error: {
          code: 'CREATE_BULK_FACILITY_SERVICE_ERROR',
          details: error.message,
          timestamp: new Date().toISOString(),
        },
      };
    }
  }

  async getAllFacilityServices(): Promise<AuthApiResponse> {
    try {
      const facilityServices = await this.facilityServiceModel
        .find()
        .populate('facility_id')
        .populate('service_id')
        .sort({ createdAt: -1 });

      return {
        status: 'success',
        message: 'Facility services retrieved successfully',
        statusCode: HttpStatus.OK,
        data: facilityServices,
      };
    } catch (error) {
      return {
        status: 'error',
        message: 'Failed to retrieve facility services',
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        error: {
          code: 'GET_FACILITY_SERVICES_ERROR',
          details: error.message,
          timestamp: new Date().toISOString(),
        },
      };
    }
  }

  async getFacilityServiceById(id: string): Promise<AuthApiResponse> {
    try {
      if (!Types.ObjectId.isValid(id)) {
        return {
          status: 'error',
          message: 'Invalid facility service ID',
          statusCode: HttpStatus.BAD_REQUEST,
          error: {
            code: 'INVALID_ID',
            id,
            timestamp: new Date().toISOString(),
          },
        };
      }

      const facilityService = await this.facilityServiceModel
        .findById(id)
        .populate('facility_id')
        .populate('service_id');

      if (!facilityService) {
        return {
          status: 'error',
          message: 'Facility service not found',
          statusCode: HttpStatus.NOT_FOUND,
          error: {
            code: 'FACILITY_SERVICE_NOT_FOUND',
            id,
            timestamp: new Date().toISOString(),
          },
        };
      }

      return {
        status: 'success',
        message: 'Facility service retrieved successfully',
        statusCode: HttpStatus.OK,
        data: facilityService,
      };
    } catch (error) {
      return {
        status: 'error',
        message: 'Failed to retrieve facility service',
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        error: {
          code: 'GET_FACILITY_SERVICE_ERROR',
          details: error.message,
          timestamp: new Date().toISOString(),
        },
      };
    }
  }

  async getFacilityServicesByFacilityId(facilityId: string): Promise<AuthApiResponse> {
    try {
      if (!Types.ObjectId.isValid(facilityId)) {
        return {
          status: 'error',
          message: 'Invalid facility ID',
          statusCode: HttpStatus.BAD_REQUEST,
          error: {
            code: 'INVALID_FACILITY_ID',
            facility_id: facilityId,
            timestamp: new Date().toISOString(),
          },
        };
      }

      const facilityServices = await this.facilityServiceModel
        .find({ facility_id: facilityId })
        .populate('facility_id')
        .populate('service_id')
        .sort({ createdAt: -1 });

      return {
        status: 'success',
        message: 'Facility services retrieved successfully',
        statusCode: HttpStatus.OK,
        data: facilityServices,
      };
    } catch (error) {
      return {
        status: 'error',
        message: 'Failed to retrieve facility services',
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        error: {
          code: 'GET_FACILITY_SERVICES_BY_FACILITY_ERROR',
          details: error.message,
          timestamp: new Date().toISOString(),
        },
      };
    }
  }

  async updateFacilityService(input: UpdateFacilityServiceInput): Promise<AuthApiResponse> {
    try {
      if (!Types.ObjectId.isValid(input.id)) {
        return {
          status: 'error',
          message: 'Invalid facility service ID',
          statusCode: HttpStatus.BAD_REQUEST,
          error: {
            code: 'INVALID_ID',
            id: input.id,
            timestamp: new Date().toISOString(),
          },
        };
      }

      // Validate facility_id and service_id if provided
      if (input.facility_id && !Types.ObjectId.isValid(input.facility_id)) {
        return {
          status: 'error',
          message: 'Invalid facility ID',
          statusCode: HttpStatus.BAD_REQUEST,
          error: {
            code: 'INVALID_FACILITY_ID',
            facility_id: input.facility_id,
            timestamp: new Date().toISOString(),
          },
        };
      }

      if (input.service_id && !Types.ObjectId.isValid(input.service_id)) {
        return {
          status: 'error',
          message: 'Invalid service ID',
          statusCode: HttpStatus.BAD_REQUEST,
          error: {
            code: 'INVALID_SERVICE_ID',
            service_id: input.service_id,
            timestamp: new Date().toISOString(),
          },
        };
      }

      // Check if facility and service exist if being updated
      if (input.facility_id || input.service_id) {
        const checks = [];
        if (input.facility_id) {
          checks.push(this.facilityTypeModel.findById(input.facility_id));
        }
        if (input.service_id) {
          checks.push(this.serviceLineModel.findById(input.service_id));
        }

        const results = await Promise.all(checks);

        if (input.facility_id && !results[0]) {
          return {
            status: 'error',
            message: 'Facility type not found',
            statusCode: HttpStatus.NOT_FOUND,
            error: {
              code: 'FACILITY_TYPE_NOT_FOUND',
              facility_id: input.facility_id,
              timestamp: new Date().toISOString(),
            },
          };
        }

        if (input.service_id && !results[input.facility_id ? 1 : 0]) {
          return {
            status: 'error',
            message: 'Service line not found',
            statusCode: HttpStatus.NOT_FOUND,
            error: {
              code: 'SERVICE_LINE_NOT_FOUND',
              service_id: input.service_id,
              timestamp: new Date().toISOString(),
            },
          };
        }
      }

      const updateData: any = {};
      if (input.facility_id !== undefined) updateData.facility_id = input.facility_id;
      if (input.service_id !== undefined) updateData.service_id = input.service_id;
      if (input.isActive !== undefined) updateData.isActive = input.isActive;

      const updated = await this.facilityServiceModel.findByIdAndUpdate(
        input.id,
        updateData,
        { new: true, runValidators: true }
      ).populate('facility_id').populate('service_id');

      if (!updated) {
        return {
          status: 'error',
          message: 'Facility service not found',
          statusCode: HttpStatus.NOT_FOUND,
          error: {
            code: 'FACILITY_SERVICE_NOT_FOUND',
            id: input.id,
            timestamp: new Date().toISOString(),
          },
        };
      }

      return {
        status: 'success',
        message: 'Facility service updated successfully',
        statusCode: HttpStatus.OK,
        data: updated,
      };
    } catch (error) {
      return {
        status: 'error',
        message: 'Failed to update facility service',
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        error: {
          code: 'UPDATE_FACILITY_SERVICE_ERROR',
          details: error.message,
          timestamp: new Date().toISOString(),
        },
      };
    }
  }

  async deleteFacilityService(id: string): Promise<AuthApiResponse> {
    try {
      if (!Types.ObjectId.isValid(id)) {
        return {
          status: 'error',
          message: 'Invalid facility service ID',
          statusCode: HttpStatus.BAD_REQUEST,
          error: {
            code: 'INVALID_ID',
            id,
            timestamp: new Date().toISOString(),
          },
        };
      }

      const deleted = await this.facilityServiceModel.findByIdAndDelete(id);

      if (!deleted) {
        return {
          status: 'error',
          message: 'Facility service not found',
          statusCode: HttpStatus.NOT_FOUND,
          error: {
            code: 'FACILITY_SERVICE_NOT_FOUND',
            id,
            timestamp: new Date().toISOString(),
          },
        };
      }

      return {
        status: 'success',
        message: 'Facility service deleted successfully',
        statusCode: HttpStatus.OK,
        data: deleted,
      };
    } catch (error) {
      return {
        status: 'error',
        message: 'Failed to delete facility service',
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        error: {
          code: 'DELETE_FACILITY_SERVICE_ERROR',
          details: error.message,
          timestamp: new Date().toISOString(),
        },
      };
    }
  }

  async deleteFacilityServicesByFacilityId(facilityId: string): Promise<AuthApiResponse> {
    try {
      if (!Types.ObjectId.isValid(facilityId)) {
        return {
          status: 'error',
          message: 'Invalid facility ID',
          statusCode: HttpStatus.BAD_REQUEST,
          error: {
            code: 'INVALID_FACILITY_ID',
            facility_id: facilityId,
            timestamp: new Date().toISOString(),
          },
        };
      }

      const result = await this.facilityServiceModel.deleteMany({ facility_id: facilityId });

      return {
        status: 'success',
        message: `${result.deletedCount} facility services deleted successfully`,
        statusCode: HttpStatus.OK,
        data: {
          deletedCount: result.deletedCount,
          facility_id: facilityId,
        },
      };
    } catch (error) {
      return {
        status: 'error',
        message: 'Failed to delete facility services',
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        error: {
          code: 'DELETE_FACILITY_SERVICES_BY_FACILITY_ERROR',
          details: error.message,
          timestamp: new Date().toISOString(),
        },
      };
    }
  }
}
