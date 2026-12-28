import {
  ConflictException,
  Injectable,
  InternalServerErrorException,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { RoleScope } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { PrismaService } from '../../prisma/prisma.service.js';
import { UsersService } from '../users/users.service.js';
import { LoginDto } from './dto/login.dto.js';
import { SignupDto } from './dto/signup.dto.js';

export interface AuthResponse {
  accessToken: string;
  user: {
    id: string;
    email: string;
    name: string;
  };
  organization: {
    id: string;
    name: string;
    role: string;
  };
}

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
  ) {}

  private slugify(text: string): string {
    const slug = text
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
    return slug || 'org';
  }

  private async generateUniqueSlug(orgName: string): Promise<string> {
    const baseSlug = this.slugify(orgName);
    let slug = baseSlug;

    while (true) {
      const existing = await this.prisma.organization.findUnique({
        where: { slug },
      });
      if (!existing) {
        break;
      }
      const randomSuffix = Math.random().toString(36).substring(2, 7);
      slug = `${baseSlug}-${randomSuffix}`;
    }

    return slug;
  }

  async signup(dto: SignupDto): Promise<AuthResponse> {
    const existingUser = await this.usersService.findByEmail(dto.email);
    if (existingUser) {
      // Production rule: Generic message to prevent email enumeration attacks
      throw new ConflictException('Registration failed. Please try again.');
    }

    const hashedPassword = await bcrypt.hash(dto.password, 12);
    const slug = await this.generateUniqueSlug(dto.organizationName);

    const { user, organization, membership } = await this.prisma.$transaction(
      async (tx) => {
        const hrRole = await tx.role.findFirst({
          where: {
            code: 'HR',
            scope: RoleScope.ORGANIZATION,
            isActive: true,
          },
        });

        if (!hrRole) {
          throw new InternalServerErrorException(
            'Default HR role is not configured',
          );
        }

        const org = await tx.organization.create({
          data: {
            name: dto.organizationName,
            slug,
          },
        });

        const newUser = await tx.user.create({
          data: {
            email: dto.email,
            password: hashedPassword,
            name: dto.name,
          },
        });

        const newMembership = await tx.membership.create({
          data: {
            userId: newUser.id,
            organizationId: org.id,
            roleId: hrRole.id,
          },
          include: {
            role: true,
          },
        });

        return { user: newUser, organization: org, membership: newMembership };
      },
    );

    const payload = {
      sub: user.id,
      email: user.email,
      orgId: organization.id,
      role: membership.role.code,
    };

    const accessToken = await this.jwtService.signAsync(payload);

    return {
      accessToken,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
      },
      organization: {
        id: organization.id,
        name: organization.name,
        role: membership.role.code,
      },
    };
  }

  async login(dto: LoginDto): Promise<AuthResponse> {
    const user = await this.prisma.user.findUnique({
      where: { email: dto.email },
      include: {
        memberships: {
          include: {
            organization: true,
            role: true,
          },
        },
      },
    });

    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const isPasswordValid = await bcrypt.compare(dto.password, user.password);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const membership = user.memberships[0];
    if (!membership) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const payload = {
      sub: user.id,
      email: user.email,
      orgId: membership.organizationId,
      role: membership.role.code,
    };

    const accessToken = await this.jwtService.signAsync(payload);

    return {
      accessToken,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
      },
      organization: {
        id: membership.organization.id,
        name: membership.organization.name,
        role: membership.role.code,
      },
    };
  }
}

