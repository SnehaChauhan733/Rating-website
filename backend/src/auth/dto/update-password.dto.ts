import { IsString, Matches } from 'class-validator';
import { passwordRegex } from '../../users/dto/create-user.dto';

export class UpdatePasswordDto {
  @IsString()
  currentPassword: string;

  @IsString()
  @Matches(passwordRegex, {
    message:
      'Password must be 8-16 chars with at least one uppercase and one special character',
  })
  newPassword: string;
}

