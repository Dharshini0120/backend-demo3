import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { CreateScenarioVerInput, FindAllScenarioVersionsArgs } from '../dto/scenario-version.dto';
import { ScenarioVersion, ScenarioStatus } from '../entities/scenario-versions.entity';

@Injectable()
export class ScenarioVersionService {
  constructor(
    @InjectModel(ScenarioVersion.name)
    private readonly scenarioVersionModel: Model<ScenarioVersion>,
  ) {}

   async create(input: CreateScenarioVerInput): Promise<ScenarioVersion> {
    const created = new this.scenarioVersionModel(input );
    return created.save();
  }

  async findLatestWithActiveScenarios(): Promise<ScenarioVersion[]> {
  return this.scenarioVersionModel
    .find({ isLatest: true })
    .populate({
      path: 'scenario',
      match: { isDeleted: false }, // Only populate if scenario is not deleted
    })
    .exec();
}

  async findLatestByScenarioId(scenarioId: string, version?: string): Promise<ScenarioVersion | null> {
    // Build query based on whether version is specified
    let query: any = { 
      scenario: scenarioId, 
      deletedAt: null 
    };

    // If version is specified, find that specific version
    // If no version specified, find the latest version
    if (version) {
      query.version = version;
    } else {
      query.isLatest = true;
    }

    const result = await this.scenarioVersionModel
      .findOne(query)
      .populate({
        path: 'scenario',
        match: { isDeleted: false } // Only populate if scenario is not deleted
      })
      .exec();
    
    // If scenario is not populated (deleted), return null
    if (!result || !result.scenario) {
      return null;
    }

    // Get all versions for this scenario
    const allVersions = await this.scenarioVersionModel
      .find({ 
        scenario: scenarioId, 
        deletedAt: null 
      })
      .select('version')
      .sort({ version: 1 }) // Sort by version ascending
      .exec();

    // Extract version strings and add to result
    const versions = allVersions.map(v => v.version);
    
    // Add versions array to the result
    const resultWithVersions = result.toObject();
    resultWithVersions.versions = versions;
    console.log('resultWithVersions', resultWithVersions);
    return resultWithVersions;
  }

  async findAllScenarioVersions(args: FindAllScenarioVersionsArgs, orgID: string, subOrgId: string) {
    const { page = 1, limit = 10, search, filters, sort, selectedFields } = args;
    const skip = (page - 1) * limit;

    // Build query - default to only latest versions that are not deleted
    let query: any = { 
      deletedAt: null,
      isLatest: true // Only get latest versions by default
    };

    // Add search functionality - search in version field and scenario name
    if (search) {
      query.$or = [
        { version: { $regex: search, $options: 'i' } },
        { status: { $regex: search, $options: 'i' } }
      ];
    }

    // Add filters if provided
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

    // Execute query with populate
    const [scenarioVersions, total] = await Promise.all([
      this.scenarioVersionModel
        .find(query)
        .populate({
          path: 'scenario',
          match: { isDeleted: false } // Only populate if scenario is not deleted
        })
        .sort(sortObj)
        .skip(skip)
        .limit(limit)
        .select(selectedFields ? selectedFields.join(' ') : '')
        .exec(),
      this.scenarioVersionModel.countDocuments(query).exec()
    ]);

    // Filter out results where scenario is not populated (deleted)
    const filteredVersions = scenarioVersions.filter(version => version.scenario);

    const totalPages = Math.ceil(total / limit);
    const hasNext = page < totalPages;
    const hasPrev = page > 1;

    return {
      scenarioVersions: filteredVersions.map(version => version.toObject()),
      pagination: {
        page,
        limit,
        total: filteredVersions.length,
        totalPages,
        hasNext,
        hasPrev
      }
    };
  }

  async updateWithVersioning(
    scenarioId: string,
    questionnaire: Record<string, any>,
    facilities?: string[],
    services?: string[]
  ): Promise<ScenarioVersion> {
    // Find the current latest version
    const currentLatest = await this.findLatestByScenarioId(scenarioId);

    if (!currentLatest) {
      throw new NotFoundException('No active scenario version found for this scenario');
    }

    // Extract version number and increment it
    const currentVersion = currentLatest.version;
    const versionNumber = parseInt(currentVersion.replace('V', ''));
    const newVersion = `V${versionNumber + 1}`;

    // Update the current latest version to inactive
    await this.scenarioVersionModel.findByIdAndUpdate(
      currentLatest._id,
      {
        isLatest: false,
        status: ScenarioStatus.INACTIVE
      }
    );

    // Create new version with facilities and services
    const versionData: any = {
      scenario: scenarioId,
      questionnaire,
      version: newVersion,
      status: ScenarioStatus.ACTIVE,
      isLatest: true
    };

    // Add facilities and services if provided
    if (facilities !== undefined) versionData.facilities = facilities;
    if (services !== undefined) versionData.services = services;

    const newScenarioVersion = new this.scenarioVersionModel(versionData);

    return newScenarioVersion.save();
  }
}