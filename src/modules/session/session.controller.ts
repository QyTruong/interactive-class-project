import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, UseGuards } from "@nestjs/common";
import { SessionService } from "./session.service";
import { JwtAuthGuard } from "src/auth/guards/jwt-auth/jwt-auth.guard";
import { GetUser } from "src/auth/decorators/get-user.decorator";
import { OwnershipGuard } from "src/auth/guards/owner/ownership.guard";
import { RequireOwnership } from "src/auth/decorators/ownership.decorator";


@Controller()
export class SessionController {
    constructor(private readonly sessionService: SessionService) {}
    
    @UseGuards(JwtAuthGuard)
    @Post('presentations/:id/session')
    createOrResume(@Param('id', ParseIntPipe) presentationId: number, @GetUser('id') ownerId: number) {
        return this.sessionService.createOrResume(presentationId, ownerId);
    }

    @UseGuards(JwtAuthGuard)
    @Get('sessions/:presentationId')
    findAll(@Param('presentationId', ParseIntPipe) presentationId: number){
        return this.sessionService.findSessions(presentationId);
    }

    @Get('sessions/:code')
    findByCode(@Param('code') code: string) {
        return this.sessionService.findByCode(code);
    }

    @UseGuards(JwtAuthGuard)
    @Patch('sessions/:code')
    endSession(@Param('code') code: string, @GetUser('id', ParseIntPipe) ownerId: number){
        return this.sessionService.end(code, ownerId);
    }
}