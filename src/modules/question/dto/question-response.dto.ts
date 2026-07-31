export class QuestionResponseDto {
    id: number;
    content: string;
    imageUrl?: string;
    choices: ChoiceResponseDto[];
}

export class ChoiceResponseDto {
    id: number;
    content: string;
    isCorrect: boolean;
}