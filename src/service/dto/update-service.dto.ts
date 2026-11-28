import { PartialType } from '@nestjs/swagger';
import { CreateServiceDto } from './create-service.dto';

import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsArray, IsOptional, IsString, MaxLength, ValidateNested } from 'class-validator';

/** Un téléphone fixe (flotte) du service : numéro et libellé facultatif. */
export class TelephoneServiceDto {
  @IsString()
  @MaxLength(30)
  numero: string;

  @IsOptional()
  @IsString()
  @MaxLength(80)
  libelle?: string;
}

export class UpdateServiceDto extends PartialType(CreateServiceDto) {
  @ApiPropertyOptional({ type: [TelephoneServiceDto], example: [{ numero: '034 00 000 00', libelle: 'Salle de soins' }] })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => TelephoneServiceDto)
  telephones?: TelephoneServiceDto[];
}
