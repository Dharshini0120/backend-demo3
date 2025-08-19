import { HttpStatus, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model,Types } from 'mongoose';
import { CreateRoleInput } from '../dto/role.dto';
import { Role } from '../entities/rolesandpermission.entity';
import { AuthApiResponse } from '../dto/auth.dto';
import { UpdateRoleAndPermissionsInput } from '../dto/roles.dto';
import { Roles,CreateRolesInput,UpdateRoleInput } from '../dto/roles.dto';
import { access } from 'fs';
//import { UpdateRoleandpermissionInput } from '../dto/modules.dto';


@Injectable()
export class RoleService {
  constructor(
    @InjectModel(Role.name) private roleModel: Model<Role>, // Add this line
    
  ) {}

async createRole(input: CreateRoleInput): Promise<AuthApiResponse> {
  try {
    const roleSlugNormalized = input.roleName
  ? input.roleName.replace(/\s+/g, '').toLowerCase()
  : '';

    // Check if role already exists
    const existing = await this.roleModel.findOne({ roleslug: roleSlugNormalized });
    if (existing) {
      return {
        status: 'error',
        message: `Role "${input.roleName}" already exists`,
        statusCode: HttpStatus.CONFLICT,
        error: {
          code: 'ROLE_ALREADY_EXISTS',
          roleSlug: input.roleName,
          timestamp: new Date().toISOString(),
        },
      };
    }

    const roleData: any = {
      roleslug: roleSlugNormalized,
      roleName: input.roleName.trim(),
      description: input.description?.trim() || null,
    };

    const createdRole = new this.roleModel(roleData);
    const saved = await createdRole.save();

    return {
      status: 'success',
      message: 'Role created successfully',
      statusCode: HttpStatus.CREATED,
      data: {
        _id: saved._id.toString(),
        roleName: saved.roleName,
        roleslug: saved.roleslug,
        description: saved.description,
        modules: saved.modules,
      },
    };
  } catch (error) {
    return {
      status: 'error',
      message: 'An unexpected error occurred while creating the role',
      statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
      error: {
        code: 'INTERNAL_ERROR',
        originalError: error instanceof Error ? error.message : String(error),
        timestamp: new Date().toISOString(),
      },
    };
  }
}

async updateRole(input: { roleId: string; roleName?: string; description?: string }): Promise<AuthApiResponse> {
  try {
    const role = await this.roleModel.findById(input.roleId);
    if (!role) {
      return {
        status: 'error',
        message: `Role with ID "${input.roleId}" not found`,
        statusCode: 404,
        error: { code: 'ROLE_NOT_FOUND', roleId: input.roleId, timestamp: new Date().toISOString() }
      };
    }

    // Update roleName and description if provided
    if (input.roleName) {
      role.roleName = input.roleName.trim();
      role.roleslug = input.roleName.replace(/\s+/g, '').toLowerCase();
    }
    if (input.description !== undefined) {
      role.description = input.description.trim();
    }

    role.updatedAt = new Date();
    const updated = await role.save();

    return {
      status: 'success',
      message: 'Role updated successfully',
      statusCode: 200,
      data: {
        _id: updated._id.toString(),
        roleName: updated.roleName,
        roleslug: updated.roleslug,
        description: updated.description,
        modules: updated.modules,
        updatedAt: updated.updatedAt,
      }
    };
  } catch (error) {
    return {
      status: 'error',
      message: 'An unexpected error occurred while updating the role',
      statusCode: 500,
      error: { code: 'INTERNAL_ERROR', originalError: error instanceof Error ? error.message : String(error), timestamp: new Date().toISOString() }
    };
  }
}


async updateRoleAndPermissions(input: {
  roleId: string,
  modules?: {
    name: string;
    slug?: string; // optional, will generate from name if not provided
    permissions: { create?: boolean; view?: boolean; update?: boolean; delete?: boolean };
  }[]
}): Promise<AuthApiResponse> {
  try {
    // Find role by ID
    const role = await this.roleModel.findById(input.roleId);
    if (!role) {
      return {
        status: 'error',
        message: `Role with ID "${input.roleId}" not found`,
        statusCode: 404,
        error: { code: 'ROLE_NOT_FOUND', roleId: input.roleId, timestamp: new Date().toISOString() }
      };
    }

    if (input.modules && input.modules.length > 0) {
      // Normalize modules to match schema
      const normalizedModules = input.modules.map(mod => ({
        name: mod.name,
        slug: mod.slug ? mod.slug.trim() : mod.name.replace(/\s+/g, '').toLowerCase(),
        permissions: {
          create: !!mod.permissions.create,
          view: !!mod.permissions.view,
          update: !!mod.permissions.update,
          delete: !!mod.permissions.delete,
        },
      }));

      role.modules = normalizedModules;
    }

    role.updatedAt = new Date();

    const updated = await role.save();

    return {
      status: 'success',
      message: 'Role and permissions updated successfully',
      statusCode: 200,
      data: {
        _id: updated._id.toString(),
        roleName: updated.roleName,
        roleslug: updated.roleslug,
        description: updated.description,
        modules: updated.modules,
      }
    };
  } catch (error) {
    return {
      status: 'error',
      message: 'An error occurred while updating role and permissions',
      statusCode: 500,
      error: {
        code: 'INTERNAL_ERROR',
        originalError: error instanceof Error ? error.message : String(error),
        timestamp: new Date().toISOString()
      }
    };
  }
}
async listAllRoles(): Promise<AuthApiResponse> {
  try {
    const roles = await this.roleModel.find().lean();

    return {
      status: 'success',
      message: 'Roles fetched successfully',
      statusCode: 200,
      data: roles.map(role => ({
        _id: role._id.toString(),
        roleName: role.roleName,
        roleslug: role.roleslug,
        description: role.description || null,
        modules: role.modules || [],
        createdAt: role.createdAt,
        updatedAt: role.updatedAt,
      }))
    };
  } catch (error) {
    return {
      status: 'error',
      message: 'An unexpected error occurred while fetching roles',
      statusCode: 500,
      error: { code: 'INTERNAL_ERROR', originalError: error instanceof Error ? error.message : String(error), timestamp: new Date().toISOString() }
    };
  }
}

async deleteRole(roleId: string): Promise<AuthApiResponse> {
  try {
    const deleted = await this.roleModel.findByIdAndDelete(roleId);
    if (!deleted) {
      return {
        status: 'error',
        message: `Role with ID "${roleId}" not found`,
        statusCode: 404,
        error: { code: 'ROLE_NOT_FOUND', roleId, timestamp: new Date().toISOString() }
      };
    }

    return {
      status: 'success',
      message: 'Role deleted successfully',
      statusCode: 200,
      data: {
        _id: deleted._id.toString(),
        roleName: deleted.roleName,
        roleslug: deleted.roleslug
      }
    };
  } catch (error) {
    return {
      status: 'error',
      message: 'An unexpected error occurred while deleting the role',
      statusCode: 500,
      error: { code: 'INTERNAL_ERROR', originalError: error instanceof Error ? error.message : String(error), timestamp: new Date().toISOString() }
    };
  }
}

async getRoleBySlugOrName(identifier: string): Promise<AuthApiResponse> {
  try {
    // Normalize input (slug format)
    const normalizedSlug = identifier.replace(/\s+/g, '').toLowerCase();

    // Try to find by roleslug OR roleName (case-insensitive)
    const role = await this.roleModel.findOne({
      $or: [
        { roleslug: normalizedSlug },
        { roleName: { $regex: new RegExp(`^${identifier}$`, 'i') } }
      ]
    }).lean();

    if (!role) {
      return {
        status: 'error',
        message: `Role "${identifier}" not found`,
        statusCode: HttpStatus.NOT_FOUND,
        error: { code: 'ROLE_NOT_FOUND', identifier }
      };
    }

    return {
      status: 'success',
      message: 'Role retrieved successfully',
      statusCode: HttpStatus.OK,
      data: role,
    };
  } catch (error) {
    return {
      status: 'error',
      message: 'Error retrieving role',
      statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
      error: {
        code: 'INTERNAL_ERROR',
        originalError: error instanceof Error ? error.message : String(error),
        timestamp: new Date().toISOString(),
      },
    };
  }
}


// async updateRole(id: string, input: Partial<UpdateRoleInput>): Promise<AuthApiResponse> {
//   try {
//     // Normalize roleName if provided
//     if (input.roleName) {
//       input.roleName = input.roleName.trim();
//     }
//     if (input.description) {
//       input.description = input.description.trim();
//     }

//     // Check if the role exists by id
//     const role = await this.rolesModel.findById(id);
//     if (!role) {
//       return {
//         status: 'error',
//         message: `Role with id "${id}" not found`,
//         statusCode: HttpStatus.NOT_FOUND,
//         error: {
//           code: 'ROLE_NOT_FOUND',
//           roleId: id,
//           timestamp: new Date().toISOString(),
//         },
//       };
//     }

//     // If roleName is updated, check for duplicates (excluding this id)
//     if (input.roleName && input.roleName !== role.roleName) {
//       const duplicate = await this.rolesModel.findOne({
//         roleName: new RegExp(`^${input.roleName.toLowerCase()}$`, 'i'),
//         _id: { $ne: id },
//       });
//       if (duplicate) {
//         return {
//           status: 'error',
//           message: `Role "${input.roleName}" already exists`,
//           statusCode: HttpStatus.CONFLICT,
//           error: {
//             code: 'ROLE_ALREADY_EXISTS',
//             roleName: input.roleName,
//             timestamp: new Date().toISOString(),
//           },
//         };
//       }
//     }

//     // Update the role fields
//     if (input.roleName) role.roleName = input.roleName;
//     if (input.description !== undefined) role.description = input.description;

//     const saved = await role.save();

//     return {
//       status: 'success',
//       message: 'Role updated successfully',
//       statusCode: HttpStatus.OK,
//       data: {
//         _id: saved._id.toString(),
//         roleName: saved.roleName,
//         description: saved.description || null,
//         createdAt: saved.createdAt,
//         updatedAt: saved.updatedAt,
//       },
//     };
//   } catch (error) {
//     return {
//       status: 'error',
//       message: 'An unexpected error occurred while updating the role',
//       statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
//       error: {
//         code: 'INTERNAL_ERROR',
//         originalError: error instanceof Error ? error.message : String(error),
//         timestamp: new Date().toISOString(),
//       },
//     };
//   }
// }
// async deleteRole(id: string): Promise<AuthApiResponse> {
//   try {
//     const deleted = await this.rolesModel.findByIdAndDelete(id);
//     if (!deleted) {
//       return {
//         status: 'error',
//         message: `Role with id "${id}" not found`,
//         statusCode: HttpStatus.NOT_FOUND,
//         error: {
//           code: 'ROLE_NOT_FOUND',
//           roleId: id,
//           timestamp: new Date().toISOString(),
//         },
//       };
//     }

//     return {
//       status: 'success',
//       message: 'Role deleted successfully',
//       statusCode: HttpStatus.OK,
//       data: {
//         _id: deleted._id.toString(),
//         roleName: deleted.roleName,
//       },
//     };
//   } catch (error) {
//     return {
//       status: 'error',
//       message: 'An unexpected error occurred while deleting the role',
//       statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
//       error: {
//         code: 'INTERNAL_ERROR',
//         originalError: error instanceof Error ? error.message : String(error),
//         timestamp: new Date().toISOString(),
//       },
//     };
//   }
// }


// // src/services/role.service.ts
// async getAllRoles(): Promise<AuthApiResponse> {
//   try {
//     const roles = await this.rolesModel.find().sort({ createdAt: -1 }).exec();

//     return {
//       status: 'success',
//       message: 'Roles fetched successfully',
//       statusCode: HttpStatus.OK,
//       data: roles.map(role => ({
//         _id: role._id.toString(),
//         roleName: role.roleName,
//         description: role.description || null,
//         createdAt: role.createdAt,
//         updatedAt: role.updatedAt,
//       })),
//     };
//   } catch (error) {
//     return {
//       status: 'error',
//       message: 'An unexpected error occurred while fetching roles',
//       statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
//       error: {
//         code: 'INTERNAL_ERROR',
//         originalError: error instanceof Error ? error.message : String(error),
//         timestamp: new Date().toISOString(),
//       },
//     };
//   }
// }
// async getAllModules(): Promise<AuthApiResponse> {
//   try {
//     const modules = await this.moduleModel.find().lean();

//     return {
//       status: 'success',
//       message: 'Modules fetched successfully',
//       statusCode: HttpStatus.OK,
//       data: modules.map(mod => ({
//         _id: mod._id.toString(),
//         name: mod.name,
//         description: mod.description || null,
//         createdAt: mod.createdAt,
//         updatedAt: mod.updatedAt,
//       })),
//     };
//   } catch (error) {
//     return {
//       status: 'error',
//       message: 'Failed to fetch modules',
//       statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
//       error: {
//         code: 'INTERNAL_ERROR',
//         originalError: error instanceof Error ? error.message : String(error),
//         timestamp: new Date().toISOString(),
//       },
//     };
//   }
// }
// async updateRoleAndPermissions(input: { roleId: string, description?: string, permissions?: string[] }): Promise<AuthApiResponse> {
//   try {
//     const modulesInDb = await this.moduleModel.find({}, { _id: 1, name: 1 });
//     const moduleMap = new Map(modulesInDb.map(m => [m.name.toLowerCase(), m.id]));

//     // Find role by roleId (_id)
//     const role = await this.roleModel.findOne({ 'roleName._id': input.roleId });;
//     if (!role) {
//       return {
//         status: 'error',
//         message: `Role with ID "${input.roleId}" not found`,
//         statusCode: 404,
//         error: { code: 'ROLE_NOT_FOUND', roleId: input.roleId, timestamp: new Date().toISOString() }
//       };
//     }

//     if (input.description !== undefined) {
//       role.description = input.description.trim();
//     }

// if (input.permissions && input.permissions.length > 0) {
//   // input.permissions = array of permission names (e.g. "Dashboard", "Settings")
  
//   // Convert permission names to module ObjectIds using moduleMap (keyed by lower-case names)
//   const permissionIds = input.permissions
//     .map(name => moduleMap.get(name.toLowerCase()))
//     .filter(Boolean)
//     .map(id =>(typeof id === 'string' ? new Types.ObjectId(id) : id));

// const permissionObjects = permissionIds.map(id => {
//   const module = modulesInDb.find(m => m._id.toString() === id.toString());
//   return { _id: id, name: module?.name || 'Unknown' };
// });

//   //role.permissions = permissionObjects;
// }

//     role.updatedAt = new Date();

//   const updated = await role.save();
// await updated.populate({ path: 'permissions', select: '_id name' });

//     return {
//       status: 'success',
//       message: 'Role and permissions updated successfully',
//       statusCode: 200,
//       data: {
//         _id: updated._id.toString(),
//         roleName: updated.roleName,
//         description: updated.description,
//         permissions: updated.permissions.map(p => ({ _id: p._id.toString(), name: p.name })),
//         updatedAt: updated.updatedAt,
//       }
//     };
//   } catch (error) {
//     return {
//       status: 'error',
//       message: 'An error occurred while updating role and permissions',
//       statusCode: 500,
//       error: {
//         code: 'INTERNAL_ERROR',
//         originalError: error instanceof Error ? error.message : String(error),
//         timestamp: new Date().toISOString()
//       }
//     };
//   }
// }
// async listAllRolesAndPermissions(): Promise<AuthApiResponse> {
//   try {
//     const roles = await this.roleModel.find().populate({ path: 'permissions', select: '_id name' });

//     const data = roles.map(role => ({
//       _id: role._id.toString(),
//       roleName: role.roleName,
//       description: role.description,
//       permissions: role.permissions.map(p => ({ _id: p._id.toString(), name: p.name })),
//       updatedAt: role.updatedAt,
//     }));

//     return {
//       status: 'success',
//       message: 'All roles and permissions fetched successfully',
//       statusCode: 200,
//       data,
//     };
//   } catch (error) {
//     return {
//       status: 'error',
//       message: 'An error occurred while fetching all roles and permissions',
//       statusCode: 500,
//       error: {
//         code: 'INTERNAL_ERROR',
//         originalError: error instanceof Error ? error.message : String(error),
//         timestamp: new Date().toISOString(),
//       },
//     };
//   }
// }

// async getRoleAndPermissions(roleName: string): Promise<AuthApiResponse> {
//   try {
//     // Find role by roleName string (case-insensitive)
//     const role = await this.roleModel.findOne({ 'roleName.name': roleName })
//   .populate({ path: 'permissions', select: '_id name' });

//     if (!role) {
//       return {
//         status: 'error',
//         message: `Role with name "${roleName}" not found`,
//         statusCode: 404,
//         error: { code: 'ROLE_NOT_FOUND', roleName, timestamp: new Date().toISOString() }
//       };
//     }

//     return {
//       status: 'success',
//       message: 'Role and permissions fetched successfully',
//       statusCode: 200,
//       data: {
//         _id: role._id.toString(),
//         roleName: role.roleName,
//         description: role.description,
//         permissions: role.permissions.map(p => ({ _id: p._id.toString(), name: p.name })),
//         updatedAt: role.updatedAt,
//       }
//     };
//   } catch (error) {
//     return {
//       status: 'error',
//       message: 'An error occurred while fetching role and permissions',
//       statusCode: 500,
//       error: {
//         code: 'INTERNAL_ERROR',
//         originalError: error instanceof Error ? error.message : String(error),
//         timestamp: new Date().toISOString()
//       }
//     };
//   }
// }


}
