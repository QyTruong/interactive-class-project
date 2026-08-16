import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { Item } from "src/entities/item.entity";
import { Presentation } from "src/entities/presentation.entity";
import { PresentationItem } from "src/entities/presentationItem.entity";
import { Quiz } from "src/entities/quiz.entity";
import { Slide } from "src/entities/slide.entity";
import { ItemService } from "./item.service";
import { SlideStrategy } from "./strategies/slide.strategy";
import { QuizStrategy } from "./strategies/quiz.strategy";
import { ItemStrategyFactory } from "./strategies/item-strategy.factory";
import { ItemController } from "./item.controller";
import { Question } from "src/entities/question.entity";
import { Choice } from "src/entities/choice.entity";
import { CloudinaryModule } from "src/cloudinary/cloudinary.module";
import { QuestionModule } from "../question/question.module";


@Module({
    imports: [
        TypeOrmModule.forFeature([
            Item,
            Slide,
            Quiz,
            Question,
            Choice,
            Presentation,
            PresentationItem,
        ]),
        CloudinaryModule,
        QuestionModule
    ],
    controllers: [ItemController],
    providers: [ItemService, SlideStrategy, QuizStrategy, ItemStrategyFactory]
})

export class ItemModule {}