import { HttpStatus, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Mapping } from '../entities/mapping.entity';
import { FacilityType } from '../entities/facility-type.entity';
import { ServiceLine } from '../entities/service-line.entity';
import { CreateMappingInput, CreateMappingResponse, MappingResult } from '../dto/mapping.dto';

@Injectable()
export class MappingService {
  constructor(
    @InjectModel(Mapping.name) private mappingModel: Model<Mapping>,
    @InjectModel(FacilityType.name) private facilityTypeModel: Model<FacilityType>,
    @InjectModel(ServiceLine.name) private serviceLineModel: Model<ServiceLine>,
  ) {}

  async createMappings(input: CreateMappingInput): Promise<CreateMappingResponse> {
    try {
      // Find facility type by name (case-insensitive)
      const facilityTypeDoc = await this.facilityTypeModel.findOne({
        name: { $regex: new RegExp(`^${input.facilityType}$`, 'i') },
        isActive: true
      });

      if (!facilityTypeDoc) {
        return {
          status: 'error',
          message: `Facility type "${input.facilityType}" not found`,
          statusCode: HttpStatus.NOT_FOUND,
          error: `FACILITY_TYPE_NOT_FOUND: ${input.facilityType}`,
        };
      }

      // Find all service lines by names (case-insensitive)
      const serviceLines = await this.serviceLineModel.find({
        name: {
          $in: input.services.map(service => new RegExp(`^${service}$`, 'i'))
        },
        isActive: true
      });

      if (serviceLines.length === 0) {
        return {
          status: 'error',
          message: 'No valid service lines found',
          statusCode: HttpStatus.NOT_FOUND,
          error: `SERVICE_LINES_NOT_FOUND: ${input.services.join(', ')}`,
        };
      }

      // Check which services were not found
      const foundServiceNames = serviceLines.map(sl => sl.name.toLowerCase());
      const notFoundServices = input.services.filter(
        service => !foundServiceNames.includes(service.toLowerCase())
      );

      if (notFoundServices.length > 0) {
        console.warn(`Services not found: ${notFoundServices.join(', ')}`);
      }

      // Create mappings for each found service line
      const mappingResults: MappingResult[] = [];
      const createdMappings = [];

      for (const serviceLine of serviceLines) {
        // Check if mapping already exists
        const existingMapping = await this.mappingModel.findOne({
          facilityTypeId: facilityTypeDoc._id,
          serviceLineId: serviceLine._id,
          isActive: true
        });

        if (!existingMapping) {
          // Create new mapping
          const newMapping = new this.mappingModel({
            facilityTypeId: facilityTypeDoc._id,
            serviceLineId: serviceLine._id,
            isActive: true
          });

          const savedMapping = await newMapping.save();
          createdMappings.push(savedMapping);
        }

        // Add to results (whether new or existing)
        mappingResults.push({
          facilityTypeId: facilityTypeDoc._id.toString(),
          serviceLineId: serviceLine._id.toString(),
          facilityTypeName: facilityTypeDoc.name,
          serviceLineName: serviceLine.name
        });
      }

      const message = createdMappings.length > 0 
        ? `Successfully created ${createdMappings.length} new mappings${notFoundServices.length > 0 ? `. Services not found: ${notFoundServices.join(', ')}` : ''}`
        : `All mappings already exist${notFoundServices.length > 0 ? `. Services not found: ${notFoundServices.join(', ')}` : ''}`;

      return {
        status: 'success',
        message,
        statusCode: HttpStatus.OK,
        data: mappingResults,
      };

    } catch (error) {
      console.error('Error creating mappings:', error);
      return {
        status: 'error',
        message: 'Failed to create mappings',
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        error: error.message,
      };
    }
  }

  async getAllMappings(): Promise<CreateMappingResponse> {
    try {
      const mappings = await this.mappingModel
        .find({ isActive: true })
        .populate('facilityTypeId')
        .populate('serviceLineId');

      const mappingResults: MappingResult[] = mappings.map(mapping => ({
        facilityTypeId: mapping.facilityTypeId.toString(),
        serviceLineId: mapping.serviceLineId.toString(),
        facilityTypeName: (mapping.facilityTypeId as any).name,
        serviceLineName: (mapping.serviceLineId as any).name
      }));

      return {
        status: 'success',
        message: 'Mappings retrieved successfully',
        statusCode: HttpStatus.OK,
        data: mappingResults,
      };

    } catch (error) {
      console.error('Error retrieving mappings:', error);
      return {
        status: 'error',
        message: 'Failed to retrieve mappings',
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        error: error.message,
      };
    }
  }
}
