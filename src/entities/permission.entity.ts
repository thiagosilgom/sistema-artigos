import { Entity, Column, PrimaryColumn, OneToMany } from 'typeorm';
import { User } from './user.entity';

@Entity('permissions')
export class Permission {
  @PrimaryColumn()
  name: string;

  @Column()
  description: string;

  @Column({ default: false })
  canManageUsers: boolean;

  @Column({ default: false })
  canReadUsers: boolean;

  @Column({ default: false })
  canManageArticles: boolean;

  @Column({ default: false })
  canReadArticles: boolean;

  @OneToMany(() => User, (user) => user.permission)
  users: User[];
}
