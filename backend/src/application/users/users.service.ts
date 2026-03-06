import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Not } from 'typeorm';
import { User } from 'src/domain/entities/user.entity';
import { UserRole } from 'src/domain/entities/user.entity';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
  ) {}

  async getAllUsers() {
    return this.userRepo.find({
      where: {
        role: Not(UserRole.ADMIN),
      },
      select: ['id', 'name', 'email', 'role'],
    });
  }
}
