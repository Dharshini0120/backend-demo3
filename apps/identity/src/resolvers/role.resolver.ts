import { Resolver, Mutation, Args, Query, ID } from '@nestjs/graphql';
import { RoleService } from '../services/role.service';
import { CreateRolesInput, UpdateRoleInput } from '../dto/roles.dto';
import { AuthApiResponse } from '../dto/auth.dto';
import { CreateRoleInput, UpdateRolePermissionsInput } from '../dto/role.dto';
//import { UpdateRoleandpermissionInput } from '../dto/modules.dto';

@Resolver()
export class RoleResolver {
  constructor(private readonly roleService: RoleService,) { }

  @Mutation(() => AuthApiResponse)
  async createRole(
    @Args('input') input: CreateRoleInput
  ): Promise<AuthApiResponse> {
    return this.roleService.createRole(input);
  }

  @Mutation(() => AuthApiResponse)
  async updateRoleAndPermissions(
    @Args('input') input: UpdateRolePermissionsInput,
  ): Promise<AuthApiResponse> {
    return this.roleService.updateRoleAndPermissions({
      roleId: input.roleId,
      modules: input.modules,
    });
  }

  @Mutation(() => AuthApiResponse)
  async updateRole(
    @Args('input') input: UpdateRoleInput
  ): Promise<AuthApiResponse> {
    return this.roleService.updateRole(input);
  }

  @Query(() => AuthApiResponse)
  async listAllRoles(): Promise<AuthApiResponse> {
    return this.roleService.listAllRoles();
  }

  @Mutation(() => AuthApiResponse)
  async deleteRole(
    @Args('roleId') roleId: string
  ): Promise<AuthApiResponse> {
    return this.roleService.deleteRole(roleId);
  }

  @Query(() => AuthApiResponse)
  async getRole(
    @Args('identifier') identifier: string
  ): Promise<AuthApiResponse> {
    return this.roleService.getRoleBySlugOrName(identifier);
  }

  //  @Mutation(() => AuthApiResponse, { name: 'createRole' })
  // async createRole(@Args('input') input: CreateRolesInput): Promise<AuthApiResponse> {
  //   return this.roleService.createRole(input);
  // }
  //   @Mutation(() => AuthApiResponse, { name: 'updateRole' })
  //   async updateRole(
  //     @Args('id') id: string,
  //     @Args('input') input: UpdateRoleInput,
  //   ): Promise<AuthApiResponse> {
  //     return this.roleService.updateRole(id, input);
  //   }

  //   @Mutation(() => AuthApiResponse, { name: 'deleteRole' })
  //   async deleteRole(@Args('id') id: string): Promise<AuthApiResponse> {
  //     return this.roleService.deleteRole(id);
  //   }
  // @Mutation(() => AuthApiResponse, { name: 'updateRoleAndPermissionsById' })
  // async updateRoleAndPermissionsById(
  //   @Args('roleId') roleId: string,
  //   @Args('description', { nullable: true }) description?: string,
  //   @Args('permissions', { type: () => [String], nullable: true }) permissions?: string[],
  // ): Promise<AuthApiResponse> {
  //   return this.roleService.updateRoleAndPermissions({ roleId, description, permissions });
  // }
  //  @Query(() => AuthApiResponse, { name: 'listAllRolesAndPermissions' })
  //   async listAllRolesAndPermissions(): Promise<AuthApiResponse> {
  //     return this.roleService.listAllRolesAndPermissions();
  //   }

  // @Query(() => AuthApiResponse, { name: 'getRoleAndPermissions' })
  // async getRoleAndPermissions(
  //   @Args('roleName', { type: () => String }) roleName: string
  // ): Promise<AuthApiResponse> {
  //   return this.roleService.getRoleAndPermissions(roleName);
  // }
  // @Query(() => AuthApiResponse, { name: 'getAllRoles' })
  // async getAllRoles(): Promise<AuthApiResponse> {
  //   return this.roleService.getAllRoles();
  // }
  //    @Query(() => AuthApiResponse, { name: 'getAllModules' })
  //   async getAllModules(): Promise<AuthApiResponse> {
  //     return this.roleService.getAllModules();
  //   }
}
