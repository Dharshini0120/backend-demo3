import { Resolver, Query, Mutation, Args, ID, Context } from '@nestjs/graphql';
import { ScenarioStatus, ScenarioVersion } from '../entities/scenario-versions.entity';
import { ScenarioVersionService } from '../services/scenario-version.service';
import { ScenarioService } from '../services/scenario.service';
import { BaseResponse } from '../dto/base.response.dto';
import { CreateScenarioVersionInput, FindAllScenarioVersionsResponse, FindAllScenarioVersionsArgs, UpdateScenarioVersionWithVersioningInput } from '../dto/scenario-version.dto';

@Resolver(() => ScenarioVersion)
export class ScenarioVersionResolver {
  constructor(
    private readonly scenarioVersionService: ScenarioVersionService,
    private scenarioService: ScenarioService,
) {}

    /**
 * Creates a new Scenario and its initial version
 * @param input ScenarioVersion creation data
 * @returns BaseResponse with the created scenario version
 */
    @Mutation(() => BaseResponse, { name: 'createScenario' })
    async createScenario(
        @Args('input') input: CreateScenarioVersionInput,
        @Context() context?: any
    ): Promise<BaseResponse> {
        try {
            // Step 1: Create Scenario
            const scenarioDetail = await this.scenarioService.create({
                name: input.name,
                questionnaire: input.questionnaire,
                facilities: input.facilities,
                services: input.services,
            });

            if (!scenarioDetail) {
                return {
                    code: 400,
                    message: 'Failed to create Scenario',
                    type: 'ERROR',
                    // scenarioVersion: null,
                };
            }

            // Step 2: Build ScenarioVersion payload dynamically
            const defaultValues = {
                scenario: scenarioDetail.id,
                version: 'V1',
                status: ScenarioStatus.ACTIVE  ,
                isLatest: true,
            };

            const versionPayload = {
                ...defaultValues,
                ...input, // input overrides defaults if provided
            };
            console.log("versionPayload", versionPayload)

            // Step 3: Create Scenario Version
            const scenarioVersion = await this.scenarioVersionService.create(versionPayload);
             return {
                 code: 200,
                 message: 'ScenarioVersion created successfully',
                 type: 'SUCCESS',
                 data: {
                     _id: scenarioDetail._id,
                     name: scenarioDetail.name,
                     questionnaire: scenarioDetail.questionnaire,
                     facilities: scenarioDetail.facilities,
                     services: scenarioDetail.services,
                     isDeleted: scenarioDetail.isDeleted,
                     createdAt: scenarioDetail.createdAt,
                     updatedAt: scenarioDetail.updatedAt,
                 },
             };
        } catch (error) {
            return {
                code: 500,
                message: error.message || 'Internal server error',
                type: 'ERROR',
            };
        }
    }

    /**
     * Get the latest scenario version for a given scenario ID
     * @param scenarioId The scenario ID
     * @param version Optional specific version to retrieve
     * @returns The scenario version (latest if no version specified, or specific version if provided)
     */
    @Query(() => ScenarioVersion, { nullable: true, name: 'getScenarioById' })
    async getScenarioById(
        @Args('scenarioId', { type: () => ID }) scenarioId: string,
        @Args('version', { type: () => String, nullable: true }) version?: string
    ): Promise<ScenarioVersion | null> {
        return this.scenarioVersionService.findLatestByScenarioId(scenarioId, version);
    }

    /**
     * Fetches all scenario versions with dynamic search, filter, and sort
     * @param args Query arguments including pagination, search, filters, and sort
     * @returns A response containing scenario versions and pagination info
     */
    @Query(() => FindAllScenarioVersionsResponse, { name: 'getAllScenarios' })
    async getAllScenarios(@Args() args: FindAllScenarioVersionsArgs, @Context() context: any) {
        const orgID = context.req.headers.orgid ?? '';
        const subOrgId = context.req.headers.suborgid ?? '';
        
        return this.scenarioVersionService.findAllScenarioVersions(args, orgID, subOrgId);
    }

    /**
     * Updates a scenario version with versioning logic
     * @param input Update data containing scenarioId, questionnaire, and name
     * @returns BaseResponse with the updated scenario version
     */
    @Mutation(() => BaseResponse, { name: 'updateScenario' })
    async updateScenario(
        @Args('input') input: UpdateScenarioVersionWithVersioningInput,
        @Context() context?: any
    ): Promise<BaseResponse> {
        try {
            // Step 1: Get existing scenario to compare questionnaire
            const existingScenario = await this.scenarioService.findById(input.scenarioId);
            if (!existingScenario) {
                return {
                    code: 404,
                    message: 'Scenario not found',
                    type: 'ERROR',
                };
            }

            // Step 2: Compare questionnaires
            const existingQuestionnaire = existingScenario.questionnaire || {};
            const newQuestionnaire = input.questionnaire;
            const questionnaireChanged = JSON.stringify(existingQuestionnaire) !== JSON.stringify(newQuestionnaire);

            if (questionnaireChanged) {
                // If questionnaire is DIFFERENT, create new entry in scenario_versions table
                const updatedScenarioVersion = await this.scenarioVersionService.updateWithVersioning(
                    input.scenarioId,
                    input.questionnaire,
                    existingScenario.facilities || [],
                    existingScenario.services || []
                );

                // Also update the scenario table with new questionnaire
                await this.scenarioService.update({
                    id: input.scenarioId,
                    questionnaire: input.questionnaire
                });

                return {
                    code: 200,
                    message: 'Questionnaire changed - New version created and scenario updated',
                    type: 'SUCCESS',
                    data: updatedScenarioVersion.toObject()
                };
            } else {
                // If questionnaire is SAME, only update scenario table (no new version)
                const updatedScenario = await this.scenarioService.update({
                    id: input.scenarioId,
                    questionnaire: input.questionnaire
                });

                return {
                    code: 200,
                    message: 'Questionnaire same - Only scenario updated (no new version)',
                    type: 'SUCCESS',
                    data: updatedScenario.toObject()
                };
            }
        } catch (error) {
            return {
                code: 500,
                message: error.message || 'Internal server error',
                type: 'ERROR',
            };
        }
    }
}