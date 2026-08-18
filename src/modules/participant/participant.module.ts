import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { Participant } from "src/entities/participant.entity";
import { ParticipantService } from "./participant.service";




@Module({
    imports: [
        TypeOrmModule.forFeature([Participant]),
    ],
    providers: [ParticipantService],
    exports: [ParticipantService]
})

export class ParticipantModule {}