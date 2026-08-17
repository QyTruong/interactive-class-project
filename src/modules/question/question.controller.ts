import { Body, Controller, Get, HttpCode, HttpStatus, Param, ParseIntPipe, Post, Query, UploadedFile, UseGuards, UseInterceptors } from "@nestjs/common";
import { QuestionService } from "./question.service";
import { CreateQuestionDto } from "./dto/create-question.dto";
import { JwtAuthGuard } from "src/auth/guards/jwt-auth/jwt-auth.guard";
import { GetQuestionDto } from "./dto/get-question.dto";
import { OwnershipGuard } from "src/auth/guards/owner/ownership.guard";


@Controller('questions')
@UseGuards(JwtAuthGuard, OwnershipGuard)
export class QuestionController {
    
    constructor(private questionService: QuestionService) {}  

    @HttpCode(HttpStatus.OK)
    @Get(':id')
    getQuestion(@Param('id', ParseIntPipe) id: number){
        return this.questionService.getQuestionById(id);
    }

    @HttpCode(HttpStatus.CREATED)
    @Post()
    createQuestion(@Body() createQuestionDto: CreateQuestionDto){
        return this.questionService.createQuestion(createQuestionDto);
    }
}