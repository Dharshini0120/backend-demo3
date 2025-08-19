import { Query, Resolver, Mutation, Args, ID, Context } from '@nestjs/graphql';
import { FindAllScenariosResponse, FindAllScenariosArgs, UpdateScenarioInput, UpdateTemplateResponse } from '../dto/scenario.dto';
import { Scenario } from '../entities/scenario.entity';
import { ScenarioVersionService } from '../services/scenario-version.service';
import { ScenarioService } from '../services/scenario.service';

@Resolver(() => Scenario)
export class ScenarioResolver {
  constructor(private readonly scenarioService: ScenarioService, private readonly scenarioVersionService: ScenarioVersionService) {}

  /**
   * Fetches all scenarios with dynamic search, filter, and sort
   * @param args Query arguments including pagination, search, filters, and sort
   * @returns A response containing scenarios and pagination info
   */
  @Query(() => FindAllScenariosResponse, { name: 'scenarios' })
  async getScenarios(@Args() args: FindAllScenariosArgs, @Context() context: any) {
    const orgID = context.req.headers.orgid ?? '';
    const subOrgId = context.req.headers.suborgid ?? '';
    
    return this.scenarioService.findAllScenarios(args, orgID, subOrgId);
  }

  /**
   * Fetches all scenarios with dynamic search, filter, and sort
   * @param args Query arguments including pagination, search, filters, and sort
   * @returns A response containing scenarios and pagination info
   */
  @Query(() => FindAllScenariosResponse, { name: 'getAllScenarios' })
  async getAllScenarios(@Args() args: FindAllScenariosArgs, @Context() context: any) {
    const orgID = context.req.headers.orgid ?? '';
    const subOrgId = context.req.headers.suborgid ?? '';
    
    return this.scenarioService.findAllScenarios(args, orgID, subOrgId);
  }
  /**
   * Get a single scenario by ID
   * @param id Scenario ID
   * @returns The scenario object
   */
  @Query(() => Scenario, { name: 'getScenario' })
  async getScenario(@Args('id', { type: () => ID }) id: string): Promise<Scenario> {
    return this.scenarioService.findById(id);
  }

  /**
   * Update scenario with versioning logic
   * @param input Update scenario input data
   * @returns Update response with scenario, version info, and message
   */
  @Mutation(() => UpdateTemplateResponse, { name: 'updateTemplate' })
  async updateTemplate(@Args('input') input: UpdateScenarioInput): Promise<UpdateTemplateResponse> {
    return this.scenarioService.updateTemplate(input);
  }

  @Mutation(() => Boolean)
  async deleteScenario(@Args('id', { type: () => ID }) id: string): Promise<boolean> {
    return this.scenarioService.delete(id);
  }
}