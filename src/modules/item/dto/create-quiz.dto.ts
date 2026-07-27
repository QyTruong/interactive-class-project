import { IsBoolean, IsInt, IsOptional, IsString, Min } from "class-validator";


export class CreateQuizDto {

    @IsInt()
    @Min(5)
    timeLimit: number;

    @IsOptional()
    @IsString()
    title?: string;

    @IsOptional()
    @IsString()
    description?: string;

    @IsOptional()
    @IsBoolean()
    shuffleQuestions?: boolean;

    @IsOptional()
    @IsBoolean()
    shuffleChoices?: boolean;

}