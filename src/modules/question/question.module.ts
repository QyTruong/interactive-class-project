import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { CloudinaryModule } from "src/cloudinary/cloudinary.module";
import { Question } from "src/entities/question.entity";
import { QuestionService } from "./question.service";
import { QuestionController } from "./question.controller";


@Module({
    imports: [
        TypeOrmModule.forFeature([Question]),
    ],
    providers: [QuestionService],
    controllers: [QuestionController],
    exports: [QuestionService]
})

export class QuestionModule {}
