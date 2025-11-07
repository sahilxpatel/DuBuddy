export type FieldType = 'string' | 'number' | 'boolean' | 'date' | 'json' | 'relation';

export interface FieldDefinition {
  name: string;
  type: FieldType;
  required?: boolean;
  unique?: boolean;
  default?: any;
  relation?: {
    model: string; // target model name
    field?: string; // referenced field on target (default: id)
  };
}

export type Role = 'Admin' | 'Manager' | 'Viewer' | string;

export type Permission = 'create' | 'read' | 'update' | 'delete' | 'all';

export interface ModelDefinition {
  name: string; // PascalCase model name (e.g., Product)
  tableName?: string; // optional, default pluralized lowercase
  fields: FieldDefinition[];
  ownerField?: string; // e.g. 'ownerId'
  rbac: Record<Role, Permission[]>; // e.g., { Admin: ['all'], Manager: ['create','read','update'], Viewer: ['read'] }
  version?: number; // optional integer for versioning
}

export interface JwtUser {
  id: string | number;
  role: Role;
}

export type Action = 'create' | 'read' | 'update' | 'delete';
