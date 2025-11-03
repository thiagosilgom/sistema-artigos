import { DataSource } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User } from '../entities/user.entity';
import { Permission } from '../entities/permission.entity';

const ROOT_USER_EMAIL = 'admin@example.com';
const ROOT_USER_PASSWORD = 'admin123';
const ROOT_USER_NAME = 'Administrador';
const ADMIN_PERMISSION_NAME = 'admin';

export async function seedDatabase(dataSource: DataSource) {
  try {
    const userRepository = dataSource.getRepository(User);
    const permissionRepository = dataSource.getRepository(Permission);

    const adminPermission = await permissionRepository.findOne({
      where: { name: ADMIN_PERMISSION_NAME },
    });

    if (!adminPermission) {
      console.log('Permissões não encontradas. Execute a migration primeiro.');
      return;
    }

    const existingRoot = await userRepository.findOne({
      where: { email: ROOT_USER_EMAIL },
      relations: ['permission'],
    });

    if (!existingRoot) {
      const hashedPassword = await bcrypt.hash(ROOT_USER_PASSWORD, 10);
      const rootUser = userRepository.create({
        name: ROOT_USER_NAME,
        email: ROOT_USER_EMAIL,
        password: hashedPassword,
        permission: adminPermission,
      });

      await userRepository.save(rootUser);
      console.log('Usuário root criado com sucesso!');
      console.log(`Email: ${ROOT_USER_EMAIL}`);
      console.log(`Senha: ${ROOT_USER_PASSWORD}`);
    } else {
      console.log('Usuário root já existe.');
    }
  } catch (error) {
    console.error('Error seeding database:', error);
    throw error;
  }
}
