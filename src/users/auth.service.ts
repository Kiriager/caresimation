import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { promisify } from 'util';
import { randomBytes, scrypt as scrypt_ } from 'crypto';

const scrypt = promisify(scrypt_);

@Injectable()
export class AuthService {
  private static readonly SALT_BYTES = 8;
  private static readonly HASH_BYTES = 32;

  constructor(private usersService: UsersService) {}

  async signup(email: string, password: string) {
    const users = await this.usersService.find(email);

    if (users.length) {
      throw new BadRequestException('Email in use');
    }

    const salt = randomBytes(AuthService.SALT_BYTES).toString('hex');
    const hash = (await scrypt(
      password,
      salt,
      AuthService.HASH_BYTES,
    )) as Buffer;

    const result = salt + '.' + hash.toString('hex');
    const user = this.usersService.create(email, result);

    return user;
  }

  async signin(email: string, password: string) {
    const [user] = await this.usersService.find(email);

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const [salt, storedHash] = user.password.split('.');

    const hash = (await scrypt(
      password,
      salt,
      AuthService.HASH_BYTES,
    )) as Buffer;

    if (storedHash !== hash.toString('hex')) {
      throw new BadRequestException('Bad password');
    }

    return user;
  }
}
