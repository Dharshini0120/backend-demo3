import { Resolver, Mutation, Args, Query, ID } from '@nestjs/graphql';
import { FacilityServiceService } from '../services/facility-service.service';
import { 
  CreateFacilityServiceInput, 
  UpdateFacilityServiceInput, 
  CreateBulkFacilityServiceInput 
} from '../dto/facility-service.dto';
import { AuthApiResponse } from '../dto/auth.dto';

@Resolver()
export class FacilityServiceResolver {
  constructor(private readonly facilityServiceService: FacilityServiceService) {}

  @Mutation(() => AuthApiResponse)
  async createFacilityService(
    @Args('input') input: CreateFacilityServiceInput
  ): Promise<AuthApiResponse> {
    return this.facilityServiceService.createFacilityService(input);
  }

  @Mutation(() => AuthApiResponse)
  async createBulkFacilityServices(
    @Args('input') input: CreateBulkFacilityServiceInput
  ): Promise<AuthApiResponse> {
    return this.facilityServiceService.createBulkFacilityServices(input);
  }

  @Query(() => AuthApiResponse)
  async getAllFacilityServices(): Promise<AuthApiResponse> {
    return this.facilityServiceService.getAllFacilityServices();
  }

  @Query(() => AuthApiResponse)
  async getFacilityService(
    @Args('id', { type: () => ID }) id: string
  ): Promise<AuthApiResponse> {
    return this.facilityServiceService.getFacilityServiceById(id);
  }

  @Query(() => AuthApiResponse)
  async getFacilityServicesByFacilityId(
    @Args('facilityId', { type: () => ID }) facilityId: string
  ): Promise<AuthApiResponse> {
    return this.facilityServiceService.getFacilityServicesByFacilityId(facilityId);
  }

  @Mutation(() => AuthApiResponse)
  async updateFacilityService(
    @Args('input') input: UpdateFacilityServiceInput
  ): Promise<AuthApiResponse> {
    return this.facilityServiceService.updateFacilityService(input);
  }

  @Mutation(() => AuthApiResponse)
  async deleteFacilityService(
    @Args('id', { type: () => ID }) id: string
  ): Promise<AuthApiResponse> {
    return this.facilityServiceService.deleteFacilityService(id);
  }

  @Mutation(() => AuthApiResponse)
  async deleteFacilityServicesByFacilityId(
    @Args('facilityId', { type: () => ID }) facilityId: string
  ): Promise<AuthApiResponse> {
    return this.facilityServiceService.deleteFacilityServicesByFacilityId(facilityId);
  }
}
