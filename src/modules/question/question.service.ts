import { BadGatewayException, BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { DataSource, EntityManager, Repository } from "typeorm";
import { CreateQuestionDto } from "./dto/create-question.dto";
import { Quiz } from "src/entities/quiz.entity";
import { Question } from "src/entities/question.entity";
import { Choice } from "src/entities/choice.entity";
import { InjectRepository } from "@nestjs/typeorm";




@Injectable()
export class QuestionService {

    constructor(
        private dataSource: DataSource,
        @InjectRepository (Question) private questionRepo: Repository<Question>
    ) {}

    async getQuestionsByQuizId(quizId?: number){
        const queryBuilder = this.questionRepo
                        .createQueryBuilder("question")
                        .leftJoinAndSelect("question.choices", "choice");

        if (quizId) {
            queryBuilder.andWhere("question.quizId = :quizId", { quizId });
        }

        const questions = await queryBuilder.getMany();
    
        return questions.map(question => ({
            id: question.id,
            content: question.content,
            imageUrl: question.imageUrl,
            choices: question.choices.map(choice => ({
                id: choice.id,
                content: choice.content,
                isCorrect: choice.isCorrect
            })),
        }));
    }


    async createQuestion(createQuestionDto: CreateQuestionDto){
        
        await this.validateChoiceQuantity(createQuestionDto.choices.length);
        const correctCount = createQuestionDto.choices.filter((choice) => choice.isCorrect).length;
        await this.validateCorrectCount(correctCount);
        
        return this.dataSource.transaction(async (manager) => {

            const question = manager.create(Question, {
                ...createQuestionDto, 
                quiz: {
                    id: createQuestionDto.quizId,
                }
            });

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