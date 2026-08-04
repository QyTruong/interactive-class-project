import { IsInt, Min } from 'class-validator';

export class UpdateCurrentPositionDto {
    @IsInt()
    @Min(1)
    position: number;
}