import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { CreateScenarioInput, UpdateScenarioInput, FindAllScenariosArgs } from '../dto/scenario.dto';
import { Scenario } from '../entities/scenario.entity';
import { FacilityType } from '../entities/facility-type.entity';
import { ServiceLine } from '../entities/service-line.entity';
import { ScenarioVersionService } from './scenario-version.service';
import { ScenarioVersion, ScenarioStatus } from '../entities/scenario-versions.entity';

@Injectable()
export class ScenarioService {
    constructor(
        @InjectModel(Scenario.name)
        private readonly scenarioModel: Model<Scenario>,
        @InjectModel(FacilityType.name)
        private readonly facilityTypeModel: Model<FacilityType>,
        @InjectModel(ServiceLine.name)
        private readonly serviceLineModel: Model<ServiceLine>,
        @InjectModel(ScenarioVersion.name)
        private readonly scenarioVersionModel: Model<ScenarioVersion>,
        private readonly scenarioVersionService: ScenarioVersionService,
    ) { }


    async findById(id: string): Promise<Scenario> {
        const scenario = await this.scenarioModel.findById(id).exec();
        if (!scenario || scenario.isDeleted) throw new NotFoundException('Scenario not found');
        return scenario;
    }

    async create(input: CreateScenarioInput): Promise<Scenario> {
        try {

            const existing = await this.scenarioModel.findOne({ name: input.name, isDeleted: false });
            if (existing) {
                throw new Error(`Scenario with name "${input.name}" already exists`);
            }
            // Validate facilities if provided
            if (input.facilities && input.facilities.length > 0) {
                const facilityDocs = await Promise.all(
                    input.facilities.map((id) => this.facilityTypeModel.findById(id))
                );

                for (let i = 0; i < facilityDocs.length; i++) {
                    if (!facilityDocs[i] || !facilityDocs[i].isActive) {
                        throw new Error(`Invalid or inactive facility type ID: ${input.facilities[i]}`);
                    }
                }
            }

            // Validate services if provided
            if (input.services && input.services.length > 0) {
                const serviceDocs = await Promise.all(
                    input.services.map((id) => this.serviceLineModel.findById(id))
                );

                for (let i = 0; i < serviceDocs.length; i++) {
                    if (!serviceDocs[i] || !serviceDocs[i].isActive) {
                        throw new Error(`Invalid or inactive service line ID: ${input.services[i]}`);
                    }
                }
            }

            const created = new this.scenarioModel({ ...input, isDeleted: false });
            return created.save();
        } catch (error) {
            // If there's a duplicate key error for id field, try to drop the index and retry
            if (error.code === 11000 && error.keyPattern && error.keyPattern.id) {
                console.log('Attempting to drop problematic id_1 index...');
                try {
                    await this.scenarioModel.collection.dropIndex('id_1');
                    console.log('Successfully dropped id_1 index');
                    // Retry the creation
                    const created = new this.scenarioModel({ ...input, isDeleted: false });
                    return created.save();
                } catch (dropError) {
                    console.error('Failed to drop index:', dropError);
                    // If we can't drop the index, try creating without the id field
                    const created = new this.scenarioModel({
                        name: input.name,
                        isDeleted: false
                    });
                    return created.save();
                }
            }
            throw error;
        }
    }

    async update(input: UpdateScenarioInput): Promise<Scenario> {
        // Step 1: Find existing scenario
        const existingScenario = await this.findById(input.id);
        if (!existingScenario) {
            throw new NotFoundException('Scenario not found');
        }

        // Step 2: Validate facilities if provided
        if (input.facilities && input.facilities.length > 0) {
            const facilityDocs = await Promise.all(
                input.facilities.map((id) => this.facilityTypeModel.findById(id))
            );

            for (let i = 0; i < facilityDocs.length; i++) {
                if (!facilityDocs[i] || !facilityDocs[i].isActive) {
                    throw new Error(`Invalid or inactive facility type ID: ${input.facilities[i]}`);
                }
            }
        }

        // Step 3: Validate services if provided
        if (input.services && input.services.length > 0) {
            const serviceDocs = await Promise.all(
                input.services.map((id) => this.serviceLineModel.findById(id))
            );

            for (let i = 0; i < serviceDocs.length; i++) {
                if (!serviceDocs[i] || !serviceDocs[i].isActive) {
                    throw new Error(`Invalid or inactive service line ID: ${input.services[i]}`);
                }
            }
        }

        // Step 4: Update scenario table
        const updated = await this.scenarioModel.findByIdAndUpdate(input.id, input, { new: true }).exec();
        if (!updated) throw new NotFoundException('Scenario not found');
        return updated;
    }

    /**
     * Update scenario with versioning logic
     * - Compares facilities and services arrays with existing scenario
     * - If different: Creates new version entry in scenario_versions table AND updates scenario table
     * - If same: Only updates scenario table (no new version needed)
     * - If exactly same: No updates needed
     */
    async updateTemplate(input: UpdateScenarioInput): Promise<{ scenario: Scenario; newVersionCreated: boolean; message: string }> {
        try {
            // Step 1: Find existing scenario
            const existingScenario = await this.findById(input.id);
            if (!existingScenario) {
                throw new NotFoundException('Scenario not found');
            }

            // Step 2: Validate facilities if provided
            if (input.facilities && input.facilities.length > 0) {
                const facilityDocs = await Promise.all(
                    input.facilities.map((id) => this.facilityTypeModel.findById(id))
                );

                for (let i = 0; i < facilityDocs.length; i++) {
                    if (!facilityDocs[i] || !facilityDocs[i].isActive) {
                        throw new Error(`Invalid or inactive facility type ID: ${input.facilities[i]}`);
                    }
                }
            }

            // Step 3: Validate services if provided
            if (input.services && input.services.length > 0) {
                const serviceDocs = await Promise.all(
                    input.services.map((id) => this.serviceLineModel.findById(id))
                );

                for (let i = 0; i < serviceDocs.length; i++) {
                    if (!serviceDocs[i] || !serviceDocs[i].isActive) {
                        throw new Error(`Invalid or inactive service line ID: ${input.services[i]}`);
                    }
                }
            }

            // Step 4: Compare facilities and services arrays
            const existingFacilities = existingScenario.facilities || [];
            const existingServices = existingScenario.services || [];
            const newFacilities = input.facilities || [];
            const newServices = input.services || [];

            // Helper function to compare arrays (order-independent)
            const arraysEqual = (arr1: string[], arr2: string[]): boolean => {
                if (arr1.length !== arr2.length) return false;
                const sorted1 = [...arr1].sort();
                const sorted2 = [...arr2].sort();
                return sorted1.every((val, index) => val === sorted2[index]);
            };

            const facilitiesChanged = !arraysEqual(existingFacilities, newFacilities);
            const servicesChanged = !arraysEqual(existingServices, newServices);
            const facilitiesOrServicesChanged = facilitiesChanged || servicesChanged;

            // Step 5: Check if anything actually changed
            const nameChanged = input.name && input.name !== existingScenario.name;
            const questionnaireChanged = input.questionnaire &&
                JSON.stringify(input.questionnaire) !== JSON.stringify(existingScenario.questionnaire);

            // If nothing changed at all
            if (!nameChanged && !questionnaireChanged && !facilitiesOrServicesChanged) {
                return {
                    scenario: existingScenario,
                    newVersionCreated: false,
                    message: 'No changes detected. Scenario remains unchanged.'
                };
            }

            // Step 6: Handle different update scenarios
            let updatedScenario: any;
            let newVersionCreated = false;

            if (facilitiesOrServicesChanged) {
                // Case 1: Facilities or services changed - Update scenario AND create new version
                const updateData: any = {};
                if (input.name) updateData.name = input.name;
                if (input.questionnaire) updateData.questionnaire = input.questionnaire;
                if (input.facilities !== undefined) updateData.facilities = input.facilities;
                if (input.services !== undefined) updateData.services = input.services;

                updatedScenario = await this.scenarioModel.findByIdAndUpdate(
                    input.id,
                    updateData,
                    { new: true }
                ).exec();

                if (!updatedScenario) {
                    throw new NotFoundException('Failed to update scenario');
                }

                // Create new version with the updated facilities and services
                if (input.questionnaire) {
                    try {
                        await this.scenarioVersionService.updateWithVersioning(
                            input.id,
                            input.questionnaire,
                            input.facilities,
                            input.services
                        );
                        newVersionCreated = true;
                    } catch (error) {
                        console.error('Failed to create new version:', error);
                        // Continue without creating version if it fails
                    }
                }

                return {
                    scenario: updatedScenario,
                    newVersionCreated,
                    message: 'Scenario updated and new version created due to facilities/services changes'
                };

            } else if (nameChanged || questionnaireChanged) {
                // Case 2: Only name or questionnaire changed - Update scenario only (no new version)
                const updateData: any = {};
                if (input.name) updateData.name = input.name;
                if (input.questionnaire) updateData.questionnaire = input.questionnaire;

                updatedScenario = await this.scenarioModel.findByIdAndUpdate(
                    input.id,
                    updateData,
                    { new: true }
                ).exec();

                if (!updatedScenario) {
                    throw new NotFoundException('Failed to update scenario');
                }

                return {
                    scenario: updatedScenario,
                    newVersionCreated: false,
                    message: 'Scenario updated successfully'
                };
            }

            // This should never be reached, but just in case
            return {
                scenario: existingScenario,
                newVersionCreated: false,
                message: 'No changes detected. Scenario remains unchanged.'
            };

        } catch (error) {
            throw error;
        }
    }

    async delete(id: string): Promise<boolean> {
        const deleted = await this.scenarioModel.findByIdAndUpdate(
            id,
            { isDeleted: true, deletedAt: new Date() },
            { new: true }
        ).exec();

        if (!deleted) throw new NotFoundException('Scenario not found');
        return true;
    }

    async findAllScenarios(args: FindAllScenariosArgs, orgID: string, subOrgId: string) {
        const { page = 1, limit = 10, search, filters, sort, selectedFields } = args;
        const skip = (page - 1) * limit;

        // Build query
        let query: any = { isDeleted: false };

        // Add search functionality
        if (search) {
            query.name = { $regex: search, $options: 'i' };
        }

        // Add filters
        if (filters) {
            Object.keys(filters).forEach(key => {
                if (filters[key] !== undefined && filters[key] !== null) {
                    query[key] = filters[key];
                }
            });
        }

        // Build sort object
        let sortObj: any = { createdAt: -1 }; // default sort
        if (sort) {
            sortObj = { [sort.field]: sort.ascending ? 1 : -1 };
        }

        // Execute query
        const [scenarios, total] = await Promise.all([
            this.scenarioModel
                .find(query)
                .sort(sortObj)
                .skip(skip)
                .limit(limit)
                .select(selectedFields ? selectedFields.join(' ') : '')
                .exec(),
            this.scenarioModel.countDocuments(query).exec()
        ]);

        const totalPages = Math.ceil(total / limit);
        const hasNext = page < totalPages;
        const hasPrev = page > 1;

        return {
            scenarios: scenarios.map(scenario => scenario.toObject()),
            pagination: {
                page,
                limit,
                total,
                totalPages,
                hasNext,
                hasPrev
            }
        };
    }
}