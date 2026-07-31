import { Type } from "class-transformer";
import { IsInt, IsOptional } from "class-validator";

export class GetQuestionDto {
    @IsOptional()
    @Type(() => Number)
    @IsInt()
    quizId?: number;
}