import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Request,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { ArticlesService } from './articles.service';
import { CreateArticleDto } from '../dto/create-article.dto';
import { UpdateArticleDto } from '../dto/update-article.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { PermissionsGuard } from '../auth/guards/permissions.guard';
import { RequirePermission } from '../auth/decorators/require-permission.decorator';
import { User } from '../entities/user.entity';
import { ParseUUIDPipe } from '../common/pipes/parse-uuid.pipe';

@ApiTags('articles')
@Controller('articles')
@UseGuards(JwtAuthGuard, PermissionsGuard)
@ApiBearerAuth()
export class ArticlesController {
  constructor(private readonly articlesService: ArticlesService) {}

  @Post()
  @RequirePermission('canManageArticles')
  @ApiOperation({ summary: 'Criar novo artigo' })
  create(@Body() createArticleDto: CreateArticleDto, @Request() req: { user: Omit<User, 'password'> }) {
    return this.articlesService.create(createArticleDto, req.user as User);
  }

  @Get()
  @RequirePermission('canReadArticles')
  @ApiOperation({ summary: 'Listar todos os artigos' })
  findAll() {
    return this.articlesService.findAll();
  }

  @Get(':id')
  @RequirePermission('canReadArticles')
  @ApiOperation({ summary: 'Buscar artigo por ID' })
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.articlesService.findOne(id);
  }

  @Patch(':id')
  @RequirePermission('canManageArticles')
  @ApiOperation({ summary: 'Atualizar artigo' })
  update(@Param('id', ParseUUIDPipe) id: string, @Body() updateArticleDto: UpdateArticleDto) {
    return this.articlesService.update(id, updateArticleDto);
  }

  @Delete(':id')
  @RequirePermission('canManageArticles')
  @ApiOperation({ summary: 'Excluir artigo' })
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.articlesService.remove(id);
  }
}
