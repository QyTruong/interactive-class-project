import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, ParseIntPipe, Patch, Post, UploadedFile, UseGuards, UseInterceptors } from "@nestjs/common";
import { JwtAuthGuard } from "src/auth/guards/jwt-auth/jwt-auth.guard";
import { ItemService } from "./item.service";
import { GetUser } from "src/auth/decorators/get-user.decorator";
import { ItemType } from "src/entities/enums/presentation-type.enum";
import { CreateSlideDto } from "./dto/create-slide.dto";
import { CreateQuizDto } from "./dto/create-quiz.dto";
import { FileInterceptor } from "@nestjs/platform-express";
import { CreateQuestionDto } from "../question/dto/create-question.dto";
import { UpdateSlideDto } from "./dto/update-slide.dto";
import { UpdateQuizDto } from "./dto/update-quiz.dto";
import { QuestionService } from "../question/question.service";
import { OwnershipGuard } from "src/auth/guards/owner/ownership.guard";
import { RequireOwnership } from "src/auth/decorators/ownership.decorator";


@Controller("items")
@UseGuards(JwtAuthGuard, OwnershipGuard)
export class ItemController {

    constructor(private readonly itemService: ItemService, private readonly questionService: QuestionService) {}

    @HttpCode(HttpStatus.OK)
    @Get("quizzes")
    getQuizzes(@GetUser("id") ownerId: number){
        return this.itemService.getQuizzes(ownerId);
    }

    @RequireOwnership('Item')
    @HttpCode(HttpStatus.OK)
    @Get("quizzes/:id/questions")
    getQuestions(@Param('id', ParseIntPipe) quizId: number){
        return this.questionService.getQuestionsByQuizId(quizId);
    }

    @HttpCode(HttpStatus.OK)
    @Get("quizzes/:id/questions/present")
    getQuestionsForPresent(@Param('id', ParseIntPipe) quizId: number){
        return this.questionService.getQuestionsByQuizId(quizId, true);
    }

    @HttpCode(HttpStatus.CREATED)
    @Post("slides")
    createSlide(@Body() createSlideDto: CreateSlideDto, @GetUser("id") ownerId: number) {
        return this.itemService.createItem(ownerId, ItemType.SLIDE, createSlideDto);
    }

    @HttpCode(HttpStatus.CREATED)
    @Post("quizzes")
    createQuiz(@Body() createQuizDto: CreateQuizDto, @GetUser("id") ownerId: number) {
        return this.itemService.createItem(ownerId, ItemType.QUIZ, createQuizDto);
    }

    @HttpCode(HttpStatus.NO_CONTENT)
    @Delete(":id")
    deleteItem(@Param("id", ParseIntPipe) id: number, @GetUser("id") ownerId: number){
        return this.itemService.deleteItem(ownerId, id);
    }

    @HttpCode(HttpStatus.OK)
    @Patch(":id/slide")
    updateSlide(@Param("id", ParseIntPipe) id: number, @GetUser('id') ownerId: number, @Body() updateSlideDto: UpdateSlideDto){
        return this.itemService.updateItem(id, ownerId, updateSlideDto);
    }

    @HttpCode(HttpStatus.OK)
    @Patch(":id/quiz")
    updateQuiz(@Param("id", ParseIntPipe) id: number, @GetUser('id') ownerId: number, @Body() updateQuizDto: UpdateQuizDto){
        return this.itemService.updateItem(id, ownerId, updateQuizDto);
    }
}