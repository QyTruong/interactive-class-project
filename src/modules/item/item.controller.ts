import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, ParseIntPipe, Post, UploadedFile, UseGuards, UseInterceptors } from "@nestjs/common";
import { JwtAuthGuard } from "src/auth/guards/jwt-auth/jwt-auth.guard";
import { ItemService } from "./item.service";
import { GetUser } from "src/auth/decorators/get-user.decorator";
import { ItemType } from "src/entities/enums/presentation-type.enum";
import { CreateSlideDto } from "./dto/create-slide.dto";
import { CreateQuizDto } from "./dto/create-quiz.dto";
import { FileInterceptor } from "@nestjs/platform-express";
import { CreateQuestionDto } from "./dto/create-question.dto";


@Controller("items")
@UseGuards(JwtAuthGuard)
export class ItemController {

    constructor(private readonly itemService: ItemService) {}

    @HttpCode(HttpStatus.OK)
    @Get("quizzes")
    getQuizzes(@GetUser("id") ownerId: number){
        return this.itemService.getQuizzes(ownerId);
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
    attachItem(@Param("id", ParseIntPipe) id: number, @GetUser("id") ownerId: number){
        return this.itemService.deleteItem(ownerId, id);
    }

    @HttpCode(HttpStatus.CREATED)
    @Post("quizzes/:id/questions")
    createQuestion(@Param("id", ParseIntPipe) quizId: number, @Body() createQuestionDto: CreateQuestionDto){
        return this.itemService.createQuestion(quizId, createQuestionDto);
    }
}