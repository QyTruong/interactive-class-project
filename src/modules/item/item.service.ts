import { BadGatewayException, BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { ItemType } from "src/entities/enums/presentation-type.enum";
import { Item } from "src/entities/item.entity";
import { User } from "src/entities/user.entity";
import { DataSource, EntityManager, Repository } from "typeorm";
import { ItemStrategyFactory } from "./strategies/item-strategy.factory";
import { CreateQuestionDto } from "./dto/create-question.dto";
import { CloudinaryService } from "src/cloudinary/cloudinary.service";
import { Question } from "src/entities/question.entity";
import { Choice } from "src/entities/choice.entity";
import { Quiz } from "src/entities/quiz.entity";
import { InjectRepository } from "@nestjs/typeorm";



@Injectable()
export class ItemService {

    constructor(
        @InjectRepository (Quiz) private quizRepo: Repository<Quiz>,
        private dataSource: DataSource,
        private itemStrategyFactory: ItemStrategyFactory,
    ) {}

    async getQuizzes(ownerId: number) {
        return this.quizRepo.find({
            where: {
                item: {
                    owner: {
                        id: ownerId,
                    },
                },
            },
            relations: {
                item: true,
            },
        });
    }
    
    async createItem<T, R>(ownerId: number, type: ItemType, dto: T): Promise<R>{
        return this.dataSource.transaction(async (manager) => {
            const item = manager.create(Item, {
                owner: {id: ownerId} as User, type
            })

            await manager.save(item);

            const itemStrategy = this.itemStrategyFactory.get(type);

            const concreteItem = await itemStrategy.create(manager, item, dto);

            return concreteItem;
        });
    }

    async deleteItem(ownerId: number, itemId: number): Promise<void> {
        return this.dataSource.transaction(async manager => {
            const item = await manager.findOne(Item, {
                where: {
                    id: itemId,
                    owner: {
                        id: ownerId,
                    },
                },
            });
    
            if (!item) {
                throw new NotFoundException("Item not found.");
            }
    
            await manager.remove(item);
        });
    }

    async createQuestion(quizId: number, createQuestionDto: CreateQuestionDto){
        
        await this.validateChoiceQuantity(createQuestionDto.choices.length);
        const correctCount = createQuestionDto.choices.filter((choice) => choice.isCorrect).length;
        await this.validateCorrectCount(correctCount);
        
        return this.dataSource.transaction(async (manager) => {
            const quiz = await this.checkQuiz(manager, quizId);

            const question = manager.create(Question, {
                ...createQuestionDto, quiz
            });

            question.choices = createQuestionDto.choices.map((choice) =>
                manager.create(Choice, {
                    content: choice.content,
                    isCorrect: choice.isCorrect,
                }),
            );

            return await manager.save(question);

        });
    }

    private async checkQuiz(manager: EntityManager, quizId: number){
        const quiz = await manager.findOne(Quiz, {
            where: {
                id: quizId,
            },
        });

        if (!quiz) {
            throw new NotFoundException("Quiz not found");
        }

        return quiz;
    }

    private async validateChoiceQuantity(quantity: number){
        if (quantity < 2) {
            throw new BadRequestException(
                "Question must have at least 2 choices.",
            );
        }
    }

    private async validateCorrectCount(count: number){
        if (count !== 1) {
            throw new BadRequestException(
                "Question must have exactly one correct choice.",
            );
        }
    }
}