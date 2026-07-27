import { IsOptional, IsString } from "class-validator";

export class CreateSlideDto {

    @IsOptional()
    @IsString()
    title?: string;

    @IsOptional()
    @IsString()
    content?: string;

    @IsOptional()
    @IsString()
    imageUrl?: string;

    @IsOptional()
    @IsString()
    background?: string;
}