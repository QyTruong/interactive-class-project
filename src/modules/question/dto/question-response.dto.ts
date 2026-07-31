export class ChoiceResponseDto {
    id: number;
    content: string;
    isCorrect: boolean;

    static fromEntity(entity: any): ChoiceResponseDto {
        const dto = new ChoiceResponseDto();
        dto.id = entity.id;
        dto.content = entity.content;
        dto.isCorrect = entity.isCorrect;

        return dto;
    }
}

export class QuestionResponseDto {
    id: number;
    content: string;
    imageUrl?: string;
    choices: ChoiceResponseDto[];

    static fromEntity(entity: any): QuestionResponseDto {
        const dto = new QuestionResponseDto();
        dto.id = entity.id;
        dto.content = entity.content;
        dto.imageUrl = entity.imageUrl;
        dto.choices = entity.choices ? entity.choices.map((c: any) => ChoiceResponseDto.fromEntity(c)) : [];
          
        return dto;
    }
}

