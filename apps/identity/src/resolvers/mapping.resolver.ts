import { Resolver, Mutation, Args, Query } from '@nestjs/graphql';
import { MappingService } from '../services/mapping.service';
import { CreateMappingInput, CreateMappingResponse } from '../dto/mapping.dto';

@Resolver()
export class MappingResolver {
  constructor(private readonly mappingService: MappingService) {}

  @Mutation(() => CreateMappingResponse)
  async createMappings(
    @Args('input') input: CreateMappingInput
  ): Promise<CreateMappingResponse> {
    return this.mappingService.createMappings(input);
  }

  @Query(() => CreateMappingResponse)
  async getAllMappings(): Promise<CreateMappingResponse> {
    return this.mappingService.getAllMappings();
  }
}
