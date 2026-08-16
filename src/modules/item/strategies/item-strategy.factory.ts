import { BadRequestException, Injectable } from "@nestjs/common";
import { SlideStrategy } from "./slide.strategy";
import { QuizStrategy } from "./quiz.strategy";
import { ItemType } from "src/entities/enums/presentation-type.enum";
import { ItemStrategy } from "./item.strategy";


@Injectable()
export class ItemStrategyFactory {
    constructor(private readonly slideStrategy: SlideStrategy,
        private readonly quizStrategy: QuizStrategy,
    ) {}

    get(type: ItemType): ItemStrategy<any, any, any> {
        switch(type){
            case ItemType.SLIDE:
                return this.slideStrategy;
            case ItemType.QUIZ:
                return this.quizStrategy;
            default:
                throw new BadRequestException("Current item type unsupported");
        }
    }
}