import { Test, TestingModule } from '@nestjs/testing';
import { getModelToken } from '@nestjs/mongoose';
import { MappingService } from '../services/mapping.service';
import { Mapping } from '../entities/mapping.entity';
import { FacilityType } from '../entities/facility-type.entity';
import { ServiceLine } from '../entities/service-line.entity';

describe('MappingService', () => {
  let service: MappingService;
  let mockMappingModel: any;
  let mockFacilityTypeModel: any;
  let mockServiceLineModel: any;

  beforeEach(async () => {
    // Mock models
    mockMappingModel = {
      findOne: jest.fn(),
      find: jest.fn(),
      constructor: jest.fn().mockImplementation(() => ({
        save: jest.fn(),
      })),
      populate: jest.fn(),
    };

    mockFacilityTypeModel = {
      findOne: jest.fn(),
    };

    mockServiceLineModel = {
      find: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        MappingService,
        {
          provide: getModelToken(Mapping.name),
          useValue: mockMappingModel,
        },
        {
          provide: getModelToken(FacilityType.name),
          useValue: mockFacilityTypeModel,
        },
        {
          provide: getModelToken(ServiceLine.name),
          useValue: mockServiceLineModel,
        },
      ],
    }).compile();

    service = module.get<MappingService>(MappingService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('createMappings', () => {
    it('should create mappings successfully', async () => {
      const input = {
        facilityType: 'hospital',
        services: ['gyn', 'obes'],
      };

      const mockFacilityType = {
        _id: 'facility123',
        name: 'hospital',
        isActive: true,
      };

      const mockServiceLines = [
        { _id: 'service123', name: 'gyn', isActive: true },
        { _id: 'service456', name: 'obes', isActive: true },
      ];

      mockFacilityTypeModel.findOne.mockResolvedValue(mockFacilityType);
      mockServiceLineModel.find.mockResolvedValue(mockServiceLines);
      mockMappingModel.findOne.mockResolvedValue(null); // No existing mappings

      const mockSavedMapping = { save: jest.fn().mockResolvedValue({}) };
      mockMappingModel.constructor = jest.fn().mockReturnValue(mockSavedMapping);

      const result = await service.createMappings(input);

      expect(result.status).toBe('success');
      expect(result.data).toHaveLength(2);
      expect(result.data[0].facilityTypeName).toBe('hospital');
      expect(result.data[0].serviceLineName).toBe('gyn');
    });

    it('should return error when facility type not found', async () => {
      const input = {
        facilityType: 'nonexistent',
        services: ['gyn'],
      };

      mockFacilityTypeModel.findOne.mockResolvedValue(null);

      const result = await service.createMappings(input);

      expect(result.status).toBe('error');
      expect(result.message).toContain('Facility type "nonexistent" not found');
    });

    it('should return error when no service lines found', async () => {
      const input = {
        facilityType: 'hospital',
        services: ['nonexistent'],
      };

      const mockFacilityType = {
        _id: 'facility123',
        name: 'hospital',
        isActive: true,
      };

      mockFacilityTypeModel.findOne.mockResolvedValue(mockFacilityType);
      mockServiceLineModel.find.mockResolvedValue([]);

      const result = await service.createMappings(input);

      expect(result.status).toBe('error');
      expect(result.message).toBe('No valid service lines found');
    });
  });
});
