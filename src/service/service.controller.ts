import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
  Req,
  ForbiddenException,
} from '@nestjs/common';

import {
  ApiBearerAuth,
  ApiBody,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';

import { AdminGuard } from '../common/guards/admin.guard';
import { DeveloppeurGuard } from '../common/guards/developpeur.guard';
import { ServiceService } from './service.service';

import { CreateServiceDto } from './dto/create-service.dto';
import { UpdateServiceDto } from './dto/update-service.dto';

@ApiBearerAuth('access-token')
@ApiTags('Services')
@Controller('services')
export class ServiceController {
  constructor(private readonly serviceService: ServiceService) {}

  @Post()
  @UseGuards(DeveloppeurGuard)
  @ApiOperation({
    summary: 'Créer un service',
  })
  @ApiBody({
    type: CreateServiceDto,
  })
  @ApiResponse({
    status: 201,
    description: 'Service créé avec succès',
  })
  create(@Body() dto: CreateServiceDto) {
    return this.serviceService.create(dto);
  }

  @Get()
  @ApiOperation({
    summary: 'Lister les services',
  })
  findAll(@Query('chuId') chuId?: string) {
    return this.serviceService.findAll(chuId);
  }

  @Get(':id')
  @ApiOperation({
    summary: 'Afficher un service',
  })
  findOne(@Param('id') id: string) {
    return this.serviceService.findOne(id);
  }

  @Patch(':id')
  @UseGuards(AdminGuard)
  @ApiOperation({
    summary: 'Modifier un service',
  })
  @ApiBody({
    type: UpdateServiceDto,
  })
  update(@Param('id') id: string, @Body() dto: UpdateServiceDto, @Req() req: { user?: any }) {
    // Nom, adresse, type et activation relient les services entre eux : un
    // administrateur ne règle que les numéros de téléphone.
    const agent = req.user;
    const estCompte = Array.isArray(agent?.services) && agent.services.length > 0 && agent.role !== 'SERVICE';
    const interdits = Object.entries(dto).some(([champ, valeur]) => champ !== 'telephones' && valeur !== undefined);
    if (estCompte && interdits) {
      throw new ForbiddenException('Réservé aux développeurs de la plateforme : seuls les téléphones sont modifiables');
    }
    return this.serviceService.update(id, dto);
  }

  @Delete(':id')
  @UseGuards(DeveloppeurGuard)
  @ApiOperation({
    summary: 'Supprimer un service',
  })
  remove(@Param('id') id: string) {
    return this.serviceService.remove(id);
  }
}
