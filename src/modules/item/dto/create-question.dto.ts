import { Type } from "class-transformer";
import { IsArray, IsBoolean, IsOptional, IsString, ValidateNested } from "class-validator";

class CreateChoiceDto {
    @IsString()
    content: string;

    @IsBoolean()
    isCorrect: boolean;
}


export class CreateQuestionDto {

    @IsString()
    content: string;
 
    @IsOptional()
    @IsString()
    imageUrl?: string;

    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => CreateChoiceDto)
    choices: CreateChoiceDto[];
}