import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Choice } from "src/entities/choice.entity";
import { Repository } from "typeorm";


@Injectable()
export class ChoiceService {
    constructor(@InjectRepository(Choice) private choiceRepo: Repository<Choice>) {}

    async getCorrectChoice(questionId: number): Promise<Choice | null> {
        const choice = this.choiceRepo.findOne({
            where: {
                question: { id: questionId },
                isCorrect: true
            }
        })

        return choice;
    }
}