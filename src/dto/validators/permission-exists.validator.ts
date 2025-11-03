import {
  ValidatorConstraint,
  ValidatorConstraintInterface,
  ValidationArguments,
  registerDecorator,
  ValidationOptions,
} from 'class-validator';
import { DataSource } from 'typeorm';
import { Permission } from '../../entities/permission.entity';

let dataSource: DataSource;

export function setDataSource(ds: DataSource) {
  dataSource = ds;
}

@ValidatorConstraint({ name: 'PermissionExists', async: true })
export class PermissionExistsConstraint implements ValidatorConstraintInterface {
  async validate(
    permissionName: string,
    args: ValidationArguments,
  ): Promise<boolean> {
    if (!permissionName || typeof permissionName !== 'string') {
      return false;
    }

    if (!dataSource) {
      return false;
    }

    try {
      const permissionRepository = dataSource.getRepository(Permission);
      const permission = await permissionRepository.findOne({
        where: { name: permissionName },
      });

      return !!permission;
    } catch {
      return false;
    }
  }

  defaultMessage(args: ValidationArguments): string {
    return 'Permissão inválida';
  }
}

export function PermissionExists(validationOptions?: ValidationOptions) {
  return function (object: object, propertyName: string) {
    registerDecorator({
      target: object.constructor,
      propertyName: propertyName,
      options: validationOptions,
      constraints: [],
      validator: PermissionExistsConstraint,
    });
  };
}
