import { IsEnum, IsNumber, IsOptional, IsString } from "class-validator";
import { SlideLayout } from "src/entities/enums/slide-layout.enum";

export class CreateSlideDto {

    @IsOptional()
    @IsString()
    title?: string;

    @IsOptional()
    @IsString()
    content?: string;

    @IsOptional()
    @IsEnum(SlideLayout)
    layout?: SlideLayout;

    @IsOptional()
    @IsString()
    imageUrl?: string;

    @IsOptional()
    @IsString()
    backgroundUrl?: string;

    @IsNumber()
    presentationId: string;
}