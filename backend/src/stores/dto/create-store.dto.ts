import {
  IsEmail,
  IsOptional,
  IsString,
  Length,
  MaxLength,
  IsUUID,
} from 'class-validator';

export class CreateStoreDto {
  @IsString()
  @Length(20, 60)
  name: string;

  @IsEmail()
  email: string;

  @IsString()
  @MaxLength(400)
  address: string;

  @IsUUID()
  @IsOptional()
  ownerId?: string;
}

