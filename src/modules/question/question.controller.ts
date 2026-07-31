import { Body, Controller, Get, HttpCode, HttpStatus, Param, ParseIntPipe, Post, Query, UploadedFile, UseGuards, UseInterceptors } from "@nestjs/common";
import { QuestionService } from "./question.service";
import { CreateQuestionDto } from "./dto/create-question.dto";
import { JwtAuthGuard } from "src/auth/guards/jwt-auth/jwt-auth.guard";
import { GetQuestionDto } from "./dto/get-question.dto";


@Controller('questions')
@UseGuards(JwtAuthGuard)
export class QuestionController {
    
    constructor(private questionService: QuestionService) {}  

    @HttpCode(HttpStatus.OK)
    @Get()
    getQuestions(@Query() getQuetionDto: GetQuestionDto){
        return this.questionService.getQuestionsByQuizId(getQuetionDto.quizId);
    }

    @HttpCode(HttpStatus.CREATED)
    @Post()
    createQuestion(@Body() createQuestionDto: CreateQuestionDto){
        return this.questionService.createQuestion(createQuestionDto);
    }
}