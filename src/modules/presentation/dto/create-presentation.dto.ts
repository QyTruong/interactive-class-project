import { IsOptional, IsString, MaxLength } from "class-validator";


export class CreatePresentationDto {
    @IsString()
    @MaxLength(255)
    title: string;

    @IsOptional()
    @IsString()
    description: string;

    @IsOptional()
    @IsString()
    thumbnailUrl: string;
}