import { Injectable, NotFoundException } from "@nestjs/common";
import { ItemStrategy } from "./item.strategy";
import { CreateQuizDto } from "../dto/create-quiz.dto";
import { EntityManager } from "typeorm";
import { Item } from "src/entities/item.entity";
import { Quiz } from "src/entities/quiz.entity";
import { UpdateQuizDto } from "../dto/update-quiz.dto";


@Injectable()
export class QuizStrategy implements ItemStrategy<CreateQuizDto, UpdateQuizDto, Quiz> {
    
    async create(manager: EntityManager, item: Item, dto: CreateQuizDto): Promise<Quiz> {

        const quiz = manager.create(Quiz, {
            id: item.id,
            ...dto
        });

        return manager.save(quiz);
    }
    
    async update(manager: EntityManager, itemId: number, dto: CreateQuizDto): Promise<Quiz> {
        const quiz = await manager.preload(Quiz, {
            id: itemId,
            ...dto
        });

        if (!quiz){
            throw new NotFoundException('Quiz not found');
        }

        return manager.save(quiz);
    }
}