import { Resolver, Mutation, Args, Query, ID } from '@nestjs/graphql';
import { FacilityTypeService } from '../services/facility-type.service';
import { CreateFacilityTypeInput, UpdateFacilityTypeInput, GetServiceLinesByFacilityTypeInput, GetServiceLinesByFacilityTypeResponse } from '../dto/facility-type.dto';
import { AuthApiResponse } from '../dto/auth.dto';
import { FacilityServiceService } from '../services/facility-service.service';

@Resolver()
export class FacilityTypeResolver {
  constructor(private readonly facilityTypeService: FacilityTypeService, private readonly facilityService: FacilityServiceService) {}

  @Mutation(() => AuthApiResponse)
  async createFacilityType(
    @Args('input') input: CreateFacilityTypeInput
  ): Promise<AuthApiResponse> {
    return this.facilityTypeService.createFacilityType(input);
  }


  //   @Mutation(() => AuthApiResponse)
  // async createFacilityType(
  //   // @Args('input') input: CreateFacilityTypeInput
  //       @Args('input') input: any

  // ): Promise<any> {
  //   // return this.facilityTypeService.createFacilityType(input);
  //   let payload: any = {};
  //   if (input && input.facility) {
  //     const facility = await this.facilityTypeService.getFacilityTypeById(input.facility_id)
  //     if(facility) {
  //       console.log("facility", facility);
  //     // payload.facility_id = facility.id;

  //     }
  //   }
  //   // return this.facilityService.createFacilityService(input);
  // }

  @Query(() => AuthApiResponse)
  async getAllFacilityTypes(): Promise<AuthApiResponse> {
    return this.facilityTypeService.getAllFacilityTypes();
  }

  @Query(() => AuthApiResponse)
  async getFacilityType(
    @Args('id', { type: () => ID }) id: string
  ): Promise<AuthApiResponse> {
    return this.facilityTypeService.getFacilityTypeById(id);
  }

  @Mutation(() => AuthApiResponse)
  async updateFacilityType(
    @Args('input') input: UpdateFacilityTypeInput
  ): Promise<AuthApiResponse> {
    return this.facilityTypeService.updateFacilityType(input);
  }

  @Mutation(() => AuthApiResponse)
  async deleteFacilityType(
    @Args('id', { type: () => ID }) id: string
  ): Promise<AuthApiResponse> {
    return this.facilityTypeService.deleteFacilityType(id);
  }

  @Query(() => GetServiceLinesByFacilityTypeResponse)
  async getServiceLinesByFacilityType(
    @Args('input') input: GetServiceLinesByFacilityTypeInput
  ): Promise<GetServiceLinesByFacilityTypeResponse> {
    return this.facilityTypeService.getServiceLinesByFacilityType(input);
  }
}
