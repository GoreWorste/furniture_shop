import { IsInt, IsString, IsOptional, IsNumber } from 'class-validator';

export class UpdateOrderDto {
  @IsOptional()
  @IsInt()
  masterId?: number;

  @IsOptional()
  @IsInt()
  statusId?: number;

  @IsOptional()
  @IsNumber()
  totalCost?: number;

  @IsOptional()
  @IsString()
  furnitureType?: string;

  @IsOptional()
  @IsString()
  defectDesc?: string;
}

