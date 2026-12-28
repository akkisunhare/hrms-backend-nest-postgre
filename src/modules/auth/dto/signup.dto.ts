import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsString, Matches, MinLength } from 'class-validator';

export class SignupDto {
  @ApiProperty({
    example: 'admin@emossy.com',
    description: 'Unique work email address of the HR admin / user',
  })
  @IsEmail({}, { message: 'Please provide a valid email address' })
  email!: string;

  @ApiProperty({
    example: 'SecurePass123',
    description: 'Password with at least 8 characters, containing at least 1 letter and 1 number',
  })
  @IsString()
  @MinLength(8, { message: 'Password must be at least 8 characters long' })
  @Matches(/^(?=.*[A-Za-z])(?=.*\d).+$/, {
    message: 'Password must contain at least one letter and one number',
  })
  password!: string;

  @ApiProperty({
    example: 'John Doe',
    description: 'Full name of the user',
  })
  @IsString()
  @MinLength(2, { message: 'Name must be at least 2 characters long' })
  name!: string;

  @ApiProperty({
    example: 'Emossy Technologies',
    description: 'Name of the organization to be created on first signup',
  })
  @IsString()
  @MinLength(2, { message: 'Organization name must be at least 2 characters long' })
  organizationName!: string;
}

