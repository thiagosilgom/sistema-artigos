import { IsString, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateArticleDto {
  @ApiProperty({ example: 'Título do Artigo' })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiProperty({ example: 'Conteúdo do artigo aqui...' })
  @IsString()
  @IsNotEmpty()
  content: string;
}
