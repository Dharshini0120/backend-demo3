import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { GraphQLModule } from '@nestjs/graphql';
import { ApolloDriver, ApolloDriverConfig } from '@nestjs/apollo';
import { join } from 'path';

// External Modules
import { DatabaseModule } from '@app/db';
import { EmailModule } from '@app/email';

// Entities & Schemas
import { User, UserSchema } from './entities/user.entity';
import { AdminUser, AdminUserSchema } from './entities/adminuser.entity';
import { FacilityType, FacilityTypeSchema } from './entities/facility-type.entity';
import { ServiceLine, ServiceLineSchema } from './entities/service-line.entity';
import { FacilityService, FacilityServiceSchema } from './entities/facility-service.entity';
import { Role,RoleSchema } from './entities/rolesandpermission.entity';

// Services
import { AuthService } from './services/auth.service';
import { SeedService } from './services/seed.service';
import { AdminService } from './services/user.service';
import { RoleService } from './services/role.service'; // ✅ Make sure RoleService is created
import { FacilityTypeService } from './services/facility-type.service';
import { ServiceLineService } from './services/service-line.service';
import { FacilityServiceService } from './services/facility-service.service';

// Resolvers
import { AuthResolver } from './resolvers/auth.resolver';
import { UserResolver } from './resolvers/user.resolver';
import { RoleResolver } from './resolvers/role.resolver';
import { FacilityTypeResolver } from './resolvers/facility-type.resolver';
import { ServiceLineResolver } from './resolvers/service-line.resolver';
import { FacilityServiceResolver } from './resolvers/facility-service.resolver';

// Controllers
import { AuthController } from './controllers/auth.controller';

// Guards & Strategies
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { JwtStrategy } from './strategies/jwt.strategy';
import { ScenarioVersion, ScenarioVersionSchema } from './entities/scenario-versions.entity';
import { Scenario, ScenarioSchema } from './entities/scenario.entity';
import { ScenarioVersionResolver } from './resolvers/scenario-version.resolver';
import { ScenarioResolver } from './resolvers/scenario.resolver';
import { ScenarioVersionService } from './services/scenario-version.service';
import { ScenarioService } from './services/scenario.service';
import { Mapping, MappingSchema } from './entities/mapping.entity';
import { MappingService } from './services/mapping.service';
import { MappingResolver } from './resolvers/mapping.resolver';




@Module({
  imports: [
    DatabaseModule,
    EmailModule,
    PassportModule,
    GraphQLModule.forRoot<ApolloDriverConfig>({
      driver: ApolloDriver,
      autoSchemaFile: join(process.cwd(), 'src/schema.gql'),
      sortSchema: true,
      playground: true,
      introspection: true,
      context: ({ req }) => ({ req }),
    }),
    MongooseModule.forFeature([
      { name: User.name, schema: UserSchema },
      { name: AdminUser.name, schema: AdminUserSchema },
      { name: FacilityType.name, schema: FacilityTypeSchema },
      { name: ServiceLine.name, schema: ServiceLineSchema },
      { name: FacilityService.name, schema: FacilityServiceSchema },
      { name: Role.name, schema: RoleSchema },
      { name: ScenarioVersion.name, schema: ScenarioVersionSchema },
      {name: Scenario.name, schema: ScenarioSchema},
      {name: Mapping.name, schema: MappingSchema},
    ]),
    JwtModule.register({
      secret: process.env.JWT_SECRET || 'healthcare-assessment-secret',
      signOptions: { expiresIn: '24h' },
    }),
  ],
  providers: [
    AuthService,
    SeedService,
    RoleService, // ✅ Required for RoleResolver
    FacilityTypeService,
    ServiceLineService,
    FacilityServiceService,
    AuthResolver,
    UserResolver,
    RoleResolver,
    FacilityTypeResolver,
    ServiceLineResolver,
    FacilityServiceResolver,
    JwtStrategy,
    JwtAuthGuard,
    AdminService,
    ScenarioResolver,
    ScenarioService,
    ScenarioVersionService,
    ScenarioVersionResolver,
    MappingService,
    MappingResolver,
  ],
  controllers: [AuthController],
  exports: [AuthService, SeedService, AdminService, ScenarioService, ScenarioVersionService, FacilityTypeService, ServiceLineService, FacilityServiceService, MappingService],
})
export class IdentityAppModule { }
