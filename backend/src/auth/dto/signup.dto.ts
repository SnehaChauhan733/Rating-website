import { IsEmail, IsString, Length, Matches, MaxLength } from 'class-validator';
import { passwordRegex } from '../../users/dto/create-user.dto';

export class SignupDto {
  @IsString()
  @Length(20, 60)
  name: string;

  @IsEmail()
  email: string;

  @IsString()
  @MaxLength(400)
  address: string;

  @IsString()
  @Matches(passwordRegex, {
    message:
      'Password must be 8-16 chars with at least one uppercase and one special character',
  })
  password: string;
}

