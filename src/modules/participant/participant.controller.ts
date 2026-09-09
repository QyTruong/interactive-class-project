import { Controller, Get, Param, ParseIntPipe, UseGuards } from "@nestjs/common";
import { ParticipantService } from "./participant.service";
import { JwtAuthGuard } from "src/auth/guards/jwt-auth/jwt-auth.guard";


@Controller()
@UseGuards(JwtAuthGuard)
export class ParticipantController {
    constructor(private readonly participantService: ParticipantService) {}
    
    @Get('participants/:sessionId')
    getParticipants(@Param('sessionId', ParseIntPipe) sessionId: number){
        return this.participantService.findParticipants(sessionId);
    }
}