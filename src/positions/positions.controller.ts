import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Param,
  Body,
  UseGuards,
  Req
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { PositionsService } from './positions.service';
import { CreatePositionDto } from './dto/create-position.dto';
import { RequestWithUser } from '../auth/request-with-user.interface';
@Controller('positions')
export class PositionsController {
  constructor(private readonly positionsService: PositionsService) {}

  // Get all positions
  @UseGuards(JwtAuthGuard)
  @Get()
  async getAll(@Req() req: RequestWithUser) {
    console.log('Authenticated user:', req.user);
    return this.positionsService.getAllPositions();
  }

  // Create position
  @UseGuards(JwtAuthGuard)
  @Post()
  async create(@Body() body: CreatePositionDto, @Req() req: RequestWithUser) {
    const { position_code, position_name } = body;
    return this.positionsService.createPosition(
      position_code,
      position_name,
      req.user.id, // ✅ TypeScript knows req.user is defined
    );
  }

  // Update position
  @UseGuards(JwtAuthGuard)
  @Put(':id')
  async update(
    @Param('id') id: number,
    @Body() body: CreatePositionDto
  ) {
    const { position_code, position_name } = body;
    return this.positionsService.updatePosition(id, position_code, position_name);
  }

  // Delete position
  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  async delete(@Param('id') id: number) {
    return this.positionsService.deletePosition(id);
  }
}
