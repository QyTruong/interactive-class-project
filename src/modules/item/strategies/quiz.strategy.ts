import { Injectable } from "@nestjs/common";
import { ItemStrategy } from "./item.strategy";
import { CreateQuizDto } from "../dto/create-quiz.dto";
import { EntityManager } from "typeorm";
import { Item } from "src/entities/item.entity";
import { Quiz } from "src/entities/quiz.entity";


@Injectable()
export class QuizStrategy implements ItemStrategy<CreateQuizDto, Quiz> {

    async create(manager: EntityManager, item: Item, dto: CreateQuizDto): Promise<Quiz> {

        const quiz = manager.create(Quiz,{
            id: item.id,
            ...dto
        });

        return manager.save(quiz);
    }
    
}