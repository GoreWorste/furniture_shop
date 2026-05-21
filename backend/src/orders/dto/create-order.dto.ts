import { IsInt, IsString, IsOptional, IsDateString } from 'class-validator';

export class CreateOrderDto {
  @IsInt()
  clientId: number;

  @IsString()
  furnitureType: string;

  @IsString()
  defectDesc: string;

  @IsOptional()
  @IsDateString()
  desiredDate?: string;
}

