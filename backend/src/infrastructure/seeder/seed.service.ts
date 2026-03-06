import { Injectable, OnApplicationBootstrap } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import * as bcrypt from 'bcrypt';
import { User, UserRole } from 'src/domain/entities/user.entity';

@Injectable()
export class SeedService implements OnApplicationBootstrap {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  async onApplicationBootstrap() {
    await this.seedAdmin();
  }

  async seedAdmin() {
    const admin = await this.userRepository.findOne({
      where: { role: UserRole.ADMIN },
    });

    if (admin) {
      console.log('Admin already exists');
      return;
    }

    const hashedPassword = await bcrypt.hash('admin123', 10);

    const newAdmin = this.userRepository.create({
      name: 'Admin',
      email: 'admin@kanban.com',
      password: hashedPassword,
      role: UserRole.ADMIN,
    });

    await this.userRepository.save(newAdmin);

    console.log('Admin user created');
  }
}
