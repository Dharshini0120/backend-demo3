import { Resolver, Mutation, Args, Query, ID } from '@nestjs/graphql';
import { ServiceLineService } from '../services/service-line.service';
import { CreateServiceLineInput, UpdateServiceLineInput } from '../dto/service-line.dto';
import { AuthApiResponse } from '../dto/auth.dto';

@Resolver()
export class ServiceLineResolver {
  constructor(private readonly serviceLineService: ServiceLineService) {}

  @Mutation(() => AuthApiResponse)
  async createServiceLine(
    @Args('input') input: CreateServiceLineInput
  ): Promise<AuthApiResponse> {
    return this.serviceLineService.createServiceLine(input);
  }

  @Query(() => AuthApiResponse)
  async getAllServiceLines(): Promise<AuthApiResponse> {
    return this.serviceLineService.getAllServiceLines();
  }

  @Query(() => AuthApiResponse)
  async getServiceLine(
    @Args('id', { type: () => ID }) id: string
  ): Promise<AuthApiResponse> {
    return this.serviceLineService.getServiceLineById(id);
  }

  @Mutation(() => AuthApiResponse)
  async updateServiceLine(
    @Args('input') input: UpdateServiceLineInput
  ): Promise<AuthApiResponse> {
    return this.serviceLineService.updateServiceLine(input);
  }

  @Mutation(() => AuthApiResponse)
  async deleteServiceLine(
    @Args('id', { type: () => ID }) id: string
  ): Promise<AuthApiResponse> {
    return this.serviceLineService.deleteServiceLine(id);
  }
}
