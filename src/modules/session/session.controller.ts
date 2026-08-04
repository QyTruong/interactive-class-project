import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, UseGuards } from "@nestjs/common";
import { SessionService } from "./session.service";
import { JwtAuthGuard } from "src/auth/guards/jwt-auth/jwt-auth.guard";
import { GetUser } from "src/auth/decorators/get-user.decorator";
import { UpdateCurrentPositionDto } from "./dto/update-session.dto";



@Controller()
export class SessionController {
    constructor(private readonly sessionService: SessionService) {}

    @UseGuards(JwtAuthGuard)
    @Post('presentations/:id/session')
    createOrResume(@Param('id', ParseIntPipe) presentationId: number, @GetUser('id') ownerId: number) {
        return this.sessionService.createOrResume(presentationId, ownerId);
    }

    @Get('sessions/:code')
    findByCode(@Param('code') code: string) {
        return this.sessionService.findByCode(code);
    }

    @UseGuards(JwtAuthGuard)
    @Patch('sessions/:id/current-position')
    updateCurrentPosition(@Param('id', ParseIntPipe) sessionId: number, @Body() updateDto: UpdateCurrentPositionDto) {
        return this.sessionService.updateCurrentPosition(sessionId, updateDto.position);
    }

    @UseGuards(JwtAuthGuard)
    @Patch('sessions/:id/end')
    endSession(@Param('id', ParseIntPipe) sessionId: number) {
        return this.sessionService.end(sessionId);
    }

    @UseGuards(JwtAuthGuard)
    @Delete('presentations/:id/session')
    resetSession(@Param('id', ParseIntPipe) presentationId: number) {
        return this.sessionService.reset(presentationId);
    }
}